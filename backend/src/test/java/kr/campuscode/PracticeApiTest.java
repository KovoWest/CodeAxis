/**
 * 역할: 자유 컴파일 API의 인증·CSRF·입력 검증·미연결 상태를 검증한다.
 * 연결 흐름: MockMvc 요청 → 보안 필터 → PracticeController. 실제 코드는 실행하지 않는다.
 */
package kr.campuscode;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
@SpringBootTest @AutoConfigureMockMvc @ActiveProfiles("test")
class PracticeApiTest {
 @Autowired MockMvc mvc;
 private static final String BODY="{\"language\":\"Java\",\"source\":\"class Main {}\",\"stdin\":\"\"}";
 @Test void capabilitiesArePublicAndDoNotExposeSecrets() throws Exception {
  mvc.perform(get("/api/v1/practice/capabilities")).andExpect(status().isOk()).andExpect(jsonPath("$.configured").value(false)).andExpect(jsonPath("$.url").doesNotExist());
 }
 @Test void nativeExecutionRequiresAuthenticationAndCsrf() throws Exception {
  mvc.perform(post("/api/v1/practice/run").with(csrf()).contentType("application/json").content(BODY)).andExpect(status().isUnauthorized());
  mvc.perform(post("/api/v1/practice/run").with(user("student")).contentType("application/json").content(BODY)).andExpect(status().isForbidden());
 }
 @Test void missingCompilerIsAnExplicitFailure() throws Exception {
  mvc.perform(post("/api/v1/practice/run").with(user("student")).with(csrf()).contentType("application/json").content(BODY)).andExpect(status().isServiceUnavailable()).andExpect(jsonPath("$.message").exists());
 }
 @Test void blankCodeIsRejected() throws Exception {
  mvc.perform(post("/api/v1/practice/run").with(user("student")).with(csrf()).contentType("application/json").content("{\"language\":\"Java\",\"source\":\" \",\"stdin\":\"\"}")).andExpect(status().isBadRequest());
 }
}
