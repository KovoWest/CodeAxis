/**
 * 역할: 전체 문제 조회와 ID별 문제 존재 확인을 담당한다.
 * 수정 위치: 문제 조회 정책·없을 때 404 처리는 여기, 데이터 로딩 방식은 Repository 구현에서 수정한다.
 * 연결 흐름: Controller/학습 저장/제출 → 문제 유효성 확인 → Repository
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
package kr.campuscode.problem;
import java.util.List;
import org.springframework.stereotype.Service;
@Service
public class ProblemService {
    private final ProblemRepository repository;
    private final kr.campuscode.management.ManagementStore managed;
    private final com.fasterxml.jackson.databind.JsonNode cases;
    public ProblemService(ProblemRepository repository,kr.campuscode.management.ManagementStore managed,com.fasterxml.jackson.databind.ObjectMapper mapper) throws java.io.IOException {
        this.repository = repository;this.managed=managed;
        try(var stream=new org.springframework.core.io.ClassPathResource("private-cases.json").getInputStream()){cases=mapper.readTree(stream);}
    }
    public List<ProblemDto> list() { return java.util.stream.Stream.concat(repository.findAll().stream(),managed.publicProblems().stream()).toList(); }
    public record SubmissionProblem(ProblemDto problem,String privateCases){}
    // 공개 문제와 비공개 테스트를 동일한 행 조회에서 읽어 편집 중 서로 다른 버전이 섞이지 않게 한다.
    public SubmissionProblem submissionProblem(long id){
        var custom=managed.published(id);
        if(custom.isPresent())return new SubmissionProblem(custom.get().problem(),managed.json(custom.get().tests()));
        var problem=repository.findAll().stream().filter(p->p.id()==id).findFirst().orElseThrow(()->new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND,"문제가 없습니다."));
        return new SubmissionProblem(problem,cases.path(Long.toString(id)).isArray()?cases.path(Long.toString(id)).toString():null);
    }
    public ProblemDto get(long id) {return list().stream().filter(p->p.id()==id).findFirst().orElseThrow(()->new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND,"문제가 없습니다."));}
}
