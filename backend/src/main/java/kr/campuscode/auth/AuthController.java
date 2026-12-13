package kr.campuscode.auth;

import java.security.Principal;
import java.util.Map;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1")
public class AuthController {
    private final UserStore users; private final JdbcTemplate db; private final PasswordEncoder encoder;
    public AuthController(UserStore users,JdbcTemplate db,PasswordEncoder encoder){this.users=users;this.db=db;this.encoder=encoder;}
    public record Register(@NotBlank @Email @Size(max=254) String email,@NotBlank @Size(min=12,max=72) String password,@NotBlank @Size(max=30) String displayName) {}
    @GetMapping("/auth/csrf") Map<String,String> csrf(CsrfToken token){return Map.of("token",token.getToken(),"headerName",token.getHeaderName());}
    @PostMapping("/auth/register") @ResponseStatus(HttpStatus.CREATED)
    Map<String,String> register(@Valid @RequestBody Register body){
        if(body.password().getBytes(java.nio.charset.StandardCharsets.UTF_8).length>72)throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"비밀번호는 UTF-8 기준 72바이트 이하여야 합니다.");
        try {db.update("INSERT INTO app_users(email,password_hash,display_name,role) VALUES(?,?,?,'STUDENT')",UserStore.normalize(body.email()),encoder.encode(body.password()),body.displayName().trim());}
        catch(DuplicateKeyException e){throw new ResponseStatusException(HttpStatus.CONFLICT,"이미 등록된 이메일입니다.");}
        return Map.of("message","회원가입이 완료되었습니다. 로그인해 주세요.");
    }
    @GetMapping("/auth/me") UserStore.Profile me(Principal principal){return users.profile(principal.getName());}
    @GetMapping("/admin/overview") Map<String,Object> admin(){return Map.of("users",db.queryForObject("SELECT COUNT(*) FROM app_users",Long.class));}
    @GetMapping("/instructor/overview") Map<String,String> instructor(){return Map.of("message","서버에서 교수자 권한을 확인했습니다.");}
}
