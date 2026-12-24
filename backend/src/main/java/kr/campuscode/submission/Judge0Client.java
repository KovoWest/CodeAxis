/**
 * 역할: 격리된 Judge0의 준비 상태와 실행 결과를 확인하는 HTTP 어댑터.
 * 코드는 외부 worker에서만 실행한다. 전송/반환 텍스트는 Base64로 처리해 한글·제어 문자를 보존한다.
 */
package kr.campuscode.submission;

import java.net.URI;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.*;
import com.fasterxml.jackson.databind.*;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class Judge0Client implements JudgeGateway {
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();
    private final ObjectMapper mapper;
    private final String base, secret;
    private final Map<String,Integer> languages = new HashMap<>();

    public Judge0Client(ObjectMapper mapper, @Value("${campuscode.judge.url}") String base,
            @Value("${campuscode.judge.token}") String secret, @Value("${campuscode.judge.languages}") String mapping) {
        this.mapper = mapper;
        this.base = base.replaceAll("/+$", "");
        this.secret = secret;
        if (!base.isBlank()) {
            URI uri = URI.create(this.base);
            if (!List.of("http", "https").contains(uri.getScheme()) || uri.getHost() == null
                    || uri.getUserInfo() != null || uri.getQuery() != null || uri.getFragment() != null) {
                throw new IllegalArgumentException("Judge0 주소 형식을 확인하세요.");
            }
        }
        for (String pair : mapping.split(",")) {
            String[] entry = pair.trim().split("=", 2);
            if (entry.length != 2 || Integer.parseInt(entry[1]) <= 0) throw new IllegalArgumentException("Judge0 언어 매핑 오류");
            languages.put(entry[0], Integer.valueOf(entry[1]));
        }
    }

    public boolean configured() { return !base.isBlank(); }
    public boolean supports(String language) { return languages.containsKey(language); }

    // 주소만 존재한다고 준비 완료로 보지 않는다. worker 네트워크 차단과 실제 지원 ID를 조회한다.
    public boolean ready(List<String> enabledLanguages) throws Exception {
        if (!configured()) return false;
        long deadline = System.nanoTime() + Duration.ofSeconds(5).toNanos();
        JsonNode config = request("/config_info", null, deadline);
        if (!config.path("enable_network").isBoolean() || config.path("enable_network").asBoolean()
                || !config.path("allow_enable_network").isBoolean() || config.path("allow_enable_network").asBoolean()
                || config.path("maintenance_mode").asBoolean()
                || config.path("max_cpu_time_limit").asDouble() < 2
                || config.path("max_wall_time_limit").asDouble() < 5
                || config.path("max_memory_limit").asInt() < 262144) return false;
        JsonNode installed = request("/languages", null, deadline);
        if (!installed.isArray()) return false;
        for (String name : enabledLanguages) {
            Integer id = languages.get(name);
            if (id == null) return false;
            boolean found = false;
            for (JsonNode language : installed) {
                if (language.path("id").asInt() == id && language.path("name").asText().toLowerCase(Locale.ROOT)
                        .contains(name.toLowerCase(Locale.ROOT))) found = true;
            }
            if (!found) return false;
        }
        return true;
    }

    private JsonNode request(String path, String body, long deadline) throws Exception {
        long remaining = deadline - System.nanoTime();
        if (remaining <= 0) throw new HttpTimeoutException("격리 실행 대기 시간 초과");
        var builder = HttpRequest.newBuilder(URI.create(base + path))
            .timeout(Duration.ofNanos(Math.min(remaining, Duration.ofSeconds(10).toNanos())))
            .header("Content-Type", "application/json");
        if (!secret.isBlank()) builder.header("X-Auth-Token", secret);
        if (body == null) builder.GET(); else builder.POST(HttpRequest.BodyPublishers.ofString(body));
        var response = http.send(builder.build(), HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() < 200 || response.statusCode() > 299) throw new IllegalStateException("Judge0 응답 오류 HTTP " + response.statusCode());
        if (response.body().length() > 1000000) throw new IllegalStateException("Judge0 응답 크기 초과");
        return mapper.readTree(response.body());
    }

    public Verdict evaluate(String source, String language, String stdin, String expected) throws Exception {
        JsonNode result = run(source, language, stdin);
        int status = result.path("status").path("id").asInt();
        int runtime = (int) (result.path("time").asDouble() * 1000);
        int memory = result.path("memory").asInt();
        if (status == 13) throw new IllegalStateException("Judge0 내부 실행 오류");
        if (status != 3) {
            String mapped = status == 6 ? "COMPILE_ERROR" : status == 5 ? "TIME_LIMIT" : status == 4 ? "WRONG_ANSWER" : "RUNTIME_ERROR";
            // 컴파일 진단은 해당 사용자의 코드 정보다. 비공개 stdin/정답/실행 stdout은 결과 메시지에 노출하지 않는다.
            String diagnostic = status == 6 ? result.path("compile_output").asText("") : "";
            String message = status == 5 ? "실행 시간 제한을 초과했습니다." : status == 6 ? "컴파일 오류가 발생했습니다. " + diagnostic : "프로그램 실행 중 오류가 발생했습니다.";
            return new Verdict(mapped, truncate(message, 800), runtime, memory);
        }
        boolean accepted = normalize(result.path("stdout").asText("")).equals(normalize(expected));
        return new Verdict(accepted ? "ACCEPTED" : "WRONG_ANSWER",
            accepted ? "모든 테스트 통과" : "출력이 예상 결과와 다릅니다.", runtime, memory);
    }

    // 자유 실행에서도 같은 격리·자원 제한을 사용하며, 정답 판정은 evaluate에서만 한다.
    public JsonNode run(String source, String language, String stdin) throws Exception {
        if (!configured()) throw new IllegalStateException("Judge0 연결 설정이 없습니다.");
        Integer languageId = languages.get(language);
        if (languageId == null) throw new IllegalArgumentException("Judge0 언어 매핑이 없습니다.");
        long deadline = System.nanoTime() + Duration.ofSeconds(45).toNanos();
        var payload = mapper.createObjectNode();
        payload.put("source_code", encode(source)).put("stdin", encode(stdin)).put("language_id", languageId)
            .put("cpu_time_limit", 2).put("wall_time_limit", 5).put("memory_limit", 262144)
            .put("max_file_size", 64).put("enable_network", false).put("max_processes_and_or_threads", List.of("Python", "C", "C++").contains(language) ? 1 : 32);
        String token = request("/submissions?base64_encoded=true&wait=false", mapper.writeValueAsString(payload), deadline).path("token").asText();
        if (!token.matches("[a-zA-Z0-9-]{1,100}")) throw new IllegalStateException("유효하지 않은 작업 토큰");
        for (int attempt = 0; attempt < 30; attempt++) {
            JsonNode result = request("/submissions/" + token + "?base64_encoded=true&fields=status,stdout,stderr,compile_output,time,memory", null, deadline);
            int status = result.path("status").path("id").asInt();
            if (status > 2) {
                if (status > 14) throw new IllegalStateException("알 수 없는 Judge0 상태");
                ObjectNode decoded = result.deepCopy();
                for (String field : List.of("stdout", "stderr", "compile_output")) {
                    if (result.path(field).isTextual()) decoded.put(field, decode(result.path(field).asText()));
                }
                return decoded;
            }
            Thread.sleep(300);
        }
        throw new HttpTimeoutException("채점 결과 조회 시간 초과");
    }

    private static String encode(String value) { return Base64.getEncoder().encodeToString(value.getBytes(StandardCharsets.UTF_8)); }
    // Judge0/Ruby의 Base64 응답은 줄바꿈을 포함한다. CR/LF만 제거하고 나머지 잘못된 인코딩은 거부한다.
    private static String decode(String value) { return new String(Base64.getDecoder().decode(value.replace("\r", "").replace("\n", "")), StandardCharsets.UTF_8); }
    private static String truncate(String value, int limit) { return value.substring(0, value.offsetByCodePoints(0, Math.min(limit, value.codePointCount(0,value.length())))); }
    static String normalize(String text) { return text.replace("\r\n", "\n").replaceAll("[ \\t]+(?=\\n|$)", "").stripTrailing(); }
}
