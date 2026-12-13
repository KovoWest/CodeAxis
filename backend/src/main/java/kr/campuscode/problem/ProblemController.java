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
