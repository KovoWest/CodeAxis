/**
 * 역할: 연결된 격리 컴파일러의 stdout·컴파일 오류가 자유 실행 응답에 보존되는지 검증한다.
 * 연결 흐름: 가짜 Judge0 응답 → PracticeController → 실제 출력 DTO. 로컬 코드 실행은 하지 않는다.
 */
package kr.campuscode.submission;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import static org.mockito.Mockito.*;
import static org.junit.jupiter.api.Assertions.*;
class PracticeControllerTest {
 @Test void forwardsOutputWithoutInventingAGrade() throws Exception {
  var judge=mock(Judge0Client.class);
  when(judge.configured()).thenReturn(true);when(judge.supports("Java")).thenReturn(true);
  when(judge.run("code","Java","input")).thenReturn(new ObjectMapper().readTree("{\"status\":{\"id\":3},\"stdout\":\"Hello, Java!\\n\",\"stderr\":null,\"compile_output\":null}"));
  var result=new PracticeController(judge).run(new PracticeController.RunRequest("Java","code","input"));
  assertEquals("EXECUTED",result.status());assertEquals("Hello, Java!\n",result.output());assertEquals("",result.error());
 }
 @Test void exposesCompilerDiagnostics() throws Exception {
  var judge=mock(Judge0Client.class);
  when(judge.configured()).thenReturn(true);when(judge.supports("C")).thenReturn(true);
  when(judge.run("broken","C","")).thenReturn(new ObjectMapper().readTree("{\"status\":{\"id\":6},\"compile_output\":\"main.c: error: expected semicolon\"}"));
  var result=new PracticeController(judge).run(new PracticeController.RunRequest("C","broken",""));
  assertEquals("COMPILE_ERROR",result.status());assertTrue(result.error().contains("expected semicolon"));
 }
}
