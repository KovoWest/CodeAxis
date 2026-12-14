/**
 * 역할: 클라이언트가 제출할 수 있는 문제 ID·언어·코드와 길이 검증 계약이다.
 * 수정 위치: 입력 길이·필드는 여기. 사용자 ID·채점 제한·Judge0 주소를 클라이언트 입력으로 추가하지 않는다.
 * 연결 흐름: 제출 JSON → @Valid → SubmissionController
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
package kr.campuscode.submission;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
public record SubmissionRequest(@Positive long problemId, @NotBlank String language,
    @NotBlank @Size(max = 100000) String source) {}
