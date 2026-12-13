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
