/**
 * 역할: 향후 도메인 확장용 문제 분류 enum이다.
 * 수정 위치: 실제 공개 카탈로그는 한국어 type 문자열을 쓰므로 이 enum만 바꿔도 화면 분류가 바뀌지는 않는다.
 * 연결 흐름: 도메인 확장 정의. 현재 문제 DTO/JSON과 별개임을 주의한다.
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
package kr.campuscode.domain;
public enum ProblemType { ALGORITHM, WEB, DATABASE, EMBEDDED }
