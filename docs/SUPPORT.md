# 게스트 학습과 사용자 문의 운영

## 이용자

- 회원가입 없이 언어·교과목 학습, 문제 연습, 북마크·메모·모의 제출을 이용합니다. 게스트 학습 기록은 이 브라우저에 저장되며 계정 기록과 자동 병합하지 않습니다.
- 우측 하단 **문의하기** → 유형·제목·내용을 입력하고 저장에 동의한 뒤 접수합니다. 이메일은 선택 사항입니다.
- **내 문의**에서 최근 100건과 답변을 확인하고 새로고침할 수 있습니다. 실시간 채팅이나 이메일 자동 발송은 제공하지 않습니다.
- 비회원 문의는 30일 접수증 쿠키(`CODEAXIS_SUPPORT`, HttpOnly, SameSite=Lax)로 조회합니다. 쿠키를 삭제하거나 다른 브라우저를 사용하면 조회할 수 없습니다. DB에는 접수증 원문 대신 SHA-256 해시를 저장합니다. 계정 문의는 로그인한 소유자만 조회합니다.

## 관리자

1. 백엔드를 재시작하면 Flyway의 `V2__support_inquiries.sql`이 문의 테이블을 생성합니다.
2. 프론트엔드는 `VITE_API_MODE=server`로 실행하고 **ADMIN 권한이 있는 계정**으로 로그인합니다. 가입으로 ADMIN 권한을 얻을 수 없으며 기존 계정의 권한은 운영자가 승인·설정해야 합니다.
3. `/admin`의 **사용자 문의함**에서 상태별로 조회합니다. 30건 단위로 페이지를 넘기거나 새로고침합니다.
4. 문의를 선택해 답변과 상태(접수/처리 중/답변 완료)를 저장합니다. 답변 없이 완료할 수 없으며 동시 수정 충돌은 새로고침 후 다시 처리합니다.
5. 답변은 이용자의 **내 문의**에 표시됩니다. 이메일을 입력했더라도 자동 발송되지는 않습니다.

로컬 체험 모드는 같은 브라우저에서 접수·관리 흐름을 시연할 뿐 실제 관리자에게 전송하지 않습니다. 화면에도 이 차이를 표시합니다.

## 구현 및 점검

- `backend/.../support/SupportController.java`: 문의 접수·소유권·관리자 처리, `SecurityConfig.java`: 관리자 API 인가, `RequestLimitFilter.java`: 분당 세션 5회/원격 주소 60회 제한(단일 서버 기준).
- `frontend/src/components/SupportWidget.tsx`: 전역 문의 버튼과 접수/내 문의, `InquiryManager.tsx`: 관리자 문의함. `services/support.ts`: 서버/시연 API 연결.
- `services/AppState.tsx`: 서버 모드의 게스트도 로컬 기록을 사용합니다. 서버의 개인 학습 API와 실제 채점 제출은 인증 사용자만 호출합니다.
- 테스트: backend `mvn verify`, frontend `npm run test:e2e` 및 빌드. Java 17을 PATH에 설정하고 backend JAR을 생성한 후 frontend에서 `npm exec -- playwright test --config playwright.support.config.ts`로 실제 서버 통합 검증을 실행합니다.
- 통합 테스트는 8086/5192 포트와 일회성 H2 메모리 DB를 사용하여 실제 운영 DB를 변경하지 않습니다. 개발 프록시 대상은 `API_PROXY_TARGET`으로 지정할 수 있으며 기본값은 localhost:8080입니다.
- 운영 HTTPS에서는 기존 세션 설정과 동일하게 `COOKIE_SECURE=true`를 설정합니다.
