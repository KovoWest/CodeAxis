/**
 * 역할: 문제 목록·문제 상세·실제 DB 종류를 포함한 상태 확인 API다.
 * 수정 위치: URL·공개 응답은 여기, 문제 내용은 카탈로그, DB 연결은 application 설정에서 수정한다.
 * 연결 흐름: /problems → Service. /health → 실제 JDBC 메타데이터 확인
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
package kr.campuscode.problem;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class ProblemController {
    private final ProblemService service;
    private final org.springframework.jdbc.core.JdbcTemplate db;
    public ProblemController(ProblemService service,org.springframework.jdbc.core.JdbcTemplate db) { this.service = service; this.db=db; }
    @GetMapping("/problems") public List<ProblemDto> problems() { return service.list(); }
    @GetMapping("/problems/{id}") public ProblemDto detail(@PathVariable long id) {return service.get(id);}
    @GetMapping("/health") public Map<String, Object> health() {
        String database=db.execute((org.springframework.jdbc.core.ConnectionCallback<String>) connection->connection.getMetaData().getDatabaseProductName());
        return Map.of("status", "UP", "mode", "PERSISTENT", "database", database, "codeExecutionEnabled", false);
    }
}
