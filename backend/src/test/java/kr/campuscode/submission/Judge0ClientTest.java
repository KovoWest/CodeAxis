/** Judge0 프로토콜·자원 제한·한글 전송·오류 분류를 가짜 HTTP 서버로 검증한다. 실제 실행 검증과 구분한다. */
package kr.campuscode.submission;

import com.sun.net.httpserver.HttpServer;
import com.fasterxml.jackson.databind.*;
import org.junit.jupiter.api.Test;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;

class Judge0ClientTest {
    static class Stub implements AutoCloseable {
        final ObjectMapper mapper = new ObjectMapper();
        final HttpServer server;
        JsonNode submitted;
        String output="0 1\n", diagnostic="main.py: error", token="test-token";
        int status=3;
        boolean network=false;
        Stub() throws Exception {
            server=HttpServer.create(new InetSocketAddress("127.0.0.1",0),0);
            server.createContext("/", exchange -> {
                String response;
                if(exchange.getRequestURI().getPath().equals("/config_info")) response="{\"enable_network\":"+network+",\"allow_enable_network\":false,\"max_cpu_time_limit\":2,\"max_wall_time_limit\":5,\"max_memory_limit\":262144}";
                else if(exchange.getRequestURI().getPath().equals("/languages")) response="[{\"id\":71,\"name\":\"Python (3.8.1)\"}]";
                else if(exchange.getRequestMethod().equals("POST")) {
                    submitted=mapper.readTree(exchange.getRequestBody());
                    response=mapper.writeValueAsString(Map.of("token",token));
                } else {
                    assertTrue(exchange.getRequestURI().getQuery().contains("base64_encoded=true"));
                    response=mapper.writeValueAsString(Map.of("status",Map.of("id",status),"stdout",encode(output),"compile_output",encode(diagnostic),"time","0.012","memory",14000));
                }
                byte[] bytes=response.getBytes(StandardCharsets.UTF_8);
                exchange.sendResponseHeaders(200,bytes.length);exchange.getResponseBody().write(bytes);exchange.close();
            });
            server.start();
        }
        Judge0Client client(){return new Judge0Client(mapper,"http://127.0.0.1:"+server.getAddress().getPort(),"","Python=71");}
        public void close(){server.stop(0);}
        // 실제 Ruby Base64.encode64와 같이 응답에 줄바꿈을 포함시켜 프로토콜 회귀를 막는다.
        static String encode(String text){return Base64.getMimeEncoder(60,new byte[]{13,10}).encodeToString(text.getBytes(StandardCharsets.UTF_8))+"\n";}
    }

    @Test void appliesLimitsAndPreservesUnicode() throws Exception {
        try(var stub=new Stub()) {
            var client=stub.client();stub.output="안녕하세요\n";
            assertEquals(stub.output,client.run("print('안녕하세요')","Python","한글 입력").path("stdout").asText());
            assertEquals("print('안녕하세요')",new String(Base64.getDecoder().decode(stub.submitted.path("source_code").asText()),StandardCharsets.UTF_8));
            assertFalse(stub.submitted.path("enable_network").asBoolean());
            assertEquals(2,stub.submitted.path("cpu_time_limit").asInt());
            assertEquals(5,stub.submitted.path("wall_time_limit").asInt());
            assertEquals(262144,stub.submitted.path("memory_limit").asInt());
            assertEquals(1,stub.submitted.path("max_processes_and_or_threads").asInt());
        }
    }
    @Test void distinguishesVerdictsAndInfrastructureErrors() throws Exception {
        try(var stub=new Stub()) {
            var client=stub.client();
            assertEquals("ACCEPTED",client.evaluate("source","Python","input","0 1").status());
            assertEquals("WRONG_ANSWER",client.evaluate("source","Python","input","different").status());
            stub.status=5;assertEquals("TIME_LIMIT",client.evaluate("source","Python","input","").status());
            stub.status=6;assertTrue(client.evaluate("source","Python","input","").message().contains("main.py"));
            stub.status=11;assertEquals("RUNTIME_ERROR",client.evaluate("source","Python","input","").status());
            stub.status=13;assertThrows(IllegalStateException.class,()->client.evaluate("source","Python","input",""));
        }
    }
    @Test void readinessRejectsNetworkOrMissingLanguage() throws Exception {
        try(var stub=new Stub()) {
            assertTrue(stub.client().ready(List.of("Python")));
            stub.network=true;assertFalse(stub.client().ready(List.of("Python")));
            stub.network=false;assertFalse(stub.client().ready(List.of("Java")));
        }
    }
    @Test void rejectsInvalidTokensAndAddresses() throws Exception {
        try(var stub=new Stub()) {stub.token="bad/token";assertThrows(IllegalStateException.class,()->stub.client().run("source","Python",""));}
        assertThrows(IllegalArgumentException.class,()->new Judge0Client(new ObjectMapper(),"http://user:secret@localhost","","Python=71"));
    }
    @Test void outputNormalizationPreservesLeadingAndInternalWhitespace() {
        assertEquals("  x",Judge0Client.normalize("  x  \r\n"));
        assertNotEquals(Judge0Client.normalize("a b"),Judge0Client.normalize("ab"));
    }
}
