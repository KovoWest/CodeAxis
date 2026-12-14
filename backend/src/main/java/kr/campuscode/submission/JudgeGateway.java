/**
 * 역할: 채점 처리와 외부 실행 서비스 구현을 분리하는 계약이다.
 * 수정 위치: 다른 격리 채점 서비스로 바꿀 때 이 계약을 구현한다. 테스트에서는 가짜 구현을 주입한다.
 * 연결 흐름: JudgeWorker → evaluate → Verdict
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
package kr.campuscode.submission;
// 실제 구현은 별도 격리된 Judge0 작업 큐만 호출해야 한다. 웹 서버에서 코드를 실행하지 않는다.
public interface JudgeGateway {
    record Verdict(String status,String message,int runtimeMs,int memoryKb) {}
    Verdict evaluate(String source,String language,String stdin,String expected) throws Exception;
}
