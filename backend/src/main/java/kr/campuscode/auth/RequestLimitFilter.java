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
        if(req.getMethod().equals("POST") && (req.getRequestURI().contains("/auth/") || req.getRequestURI().endsWith("/submissions"))) {
            long minute=System.currentTimeMillis()/60000;
            if(windows.size()>10000)windows.entrySet().removeIf(e->e.getValue().minute()<minute);
            String key=req.getRemoteAddr()+":"+req.getRequestURI();
            Window value=windows.compute(key,(k,w)->w==null||w.minute()!=minute?new Window(minute,1):new Window(minute,w.count()+1));
            if(value.count()>20){res.setHeader("Retry-After","60");res.sendError(429);return;}
        }
        chain.doFilter(req,res);
    }
}
