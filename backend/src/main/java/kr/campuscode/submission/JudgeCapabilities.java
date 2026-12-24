/**
 * 역할: 실제 채점 활성 범위와 외부 실행 환경의 준비 상태를 확인한다.
 * 초기 공개 범위는 1001번/Python이며 환경변수로 확장한다. 준비 실패를 모의 정답으로 바꾸지 않는다.
 */
package kr.campuscode.submission;

import java.util.Arrays;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class JudgeCapabilities {
    public record Capabilities(String mode, boolean ready, List<String> languages,
                               List<Long> problemIds, String message) {}
    private final String mode;
    private final List<String> languages;
    private final List<Long> problemIds;
    private final Judge0Client client;
    private volatile Capabilities cached;
    private volatile long expiresAt;
    private kr.campuscode.management.ManagementStore managed;
    @org.springframework.beans.factory.annotation.Autowired
    void managedProblems(kr.campuscode.management.ManagementStore store){this.managed=store;}

    public JudgeCapabilities(Judge0Client client,
            @Value("${campuscode.judge.mode}") String mode,
            @Value("${campuscode.judge.enabled-languages:Python}") String languages,
            @Value("${campuscode.judge.enabled-problems:1001}") String problems) {
        if (!List.of("simulation", "judge0").contains(mode)) throw new IllegalArgumentException("잘못된 JUDGE_MODE");
        this.client = client;
        this.mode = mode;
        this.languages = Arrays.stream(languages.split(",")).map(String::trim).filter(s -> !s.isEmpty()).distinct().toList();
        this.problemIds = Arrays.stream(problems.split(",")).map(String::trim).filter(s -> !s.isEmpty()).map(Long::valueOf).distinct().toList();
        if (mode.equals("judge0") && (!client.configured() || this.languages.isEmpty() || this.problemIds.isEmpty())) {
            throw new IllegalArgumentException("실제 채점 주소와 활성 문제·언어 설정이 필요합니다.");
        }
    }

    // 동시 요청은 하나의 준비 검사 결과를 10초간 공유한다. 주소·토큰은 클라이언트에 반환하지 않는다.
    public synchronized Capabilities current() {
        if (mode.equals("simulation")) return new Capabilities(mode, false, List.of(), List.of(), "모의 제출 모드입니다. 실제 정답 여부는 평가하지 않습니다.");
        var activeIds=managed==null?problemIds:java.util.stream.Stream.concat(problemIds.stream(),managed.publishedIds().stream()).distinct().toList();
        // 실행 서버 준비 검사만 캐시한다. 새 공개 승인/보관은 즉시 문제 목록에 반영한다.
        if (cached != null && System.nanoTime() < expiresAt) return new Capabilities(mode,cached.ready(),languages,activeIds,cached.message());
        boolean ready;
        try { ready = client.ready(languages); } catch (Exception error) {
            if (error instanceof InterruptedException) Thread.currentThread().interrupt();
            ready = false;
        }
        cached = new Capabilities(mode, ready, languages, activeIds,
            ready ? "격리 채점이 준비되었습니다." : "채점 서버가 준비되지 않았습니다. 잠시 후 다시 확인해 주세요.");
        expiresAt = System.nanoTime() + java.time.Duration.ofSeconds(10).toNanos();
        return cached;
    }

    public boolean simulated() { return mode.equals("simulation"); }

    public void requireAvailable(long problemId, String language) {
        if (simulated()) return;
        if (!current().problemIds().contains(problemId) || !languages.contains(language) || !client.supports(language)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "현재 실제 채점은 활성화된 문제와 언어만 지원합니다.");
        }
        if (!current().ready()) throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "채점 서버가 준비되지 않았습니다.");
    }
}
