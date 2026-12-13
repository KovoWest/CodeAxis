package kr.campuscode.submission;

import java.util.*;
import com.fasterxml.jackson.databind.*;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.*;
import org.springframework.context.annotation.Configuration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;

@Configuration
@EnableScheduling
@ConditionalOnProperty(name="campuscode.judge.mode",havingValue="judge0")
public class JudgeWorker {
    private final JdbcTemplate db;private final JudgeGateway judge;private final JsonNode cases;
    public JudgeWorker(JdbcTemplate db,JudgeGateway judge,ObjectMapper mapper) throws Exception {this.db=db;this.judge=judge;try(var stream=new ClassPathResource("private-cases.json").getInputStream()){cases=mapper.readTree(stream);}}
    @Scheduled(fixedDelay=1000)
    public void tick(){
        // 프로세스 재시작 중 유실된 실행은 실패로 마감하고 사용자가 재제출할 수 있게 한다.
        db.update("UPDATE submissions SET status='FAILED',message='작업 시간이 초과되었습니다.',updated_at=CURRENT_TIMESTAMP WHERE status='RUNNING' AND updated_at < ?",java.sql.Timestamp.from(java.time.Instant.now().minusSeconds(300)));
        var queue=db.queryForList("SELECT id,source,language,problem_id FROM submissions WHERE status='QUEUED' ORDER BY created_at LIMIT 1");
        if(queue.isEmpty())return;var job=queue.get(0);String id=job.get("id").toString();
        if(db.update("UPDATE submissions SET status='RUNNING',updated_at=CURRENT_TIMESTAMP WHERE id=? AND status='QUEUED'",id)!=1)return;
        try{
            JsonNode tests=cases.path(job.get("problem_id").toString());
            if(!tests.isArray()||tests.isEmpty())throw new IllegalStateException("테스트케이스 없음");
            var verdict=new JudgeGateway.Verdict("ACCEPTED","모든 테스트 통과",0,0);
            int runtime=0,memory=0;
            for(JsonNode test:tests){verdict=judge.evaluate(job.get("source").toString(),job.get("language").toString(),test.path("input").asText(),test.path("output").asText());runtime=Math.max(runtime,verdict.runtimeMs());memory=Math.max(memory,verdict.memoryKb());if(!verdict.status().equals("ACCEPTED"))break;}
            db.update("UPDATE submissions SET status=?,message=?,runtime_ms=?,memory_kb=?,updated_at=CURRENT_TIMESTAMP WHERE id=?",verdict.status(),verdict.message(),runtime,memory,id);
        }catch(Exception ex){db.update("UPDATE submissions SET status='FAILED',message='채점 인프라 오류입니다. 다시 제출해 주세요.',updated_at=CURRENT_TIMESTAMP WHERE id=?",id);if(ex instanceof InterruptedException)Thread.currentThread().interrupt();}
    }
}
