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
            .andExpect(jsonPath("$[0].id").value(1001)).andExpect(jsonPath("$.length()").value(107));
    }
    @Test void executionIsDisabled() throws Exception {
        mvc.perform(get("/api/v1/health")).andExpect(jsonPath("$.codeExecutionEnabled").value(false));
        mvc.perform(post("/api/v1/submissions")).andExpect(status().isForbidden());
    }
    @Test void invalidProblemRequestsHaveUsefulMessages() throws Exception {
        mvc.perform(get("/api/v1/problems/999999")).andExpect(status().isNotFound())
            .andExpect(jsonPath("$.message").value("문제가 없습니다."));
        mvc.perform(get("/api/v1/problems/invalid")).andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.message").exists());
    }
    @Test void everySubjectHasEveryLevel() throws Exception {
        var json = mvc.perform(get("/api/v1/problems")).andReturn().getResponse().getContentAsString(java.nio.charset.StandardCharsets.UTF_8);
        var catalog = new com.fasterxml.jackson.databind.ObjectMapper().readTree(json);
        var coverage = new java.util.HashMap<String, java.util.Map<String,Integer>>();
        for (var problem : catalog) {
            if (problem.path("subject").isNull() || problem.path("subject").isMissingNode()) continue;
            // 교과목 수동 실습의 주차/난이도 구성을 검사한다. 별도 STDIO 알고리즘은 이 집계에서 제외한다.
            if (!problem.path("execution").asText().equals("MANUAL")) continue;
            coverage.computeIfAbsent(problem.path("subject").asText(), key -> new java.util.HashMap<>())
                .merge(problem.path("difficulty").asText(), 1, Integer::sum);
            org.junit.jupiter.api.Assertions.assertEquals("MANUAL", problem.path("execution").asText());
        }
        org.junit.jupiter.api.Assertions.assertEquals(11, coverage.size());
        for (var levels : coverage.values()) {
            for (var level : java.util.List.of("입문","초급","중급","고급"))
                org.junit.jupiter.api.Assertions.assertEquals(2, levels.get(level));
        }
    }
}
