# 보안 및 운영 설계

현재 세션 인증·CSRF·BCrypt·서버 역할 검사·사용자 데이터 소유권 검사를 구현했다. 아래 항목은 운영 전 추가 검토 기준이다.

- Spring Security에서 인증 및 STUDENT/INSTRUCTOR/ADMIN 인가를 강제하고 객체 소유권을 검사한다.
- BCrypt 또는 Argon2로 비밀번호 해싱, 일회용 만료 재설정 토큰, 로그인 시도 제한.
- HTTPS, HttpOnly/Secure/SameSite 쿠키, 쿠키 인증 시 CSRF, 허용 출처 기반 CORS.
- JDBC 파라미터 바인딩으로 SQL Injection을 방어한다. React escaping을 유지하며 사용자 HTML 렌더링은 제공하지 않는다.
- 최소 개인정보 수집, 보관·삭제 정책, 암호화 백업, 비밀 관리 시스템, 로그 내 토큰·코드·개인정보 제거.
- Nginx 및 서버 계층 요청 제한, 본문 크기 제한, 사용자별 제출 quota.
- 사용자 코드는 웹 서버에서 절대 실행하지 않는다. Judge0를 별도 격리 호스트에 배치한다.
- 실행 컨테이너 non-root, 읽기 전용 파일시스템, seccomp, CPU·시간·메모리·프로세스·출력 제한, 외부 네트워크 차단.
- Judge0 API를 인터넷에 직접 노출하지 않는다. 큐와 내부 인증, 테스트케이스 비공개, worker 정기 폐기.
- DB 일일 백업·시점 복구, 복구 훈련과 RPO/RTO 설정. 운영 로그, 오류 추적, 지표·알람, 관리자 감사 기록.
- AI 힌트는 명시적 동의와 입력 최소화, 프롬프트 주입 방어, 비용·호출 제한을 적용한다.

Docker Compose는 로컬 개발용이며 TLS·운영 권한 승인·비밀 관리가 준비되지 않은 상태로 외부 공개하지 않는다.

구현 근거: [Spring Security CSRF](https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html).
세션 CSRF 토큰을 조회하고 로그인/로그아웃 후 클라이언트 캐시를 비운다.
