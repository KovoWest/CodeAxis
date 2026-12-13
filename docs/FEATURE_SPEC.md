# 기능 명세 (보완 후)

| 영역 | 동작 | 남은 범위 |
|---|---|---|
| 회원 | 가입·로그인·로그아웃·현재 계정·BCrypt·세션·CSRF | 이메일 검증·비밀번호 재설정 |
| 권한 | 학생 가입 강제·교수자/관리자 API 제한 | 운영 역할 승인 UI |
| 문제 | 16개 상세·언어별 전체 프로그램 계약·검색·필터·페이지 | DB 콘텐츠 편집 |
| 저장 | 계정별 북마크·메모·제출·다시 로그인 복원 | 초안 서버 동기화 |
| 풀이 | Monaco/기본 입력기·초안 복구·저장 실패·초기화 확인·너비 조절 | 완전한 모바일 전용 IDE |
| 통계 | 최근 500개 동일 기록 기반 지표·차트·활동 | 전체 기간 서버 집계 |
| 기록 | 날짜 필터·제출 코드 상세·실제 오답 필터 | 커서 페이지네이션 |
| 채점 | simulation 기본·Judge0 어댑터·DB 큐·폴링·제한·실패 상태 | 실제 격리 서버 운영 검증 |
| 학습·시험·랭킹·커뮤니티 | 메뉴별 분리된 미리보기 | 실제 콘텐츠 CRUD·시험 영속화 |
| 교수자·관리자 | 서버 권한 확인·관리 카드 | 과제·회원·신고 운영 CRUD |

API: GET /auth/csrf, POST /auth/register, POST /auth/login (form username/password), POST /auth/logout,
GET /auth/me, GET /problems, GET /problems/{id}, GET /me/learning, PUT /me/bookmarks/{problemId},
PUT /me/notes/{problemId}, POST /submissions, GET /me/submissions/{id}, GET /admin/overview, GET /instructor/overview.
모든 경로 앞에 /api/v1. 쓰기 요청에는 세션 CSRF 헤더가 필요하다. 제출·개인 기록·역할 API에는 로그인 필요.
