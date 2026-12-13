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
