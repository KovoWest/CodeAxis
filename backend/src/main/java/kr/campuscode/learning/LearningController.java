/**
 * 역할: 현재 로그인 사용자의 북마크·메모·제출 요약/원문을 저장·조회한다.
 * 수정 위치: 저장 SQL과 응답 제한은 여기. 스키마 변경은 V2 이후 마이그레이션, 화면 연결은 AppState에서 수정한다.
 * 연결 흐름: 세션 Principal → 사용자 ID → 소유권 조건이 포함된 JDBC 쿼리
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
package kr.campuscode.learning;

import java.security.Principal;
import java.util.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import kr.campuscode.auth.UserStore;
import kr.campuscode.problem.ProblemService;

@RestController
@RequestMapping("/api/v1/me")
public class LearningController {
    private final JdbcTemplate db; private final UserStore users; private final ProblemService problems;
    public LearningController(JdbcTemplate db,UserStore users,ProblemService problems){this.db=db;this.users=users;this.problems=problems;}
    public record Note(@NotNull @Size(max=10000) String content) {}
    public record Bookmark(boolean saved) {}
    public record Submission(String id,long problemId,String language,String source,String status,String message,boolean simulated,int runtimeMs,int memoryKb,String createdAt,int passedCases,int totalCases) {}
    // 같은 DTO라도 목록에서는 source를 비우고, 소유권 검증된 상세에서만 실제 코드를 읽는다.
    private Submission map(java.sql.ResultSet rs,boolean source) throws java.sql.SQLException {return new Submission(rs.getString("id"),rs.getLong("problem_id"),rs.getString("language"),source?rs.getString("source"):"",rs.getString("status"),rs.getString("message"),rs.getBoolean("simulated"),rs.getInt("runtime_ms"),rs.getInt("memory_kb"),rs.getTimestamp("created_at").toInstant().toString(),rs.getInt("passed_cases"),rs.getInt("total_cases"));}
    // 전체 코드 대신 요약만 내려보내며 원문은 소유권을 확인한 상세 API에서 조회한다.
    // 현재 화면은 최근 500개 기준이다. 전체 기간 통계가 필요하면 서버 집계/페이지네이션을 별도로 설계한다.
    public List<Submission> submissions(long userId){return db.query("SELECT id,problem_id,language,status,message,simulated,runtime_ms,memory_kb,created_at,passed_cases,total_cases FROM submissions WHERE user_id=? ORDER BY created_at DESC,id DESC LIMIT 500",(rs,n)->map(rs,false),userId);}
    // 대시보드·기록·오답노트가 공유하는 상태 응답. 반드시 세션 사용자 ID로 각 쿼리를 제한한다.
    @GetMapping("/learning") public Map<String,Object> state(Principal principal){
        long uid=users.profile(principal.getName()).id();
        Map<String,String> notes=new HashMap<>();
        db.query("SELECT problem_id,content FROM notes WHERE user_id=?",rs->{notes.put(rs.getString(1),rs.getString(2));},uid);
        return Map.of("bookmarks",db.queryForList("SELECT problem_id FROM bookmarks WHERE user_id=? ORDER BY problem_id",Long.class,uid),"notes",notes,"submissions",submissions(uid));
    }
    // 문제 존재 확인 후 현재 사용자 북마크만 교체한다. 삭제+삽입은 한 트랜잭션이다.
    @PutMapping("/bookmarks/{problemId}") @Transactional
    public Bookmark bookmark(Principal principal,@PathVariable long problemId,@RequestBody Bookmark body){
        problems.get(problemId);long uid=users.profile(principal.getName()).id();
        db.update("DELETE FROM bookmarks WHERE user_id=? AND problem_id=?",uid,problemId);
        if(body.saved()) db.update("INSERT INTO bookmarks(user_id,problem_id) VALUES(?,?)",uid,problemId);
        return body;
    }
    // 메모를 저장하는 곳. 빈 문자열은 메모 삭제로 취급하며 다른 사용자 메모에는 접근하지 않는다.
    @PutMapping("/notes/{problemId}") @Transactional
    public Note note(Principal principal,@PathVariable long problemId,@Valid @RequestBody Note body){
        problems.get(problemId);long uid=users.profile(principal.getName()).id();
        db.update("DELETE FROM notes WHERE user_id=? AND problem_id=?",uid,problemId);
        if(!body.content().isEmpty())db.update("INSERT INTO notes(user_id,problem_id,content) VALUES(?,?,?)",uid,problemId,body.content());
        return body;
    }
    // 제출 UUID만으로 조회하지 않는다. user_id 조건이 다른 사용자의 코드 노출을 막는다.
    @GetMapping("/submissions/{id}") public Submission submission(Principal principal,@PathVariable String id){
        return db.query("SELECT * FROM submissions WHERE id=? AND user_id=?",(rs,n)->map(rs,true),id,users.profile(principal.getName()).id()).stream().findFirst().orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND));
    }
}
