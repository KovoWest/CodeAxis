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
    @ExceptionHandler(MethodArgumentNotValidException.class) @ResponseStatus(HttpStatus.BAD_REQUEST)
    Map<String,String> invalid(){return Map.of("message","입력값의 형식과 길이를 확인해 주세요.");}
}
