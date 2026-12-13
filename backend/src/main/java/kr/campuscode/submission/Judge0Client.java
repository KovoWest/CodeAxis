package kr.campuscode.submission;

import java.net.URI;
import java.net.http.*;
import java.time.Duration;
import java.util.*;
import com.fasterxml.jackson.databind.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class Judge0Client implements JudgeGateway {
    private final HttpClient http=HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();
    private final ObjectMapper mapper;private final String base,secret;private final Map<String,Integer> languages=new HashMap<>();
    public Judge0Client(ObjectMapper mapper,@Value("${campuscode.judge.url}")String base,@Value("${campuscode.judge.token}")String secret,@Value("${campuscode.judge.languages}")String mapping){this.mapper=mapper;this.base=base;this.secret=secret;for(String pair:mapping.split(",")){String[] p=pair.split("=");languages.put(p[0],Integer.valueOf(p[1]));}}
    private JsonNode request(String path,String body) throws Exception {
        URI uri=URI.create(base+path);
        if(!List.of("http","https").contains(uri.getScheme())||uri.getHost()==null)throw new IllegalStateException("Judge0 내부 주소를 설정하세요.");
        var builder=HttpRequest.newBuilder(uri).timeout(Duration.ofSeconds(10)).header("Content-Type","application/json");
        if(!secret.isBlank())builder.header("X-Auth-Token",secret);
        if(body==null)builder.GET();else builder.POST(HttpRequest.BodyPublishers.ofString(body));
        var response=http.send(builder.build(),HttpResponse.BodyHandlers.ofString());
        if(response.statusCode()<200||response.statusCode()>299)throw new IllegalStateException("Judge0 응답 오류");
        if(response.body().length()>1000000)throw new IllegalStateException("Judge0 출력 크기 초과");
        return mapper.readTree(response.body());
    }
    public Verdict evaluate(String source,String language,String stdin,String expected) throws Exception {
        Integer languageId=languages.get(language);if(languageId==null)throw new IllegalArgumentException("Judge0 언어 매핑이 없습니다.");
        // 사용자에게 자원 제한·네트워크·컴파일 옵션을 지정하게 하지 않는다.
        String body=mapper.writeValueAsString(Map.of("source_code",source,"language_id",languageId,"stdin",stdin,"cpu_time_limit",2,"wall_time_limit",5,"memory_limit",262144,"max_file_size",1024,"enable_network",false,"max_processes_and_or_threads",32));
        String token=request("/submissions?base64_encoded=false&wait=false",body).path("token").asText();
        if(!token.matches("[a-zA-Z0-9-]{1,100}"))throw new IllegalStateException("유효하지 않은 작업 토큰");
        for(int attempt=0;attempt<30;attempt++){
            JsonNode result=request("/submissions/"+token+"?base64_encoded=false&fields=status,stdout,time,memory",null);
            int status=result.path("status").path("id").asInt();
            if(status>2){
                if(status!=3)return new Verdict(status==6?"COMPILE_ERROR":status==5?"TIME_LIMIT":"RUNTIME_ERROR","격리 환경 실행 실패 (Judge0 상태 "+status+")",0,0);
                boolean accepted=normalize(result.path("stdout").asText("")).equals(normalize(expected));
                return new Verdict(accepted?"ACCEPTED":"WRONG_ANSWER",accepted?"모든 테스트 통과":"출력이 예상 결과와 다릅니다.",(int)(result.path("time").asDouble()*1000),result.path("memory").asInt());
            }
            Thread.sleep(300);
        }
        throw new IllegalStateException("채점 결과 조회 시간 초과");
    }
    static String normalize(String text){return text.replace("\r\n","\n").replaceAll("[ \\t]+(?=\\n|$)","").stripTrailing();}
}
