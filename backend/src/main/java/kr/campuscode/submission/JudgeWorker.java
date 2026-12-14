/**
 * 역할: DB의 대기 제출을 하나씩 선점해 비공개 케이스로 평가한다.
 * 수정 위치: 선점·폴링 간격·오래된 실행 복구·최종 상태 갱신은 여기. 테스트 데이터는 생성기/비공개 JSON에서 수정한다.
 * 연결 흐름: QUEUED → RUNNING → JudgeGateway → ACCEPTED/오답/오류. judge0 모드에서만 켜진다.
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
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
    // 이 worker는 judge0 모드에서만 작동한다. 시작 간격이 아니라 이전 처리 종료 뒤 1초 후 다음 작업을 확인한다.
    @Scheduled(fixedDelay=1000)
    public void tick(){
        // 프로세스 재시작 중 유실된 실행은 실패로 마감하고 사용자가 재제출할 수 있게 한다.
        db.update("UPDATE submissions SET status='FAILED',message='작업 시간이 초과되었습니다.',updated_at=CURRENT_TIMESTAMP WHERE status='RUNNING' AND updated_at < ?",java.sql.Timestamp.from(java.time.Instant.now().minusSeconds(300)));
        // 가장 오래 기다린 작업 하나를 고른다. 공유 DB를 쓰는 여러 worker를 고려해 아래 UPDATE 성공 여부로 선점한다.
        var queue=db.queryForList("SELECT id,source,language,problem_id FROM submissions WHERE status='QUEUED' ORDER BY created_at LIMIT 1");
        if(queue.isEmpty())return;var job=queue.get(0);String id=job.get("id").toString();
        // 상태가 여전히 QUEUED인 경우에만 RUNNING으로 바꾸므로 같은 작업을 중복 선점하지 않는다.
        if(db.update("UPDATE submissions SET status='RUNNING',updated_at=CURRENT_TIMESTAMP WHERE id=? AND status='QUEUED'",id)!=1)return;
        try{
            // 비공개 케이스는 서버 리소스에서만 읽는다. 정답/비공개 입력을 공개 문제 DTO에 추가하지 않는다.
            JsonNode tests=cases.path(job.get("problem_id").toString());
            if(!tests.isArray()||tests.isEmpty())throw new IllegalStateException("테스트케이스 없음");
            var verdict=new JudgeGateway.Verdict("ACCEPTED","모든 테스트 통과",0,0);
            int runtime=0,memory=0;
            // 케이스를 각각 외부에서 평가하고 첫 실패에서 종료한다. 시간/메모리는 실행한 케이스의 최대값이다.
            for(JsonNode test:tests){verdict=judge.evaluate(job.get("source").toString(),job.get("language").toString(),test.path("input").asText(),test.path("output").asText());runtime=Math.max(runtime,verdict.runtimeMs());memory=Math.max(memory,verdict.memoryKb());if(!verdict.status().equals("ACCEPTED"))break;}
            // 최종 상태를 저장하면 브라우저의 AppState 폴링이 결과를 가져간다.
            db.update("UPDATE submissions SET status=?,message=?,runtime_ms=?,memory_kb=?,updated_at=CURRENT_TIMESTAMP WHERE id=?",verdict.status(),verdict.message(),runtime,memory,id);
        }catch(Exception ex){db.update("UPDATE submissions SET status='FAILED',message='채점 인프라 오류입니다. 다시 제출해 주세요.',updated_at=CURRENT_TIMESTAMP WHERE id=?",id);if(ex instanceof InterruptedException)Thread.currentThread().interrupt();}
    }
}
