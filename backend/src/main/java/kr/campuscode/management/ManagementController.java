/** 역할: 관리 API의 역할·소유권을 확인하고 문제/테스트/과제 CRUD를 연결한다.
 * 학생 과제 API는 공개 과제만 반환하며 비공개 채점 테스트나 다른 사용자의 코드를 노출하지 않는다.
 */
package kr.campuscode.management;

import java.security.Principal;
import java.time.OffsetDateTime;
import java.util.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import kr.campuscode.auth.UserStore;
import kr.campuscode.problem.ProblemService;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1")
public class ManagementController {
    private final ManagementStore store;private final UserStore users;private final JdbcTemplate db;private final ProblemService problems;private final ObjectMapper mapper;
    public ManagementController(ManagementStore store,UserStore users,JdbcTemplate db,ProblemService problems,ObjectMapper mapper){this.store=store;this.users=users;this.db=db;this.problems=problems;this.mapper=mapper;}
    private UserStore.Profile actor(Principal principal){
        var profile=users.profile(principal.getName());
        // 로그인 세션 생성 후 역할이 바뀌었더라도 DB의 현재 역할을 재확인한다.
        if(!List.of("ADMIN","INSTRUCTOR").contains(profile.role()))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"교수자 권한이 필요합니다.");
        return profile;
    }
    public record Version(@Min(1) int version){}
    @GetMapping("/management/problems") public List<ManagementStore.Summary> list(Principal p){return store.list(actor(p));}
    @GetMapping("/management/problems/{id}") public ManagementStore.Detail detail(Principal p,@PathVariable long id){return store.detail(actor(p),id);}
    @PostMapping("/management/problems") @ResponseStatus(HttpStatus.CREATED)
    public ManagementStore.Detail create(Principal p,@Valid @RequestBody ManagementStore.ProblemWrite body){return store.save(actor(p),null,body);}
    @PutMapping("/management/problems/{id}")
    public ManagementStore.Detail edit(Principal p,@PathVariable long id,@Valid @RequestBody ManagementStore.ProblemWrite body){return store.save(actor(p),id,body);}
    @PostMapping("/management/problems/{id}/publish")
    public ManagementStore.Detail publish(Principal p,@PathVariable long id,@Valid @RequestBody Version version){return store.transition(actor(p),id,version.version(),"PUBLISHED");}
    @PostMapping("/management/problems/{id}/archive")
    public ManagementStore.Detail archive(Principal p,@PathVariable long id,@Valid @RequestBody Version version){return store.transition(actor(p),id,version.version(),"ARCHIVED");}

    public record AssignmentWrite(@NotBlank @Size(max=120) String title,@NotNull @Size(max=10000) String description,
        @NotEmpty @Size(max=20) List<@NotNull Long> problemIds,@Size(max=40) String dueAt,@Pattern(regexp="OPEN|CLOSED") @NotNull String status,@Min(0) int version){}
    public record Assignment(String id,long ownerId,String title,String description,List<Long> problemIds,String dueAt,String status,int version){}
    private Assignment assignment(java.sql.ResultSet rs) throws java.sql.SQLException {
        try{return new Assignment(rs.getString("id"),rs.getLong("owner_id"),rs.getString("title"),rs.getString("description"),Arrays.asList(mapper.readValue(rs.getString("problem_ids"),Long[].class)),rs.getString("due_at"),rs.getString("status"),rs.getInt("version"));}
        catch(com.fasterxml.jackson.core.JsonProcessingException e){throw new IllegalStateException("과제 데이터 형식 오류");}
    }
    @GetMapping("/management/assignments") public List<Assignment> assignments(Principal p){var a=actor(p);return db.query("SELECT * FROM teaching_assignments WHERE owner_id=? OR ?=TRUE ORDER BY created_at DESC,id LIMIT 200",(rs,n)->assignment(rs),a.id(),ManagementStore.admin(a));}
    @PostMapping("/management/assignments") @ResponseStatus(HttpStatus.CREATED)
    public Assignment createAssignment(Principal p,@Valid @RequestBody AssignmentWrite body){return saveAssignment(actor(p),null,body);}
    @PutMapping("/management/assignments/{id}")
    public Assignment editAssignment(Principal p,@PathVariable String id,@Valid @RequestBody AssignmentWrite body){return saveAssignment(actor(p),id,body);}
    private Assignment saveAssignment(UserStore.Profile actor,String existing,AssignmentWrite body){
        List<Long> ids=body.problemIds().stream().distinct().toList();
        ids.forEach(problems::get);
        String due=null;
        if(body.dueAt()!=null&&!body.dueAt().isBlank())try{due=OffsetDateTime.parse(body.dueAt()).toInstant().toString();}catch(Exception e){throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"마감 시각 형식을 확인하세요.");}
        String id=existing==null?UUID.randomUUID().toString():existing;
        if(existing==null)db.update("INSERT INTO teaching_assignments(id,owner_id,title,description,problem_ids,due_at,status) VALUES(?,?,?,?,?,?,?)",id,actor.id(),body.title().trim(),body.description(),store.json(ids),due,body.status());
        else if(db.update("UPDATE teaching_assignments SET title=?,description=?,problem_ids=?,due_at=?,status=?,version=version+1 WHERE id=? AND version=? AND (owner_id=? OR ?=TRUE)",body.title().trim(),body.description(),store.json(ids),due,body.status(),id,body.version(),actor.id(),ManagementStore.admin(actor))!=1)
            throw new ResponseStatusException(HttpStatus.CONFLICT,"과제가 변경되었거나 수정 권한이 없습니다.");
        return db.query("SELECT * FROM teaching_assignments WHERE id=?",(rs,n)->assignment(rs),id).get(0);
    }
    @GetMapping("/assignments") public List<Assignment> studentAssignments(){return db.query("SELECT * FROM teaching_assignments WHERE status='OPEN' ORDER BY created_at DESC,id LIMIT 200",(rs,n)->assignment(rs));}
}
