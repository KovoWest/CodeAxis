/**
 * 역할: 공개 문제 응답·코드 직접 실행 비활성화·익명 제출 거부를 검증한다.
 * 수정 위치: 문제 카탈로그 개수나 공개 API 계약이 바뀔 때 기대값을 함께 검토한다.
 * 연결 흐름: 공개 API 요청 → DTO와 상태 코드 확인
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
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
