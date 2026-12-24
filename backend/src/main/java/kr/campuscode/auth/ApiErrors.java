/**
 * 역할: 입력 검증 오류를 화면이 이해할 수 있는 공통 400 응답으로 바꾼다.
 * 수정 위치: 검증 실패의 사용자 안내 형식은 여기. 원문 비밀번호나 내부 예외를 응답에 노출하지 않는다.
 * 연결 흐름: @Valid 실패 → 이 예외 처리기 → JSON message
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
package kr.campuscode.auth;
import java.util.Map;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
@RestControllerAdvice
public class ApiErrors {
    // 도메인에서 지정한 상태 코드와 안내를 JSON으로 전달한다.
    @ExceptionHandler(org.springframework.web.server.ResponseStatusException.class)
    org.springframework.http.ResponseEntity<Map<String,String>> status(org.springframework.web.server.ResponseStatusException error) {
        return org.springframework.http.ResponseEntity.status(error.getStatusCode())
            .body(Map.of("message", error.getReason() == null ? "요청을 처리할 수 없습니다." : error.getReason()));
    }
    @ExceptionHandler({org.springframework.http.converter.HttpMessageNotReadableException.class,
        org.springframework.web.method.annotation.MethodArgumentTypeMismatchException.class})
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    Map<String,String> malformed(){return Map.of("message","요청 형식과 입력값을 확인해 주세요.");}
    @ExceptionHandler(org.springframework.dao.DataAccessException.class)
    @ResponseStatus(HttpStatus.SERVICE_UNAVAILABLE)
    Map<String,String> database(org.springframework.dao.DataAccessException error){
        // JDBC 예외 본문에는 저장하려던 비공개 테스트·코드가 들어갈 수 있어 분류명만 남긴다.
        org.slf4j.LoggerFactory.getLogger(ApiErrors.class).error("데이터베이스 요청 처리 실패 type={}", error.getClass().getSimpleName());
        return Map.of("message","데이터 저장소에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.");
    }
    @ExceptionHandler(MethodArgumentNotValidException.class) @ResponseStatus(HttpStatus.BAD_REQUEST)
    Map<String,String> invalid(){return Map.of("message","입력값의 형식과 길이를 확인해 주세요.");}
}
