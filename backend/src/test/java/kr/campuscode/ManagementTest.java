/** 역할: 교수자 소유권·관리자 공개 승인·비공개 테스트 분리·버전 충돌·제출 스냅샷을 검증한다. */
package kr.campuscode;

import java.util.*;
import com.fasterxml.jackson.databind.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import kr.campuscode.submission.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest @AutoConfigureMockMvc @ActiveProfiles("test")
class ManagementTest {
    @Autowired MockMvc mvc; @Autowired JdbcTemplate db; @Autowired ObjectMapper mapper;
    void clear(){db.update("DELETE FROM submissions");db.update("DELETE FROM teaching_assignments");db.update("DELETE FROM managed_problems");db.update("DELETE FROM notes");db.update("DELETE FROM bookmarks");db.update("DELETE FROM app_users");}
    @BeforeEach void prepare(){clear();for(String role:List.of("INSTRUCTOR","ADMIN","STUDENT"))db.update("INSERT INTO app_users(email,password_hash,display_name,role) VALUES(?,?,?,?)",role.toLowerCase()+"@example.com","unused",role,role);db.update("INSERT INTO app_users(email,password_hash,display_name,role) VALUES('other@example.com','unused','other','INSTRUCTOR')");}
    @AfterEach void cleanup(){clear();}
    String body(int version,String secret) throws Exception{return mapper.writeValueAsString(Map.of("title","덧셈 연습","difficulty","Lv.1","statement","두 수를 더하세요.","inputFormat","두 정수","outputFormat","합","languages",List.of("Python","C"),"exampleInput","1 2","exampleOutput","3","tests",List.of(Map.of("input",secret,"output","private-output")),"version",version));}
    long create() throws Exception{return mapper.readTree(mvc.perform(post("/api/v1/management/problems").with(user("instructor@example.com").roles("INSTRUCTOR")).with(csrf()).contentType("application/json").content(body(0,"secret-input"))).andExpect(status().isCreated()).andReturn().getResponse().getContentAsString()).path("id").asLong();}
    void publish(long id) throws Exception{mvc.perform(post("/api/v1/management/problems/"+id+"/publish").with(user("admin@example.com").roles("ADMIN")).with(csrf()).contentType("application/json").content("{\"version\":1}")).andExpect(status().isOk());}

    @Test void publicationOwnershipAndPrivacy() throws Exception {
        long id=create();
        mvc.perform(get("/api/v1/problems/"+id)).andExpect(status().isNotFound());
        mvc.perform(get("/api/v1/management/problems/"+id).with(user("other@example.com").roles("INSTRUCTOR"))).andExpect(status().isNotFound());
        mvc.perform(post("/api/v1/management/problems/"+id+"/publish").with(user("instructor@example.com").roles("INSTRUCTOR")).with(csrf()).contentType("application/json").content("{\"version\":1}")).andExpect(status().isForbidden());
        publish(id);
        String response=mvc.perform(get("/api/v1/problems/"+id)).andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        assertFalse(response.contains("secret-input"));assertFalse(response.contains("private-output"));
        mvc.perform(put("/api/v1/management/problems/"+id).with(user("instructor@example.com").roles("INSTRUCTOR")).with(csrf()).contentType("application/json").content(body(1,"new"))).andExpect(status().isConflict());
    }
    @Test void rolesAndCsrfAreRequired() throws Exception {
        mvc.perform(get("/api/v1/management/problems")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/v1/management/problems").with(user("student@example.com").roles("STUDENT"))).andExpect(status().isForbidden());
        mvc.perform(post("/api/v1/management/problems").with(user("instructor@example.com").roles("INSTRUCTOR")).contentType("application/json").content(body(0,"test"))).andExpect(status().isForbidden());
        db.update("UPDATE app_users SET role='STUDENT' WHERE email='instructor@example.com'");
        mvc.perform(get("/api/v1/management/problems").with(user("instructor@example.com").roles("INSTRUCTOR"))).andExpect(status().isForbidden());
    }
    @Test void queuedSubmissionKeepsOriginalTestsAfterProblemEdit() throws Exception {
        long id=create();publish(id);
        String response=mvc.perform(post("/api/v1/submissions").with(user("student@example.com").roles("STUDENT")).with(csrf()).contentType("application/json").content(mapper.writeValueAsString(Map.of("problemId",id,"language","Python","source","print(1)")))).andExpect(status().isAccepted()).andReturn().getResponse().getContentAsString();
        String job=mapper.readTree(response).path("id").asText();
        mvc.perform(put("/api/v1/management/problems/"+id).with(user("instructor@example.com").roles("INSTRUCTOR")).with(csrf()).contentType("application/json").content(body(2,"changed-private-input"))).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("DRAFT"));
        db.update("UPDATE submissions SET status='QUEUED',simulated=FALSE WHERE id=?",job);
        new JudgeWorker(db,(source,language,input,expected)->{assertEquals("secret-input",input);assertEquals("private-output",expected);return new JudgeGateway.Verdict("ACCEPTED","ok",1,1);},mapper).tick();
        assertEquals("ACCEPTED",db.queryForObject("SELECT status FROM submissions WHERE id=?",String.class,job));
    }
    @Test void assignmentsAreEditableOnlyByOwnerAndClosedOnesAreHidden() throws Exception {
        String response=mvc.perform(post("/api/v1/management/assignments").with(user("instructor@example.com").roles("INSTRUCTOR")).with(csrf()).contentType("application/json").content("{\"title\":\"과제\",\"description\":\"복습\",\"problemIds\":[1001],\"status\":\"OPEN\",\"version\":0}")).andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        String id=mapper.readTree(response).path("id").asText();
        mvc.perform(get("/api/v1/assignments").with(user("student@example.com").roles("STUDENT"))).andExpect(jsonPath("$[0].id").value(id));
        String closed="{\"title\":\"과제\",\"description\":\"완료\",\"problemIds\":[1001],\"status\":\"CLOSED\",\"version\":1}";
        mvc.perform(put("/api/v1/management/assignments/"+id).with(user("other@example.com").roles("INSTRUCTOR")).with(csrf()).contentType("application/json").content(closed)).andExpect(status().isConflict());
        mvc.perform(put("/api/v1/management/assignments/"+id).with(user("instructor@example.com").roles("INSTRUCTOR")).with(csrf()).contentType("application/json").content(closed)).andExpect(status().isOk());
        mvc.perform(get("/api/v1/assignments").with(user("student@example.com").roles("STUDENT"))).andExpect(jsonPath("$.length()").value(0));
    }
    @Test void openAssignmentsProtectLinkedProblems() throws Exception {
        long id=create();publish(id);
        mvc.perform(post("/api/v1/management/assignments").with(user("instructor@example.com").roles("INSTRUCTOR")).with(csrf()).contentType("application/json").content("{\"title\":\"과제\",\"description\":\"\",\"problemIds\":["+id+"],\"status\":\"OPEN\",\"version\":0}")).andExpect(status().isCreated());
        mvc.perform(post("/api/v1/management/problems/"+id+"/archive").with(user("instructor@example.com").roles("INSTRUCTOR")).with(csrf()).contentType("application/json").content("{\"version\":2}")).andExpect(status().isConflict());
        mvc.perform(put("/api/v1/management/problems/"+id).with(user("instructor@example.com").roles("INSTRUCTOR")).with(csrf()).contentType("application/json").content(body(2,"change"))).andExpect(status().isConflict());
    }
    @Test void utf8SizeIsCheckedBeforeMysqlTextInsert() throws Exception {
        var document=(com.fasterxml.jackson.databind.node.ObjectNode)mapper.readTree(body(0,"test"));document.put("statement","한".repeat(20000));
        mvc.perform(post("/api/v1/management/problems").with(user("instructor@example.com").roles("INSTRUCTOR")).with(csrf()).contentType("application/json").content(mapper.writeValueAsString(document))).andExpect(status().isBadRequest());
        assertEquals(0,db.queryForObject("SELECT COUNT(*) FROM managed_problems",Integer.class));
    }
}
