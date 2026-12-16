/**
 * 역할: 격리된 Judge0에 작업을 보내고 결과를 조회하는 HTTP 어댑터다.
 * 수정 위치: 외부 URL·언어 ID는 환경변수, 제한·결과 변환은 여기. 웹 서버에서 사용자 코드를 직접 실행하지 않는다.
 * 연결 흐름: 소스/테스트 입력 → 내부 Judge0 REST → 상태/출력 비교 → Verdict
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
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
    // 내부 Judge0로만 HTTP 요청한다. 사용자 입력 URL·명령어·로컬 프로세스를 실행하는 방식으로 바꾸지 않는다.
    private JsonNode request(String path,String body) throws Exception {
        return request(path,body,Duration.ofSeconds(10));
    }
    private JsonNode request(String path,String body,Duration timeout) throws Exception {
        URI uri=URI.create(base+path);
        if(!List.of("http","https").contains(uri.getScheme())||uri.getHost()==null)throw new IllegalStateException("Judge0 내부 주소를 설정하세요.");
        var builder=HttpRequest.newBuilder(uri).timeout(timeout).header("Content-Type","application/json");
        if(!secret.isBlank())builder.header("X-Auth-Token",secret);
        if(body==null)builder.GET();else builder.POST(HttpRequest.BodyPublishers.ofString(body));
        var response=http.send(builder.build(),HttpResponse.BodyHandlers.ofString());
        if(response.statusCode()<200||response.statusCode()>299)throw new IllegalStateException("Judge0 응답 오류");
        if(response.body().length()>1000000)throw new IllegalStateException("Judge0 출력 크기 초과");
        return mapper.readTree(response.body());
    }
    // 언어 이름은 운영자가 설정한 Judge0 ID로 변환한다. 실제 서버의 지원 언어 목록과 맞아야 한다.
    public Verdict evaluate(String source,String language,String stdin,String expected) throws Exception {
        JsonNode result=run(source,language,stdin);
        int status=result.path("status").path("id").asInt();
        if(status!=3)return new Verdict(status==6?"COMPILE_ERROR":status==5?"TIME_LIMIT":"RUNTIME_ERROR","격리 환경 실행 실패 (Judge0 상태 "+status+")",0,0);
        boolean accepted=normalize(result.path("stdout").asText("")).equals(normalize(expected));
        return new Verdict(accepted?"ACCEPTED":"WRONG_ANSWER",accepted?"모든 테스트 통과":"출력이 예상 결과와 다릅니다.",(int)(result.path("time").asDouble()*1000),result.path("memory").asInt());
    }
    public boolean configured(){return !base.isBlank();}
    public boolean supports(String language){return languages.containsKey(language);}
    // 자유 실행은 정답을 판정하지 않고 실제 출력·컴파일 오류를 호출자에게 전달한다.
    public JsonNode run(String source,String language,String stdin) throws Exception {
        long deadline=System.nanoTime()+Duration.ofSeconds(45).toNanos();
        Integer languageId=languages.get(language);if(languageId==null)throw new IllegalArgumentException("Judge0 언어 매핑이 없습니다.");
        // 사용자에게 자원 제한·네트워크·컴파일 옵션을 지정하게 하지 않는다.
        String body=mapper.writeValueAsString(Map.of("source_code",source,"language_id",languageId,"stdin",stdin,"cpu_time_limit",2,"wall_time_limit",5,"memory_limit",262144,"max_file_size",1024,"enable_network",false,"max_processes_and_or_threads",32));
        String token=limitedRequest("/submissions?base64_encoded=false&wait=false",body,deadline).path("token").asText();
        if(!token.matches("[a-zA-Z0-9-]{1,100}"))throw new IllegalStateException("유효하지 않은 작업 토큰");
        // Judge0의 대기/실행 상태만 제한 횟수만큼 조회한다. 이 반복은 사용자 프로그램을 로컬 실행하지 않는다.
        for(int attempt=0;attempt<30;attempt++){
            JsonNode result=limitedRequest("/submissions/"+token+"?base64_encoded=false&fields=status,stdout,stderr,compile_output,time,memory",null,deadline);
            int status=result.path("status").path("id").asInt();
            if(status>2){
                return result;
            }
            Thread.sleep(300);
        }
        throw new IllegalStateException("채점 결과 조회 시간 초과");
    }
    // 개별 요청이 느려도 전체 작업의 45초 제한을 넘겨 서버 스레드를 점유하지 않게 한다.
    private JsonNode limitedRequest(String path,String body,long deadline) throws Exception {
        long remaining=deadline-System.nanoTime();
        if(remaining<=0)throw new java.net.http.HttpTimeoutException("격리 실행 대기 시간 초과");
        return request(path,body,Duration.ofNanos(Math.min(remaining,Duration.ofSeconds(10).toNanos())));
    }
    // 문자 사이/앞 공백은 유지하고 CRLF·줄 끝 공백·마지막 줄바꿈만 정리한다. 지나친 정규화는 오답을 정답으로 만들 수 있다.
    static String normalize(String text){return text.replace("\r\n","\n").replaceAll("[ \\t]+(?=\\n|$)","").stripTrailing();}
}
