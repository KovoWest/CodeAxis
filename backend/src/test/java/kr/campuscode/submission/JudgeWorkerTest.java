/**
 * 역할: 작업 큐의 케이스 평가·결과 저장과 문제 명세 완결성을 검증한다.
 * 수정 위치: 선점·상태·케이스 개수가 바뀌면 실제 계약에 맞는 검증을 유지한다.
 * 연결 흐름: 테스트 DB QUEUED → 가짜 게이트웨이 → 최종 결과
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
package kr.campuscode.submission;
import kr.campuscode.problem.ProblemService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.jdbc.core.JdbcTemplate;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;
import static org.junit.jupiter.api.Assertions.*;
@SpringBootTest @ActiveProfiles("test")
class JudgeWorkerTest {
 @Autowired JdbcTemplate db;@Autowired ObjectMapper mapper;@Autowired ProblemService problems;
 @Test void queueEvaluatesAllCasesAndPersistsVerdict() throws Exception {
  String email=UUID.randomUUID()+"@example.com";db.update("INSERT INTO app_users(email,password_hash,display_name,role) VALUES(?,'unused','test','STUDENT')",email);
  long uid=db.queryForObject("SELECT id FROM app_users WHERE email=?",Long.class,email);String id=UUID.randomUUID().toString();
  db.update("INSERT INTO submissions(id,user_id,problem_id,language,source,status,message,simulated) VALUES(?,?,1001,'Python','test','QUEUED','',false)",id,uid);
  var count=new AtomicInteger();JudgeGateway gateway=(source,lang,input,expected)->{count.incrementAndGet();return new JudgeGateway.Verdict("ACCEPTED","통과",12,1000);};
  new JudgeWorker(db,gateway,mapper).tick();assertEquals(3,count.get());assertEquals("ACCEPTED",db.queryForObject("SELECT status FROM submissions WHERE id=?",String.class,id));
  assertEquals(3,db.queryForObject("SELECT passed_cases FROM submissions WHERE id=?",Integer.class,id));
  assertEquals(3,db.queryForObject("SELECT total_cases FROM submissions WHERE id=?",Integer.class,id));
  assertNotNull(db.queryForObject("SELECT judge_finished_at FROM submissions WHERE id=?",java.sql.Timestamp.class,id));
 }
 @Test void allProblemsHaveCompleteContractsAndExamples(){assertEquals(107,problems.list().size());assertEquals(15,problems.list().stream().filter(p->p.execution().equals("STDIO")).count());problems.list().forEach(p->{assertFalse(p.statement().isBlank());assertFalse(p.examples().isEmpty());p.languages().forEach(l->assertFalse(p.starters().get(l).isBlank()));});}
}
