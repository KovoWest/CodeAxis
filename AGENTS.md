# CampusCode 개발 규칙

- React + TypeScript + Vite, Tailwind CSS, Spring Boot + Java 17, MySQL 8.4를 사용한다.
- frontend/src의 pages, components, services, api, types, utils를 분리한다.
- 한국어 UI, 네이비·블루 색상, 명확한 초점 표시와 반응형 레이아웃을 유지한다.
- 학생·교수자·관리자 권한은 Spring Security에서 검증한다. server 모드에서 역할 선택 UI를 제공하지 않는다.
- 세션·CSRF를 유지하고 가입 역할은 STUDENT로 강제한다. 사용자 데이터는 세션 사용자 ID로 제한한다.
- 사용자 코드를 앱 서버에서 실행하지 않는다. 기본은 simulation이며 실제 평가는 별도 격리된 Judge0만 사용한다.
- 공개 카탈로그는 shared/problems.json, 비공개 케이스는 backend 리소스에 둔다.
- DB 변경은 Flyway 새 마이그레이션으로 추가하고 H2/MySQL 호환성을 검사한다.
- 비밀은 환경변수로 전달하며 저장소에 포함하지 않는다.
- 주요 도메인 로직에는 한국어 주석을 작성한다. any를 피하고 API DTO를 정의한다.
- 변경 후 프론트엔드 빌드와 관련 검증을 수행한다. 구현되지 않은 기능은 준비 중으로 표시한다.
