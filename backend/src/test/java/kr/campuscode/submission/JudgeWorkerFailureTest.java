package kr.campuscode.submission;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest @ActiveProfiles("test")
class JudgeWorkerFailureTest {
    @Autowired JdbcTemplate db;
    @Autowired ObjectMapper mapper;

    String queue() {
        String email=UUID.randomUUID()+"@example.com";
        db.update("INSERT INTO app_users(email,password_hash,display_name,role) VALUES(?,'unused','worker-test','STUDENT')",email);
        long user=db.queryForObject("SELECT id FROM app_users WHERE email=?",Long.class,email);
        String id=UUID.randomUUID().toString();
        db.update("INSERT INTO submissions(id,user_id,problem_id,language,source,status,message,simulated) VALUES(?,?,1001,'Python','fixture','QUEUED','',false)",id,user);
        return id;
    }
    @BeforeEach void clearQueue(){db.update("DELETE FROM submissions");}

    @Test void wrongAnswerStopsRemainingCases() throws Exception {
        String id=queue();var calls=new AtomicInteger();
        new JudgeWorker(db,(source,language,input,expected)->calls.incrementAndGet()==1
            ? new JudgeGateway.Verdict("ACCEPTED","ok",1,10)
            : new JudgeGateway.Verdict("WRONG_ANSWER","출력이 다릅니다.",2,12),mapper).tick();
        assertEquals(2,calls.get());assertEquals("WRONG_ANSWER",db.queryForObject("SELECT status FROM submissions WHERE id=?",String.class,id));
        assertEquals(1,db.queryForObject("SELECT passed_cases FROM submissions WHERE id=?",Integer.class,id));
        assertEquals(3,db.queryForObject("SELECT total_cases FROM submissions WHERE id=?",Integer.class,id));
    }
    @Test void infrastructureFailureIsNotRecordedAsWrongAnswer() throws Exception {
        String id=queue();
        new JudgeWorker(db,(s,l,i,e)->{throw new IllegalStateException("offline");},mapper).tick();
        assertEquals("FAILED",db.queryForObject("SELECT status FROM submissions WHERE id=?",String.class,id));
        assertNotNull(db.queryForObject("SELECT judge_finished_at FROM submissions WHERE id=?",java.sql.Timestamp.class,id));
    }
    @Test void lostOwnershipCannotOverwriteFailure() throws Exception {
        String id=queue();var calls=new AtomicInteger();
        new JudgeWorker(db,(s,l,i,e)->{calls.incrementAndGet();db.update("UPDATE submissions SET status='FAILED',worker_token=NULL WHERE id=?",id);return new JudgeGateway.Verdict("ACCEPTED","ok",1,1);},mapper).tick();
        assertEquals(1,calls.get());assertEquals("FAILED",db.queryForObject("SELECT status FROM submissions WHERE id=?",String.class,id));
    }
}
