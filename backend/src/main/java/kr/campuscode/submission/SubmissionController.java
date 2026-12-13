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
    private final JdbcTemplate db;private final UserStore users;private final ProblemService problems;private final String mode;
    public SubmissionController(JdbcTemplate db,UserStore users,ProblemService problems,@Value("${campuscode.judge.mode}")String mode,@Value("${campuscode.judge.url}")String url){
        if(!java.util.List.of("simulation","judge0").contains(mode))throw new IllegalArgumentException("JUDGE_MODE는 simulation 또는 judge0여야 합니다.");
        if(mode.equals("judge0")&&url.isBlank())throw new IllegalArgumentException("격리된 JUDGE0_URL이 필요합니다.");
        this.db=db;this.users=users;this.problems=problems;this.mode=mode;
    }
    @PostMapping @ResponseStatus(HttpStatus.ACCEPTED)
    public Map<String,Object> submit(Principal principal,@Valid @RequestBody SubmissionRequest body){
        var problem=problems.get(body.problemId());
        if(!problem.languages().contains(body.language()))throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"지원하지 않는 언어입니다.");
        boolean simulated=!mode.equals("judge0");
        if(!simulated&&!problem.execution().equals("STDIO"))throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"수동 실습은 자동 채점할 수 없습니다.");
        long uid=users.profile(principal.getName()).id();
        if(db.queryForObject("SELECT COUNT(*) FROM submissions WHERE user_id=? AND status IN ('QUEUED','RUNNING')",Integer.class,uid)>=3)throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,"대기 중인 제출이 많습니다.");
        String id=UUID.randomUUID().toString();
        db.update("INSERT INTO submissions(id,user_id,problem_id,language,source,status,message,simulated) VALUES(?,?,?,?,?,?,?,?)",id,uid,body.problemId(),body.language(),body.source(),simulated?"SIMULATED":"QUEUED",simulated?"모의 제출입니다. 코드 정확성은 검증하지 않았습니다.":"격리된 채점 작업 대기 중",simulated);
        return Map.of("id",id,"simulated",simulated);
    }
}
