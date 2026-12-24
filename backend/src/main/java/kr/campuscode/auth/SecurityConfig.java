/**
 * 역할: 공개 API·로그인·로그아웃·역할·세션·비밀번호 해싱 정책을 설정한다.
 * 수정 위치: API 공개 범위와 권한은 requestMatchers, 로그인 경로는 formLogin, 비밀번호 강도는 PasswordEncoder에서 수정한다.
 * 연결 흐름: 요청 → CSRF/보안 필터 → 인증·역할 검사 → Controller
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
package kr.campuscode.auth;

import org.springframework.context.annotation.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {
    // BCrypt 작업 강도. 기존 해시 호환성·서버 비용을 확인한 뒤 조정한다.
    @Bean PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(12); }
    @Bean SecurityFilterChain security(HttpSecurity http, RequestLimitFilter limit) throws Exception {
        // CSRF는 세션에 저장하며 SPA가 /auth/csrf에서 받은 헤더로 제출한다.
        // 아래 순서: 공개 API → 관리자 전용 → 교수자/관리자 → 나머지 로그인 필수. 새 API의 공개 범위를 먼저 결정한다.
        return http.authorizeHttpRequests(a->a
            .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/v1/support/inquiries").permitAll()
            .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/v1/practice/capabilities").permitAll()
            .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/v1/submissions/capabilities").permitAll()
            .requestMatchers(org.springframework.http.HttpMethod.POST, "/api/v1/support/inquiries").permitAll()
            .requestMatchers("/api/v1/auth/csrf","/api/v1/auth/register","/api/v1/auth/login","/api/v1/health","/api/v1/problems/**","/error").permitAll()
            .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")
            .requestMatchers("/api/v1/instructor/**").hasAnyRole("INSTRUCTOR","ADMIN")
            .requestMatchers("/api/v1/management/**").hasAnyRole("INSTRUCTOR","ADMIN")
            .anyRequest().authenticated())
            // 실제 로그인 처리는 Controller가 아니라 이 필터가 username/password 폼을 받아 수행한다.
            .formLogin(f->f.loginProcessingUrl("/api/v1/auth/login")
                .successHandler((req,res,auth)->{res.setStatus(200);res.setContentType("application/json");res.getWriter().write("{\"authenticated\":true}");})
                .failureHandler((req,res,e)->res.sendError(401)))
            // 로그아웃은 CSRF 보호된 POST이며 세션과 세션 쿠키를 무효화한다.
            .logout(l->l.logoutUrl("/api/v1/auth/logout").invalidateHttpSession(true).deleteCookies("JSESSIONID")
                .logoutSuccessHandler((req,res,auth)->res.setStatus(204)))
            // 비로그인은 401, 권한 부족은 403으로 반환해 프론트가 상황을 구분하도록 한다.
            .exceptionHandling(e->e.authenticationEntryPoint((req,res,ex)->res.sendError(401))
                // CSRF 필터에서 거부되어 아직 저장 로직이 실행되지 않은 경우만 안전한 재발급 표식을 보낸다.
                .accessDeniedHandler((req,res,ex)->{
                    if (ex instanceof org.springframework.security.web.csrf.CsrfException) res.setHeader("X-CodeAxis-CSRF", "invalid");
                    res.sendError(403);
                }))
            .addFilterBefore(limit, UsernamePasswordAuthenticationFilter.class).build();
    }
}
