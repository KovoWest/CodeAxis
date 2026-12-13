package kr.campuscode.auth;

import org.springframework.context.annotation.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {
    @Bean PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(12); }
    @Bean SecurityFilterChain security(HttpSecurity http, RequestLimitFilter limit) throws Exception {
        // CSRF는 세션에 저장하며 SPA가 /auth/csrf에서 받은 헤더로 제출한다.
        return http.authorizeHttpRequests(a->a
            .requestMatchers("/api/v1/auth/csrf","/api/v1/auth/register","/api/v1/auth/login","/api/v1/health","/api/v1/problems/**","/error").permitAll()
            .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")
            .requestMatchers("/api/v1/instructor/**").hasAnyRole("INSTRUCTOR","ADMIN")
            .anyRequest().authenticated())
            .formLogin(f->f.loginProcessingUrl("/api/v1/auth/login")
                .successHandler((req,res,auth)->{res.setStatus(200);res.setContentType("application/json");res.getWriter().write("{\"authenticated\":true}");})
                .failureHandler((req,res,e)->res.sendError(401)))
            .logout(l->l.logoutUrl("/api/v1/auth/logout").invalidateHttpSession(true).deleteCookies("JSESSIONID")
                .logoutSuccessHandler((req,res,auth)->res.setStatus(204)))
            .exceptionHandling(e->e.authenticationEntryPoint((req,res,ex)->res.sendError(401))
                .accessDeniedHandler((req,res,ex)->res.sendError(403)))
            .addFilterBefore(limit, UsernamePasswordAuthenticationFilter.class).build();
    }
}
