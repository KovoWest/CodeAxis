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
    public Profile profile(String email) {
        return db.query("SELECT id,email,display_name,role FROM app_users WHERE email=?",
            (rs,n)->new Profile(rs.getLong(1),rs.getString(2),rs.getString(3),rs.getString(4)),normalize(email))
            .stream().findFirst().orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }
    public static String normalize(String email) { return email.trim().toLowerCase(Locale.ROOT); }
    @Override public UserDetails loadUserByUsername(String email) {
        return db.query("SELECT email,password_hash,role FROM app_users WHERE email=?", (rs,n)->
            User.withUsername(rs.getString(1)).password(rs.getString(2)).roles(rs.getString(3)).build(), normalize(email))
            .stream().findFirst().orElseThrow(()->new UsernameNotFoundException("로그인 정보를 확인해 주세요."));
    }
}
