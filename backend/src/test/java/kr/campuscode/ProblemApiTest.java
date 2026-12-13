package kr.campuscode;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.context.ActiveProfiles;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ProblemApiTest {
    @Autowired MockMvc mvc;
    @Test void exposesDemoProblems() throws Exception {
        mvc.perform(get("/api/v1/problems")).andExpect(status().isOk())
            .andExpect(jsonPath("$[0].id").value(1001)).andExpect(jsonPath("$.length()").value(16));
    }
    @Test void executionIsDisabled() throws Exception {
        mvc.perform(get("/api/v1/health")).andExpect(jsonPath("$.codeExecutionEnabled").value(false));
        mvc.perform(post("/api/v1/submissions")).andExpect(status().isForbidden());
    }
}
