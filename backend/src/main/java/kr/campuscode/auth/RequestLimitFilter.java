/**
 * 역할: 가입·로그인·제출 POST의 과도한 요청을 분당 제한한다.
 * 수정 위치: count 제한과 시간 창은 여기, Nginx의 별도 제한은 frontend/nginx.conf에서 수정한다.
 * 연결 흐름: 원격 주소+경로별 카운트 → 초과 시 429. 단일 JVM 메모리 기준이다.
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
package kr.campuscode.auth;

import java.io.IOException;
import java.util.concurrent.ConcurrentHashMap;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
@Component
public class RequestLimitFilter extends OncePerRequestFilter {
    private record Window(long minute, int count) {}
    private final ConcurrentHashMap<String,Window> windows=new ConcurrentHashMap<>();
    @Override protected void doFilterInternal(HttpServletRequest req,HttpServletResponse res,FilterChain chain) throws ServletException,IOException {
        // 인증·제출·문의의 POST를 제한한다. 조회 요청은 이 분기에서 차단하지 않는다.
        if(req.getMethod().equals("POST") && (req.getRequestURI().contains("/auth/") || req.getRequestURI().endsWith("/submissions") || req.getRequestURI().equals("/api/v1/practice/run") || req.getRequestURI().equals("/api/v1/support/inquiries"))) {
            // 고정된 1분 창과 경로별 원격 주소를 기준으로 센다. 여러 서버로 확장하면 분산 저장소가 필요하다.
            long minute=System.currentTimeMillis()/60000;
            if(windows.size()>10000)windows.entrySet().removeIf(e->e.getValue().minute()<minute);
            String key=req.getRemoteAddr()+":"+req.getRequestURI();
            Window value=windows.compute(key,(k,w)->w==null||w.minute()!=minute?new Window(minute,1):new Window(minute,w.count()+1));
            // 분당 허용 횟수와 Retry-After를 함께 검토한다. 프록시 뒤에서는 원격 주소 처리 정책도 확인한다.
            boolean inquiry = req.getRequestURI().equals("/api/v1/support/inquiries");
            // 프록시를 공유하는 이용자가 모두 5회 제한을 공유하지 않도록 문의는 세션별 제한을 추가한다.
            int maximum = inquiry ? 60 : 20;
            if(value.count()>maximum){res.setHeader("Retry-After","60");res.sendError(429);return;}
            if (inquiry) {
                String sessionKey = "inquiry-session:" + req.getSession().getId();
                Window sessionValue = windows.compute(sessionKey, (k,w) -> w == null || w.minute() != minute ? new Window(minute,1) : new Window(minute,w.count()+1));
                if(sessionValue.count()>5){res.setHeader("Retry-After","60");res.sendError(429);return;}
            }
        }
        chain.doFilter(req,res);
    }
}
