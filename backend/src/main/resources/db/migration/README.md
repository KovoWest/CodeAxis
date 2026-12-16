# DB 마이그레이션 읽는 법

이 폴더의 `V1__learning.sql`, `V2__support_inquiries.sql`은 이미 적용된 이력이 있어 원본을 유지합니다. **주석을 넣기 위해 기존 SQL을 수정하지 않습니다.** 이 안내서가 해당 파일의 구역별 설명을 제공합니다.
스키마 변경은 다음 버전 번호의 새 파일로 추가하고 테스트 DB에서 검증합니다.

| 구역 | 담당 데이터 | 수정하는 백엔드 |
|---|---|---|
| `app_users` | 이메일 UNIQUE, 암호 해시, 표시 이름, 역할, 가입 시각 | `auth/AuthController.java`, `auth/UserStore.java` |
| `bookmarks` | 사용자+문제별 복합 키, 회원 삭제 시 연결 삭제 | `learning/LearningController.java` |
| `notes` | 사용자+문제별 메모 | `learning/LearningController.java` |
| `submissions` | 코드·언어·모의 여부·상태·시간·메모리·작성/갱신 시각 | `submission/SubmissionController.java`, `submission/JudgeWorker.java` |
| `idx_submission_user_date` | 현재 사용자 최근 제출 조회 성능 | `learning/LearningController.java`의 요약 조회 |
| `idx_submission_queue` | 대기 작업 선점 조회 성능 | `submission/JudgeWorker.java` |
| `support_inquiries` (V2) | 문의 제목·내용·연락처·답변·처리 상태·동시 갱신 version | `support/SupportController.java` |

현재 problem_id는 공유 JSON 카탈로그의 존재 여부를 서비스에서 검증합니다. 사용자 ID는 세션에서 구하며 쿼리의 소유권 조건을 유지합니다.
Flyway 이력은 `flyway_schema_history`에서 관리하므로 연결 오류 해결을 위해 해당 테이블이나 앱 데이터를 삭제하는 방식은 사용하지 않습니다.
