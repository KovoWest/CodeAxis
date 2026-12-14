/**
 * 역할: 실제 사용자 코드 실행 없이 가짜 HTTP 서버로 Judge0 어댑터를 검증한다.
 * 수정 위치: 자원 제한 요청·출력 비교 규칙을 바꿀 때 여기의 기대값도 검토한다.
 * 연결 흐름: 가짜 Judge0 응답 → HTTP 어댑터 → Verdict
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
package kr.campuscode.submission;
import com.sun.net.httpserver.HttpServer;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicReference;
import static org.junit.jupiter.api.Assertions.*;
class Judge0ClientTest {
 @Test void externalAdapterAppliesLimitsAndComparesOutput() throws Exception {
  var mapper=new ObjectMapper();var body=new AtomicReference<String>();var server=HttpServer.create(new InetSocketAddress("127.0.0.1",0),0);
  server.createContext("/submissions",ex->{String result;if(ex.getRequestMethod().equals("POST")){body.set(new String(ex.getRequestBody().readAllBytes(),StandardCharsets.UTF_8));result="{\"token\":\"test-token\"}";}else result="{\"status\":{\"id\":3},\"stdout\":\"0 1\\n\",\"time\":\"0.01\",\"memory\":1000}";byte[] bytes=result.getBytes(StandardCharsets.UTF_8);ex.sendResponseHeaders(200,bytes.length);ex.getResponseBody().write(bytes);ex.close();});server.start();
  try{var client=new Judge0Client(mapper,"http://127.0.0.1:"+server.getAddress().getPort(),"","Python=71");assertEquals("ACCEPTED",client.evaluate("print(0,1)","Python","","0 1").status());var payload=mapper.readTree(body.get());assertFalse(payload.path("enable_network").asBoolean());assertEquals(2,payload.path("cpu_time_limit").asInt());assertEquals(262144,payload.path("memory_limit").asInt());assertEquals("WRONG_ANSWER",client.evaluate("x","Python","","different").status());}finally{server.stop(0);}
 }
 @Test void outputNormalizationPreservesLeadingAndInternalWhitespace(){assertEquals("  x",Judge0Client.normalize("  x  \r\n"));assertNotEquals(Judge0Client.normalize("a b"),Judge0Client.normalize("ab"));}
}
