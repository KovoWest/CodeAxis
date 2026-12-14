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
    public ProblemService(ProblemRepository repository) { this.repository = repository; }
    public List<ProblemDto> list() { return repository.findAll(); }
    public ProblemDto get(long id) {return list().stream().filter(p->p.id()==id).findFirst().orElseThrow(()->new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND,"문제가 없습니다."));}
}
