/**
 * 역할: 문의 접수·조회·관리자 답변의 서버 계약을 검증한다.
 * 수정 위치: 문의 DTO·상태·소유권 규칙이 바뀌면 기대값을 함께 검토한다.
 * 연결 흐름: MockMvc → 인증·CSRF → 문의 API → 테스트 DB
 */
package kr.campuscode;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest @AutoConfigureMockMvc @ActiveProfiles("test")
class SupportTest {
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate db;
    @Autowired ObjectMapper json;
    final String body = "{\"category\":\"BUG\",\"title\":\"Help\",\"content\":\"Cannot open lesson\",\"email\":\"\",\"consent\":true}";
    @BeforeEach void reset() { db.update("DELETE FROM support_inquiries"); }
    @Test void guestCanCreateAndReadOnlyOwnSessionAndAdminCanReply() throws Exception {
        var owner = new MockHttpSession();
        var result = mvc.perform(post("/api/v1/support/inquiries").session(owner).with(csrf()).contentType("application/json").content(body))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.status").value("OPEN")).andReturn();
        String id = json.readTree(result.getResponse().getContentAsString()).get("id").asText();
        String cookieHeader = result.getResponse().getHeaders("Set-Cookie").stream().filter(value -> value.startsWith("CODEAXIS_SUPPORT=")).findFirst().orElseThrow();
        org.junit.jupiter.api.Assertions.assertTrue(cookieHeader.contains("HttpOnly") && cookieHeader.contains("SameSite=Lax"));
        String token = cookieHeader.split(";")[0].substring("CODEAXIS_SUPPORT=".length());
        var receipt = new jakarta.servlet.http.Cookie("CODEAXIS_SUPPORT", token);
        org.junit.jupiter.api.Assertions.assertNotEquals(token, db.queryForObject("SELECT guest_key FROM support_inquiries WHERE id=?", String.class, id));
        // 로그인 세션이 만료되어도 접수증 쿠키가 있는 브라우저는 게스트 답변을 읽을 수 있다.
        mvc.perform(get("/api/v1/support/inquiries").session(new MockHttpSession()).cookie(receipt)).andExpect(jsonPath("$[0].id").value(id));
        mvc.perform(get("/api/v1/support/inquiries").session(owner)).andExpect(jsonPath("$[0].id").value(id));
        mvc.perform(get("/api/v1/support/inquiries").session(new MockHttpSession())).andExpect(jsonPath("$.length()").value(0));
        mvc.perform(get("/api/v1/admin/inquiries")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/v1/admin/inquiries").with(user("student").roles("STUDENT"))).andExpect(status().isForbidden());
        mvc.perform(put("/api/v1/admin/inquiries/" + id).with(user("teacher").roles("INSTRUCTOR")).with(csrf()).contentType("application/json").content("{\"status\":\"RESOLVED\",\"reply\":\"Fixed\",\"version\":0}"))
            .andExpect(status().isForbidden());
        mvc.perform(put("/api/v1/admin/inquiries/" + id).with(user("admin").roles("ADMIN")).with(csrf()).contentType("application/json").content("{\"status\":\"RESOLVED\",\"reply\":\"Fixed\",\"version\":0}"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.version").value(1));
        mvc.perform(get("/api/v1/support/inquiries").session(owner)).andExpect(jsonPath("$[0].reply").value("Fixed"));
        mvc.perform(put("/api/v1/admin/inquiries/" + id).with(user("admin").roles("ADMIN")).with(csrf()).contentType("application/json").content("{\"status\":\"OPEN\",\"reply\":\"stale\",\"version\":0}"))
            .andExpect(status().isConflict());
        mvc.perform(get("/api/v1/admin/inquiries?status=RESOLVED").with(user("admin").roles("ADMIN"))).andExpect(jsonPath("$.length()").value(1));
        mvc.perform(get("/api/v1/admin/inquiries?status=OPEN").with(user("admin").roles("ADMIN"))).andExpect(jsonPath("$.length()").value(0));
    }
    @Test void csrfConsentAndInputAreValidated() throws Exception {
        mvc.perform(post("/api/v1/support/inquiries").contentType("application/json").content(body)).andExpect(status().isForbidden());
        mvc.perform(post("/api/v1/support/inquiries").with(csrf()).contentType("application/json").content(body.replace("true", "false"))).andExpect(status().isBadRequest());
        mvc.perform(post("/api/v1/support/inquiries").with(csrf()).contentType("application/json").content(body.replace("BUG", "INVALID"))).andExpect(status().isBadRequest());
        mvc.perform(post("/api/v1/support/inquiries").with(csrf()).contentType("application/json").content(body.replace("Help", " "))).andExpect(status().isBadRequest());
        mvc.perform(get("/api/v1/admin/inquiries?page=-1").with(user("admin").roles("ADMIN"))).andExpect(status().isBadRequest());
    }
    @Test void rateLimitPreventsGuestSpam() throws Exception {
        var session = new MockHttpSession();
        for (int index = 0; index < 5; index++) mvc.perform(post("/api/v1/support/inquiries").session(session).with(req -> { req.setRemoteAddr("192.0.2.99"); return req; }).with(csrf()).contentType("application/json").content(body)).andExpect(status().isCreated());
        mvc.perform(post("/api/v1/support/inquiries").session(session).with(req -> { req.setRemoteAddr("192.0.2.99"); return req; }).with(csrf()).contentType("application/json").content(body)).andExpect(status().isTooManyRequests());
        mvc.perform(post("/api/v1/support/inquiries").session(new MockHttpSession()).with(req -> { req.setRemoteAddr("192.0.2.99"); return req; }).with(csrf()).contentType("application/json").content(body)).andExpect(status().isCreated());
    }
    @Test void memberInquiriesFollowAccountButCannotBeReadWithGuestCookie() throws Exception {
        String email = "support-member@example.com";
        db.update("INSERT INTO app_users(email,password_hash,display_name,role) VALUES(?,?,?,?)", email, "unused-in-mock-auth", "Member", "STUDENT");
        var result = mvc.perform(post("/api/v1/support/inquiries").with(req -> { req.setRemoteAddr("192.0.2.88"); return req; }).with(user(email).roles("STUDENT")).with(csrf()).contentType("application/json").content(body)).andExpect(status().isCreated()).andReturn();
        String token = result.getResponse().getHeaders("Set-Cookie").stream().filter(value -> value.startsWith("CODEAXIS_SUPPORT=")).findFirst().orElseThrow().split(";")[0].substring("CODEAXIS_SUPPORT=".length());
        mvc.perform(get("/api/v1/support/inquiries").with(user(email).roles("STUDENT"))).andExpect(jsonPath("$.length()").value(1));
        mvc.perform(get("/api/v1/support/inquiries").cookie(new jakarta.servlet.http.Cookie("CODEAXIS_SUPPORT", token))).andExpect(jsonPath("$.length()").value(0));
    }
}
