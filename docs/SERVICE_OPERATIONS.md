# CodeAxis 자동 실행과 장애 대응

## 이 PC에 적용한 환경

`tools/Start-CodeAxis.ps1`은 숨겨진 Python 감시 프로세스를 시작한다. 감시 도구는 프로젝트 전용 MySQL을 확인한 뒤 백엔드를 시작하고, 5173 포트가 비어 있으면 프론트엔드를 서버 모드로 실행한다. 이 도구가 시작한 서버가 종료되면 2~60초 간격의 지수 지연으로 재시작한다. 중복 감시는 파일 잠금으로 막는다. 다른 터미널이 사용 중인 포트는 인계받거나 종료하지 않는다. 따라서 기존 서버의 설정이 잘못된 경우에는 해당 터미널에서 종료 후 이 도구로 시작해야 한다.

현재 사용자 시작프로그램에 `CodeAxis.lnk`를 등록했다. Windows 로그인 후 자동 시작하며 관리자·다른 사용자 설정은 바꾸지 않는다. PC 종료·절전·로그아웃 중에는 사용자가 접속할 수 없다. 브라우저 방문만으로 꺼진 PC나 서버를 켜는 구성은 아니다. 인터넷에서 상시 이용하는 서비스는 별도 상시 가동 호스트에 배포해야 한다.

```powershell
# 저장소 루트에서 직접 시작/종료
powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools/Start-CodeAxis.ps1
powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools/Stop-CodeAxis.ps1
# 로그인 자동 시작 등록/해제
powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools/Install-CodeAxisStartup.ps1
powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools/Install-CodeAxisStartup.ps1 -Remove
```

종료 도구는 감시 도구가 시작한 서버 프로세스만 정리한다. MySQL과 기존 데이터, 다른 터미널의 서버는 유지한다. 감시 프로세스 자체가 강제 종료되면 다음 로그인 또는 시작 명령으로 복구해야 한다. HTTP 준비 실패만으로 실행 중인 서버를 무조건 종료하지 않는다. 시작 후에도 준비되지 않으면 로그와 DB 상태를 확인한다.

## 상태와 로그

- 접속: `http://localhost:5173`
- 직접 API 준비 확인: `http://localhost:8080/api/v1/health`
- 화면 프록시 준비 확인: `http://localhost:5173/api/v1/health`
- `.tools/service/status.json`: 감시 PID, 자체 실행/외부 실행 여부, 포트와 API·프록시 준비 상태
- `.tools/service/backend.log`, `frontend.log`: 실행 로그. 재기동 시 5MiB 초과 로그는 previous.log 한 개로 교체한다. 장기 실행 중인 로그의 실시간 회전은 제공하지 않는다.

`.tools`와 비밀 환경 파일은 Git에서 제외한다. 환경 파일의 실제 암호·토큰을 오류 보고나 화면에 복사하지 않는다. MySQL 복구는 기존 프로젝트 데이터를 재사용하며 기존 데이터 자동 삭제나 강제 재초기화를 하지 않는다.

## 화면의 자동 복구

서버 모드는 15초마다 표시 중인 화면에서 API 준비 상태를 확인한다. 네트워크 온라인 전환·탭 복귀 때도 확인한다. 복구되면 세션·학습 정보와 자유 코딩의 지원 설정을 다시 읽는다. 페이지 새로고침이나 작성 코드 재전송은 하지 않는다.

CSRF 발급 실패는 연결 장애와 보안 연결 문제로 구분해 안내한다. 동시 요청은 토큰 발급을 공유한다. 백엔드가 `X-CodeAxis-CSRF: invalid`로 필터 거부를 명시한 변경 요청만 토큰을 갱신해 한 번 재시도한다. 일반 403, 네트워크 단절, 500/503 등은 변경 작업이 이미 실행됐을 수 있으므로 자동 재전송하지 않는다. 서버 재시작으로 세션이 소실되면 재로그인이 필요할 수 있다.

컴파일 서버 미설정·미로그인 상태에서는 자유 코딩의 네이티브 실행만 비활성화한다. 현재 개발 PC는 승인한 API 네트워크를 연결하고 Python/C 격리 검증 후 실제 연결을 활성화했다. `JUDGE_MODE=judge0`인 경우 감시 도구가 Judge0와 WSL 세션도 유지한다. Java/C++/Kotlin 등은 추가 검증 전까지 연결 매핑에서 제외한다. 자세한 절차는 [AUTO_JUDGE.md](AUTO_JUDGE.md), 외부 배포 준비는 [PRODUCTION_DEPLOYMENT.md](PRODUCTION_DEPLOYMENT.md)를 참고한다.

## 운영용 배포 구성

루트 Compose에는 `restart: unless-stopped`, DB→API→웹 준비 순서, 건강 검사, 로그 용량 상한을 적용했다. Nginx는 Docker DNS로 백엔드 IP 변경을 다시 조회하며 연결 오류는 JSON 503과 Retry-After로 반환한다. Spring은 종료 시 요청 정리 시간을 가진다. Docker 건강 검사 실패만으로 재시작되는 것은 아니다. 이 변경의 운영 Compose 통합 실행은 별도 스테이징 검증이 필요하다.

외부 공개 전에는 상시 가동 Linux 호스트·도메인·HTTPS, `COOKIE_SECURE=true`, 비밀 전달, DB 백업/복구 검증, 외부 장애 알림과 접근 로그 보관 정책을 적용한다. 코드는 별도 격리 실행 호스트에서만 실행한다. 웹 서버에 Docker 소켓이나 제출 코드 실행 권한을 주지 않는다. Vite 개발 서버를 공개 서비스로 사용하지 않는다.

## 수정 위치

검증 결과: 백엔드 32개 테스트 통과, 토큰 복구·중복 방지 및 초안 회귀 6개 통과, 자유 코딩·토큰 회귀 5개 통과, 프론트엔드 빌드 성공(기존 Monaco 등 청크 크기 경고 유지). 이 PC에서 MySQL/API/프록시 준비 응답과 사용자 로그인 자동 시작 등록을 확인했다. 실제 백엔드 프로세스 종료 검사에서 DB를 별도 기동하도록 보완했고, 최종 검사에서는 MySQL PID가 유지되었다. 운영 Compose의 실제 배포·재부팅 후 자동 시작·외부 접속/HTTPS는 별도 검증 대상이다.

최종 복구 검사에서 백엔드 PID 변경 후 API·프록시가 모두 UP으로 돌아왔으며 보안 토큰 발급 API도 HTTP 200을 확인했다(토큰 값은 출력하지 않음). Compose 구문 검사도 통과했다. 이후 Nginx와 Caddy 설정을 네트워크/공개 포트 없는 컨테이너에서 검증했으며, 정기 실행 systemd 유닛 구문 검사도 통과했다. 외부 전체 스택 배포는 수행하지 않았다.

- `tools/service_supervisor.py`: 포트, 자동 재시작 간격, 준비 확인, 로그 위치
- `tools/Start-CodeAxis.ps1`, `Stop-CodeAxis.ps1`, `Install-CodeAxisStartup.ps1`: 수동 기동·종료와 로그인 등록
- `frontend/src/api/client.ts`: 토큰 발급/갱신과 오류 분류
- `frontend/src/components/ConnectionStatus.tsx`: 연결 점검 주기와 안내
- `frontend/src/components/FreeCoding.tsx`, `PracticeEditor.tsx`: 실행 준비 안내와 버튼 제한
- `backend/.../auth/SecurityConfig.java`: CSRF 필터 거부 표식
- `compose.yml`, `frontend/nginx.conf`: 컨테이너 복구·프록시·로그 설정

추가 로직에는 역할·보존 정책·자동 재시도 조건을 설명하는 한국어 주석을 작성했다.
