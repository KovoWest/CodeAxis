# 개발용 실제 채점

현재 개발 PC는 Python/C/C++ 실제 실행을 검증했다. 코딩테스트 활성 범위는 1001, 90001~90003 중 문제별 지원 언어와 관리자 승인 DB 문제다. C/C++ 자유 코딩도 로그인 후 사용할 수 있다. 비로그인 사용자의 문제 제출과 문제 풀이 화면의 실행 버튼은 계속 시뮬레이션이며 화면에 표시한다. 저장소 기본 환경변수는 `JUDGE_MODE=simulation`이다. Java는 현재 제한에서 정상 예제의 컴파일이 실패해 비활성화했고 Kotlin 등은 추가 검증이 필요하다.

## 구조와 수정 위치

- `infra/judge0/compose.yml`: WSL 전용 Judge0 API·워커·PostgreSQL·Redis. 앱 소스나 Docker 소켓을 마운트하지 않는다.
- `infra/judge0/judge0.conf.example`: 실행 제한. 실제 비밀은 `/opt/codeaxis-judge0/judge0.conf`에 생성한다.
- `JudgeCapabilities.java`: 공개 가능한 문제·언어와 준비 검사. 준비되지 않은 실제 채점을 모의 정답으로 대체하지 않는다.
- `Judge0Client.java`: Base64 HTTP 전송, 응답 제한, 실행 제한, 상태 변환. 사용자 코드를 Spring 서버에서 실행하지 않는다.
- `JudgeWorker.java`: 대기열 선점, 비공개 테스트, 진행률, 만료 작업 처리. 소유권 토큰으로 늦게 끝난 작업의 덮어쓰기를 방지한다.
- `V3__judge_progress.sql`: 통과 수·전체 수·작업 소유권·시작/종료 시각. 기존 마이그레이션을 수정하지 않는다.
- `frontend/src/services/judge.ts`, `WorkspacePage.tsx`: 준비 상태, 활성 범위, 한국어 결과와 진행률 표시.

## 설치와 실행

WSL Ubuntu에서 Docker Engine과 Compose 플러그인이 필요하다. 시스템 패키지 설치와 이미지 다운로드는 사용자의 허용 후 수행한다. 저장소 루트에서 WSL을 열고 다음을 실행한다.

```sh
sudo python3 tools/setup_judge0.py --directory /opt/codeaxis-judge0
cd /opt/codeaxis-judge0
sudo docker compose --progress quiet up -d --build
```

검증 동안 WSL 세션을 유지해야 한다. Windows 별도 터미널에서 `powershell.exe -File tools/Start-Judge0.ps1`을 실행해 둔다. 이후 저장소 루트의 WSL에서 `sudo python3 tools/probe_judge0.py`로 Python/C 13개 검사를 수행한다. 정상 실행·입력, 컴파일 오류, 시간 초과, 메모리·외부 통신·프로세스·호스트 파일 제한을 확인한다. 보고서는 WSL 전용 폴더에 저장된다. 검증 실패 시 실제 채점을 활성화하지 않는다. 기존 런타임의 컴파일 프로세스 상한이 1인 경우에는 `tools/tune_judge0.py`로 백업 후 상한을 4로 보완하고 다시 기동한다.

Windows 저장소 루트에서 `python tools/connect_judge0.py`를 실행하면 검증 보고서와 API 연결을 확인하고, 기존 DB 설정을 보존하면서 무시된 `backend/.env.mysql.local`에 연결 정보를 추가한다. 원본 설정은 `.tools/judge-backups`에 백업한다. 이후 `tools/Stop-CodeAxis.ps1`로 감시 도구가 종료된 뒤 `tools/Start-CodeAxis.ps1`로 재시작한다. `JUDGE_MODE=judge0`이면 감시 도구가 Judge0/WSL 세션도 자동 유지한다. 비밀 파일을 Git에 추가하지 않는다.

```powershell
python tools/smoke_judge.py
```

이 검증은 전용 신규 계정을 생성하여 정답·오답·시간 초과·실행 오류를 제출하고 서버의 저장 기록과 통계를 확인한다. 실제 사용자 기록을 삭제하지 않는다. 결과는 `.tools/judge-smoke-result.json`에 기록한다.

확장 검증은 WSL `python3 tools/probe_more_languages.py`로 기존 13개와 C++ 6개 제한을 검사하고 Java 관측 결과를 남긴다. 성공 후 Windows `python tools/enable_learning_expansion.py`로 검증 범위를 설정한다. 앱 재시작 후 `python tools/smoke_expanded_learning.py`로 신규 문제 3개×Python/C/C++ 9개 조합을 실제 채점한다. 보고서는 `.tools/expanded-learning-report.json`에 저장된다. `add_learning_problems.py`는 기존 카탈로그를 덮어쓰지 않고 90001~90003만 추가한다.

## 개발 환경과 운영 전제

Judge0 1.13.1 기반 개발 이미지를 사용한다. 공식 seed 후 Python/C 명령을 exec로 교체해 실행 셸이 추가 프로세스를 생성하지 않도록 한다. WSL cgroup v2에서는 실행 프로세스 1개, 프로세스별 CPU 2초·메모리 256MiB, 실제 경과 5초, 파일 64KiB를 적용한다. C 컴파일 단계에는 최대 4개 프로세스를 허용하며 워커 컨테이너에도 메모리 1536MiB·CPU 2·PID 128 상한을 둔다. 전체 프로세스 합산 cgroup 채점과는 다른 개발 제한이다. API 서버 연결망은 승인 후 적용했으며 API 컨테이너 자체는 외부 통신이 가능하지만 실행 워커는 내부망에 유지한다.

운영에서는 별도 실행 호스트, 검증된 커널·cgroup 구성, 이미지 보안 업데이트, 외부 방화벽, 큐 용량·보관 기간·모니터링·부하 테스트를 마련해야 한다. privileged 실행 컨테이너를 웹 서버와 같은 호스트에 두지 않는다. 이번 WSL 구성은 개발 검증용이며 운영 준비 완료를 의미하지 않는다.

참고: [Judge0 릴리스](https://github.com/judge0/judge0/releases/tag/v1.13.1), [공식 설정](https://github.com/judge0/judge0/blob/v1.13.1/judge0.conf), [API 문서](https://ce.judge0.com/).
