/**
 * 역할: CSRF 토큰·회원가입·현재 계정·관리자/교수자 개요 API다.
 * 수정 위치: 가입 필드와 저장 SQL은 register, 비밀번호 규칙은 Register DTO, 로그인 처리는 SecurityConfig에서 수정한다.
 * 연결 흐름: 가입 JSON → 검증 → BCrypt → app_users INSERT. 역할은 서버에서 STUDENT로 고정한다.
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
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
    // 입력 검증: 이메일 형식/길이, 비밀번호 12~72자, 표시 이름 공백 금지를 확인한다.
    public record Register(@NotBlank @Email @Size(max=254) String email,@NotBlank @Size(min=12,max=72) String password,@NotBlank @Size(max=30) String displayName) {}
    // Spring이 현재 세션의 CSRF 토큰을 발급한다. 브라우저는 쓰기 요청에 이 헤더를 다시 보낸다.
    @GetMapping("/auth/csrf") Map<String,String> csrf(CsrfToken token){return Map.of("token",token.getToken(),"headerName",token.getHeaderName());}
    // 회원가입 저장 지점. 다른 회원 필드를 추가할 때 DTO·INSERT·마이그레이션·프론트 폼을 함께 검토한다.
    @PostMapping("/auth/register") @ResponseStatus(HttpStatus.CREATED)
    Map<String,String> register(@Valid @RequestBody Register body){
        // BCrypt의 72바이트 제한은 글자 수와 다르므로 UTF-8 바이트 길이도 검사한다.
        if(body.password().getBytes(java.nio.charset.StandardCharsets.UTF_8).length>72)throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"비밀번호는 UTF-8 기준 72바이트 이하여야 합니다.");
        // 이메일은 정규화하고 비밀번호는 해싱한 뒤 저장한다. SQL 값은 ? 파라미터로 전달한다.
        try {db.update("INSERT INTO app_users(email,password_hash,display_name,role) VALUES(?,?,?,'STUDENT')",UserStore.normalize(body.email()),encoder.encode(body.password()),body.displayName().trim());}
        // 동일 이메일 동시 가입도 DB의 UNIQUE 제약으로 막고 409로 안내한다.
        catch(DuplicateKeyException e){throw new ResponseStatusException(HttpStatus.CONFLICT,"이미 등록된 이메일입니다.");}
        return Map.of("message","회원가입이 완료되었습니다. 로그인해 주세요.");
    }
    // 로그인 사용자의 프로필만 반환한다. 암호 해시를 프로필 응답에 포함하지 않는다.
    @GetMapping("/auth/me") UserStore.Profile me(Principal principal){return users.profile(principal.getName());}
    @GetMapping("/admin/overview") Map<String,Object> admin(){return Map.of("users",db.queryForObject("SELECT COUNT(*) FROM app_users",Long.class));}
    @GetMapping("/instructor/overview") Map<String,String> instructor(){return Map.of("message","서버에서 교수자 권한을 확인했습니다.");}
}
