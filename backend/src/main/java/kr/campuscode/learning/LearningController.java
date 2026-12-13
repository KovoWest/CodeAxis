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
    public record Submission(String id,long problemId,String language,String source,String status,String message,boolean simulated,int runtimeMs,int memoryKb,String createdAt) {}
    private Submission map(java.sql.ResultSet rs,boolean source) throws java.sql.SQLException {return new Submission(rs.getString("id"),rs.getLong("problem_id"),rs.getString("language"),source?rs.getString("source"):"",rs.getString("status"),rs.getString("message"),rs.getBoolean("simulated"),rs.getInt("runtime_ms"),rs.getInt("memory_kb"),rs.getTimestamp("created_at").toInstant().toString());}
    // 전체 코드 대신 요약만 내려보내며 원문은 소유권을 확인한 상세 API에서 조회한다.
    public List<Submission> submissions(long userId){return db.query("SELECT id,problem_id,language,status,message,simulated,runtime_ms,memory_kb,created_at FROM submissions WHERE user_id=? ORDER BY created_at DESC,id DESC LIMIT 500",(rs,n)->map(rs,false),userId);}
    @GetMapping("/learning") public Map<String,Object> state(Principal principal){
        long uid=users.profile(principal.getName()).id();
        Map<String,String> notes=new HashMap<>();
        db.query("SELECT problem_id,content FROM notes WHERE user_id=?",rs->{notes.put(rs.getString(1),rs.getString(2));},uid);
        return Map.of("bookmarks",db.queryForList("SELECT problem_id FROM bookmarks WHERE user_id=? ORDER BY problem_id",Long.class,uid),"notes",notes,"submissions",submissions(uid));
    }
    @PutMapping("/bookmarks/{problemId}") @Transactional
    public Bookmark bookmark(Principal principal,@PathVariable long problemId,@RequestBody Bookmark body){
        problems.get(problemId);long uid=users.profile(principal.getName()).id();
        db.update("DELETE FROM bookmarks WHERE user_id=? AND problem_id=?",uid,problemId);
        if(body.saved()) db.update("INSERT INTO bookmarks(user_id,problem_id) VALUES(?,?)",uid,problemId);
        return body;
    }
    @PutMapping("/notes/{problemId}") @Transactional
    public Note note(Principal principal,@PathVariable long problemId,@Valid @RequestBody Note body){
        problems.get(problemId);long uid=users.profile(principal.getName()).id();
        db.update("DELETE FROM notes WHERE user_id=? AND problem_id=?",uid,problemId);
        if(!body.content().isEmpty())db.update("INSERT INTO notes(user_id,problem_id,content) VALUES(?,?,?)",uid,problemId,body.content());
        return body;
    }
    @GetMapping("/submissions/{id}") public Submission submission(Principal principal,@PathVariable String id){
        return db.query("SELECT * FROM submissions WHERE id=? AND user_id=?",(rs,n)->map(rs,true),id,users.profile(principal.getName()).id()).stream().findFirst().orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND));
    }
}
