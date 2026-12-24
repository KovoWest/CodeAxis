/** 역할: 교수자 자료의 소유권·편집 버전·공개 승인·비공개 테스트 저장을 담당한다.
 * 공개 문제는 publicProblems만 사용한다. 상세 tests 필드는 관리 API에서만 반환한다.
 */
package kr.campuscode.management;

import java.util.*;
import java.util.concurrent.ThreadLocalRandom;
import java.nio.charset.StandardCharsets;
import java.sql.ResultSet;
import com.fasterxml.jackson.databind.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import kr.campuscode.auth.UserStore;
import kr.campuscode.problem.ProblemDto;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ManagementStore {
    private final JdbcTemplate db;
    private final ObjectMapper mapper;
    public ManagementStore(JdbcTemplate db,ObjectMapper mapper){this.db=db;this.mapper=mapper;}
    public record TestCase(@NotNull @Size(max=4000) String input,@NotNull @Size(max=4000) String output){}
    public record ProblemWrite(@NotBlank @Size(max=120) String title,
        @NotBlank @Size(max=20) String difficulty,@NotBlank @Size(max=20000) String statement,
        @NotNull @Size(max=4000) String inputFormat,@NotNull @Size(max=4000) String outputFormat,
        @NotEmpty @Size(max=7) List<@NotBlank String> languages,
        @NotNull @Size(max=4000) String exampleInput,@NotNull @Size(max=4000) String exampleOutput,
        @NotEmpty @Size(max=10) List<@NotNull @Valid TestCase> tests,@Min(0) int version){}
    public record Detail(long id,long ownerId,String status,int version,ProblemDto problem,List<TestCase> tests){}
    public record Summary(long id,long ownerId,String title,String status,int version){}

    private <T> T decode(String json,Class<T> type){try{return mapper.readValue(json,type);}catch(Exception e){throw new IllegalStateException("관리 데이터 형식 오류");}}
    public String json(Object value){try{return mapper.writeValueAsString(value);}catch(Exception e){throw new IllegalArgumentException("직렬화 오류");}}
    public static boolean admin(UserStore.Profile actor){return actor.role().equals("ADMIN");}
    private Detail map(ResultSet rs) throws java.sql.SQLException {
        List<TestCase> tests=Arrays.asList(decode(rs.getString("private_cases"),TestCase[].class));
        return new Detail(rs.getLong("id"),rs.getLong("owner_id"),rs.getString("status"),rs.getInt("version"),decode(rs.getString("document"),ProblemDto.class),tests);
    }
    public List<Summary> list(UserStore.Profile actor){
        return db.query("SELECT * FROM managed_problems WHERE owner_id=? OR ?=TRUE ORDER BY updated_at DESC,id DESC LIMIT 200",(rs,n)->{
            var p=decode(rs.getString("document"),ProblemDto.class);
            return new Summary(rs.getLong("id"),rs.getLong("owner_id"),p.title(),rs.getString("status"),rs.getInt("version"));
        },actor.id(),admin(actor));
    }
    public Optional<Detail> published(long id){return db.query("SELECT * FROM managed_problems WHERE id=? AND status='PUBLISHED'",(rs,n)->map(rs),id).stream().findFirst();}
    public List<ProblemDto> publicProblems(){return db.query("SELECT document FROM managed_problems WHERE status='PUBLISHED' ORDER BY id",(rs,n)->decode(rs.getString(1),ProblemDto.class));}
    public List<Long> publishedIds(){return db.queryForList("SELECT id FROM managed_problems WHERE status='PUBLISHED' ORDER BY id",Long.class);}
    public Detail detail(UserStore.Profile actor,long id){return db.query("SELECT * FROM managed_problems WHERE id=? AND (owner_id=? OR ?=TRUE)",(rs,n)->map(rs),id,actor.id(),admin(actor)).stream().findFirst().orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"자료가 없습니다."));}
    private boolean usedByOpenAssignment(long id){return db.queryForList("SELECT problem_ids FROM teaching_assignments WHERE status='OPEN'",String.class).stream().anyMatch(json->Arrays.asList(decode(json,Long[].class)).contains(id));}
    @Transactional
    public Detail save(UserStore.Profile actor,Long existing,ProblemWrite body){
        if(!List.of("Python","C","C++","Java","Kotlin","JavaScript","TypeScript").containsAll(body.languages()))throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"지원 언어 목록을 확인하세요.");
        long id=existing==null?ThreadLocalRandom.current().nextLong(100000,1000000000):existing;
        if(existing!=null){detail(actor,id);if(usedByOpenAssignment(id))throw new ResponseStatusException(HttpStatus.CONFLICT,"연결된 공개 과제를 먼저 종료한 뒤 수정하세요.");}
        Map<String,String> starters=new LinkedHashMap<>();
        for(String language:body.languages())starters.put(language,switch(language){case "Python"->"import sys\n# 표준 입력을 읽고 결과를 출력하세요.\n";case "C"->"#include <stdio.h>\nint main(void) {\n    return 0;\n}\n";default->"// 문제의 입출력 형식에 맞게 작성하세요.\n";});
        var p=new ProblemDto(id,body.title().trim(),body.difficulty(),"알고리즘","교수자 출제",0,List.copyOf(new LinkedHashSet<>(body.languages())),false,body.statement(),body.inputFormat(),body.outputFormat(),List.of("시간 2초, 메모리 256MiB (개발 채점 기준)"),List.of(Map.of("input",body.exampleInput(),"output",body.exampleOutput())),"STDIO",starters,"STDIO","알고리즘");
        String document=json(p),tests=json(body.tests());
        // MySQL TEXT는 바이트 제한이 있으므로 한글 입력도 저장 전에 크기를 검사한다.
        if(document.getBytes(StandardCharsets.UTF_8).length>60000||tests.getBytes(StandardCharsets.UTF_8).length>60000)throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"문제 본문과 비공개 테스트는 각각 UTF-8 60KB 이하로 작성하세요.");
        if(existing==null)db.update("INSERT INTO managed_problems(id,owner_id,document,private_cases) VALUES(?,?,?,?)",id,actor.id(),document,tests);
        // 수정 시 다시 초안으로 돌아간다. 제출 당시의 테스트는 submissions 스냅샷에 남긴다.
        else if(db.update("UPDATE managed_problems SET document=?,private_cases=?,status='DRAFT',version=version+1,updated_at=CURRENT_TIMESTAMP WHERE id=? AND version=?",document,tests,id,body.version())!=1)throw new ResponseStatusException(HttpStatus.CONFLICT,"다른 변경이 있습니다. 다시 불러오세요.");
        return detail(actor,id);
    }
    @Transactional
    public Detail transition(UserStore.Profile actor,long id,int version,String status){
        detail(actor,id);
        if(status.equals("ARCHIVED")&&usedByOpenAssignment(id))throw new ResponseStatusException(HttpStatus.CONFLICT,"연결된 공개 과제를 먼저 종료하세요.");
        if(status.equals("PUBLISHED")&&!admin(actor))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"공개는 관리자 승인이 필요합니다.");
        if(db.update("UPDATE managed_problems SET status=?,version=version+1,updated_at=CURRENT_TIMESTAMP WHERE id=? AND version=?",status,id,version)!=1)throw new ResponseStatusException(HttpStatus.CONFLICT,"자료가 변경되었습니다. 다시 불러오세요.");
        return detail(actor,id);
    }
}
