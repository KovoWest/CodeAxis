# 역할: 앱 DB 대신 campuscode_test에서 백엔드 테스트를 실행한다.
# 수정 위치: 테스트 대상 검증과 환경변수 연결은 여기, 검증 코드는 backend/src/test에 있다.
# 연결 흐름: 전용 MySQL 확인 → 테스트 DB 설정 → Maven test → 테스트 환경변수 정리
# 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.

$ErrorActionPreference='Stop'
$projectRoot=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
& (Join-Path $PSScriptRoot 'Start-MySql.ps1')
$settings=@{}
Get-Content -LiteralPath (Join-Path $projectRoot 'backend\.env.mysql.local') | ForEach-Object {if($_ -match '^([^#=]+)=(.*)$'){$settings[$matches[1]]=$matches[2]}}
if ($settings['DB_URL'] -notmatch '/campuscode\?') {throw '자동 테스트는 프로젝트 전용 campuscode_test DB만 지원합니다.'}
$env:TEST_DB_URL=$settings['DB_URL'].Replace('/campuscode?','/campuscode_test?')
$env:TEST_DB_USERNAME=$settings['MYSQL_USER']
$env:TEST_DB_PASSWORD=$settings['MYSQL_PASSWORD']
if (!$env:JAVA_HOME -or !(Test-Path -LiteralPath (Join-Path $env:JAVA_HOME 'bin\javac.exe')) -or (Get-Item -LiteralPath (Join-Path $env:JAVA_HOME 'bin\javac.exe')).VersionInfo.FileMajorPart -lt 17) {
    $env:JAVA_HOME=Split-Path (Split-Path (Get-Command javac.exe -ErrorAction Stop).Source)
}
$env:PATH="$env:JAVA_HOME\bin;$env:PATH"
Push-Location $projectRoot
try {& mvn.cmd '-Dmaven.repo.local=.tools/m2' -f backend/pom.xml test; if($LASTEXITCODE -ne 0){throw 'MySQL 테스트 실패'}} finally {Pop-Location;Remove-Item Env:TEST_DB_PASSWORD -ErrorAction SilentlyContinue;Remove-Item Env:TEST_DB_USERNAME -ErrorAction SilentlyContinue;Remove-Item Env:TEST_DB_URL -ErrorAction SilentlyContinue}
