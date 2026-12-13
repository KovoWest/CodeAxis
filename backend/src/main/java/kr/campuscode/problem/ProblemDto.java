package kr.campuscode.problem;
import java.util.List;
import java.util.Map;
public record ProblemDto(long id, String title, String difficulty, String type,
                         String tag, int rate, List<String> languages, boolean solved,
                         String statement, String inputFormat, String outputFormat,
                         List<String> constraints, List<Map<String,String>> examples,
                         String contract, Map<String,String> starters, String execution) {}
