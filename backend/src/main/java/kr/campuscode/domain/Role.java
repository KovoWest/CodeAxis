/**
 * 역할: 학생·교수자·관리자 역할을 정의한다.
 * 수정 위치: 역할 추가 시 SecurityConfig, DB 저장 값, 프론트 Role 타입도 함께 맞춘다.
 * 연결 흐름: DB role → Spring 권한 ROLE_ 접두사 → 보호 API
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
package kr.campuscode.domain;
public enum Role { STUDENT, INSTRUCTOR, ADMIN }
