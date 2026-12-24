/**
 * 역할: 제출 큐에서 작업을 원자적으로 선점하고 격리된 Judge0의 결과를 DB에 저장한다.
 * 작업 토큰·진행률·heartbeat를 함께 검사해 오래된 worker가 실패 처리된 작업을 다시 덮어쓰지 못하게 한다.
 */
package kr.campuscode.submission;

import java.time.Instant;
import java.sql.Timestamp;
import java.util.UUID;
import com.fasterxml.jackson.databind.*;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.*;
import org.springframework.context.annotation.Configuration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;

@Configuration
@EnableScheduling
@ConditionalOnProperty(name="campuscode.judge.mode", havingValue="judge0")
public class JudgeWorker {
    private final JdbcTemplate db;
    private final JudgeGateway judge;
    private final JsonNode cases;
    private final ObjectMapper mapper;

    public JudgeWorker(JdbcTemplate db, JudgeGateway judge, ObjectMapper mapper) throws Exception {
        this.db = db;
        this.judge = judge;
        this.mapper=mapper;
        try (var stream = new ClassPathResource("private-cases.json").getInputStream()) { cases = mapper.readTree(stream); }
    }

    @Scheduled(fixedDelay=1000)
    public void tick() {
        db.update("UPDATE submissions SET status='FAILED',message='작업 시간이 초과되었습니다. 다시 제출해 주세요.',worker_token=NULL,judge_finished_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE status='RUNNING' AND updated_at < ?",
            Timestamp.from(Instant.now().minusSeconds(300)));
        var queue = db.queryForList("SELECT id,source,language,problem_id,cases_snapshot FROM submissions WHERE status='QUEUED' ORDER BY created_at,id LIMIT 1");
        if (queue.isEmpty()) return;
        var job = queue.get(0);
        String id = job.get("id").toString(), token = UUID.randomUUID().toString();
        int claimed = db.update("UPDATE submissions SET status='RUNNING',worker_token=?,passed_cases=0,total_cases=0,judge_started_at=CURRENT_TIMESTAMP,judge_finished_at=NULL,updated_at=CURRENT_TIMESTAMP WHERE id=? AND status='QUEUED'", token, id);
        if (claimed != 1) return;
        try {
            JsonNode tests = job.get("cases_snapshot")==null?cases.path(job.get("problem_id").toString()):mapper.readTree(job.get("cases_snapshot").toString());
            if (!tests.isArray() || tests.isEmpty() || tests.size() > 100) throw new IllegalStateException("테스트 명세 오류");
            if (!progress(id, token, 0, tests.size())) return;
            int passed = 0, runtime = 0, memory = 0;
            var verdict = new JudgeGateway.Verdict("ACCEPTED", "모든 테스트 통과", 0, 0);
            for (JsonNode test : tests) {
                if (!test.path("input").isTextual() || !test.path("output").isTextual()) throw new IllegalStateException("테스트 형식 오류");
                if (!progress(id, token, passed, tests.size())) return;
                verdict = judge.evaluate(job.get("source").toString(), job.get("language").toString(), test.path("input").asText(), test.path("output").asText());
                runtime = Math.max(runtime, verdict.runtimeMs());
                memory = Math.max(memory, verdict.memoryKb());
                if (!verdict.status().equals("ACCEPTED")) break;
                passed++;
                if (!progress(id, token, passed, tests.size())) return;
            }
            String message = verdict.status().equals("ACCEPTED") ? "모든 테스트를 통과했습니다." : verdict.message();
            db.update("UPDATE submissions SET status=?,message=?,passed_cases=?,runtime_ms=?,memory_kb=?,worker_token=NULL,judge_finished_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=? AND status='RUNNING' AND worker_token=?",
                verdict.status(), message, passed, runtime, memory, id, token);
        } catch (Exception error) {
            // 비공개 입력/출력·원문·인증 헤더는 기록하지 않고 운영자가 원인을 분류할 정보만 남긴다.
            org.slf4j.LoggerFactory.getLogger(JudgeWorker.class).warn("채점 작업 실패 id={} type={} reason={}", id,
                error.getClass().getSimpleName(), error instanceof IllegalStateException ? error.getMessage() : "격리 실행 또는 저장 실패");
            db.update("UPDATE submissions SET status='FAILED',message='채점 인프라 오류입니다. 잠시 후 다시 제출해 주세요.',worker_token=NULL,judge_finished_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=? AND status='RUNNING' AND worker_token=?", id, token);
            if (error instanceof InterruptedException) Thread.currentThread().interrupt();
        }
    }

    private boolean progress(String id, String token, int passed, int total) {
        return db.update("UPDATE submissions SET passed_cases=?,total_cases=?,message='비공개 테스트 평가 중',updated_at=CURRENT_TIMESTAMP WHERE id=? AND status='RUNNING' AND worker_token=?", passed, total, id, token) == 1;
    }
}
