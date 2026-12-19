# 역할: 감시 도구에 정상 종료를 요청한다. 다른 터미널의 서버와 MySQL 데이터는 건드리지 않는다.
$runtime=Join-Path $PSScriptRoot '../.tools/service'
New-Item -ItemType Directory -Path $runtime -Force | Out-Null
[IO.File]::WriteAllText((Join-Path $runtime 'stop.request'),'stop')
Write-Host '종료를 요청했습니다. 감시 도구가 시작한 서버만 정리합니다.'
