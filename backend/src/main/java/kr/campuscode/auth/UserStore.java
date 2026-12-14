/**
 * 역할: 이메일로 계정과 암호화된 인증 정보를 조회한다.
 * 수정 위치: 회원 조회 SQL·프로필 응답은 여기, 가입은 AuthController, 권한 정책은 SecurityConfig에서 수정한다.
 * 연결 흐름: Spring 인증 또는 Controller → app_users 조회 → UserDetails/Profile
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
package kr.campuscode.auth;

import java.util.Locale;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@Service
public class UserStore implements UserDetailsService {
    private final JdbcTemplate db;
    public UserStore(JdbcTemplate db) { this.db = db; }
    public record Profile(long id, String email, String displayName, String role) {}
    // 개인 데이터 API가 사용할 사용자 ID를 세션 이메일에서 조회한다. 클라이언트가 보낸 userId를 신뢰하지 않는다.
    public Profile profile(String email) {
        return db.query("SELECT id,email,display_name,role FROM app_users WHERE email=?",
            (rs,n)->new Profile(rs.getLong(1),rs.getString(2),rs.getString(3),rs.getString(4)),normalize(email))
            .stream().findFirst().orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }
    public static String normalize(String email) { return email.trim().toLowerCase(Locale.ROOT); }
    // Spring Security가 로그인할 때 호출한다. 저장된 해시는 PasswordEncoder가 입력 암호와 비교한다.
    @Override public UserDetails loadUserByUsername(String email) {
        return db.query("SELECT email,password_hash,role FROM app_users WHERE email=?", (rs,n)->
            User.withUsername(rs.getString(1)).password(rs.getString(2)).roles(rs.getString(3)).build(), normalize(email))
            .stream().findFirst().orElseThrow(()->new UsernameNotFoundException("로그인 정보를 확인해 주세요."));
    }
}
