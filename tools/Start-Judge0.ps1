# 역할: 이미 설치·검증한 개발 Judge0를 기동하고 WSL 세션을 유지한다.
# WSL은 systemd 서비스만으로 계속 실행되지 않을 수 있어 foreground 대기를 유지한다.
# 설정/비밀 생성·이미지 다운로드·네트워크 변경은 이 자동 시작 단계에서 하지 않는다.
$ErrorActionPreference='Stop'
& wsl.exe -d Ubuntu -u root -- sh -lc 'cd /opt/codeaxis-judge0 && docker compose --progress quiet up -d --no-build && exec sleep infinity'
if($LASTEXITCODE -ne 0){throw 'Judge0 시작 실패. 설치·검증 절차와 .tools/service/judge.log를 확인하세요.'}
