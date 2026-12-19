# 역할: 숨겨진 감시 프로세스를 시작한다. 반복 실행해도 파일 잠금으로 중복 감시를 막는다.
# 로그와 준비 상태: .tools/service. 브라우저 주소: http://localhost:5173
$ErrorActionPreference='Stop'
$projectRoot=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$python=(Get-Command python.exe -ErrorAction Stop).Source
$runtime=Join-Path $projectRoot '.tools/service'
New-Item -ItemType Directory -Path $runtime -Force | Out-Null
Start-Process -FilePath $python -ArgumentList @('"'+(Join-Path $PSScriptRoot 'service_supervisor.py')+'"') -WorkingDirectory $projectRoot -WindowStyle Hidden
Write-Host 'CodeAxis 감시를 시작했습니다. 기동에는 시간이 걸립니다. http://localhost:5173'
Write-Host '준비 상태: .tools/service/status.json | 오류: backend.log, frontend.log'
