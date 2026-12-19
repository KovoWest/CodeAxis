# 역할: 프로젝트 전용 MySQL을 확인하고 JDK를 맞춰 API를 실행한다.
# 수정 위치: 실행 경로·Maven 캐시는 여기, DB 프로세스는 Start-MySql.ps1, DB 값은 로컬 환경 파일에서 수정한다.
# 연결 흐름: MySQL 확인 → backend 폴더 이동 → Maven spring-boot:run
# 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.

param([switch]$SkipMySqlStart)
$ErrorActionPreference='Stop'
# 실제 연결 대상이 프로젝트 전용 3308일 때만 자동 시작한다. 3306 사용자 서버는 변경하지 않는다.
if (!$SkipMySqlStart) {
    $targetJson=& python.exe (Join-Path $PSScriptRoot 'mysql_target.py')
    if($LASTEXITCODE -ne 0){throw 'DB 연결 대상 설정을 확인하세요.'}
    $target=$targetJson | ConvertFrom-Json
    if($target.managedLocal){& (Join-Path $PSScriptRoot 'Start-MySql.ps1')}
    else {Write-Host ('외부 관리 MySQL 사용: '+$target.host+':'+$target.port+' (자동 시작/종료하지 않음)')}
}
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
