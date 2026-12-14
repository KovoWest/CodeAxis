/**
 * 역할: 문제를 어디서 읽을지 분리하는 저장소 계약이다.
 * 수정 위치: DB 기반 문제 관리로 바꿀 때 새 구현을 만들고 서비스 계약은 유지한다.
 * 연결 흐름: ProblemService → 이 인터페이스 → 현재 CatalogProblemRepository
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
package kr.campuscode.problem;
import java.util.List;
public interface ProblemRepository { List<ProblemDto> findAll(); }
