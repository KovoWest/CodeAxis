/**
 * 역할: 제출을 검증하고 DB에 모의 기록 또는 대기 작업으로 저장한다.
 * 수정 위치: 모드와 대기 수 제한·상태 생성은 여기, 실제 외부 요청은 Judge0Client, 작업 처리는 JudgeWorker에서 수정한다.
 * 연결 흐름: 인증된 제출 → 문제/언어/대기 수 확인 → SIMULATED 또는 QUEUED INSERT
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
package kr.campuscode.submission;

import java.security.Principal;
import java.util.Map;
import java.util.UUID;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import kr.campuscode.auth.UserStore;
import kr.campuscode.problem.ProblemService;

@RestController
@RequestMapping("/api/v1/submissions")
public class SubmissionController {
    private final JdbcTemplate db;private final UserStore users;private final ProblemService problems;private final JudgeCapabilities capabilities;
    // 잘못된 모드나 Judge0 주소 누락은 시작 단계에서 실패시킨다. 무의식적으로 모의 판정으로 대체하지 않는다.
    public SubmissionController(JdbcTemplate db,UserStore users,ProblemService problems,JudgeCapabilities capabilities){
        this.db=db;this.users=users;this.problems=problems;this.capabilities=capabilities;
    }
    @GetMapping("/capabilities")
    public JudgeCapabilities.Capabilities capabilities(){return capabilities.current();}
    // 코드를 실행하지 않고 DB 작업/모의 기록을 생성한다. 응답은 처리 완료가 아닌 접수(202)다.
    @PostMapping @ResponseStatus(HttpStatus.ACCEPTED)
    public Map<String,Object> submit(Principal principal,@Valid @RequestBody SubmissionRequest body){
        var target=problems.submissionProblem(body.problemId());
        var problem=target.problem();
        if(!problem.languages().contains(body.language()))throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"지원하지 않는 언어입니다.");
        // 기본 simulation 기록은 통과 판정이 아니다. SQL/웹/임베디드 수동 실습은 실제 자동 채점을 허용하지 않는다.
        boolean simulated=capabilities.simulated();
        if(!simulated&&!problem.execution().equals("STDIO"))throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"수동 실습은 자동 채점할 수 없습니다.");
        capabilities.requireAvailable(body.problemId(),body.language());
        if(!simulated&&target.privateCases()==null)throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"채점 테스트가 준비되지 않았습니다.");
        long uid=users.profile(principal.getName()).id();
        // 한 사용자가 대기/실행 중인 작업을 무한히 쌓지 않도록 제한한다.
        if(db.queryForObject("SELECT COUNT(*) FROM submissions WHERE user_id=? AND status IN ('QUEUED','RUNNING')",Integer.class,uid)>=3)throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,"대기 중인 제출이 많습니다.");
        String id=UUID.randomUUID().toString();
        // 이 저장이 학습 기록의 출발점이다. 실제 모드는 worker가 나중에 최종 결과를 갱신한다.
        db.update("INSERT INTO submissions(id,user_id,problem_id,language,source,status,message,simulated,cases_snapshot) VALUES(?,?,?,?,?,?,?,?,?)",id,uid,body.problemId(),body.language(),body.source(),simulated?"SIMULATED":"QUEUED",simulated?"모의 제출입니다. 코드 정확성은 검증하지 않았습니다.":"격리된 채점 작업 대기 중",simulated,target.privateCases());
        return Map.of("id",id,"simulated",simulated);
    }
}
