/**
 * 역할: 회원 인증·CSRF·비밀번호 해싱·계정 간 데이터 분리·역할을 검증한다.
 * 수정 위치: 인증/개인 저장 정책을 바꾸면 해당 시나리오를 보강한다. 테스트 DB의 테이블을 초기화한다.
 * 연결 흐름: MockMvc → Security/Controller → 테스트 JDBC DB
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
package kr.campuscode;

import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest @AutoConfigureMockMvc @ActiveProfiles("test")
class AuthLearningTest {
 @Autowired MockMvc mvc;@Autowired JdbcTemplate db;@Autowired PasswordEncoder encoder;
 @BeforeEach void reset(){db.update("DELETE FROM submissions");db.update("DELETE FROM notes");db.update("DELETE FROM bookmarks");db.update("DELETE FROM app_users");}
 void register(String email) throws Exception {mvc.perform(post("/api/v1/auth/register").with(csrf()).contentType("application/json").content("{\"email\":\""+email+"\",\"password\":\"correct-horse-123\",\"displayName\":\"학생\",\"role\":\"ADMIN\"}")).andExpect(status().isCreated());}
 MockHttpSession login(String email) throws Exception {return (MockHttpSession)mvc.perform(post("/api/v1/auth/login").with(csrf()).param("username",email).param("password","correct-horse-123")).andExpect(status().isOk()).andReturn().getRequest().getSession();}
 @Test void csrfAndAnonymousRequestsAreRejected() throws Exception {
  mvc.perform(post("/api/v1/auth/register").contentType("application/json").content("{}")).andExpect(status().isForbidden()).andExpect(header().string("X-CodeAxis-CSRF","invalid"));
  mvc.perform(get("/api/v1/me/learning")).andExpect(status().isUnauthorized());
 }
 @Test void registrationHashesPasswordAndCannotChooseRole() throws Exception {
  register("student@example.com");
  assertTrue(encoder.matches("correct-horse-123",db.queryForObject("SELECT password_hash FROM app_users",String.class)));
  assertEquals("STUDENT",db.queryForObject("SELECT role FROM app_users",String.class));
  registerDuplicate();
 }
 void registerDuplicate() throws Exception {mvc.perform(post("/api/v1/auth/register").with(csrf()).contentType("application/json").content("{\"email\":\"STUDENT@example.com\",\"password\":\"correct-horse-123\",\"displayName\":\"학생\"}")).andExpect(status().isConflict());}
 @Test void sessionRestoreAndLogoutKeepLearningData() throws Exception {
  register("one@example.com");var session=login("one@example.com");
  mvc.perform(put("/api/v1/me/bookmarks/1001").session(session).with(csrf()).contentType("application/json").content("{\"saved\":true}")).andExpect(status().isOk());
  mvc.perform(put("/api/v1/me/notes/1001").session(session).with(csrf()).contentType("application/json").content("{\"content\":\"복습 <script> 는 텍스트\"}")).andExpect(status().isOk());
  mvc.perform(post("/api/v1/submissions").session(session).with(csrf()).contentType("application/json").content("{\"problemId\":1001,\"language\":\"Python\",\"source\":\"print(1)\"}")).andExpect(status().isAccepted()).andExpect(jsonPath("$.simulated").value(true));
  mvc.perform(post("/api/v1/auth/logout").session(session).with(csrf())).andExpect(status().isNoContent());
  var next=login("one@example.com");
  mvc.perform(get("/api/v1/me/learning").session(next)).andExpect(jsonPath("$.bookmarks[0]").value(1001)).andExpect(jsonPath("$.notes.1001").value("복습 <script> 는 텍스트")).andExpect(jsonPath("$.submissions[0].status").value("SIMULATED"));
 }
 @Test void ownershipAndRolesAreEnforced() throws Exception {
  register("owner@example.com");register("other@example.com");var owner=login("owner@example.com");
  mvc.perform(put("/api/v1/me/notes/1001").session(owner).with(csrf()).contentType("application/json").content("{\"content\":\"private\"}")).andExpect(status().isOk());
  var other=login("other@example.com");mvc.perform(get("/api/v1/me/learning").session(other)).andExpect(jsonPath("$.notes.1001").doesNotExist());
  mvc.perform(get("/api/v1/admin/overview").session(other)).andExpect(status().isForbidden()).andExpect(header().doesNotExist("X-CodeAxis-CSRF"));
  mvc.perform(get("/api/v1/instructor/overview").session(other)).andExpect(status().isForbidden());
  mvc.perform(get("/api/v1/admin/overview").with(user("admin").roles("ADMIN"))).andExpect(status().isOk());
  mvc.perform(get("/api/v1/instructor/overview").with(user("teacher").roles("INSTRUCTOR"))).andExpect(status().isOk());
 }
 @Test void invalidProblemsLanguagesAndPasswordsAreRejected() throws Exception {
  mvc.perform(post("/api/v1/auth/register").with(csrf()).contentType("application/json").content("{\"email\":\"a@b.com\",\"password\":\"short\",\"displayName\":\"학생\"}")).andExpect(status().isBadRequest());
  register("valid@example.com");var session=login("valid@example.com");
  mvc.perform(put("/api/v1/me/notes/9999").session(session).with(csrf()).contentType("application/json").content("{\"content\":\"x\"}")).andExpect(status().isNotFound());
  mvc.perform(post("/api/v1/submissions").session(session).with(csrf()).contentType("application/json").content("{\"problemId\":1001,\"language\":\"bash\",\"source\":\"x\"}")).andExpect(status().isBadRequest());
 }
}
