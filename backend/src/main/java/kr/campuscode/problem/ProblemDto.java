/**
 * 역할: 공개 문제 응답과 공유 JSON 카탈로그의 필드 계약이다.
 * 수정 위치: 필드 변경 시 shared/problems.json 생성기와 프론트 Problem 타입을 함께 맞춘다. 비공개 케이스는 포함하지 않는다.
 * 연결 흐름: 카탈로그 JSON → 이 DTO → 문제 REST 응답
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
package kr.campuscode.problem;
import java.util.List;
import java.util.Map;
public record ProblemDto(long id, String title, String difficulty, String type,
                         String tag, int rate, List<String> languages, boolean solved,
                         String statement, String inputFormat, String outputFormat,
                         List<String> constraints, List<Map<String,String>> examples,
                         String contract, Map<String,String> starters, String execution, String subject) {}
