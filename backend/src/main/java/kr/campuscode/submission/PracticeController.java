/**
 * 역할: 컴파일 언어의 자유 실행을 격리된 Judge0에 위임하고 실제 출력을 반환한다.
 * 수정 위치: 지원 언어와 동시 실행 수는 여기, 연결 주소·토큰은 환경변수에서 관리한다.
 * 연결 흐름: 인증·CSRF·입력 검증 → 실행 제한 → Judge0 → 출력 DTO. 앱 서버에서 코드를 실행하지 않는다.
 */
package kr.campuscode.submission;

import java.util.List;
import java.util.Map;
import java.util.concurrent.Semaphore;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/practice")
public class PracticeController {
    private static final List<String> NATIVE = List.of("C","C++","Java","Kotlin");
    private final Judge0Client judge;
    private final Semaphore slots = new Semaphore(4);
    public PracticeController(Judge0Client judge){this.judge=judge;}
    public record RunRequest(@NotBlank @Size(max=30) String language, @NotBlank @Size(max=50000) String source, @NotNull @Size(max=10000) String stdin){}
    public record RunResult(String output, String error, String status){}
    @GetMapping("/capabilities")
    public Map<String,Object> capabilities(){return Map.of("configured",judge.configured(),"languages",NATIVE.stream().filter(judge::supports).toList());}
    @PostMapping("/run")
    public RunResult run(@Valid @RequestBody RunRequest body){
        if(!NATIVE.contains(body.language()) || !judge.supports(body.language()))throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"지원하지 않는 컴파일 언어입니다.");
        if(!judge.configured())throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"격리된 컴파일 서버가 연결되지 않았습니다. 운영자가 JUDGE0_URL을 설정해야 합니다.");
        if(!slots.tryAcquire())throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,"실행 중인 작업이 많습니다. 잠시 후 다시 실행하세요.");
        try {
            var result=judge.run(body.source(),body.language(),body.stdin());
            int code=result.path("status").path("id").asInt();
            String error=result.path("compile_output").asText("") + result.path("stderr").asText("");
            if(code!=3 && error.isBlank())error="격리 실행 실패: " + result.path("status").path("description").asText("상태 " + code);
            return new RunResult(limit(result.path("stdout").asText("")),limit(error),code==3?"EXECUTED":code==6?"COMPILE_ERROR":code==5?"TIME_LIMIT":"RUNTIME_ERROR");
        } catch(InterruptedException error){
            Thread.currentThread().interrupt();
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"실행이 중단되었습니다.");
        } catch(Exception error){
            org.slf4j.LoggerFactory.getLogger(PracticeController.class).error("격리 연습 실행 실패",error);
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,"컴파일 서버의 응답을 받지 못했습니다. 연결 상태를 확인하세요.");
        } finally {slots.release();}
    }
    private static String limit(String value){return value.substring(0,Math.min(30000,value.length()));}
}
