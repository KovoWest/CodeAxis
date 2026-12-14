# 역할: 프로젝트 전용 MySQL을 확인하고 JDK를 맞춰 API를 실행한다.
# 수정 위치: 실행 경로·Maven 캐시는 여기, DB 프로세스는 Start-MySql.ps1, DB 값은 로컬 환경 파일에서 수정한다.
# 연결 흐름: MySQL 확인 → backend 폴더 이동 → Maven spring-boot:run
# 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.

param([switch]$SkipMySqlStart)
$ErrorActionPreference='Stop'
# 백엔드 기동 전에 전용 MySQL이 준비됐는지 확인한다. 기존 MySQL Windows 서비스는 종료하지 않는다.
if (!$SkipMySqlStart) { & (Join-Path $PSScriptRoot 'Start-MySql.ps1') }
$projectRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$validJava = $env:JAVA_HOME -and (Test-Path -LiteralPath (Join-Path $env:JAVA_HOME 'bin\javac.exe'))
if ($validJava) {$validJava = (Get-Item -LiteralPath (Join-Path $env:JAVA_HOME 'bin\javac.exe')).VersionInfo.FileMajorPart -ge 17}
if (!$validJava) {
    $compiler = Get-Command javac.exe -ErrorAction Stop
    $env:JAVA_HOME = Split-Path (Split-Path $compiler.Source)
}
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
# Spring의 상대 경로 .env.mysql.local이 올바르게 읽히도록 backend를 작업 폴더로 사용한다.
Push-Location (Join-Path $projectRoot 'backend')
try { & mvn.cmd '-Dmaven.repo.local=../.tools/m2' spring-boot:run; if ($LASTEXITCODE -ne 0) {throw '백엔드 실행 실패'} } finally {Pop-Location}
