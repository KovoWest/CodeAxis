/**
 * 역할: 앱 시작 때 공개 문제 JSON을 읽어 메모리에 보관한다.
 * 수정 위치: 문제 수정은 생성기/공유 JSON에서 하고 백엔드를 재시작한다. 비공개 정답 케이스를 이 응답에 넣지 않는다.
 * 연결 흐름: Maven이 shared를 catalog 리소스로 복사 → ObjectMapper → 문제 목록
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
package kr.campuscode.problem;
import java.util.List;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Repository;
@Repository
public class CatalogProblemRepository implements ProblemRepository {
    private final List<ProblemDto> problems;
    public CatalogProblemRepository(ObjectMapper mapper) throws java.io.IOException {
        try(var input=new ClassPathResource("catalog/problems.json").getInputStream()) {
            problems=List.copyOf(mapper.readValue(input,new TypeReference<List<ProblemDto>>(){}));
        }
    }
    public List<ProblemDto> findAll(){return problems;}
}
