package kr.campuscode.submission;
// 실제 구현은 별도 격리된 Judge0 작업 큐만 호출해야 한다. 웹 서버에서 코드를 실행하지 않는다.
public interface JudgeGateway {
    record Verdict(String status,String message,int runtimeMs,int memoryKb) {}
    Verdict evaluate(String source,String language,String stdin,String expected) throws Exception;
}
