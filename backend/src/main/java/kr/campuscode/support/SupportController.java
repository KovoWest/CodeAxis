/**
 * 역할: 회원·게스트 문의 접수와 관리자 답변을 처리한다.
 * 수정 위치: 쿠키 소유권·입력 검증·버전 충돌 처리는 이 파일에서 수정한다.
 * 연결 흐름: 문의 API → 사용자 또는 게스트 키 확인 → JDBC 저장·응답
 */
package kr.campuscode.support;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.security.Principal;
import java.security.MessageDigest;
import java.nio.charset.StandardCharsets;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.*;
import kr.campuscode.auth.UserStore;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1")
public class SupportController {
    private final JdbcTemplate db;
    private final UserStore users;
    @Value("${server.servlet.session.cookie.secure:false}") private boolean secureCookie;
    public SupportController(JdbcTemplate db, UserStore users) { this.db = db; this.users = users; }
    public record Create(
        @NotNull @Pattern(regexp="LEARNING|ACCOUNT|BUG|OTHER") String category,
        @NotBlank @Size(max=160) String title,
        @NotBlank @Size(max=4000) String content,
        @NotNull @Email @Size(max=254) String email,
        @AssertTrue boolean consent) {}
    public record Update(
        @NotNull @Pattern(regexp="OPEN|IN_PROGRESS|RESOLVED") String status,
        @NotNull @Size(max=4000) String reply,
        @Min(0) int version) {}
    public record Inquiry(String id, String category, String title, String content, String email,
        String status, String reply, int version, String createdAt, String updatedAt) {}
    private Inquiry map(ResultSet rs, int row) throws SQLException {
        return new Inquiry(rs.getString("id"), rs.getString("category"), rs.getString("title"),
            rs.getString("content"), rs.getString("email"), rs.getString("status"), rs.getString("reply"),
            rs.getInt("version"), rs.getTimestamp("created_at").toInstant().toString(),
            rs.getTimestamp("updated_at").toInstant().toString());
    }
    // 게스트 접수증은 HttpOnly 쿠키로 30일 유지하고 DB에는 토큰 해시만 보관한다.
    // 계정 문의는 이 쿠키만으로 읽을 수 없으며 언제나 사용자 ID도 검증한다.
    // 게스트 문의는 무작위 쿠키의 해시로 구분하며 다른 브라우저의 문의를 노출하지 않는다.
    private String guestKey(HttpServletRequest request, HttpServletResponse response) {
        var session = request.getSession();
        synchronized (session) {
            String token = null;
            if (request.getCookies() != null) for (var cookie : request.getCookies()) {
                if (cookie.getName().equals("CODEAXIS_SUPPORT") && cookie.getValue().matches("[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}")) token = cookie.getValue();
            }
            if (token == null) {
                token = (String) session.getAttribute("supportOwner");
                if (token == null) token = UUID.randomUUID().toString();
                response.addHeader("Set-Cookie", ResponseCookie.from("CODEAXIS_SUPPORT", token).httpOnly(true)
                    .secure(secureCookie).sameSite("Lax").path("/api/v1/support").maxAge(java.time.Duration.ofDays(30)).build().toString());
            }
            session.setAttribute("supportOwner", token);
            try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8))); }
            catch (java.security.NoSuchAlgorithmException error) { throw new IllegalStateException(error); }
        }
    }
    // 동의·입력 검증을 통과한 문의만 저장한다. 사용자 소유권은 서버에서 결정한다.
    @PostMapping("/support/inquiries") @ResponseStatus(HttpStatus.CREATED)
    public Inquiry create(@Valid @RequestBody Create body, HttpServletRequest request, HttpServletResponse response, Principal principal) {
        String id = UUID.randomUUID().toString();
        Long uid = principal == null ? null : users.profile(principal.getName()).id();
        db.update("INSERT INTO support_inquiries(id,user_id,guest_key,category,title,content,email,reply) VALUES(?,?,?,?,?,?,?,?)",
            id, uid, guestKey(request, response), body.category(), body.title().strip(), body.content().strip(), body.email().strip(), "");
        return find(id);
    }
    @GetMapping("/support/inquiries")
    public List<Inquiry> mine(HttpServletRequest request, HttpServletResponse response, Principal principal) {
        // 로그인 후에도 현재 세션에서 접수했던 게스트 문의를 확인할 수 있다.
        if (principal == null) return db.query("SELECT * FROM support_inquiries WHERE user_id IS NULL AND guest_key=? ORDER BY created_at DESC,id DESC LIMIT 100", this::map, guestKey(request, response));
        return db.query("SELECT * FROM support_inquiries WHERE user_id=? OR (user_id IS NULL AND guest_key=?) ORDER BY created_at DESC,id DESC LIMIT 100",
            this::map, users.profile(principal.getName()).id(), guestKey(request, response));
    }
    @GetMapping("/admin/inquiries")
    public List<Inquiry> list(@RequestParam(defaultValue="") String status, @RequestParam(defaultValue="0") int page) {
        if (!Set.of("", "OPEN", "IN_PROGRESS", "RESOLVED").contains(status) || page < 0 || page > 100000)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        return status.isEmpty()
            ? db.query("SELECT * FROM support_inquiries ORDER BY created_at DESC,id DESC LIMIT 30 OFFSET ?", this::map, page * 30)
            : db.query("SELECT * FROM support_inquiries WHERE status=? ORDER BY created_at DESC,id DESC LIMIT 30 OFFSET ?", this::map, status, page * 30);
    }
    // 관리자 권한은 보안 필터에서 검사하고 version 비교로 동시 답변 덮어쓰기를 방지한다.
    @PutMapping("/admin/inquiries/{id}")
    public Inquiry update(@PathVariable String id, @Valid @RequestBody Update body) {
        if (body.status().equals("RESOLVED") && body.reply().isBlank())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "답변을 작성한 후 완료해 주세요.");
        // 동시에 처리한 관리자의 답변을 덮어쓰지 않도록 버전 조건을 검사한다.
        int count = db.update("UPDATE support_inquiries SET status=?,reply=?,version=version+1,updated_at=CURRENT_TIMESTAMP WHERE id=? AND version=?",
            body.status(), body.reply().strip(), id, body.version());
        if (count == 0) throw new ResponseStatusException(HttpStatus.CONFLICT, "문의가 변경되었습니다. 새로고침 후 다시 처리해 주세요.");
        return find(id);
    }
    private Inquiry find(String id) {
        return db.query("SELECT * FROM support_inquiries WHERE id=?", this::map, id).stream().findFirst()
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }
    @ExceptionHandler(ResponseStatusException.class)
    public org.springframework.http.ResponseEntity<Map<String, String>> failure(ResponseStatusException error) {
        return org.springframework.http.ResponseEntity.status(error.getStatusCode()).body(
            Map.of("message", error.getReason() == null ? "요청 조건을 확인해 주세요." : error.getReason()));
    }
}
