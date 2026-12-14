# 역할: 기존 Windows 서비스를 건드리지 않고 프로젝트 전용 MySQL을 시작한다.
# 수정 위치: 설치 경로·빈 포트는 매개변수, 로컬 연결 값은 생성된 backend/.env.mysql.local에서 확인한다.
# 연결 흐름: 최초 초기화/암호 설정 → server_uuid 확인 → 재사용 또는 별도 프로세스 기동
# 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.

param(
    [string]$MySqlBin = 'C:\Program Files\MySQL\MySQL Server 8.0\bin',
    [ValidateRange(1024,65535)][int]$Port = 3308
)
$ErrorActionPreference = 'Stop'
$projectRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$runtime = Join-Path $projectRoot '.tools\mysql'
$dataPath = Join-Path $runtime 'data'
$configPath = Join-Path $projectRoot 'backend\.env.mysql.local'
$clientPath = Join-Path $runtime 'client.cnf'
$daemon = Join-Path $MySqlBin 'mysqld.exe'
$client = Join-Path $MySqlBin 'mysql.exe'
$utf8 = New-Object System.Text.UTF8Encoding($false)
$pendingPath = Join-Path $runtime 'initializing.marker'
if (!(Test-Path -LiteralPath $daemon)) { throw 'MySQL Server bin 경로를 -MySqlBin으로 지정하세요.' }
New-Item -ItemType Directory -Path $runtime -Force | Out-Null

function Get-HexSecret {
    $bytes = New-Object byte[] 32
    $random = [Security.Cryptography.RandomNumberGenerator]::Create()
    try { $random.GetBytes($bytes) } finally { $random.Dispose() }
    return ([BitConverter]::ToString($bytes)).Replace('-','').ToLowerInvariant()
}

# 최초 설치 분기다. 기존 DB/설정이 발견되면 보호 조건을 먼저 검사하며 자동 삭제하지 않는다.
if (!(Test-Path -LiteralPath $clientPath)) {
    # 기존 데이터 디렉터리가 있으면 초기화나 비밀번호 재설정을 하지 않는다.
    if ((Test-Path -LiteralPath $dataPath) -and !(Test-Path -LiteralPath $pendingPath)) { throw '기존 MySQL 데이터가 있습니다. 자동 재초기화하지 않습니다. 로컬 연결 설정을 복구하세요.' }
    if (Test-Path -LiteralPath $configPath) { throw '기존 backend/.env.mysql.local이 있습니다. 설정을 덮어쓰지 않습니다.' }
    $probe = New-Object Net.Sockets.TcpClient
    try { $connected = $probe.ConnectAsync('127.0.0.1',$Port).Wait(500) -and $probe.Connected } catch { $connected = $false } finally { $probe.Dispose() }
    if ($connected) { throw "포트 $Port 사용 중입니다. -Port로 빈 포트를 지정하세요." }
    $appSecret = Get-HexSecret
    $adminSecret = Get-HexSecret
    $serverConfig = @"
[mysqld]
basedir=$($MySqlBin.Replace('\','/').Replace('/bin',''))
datadir=$($dataPath.Replace('\','/'))
port=$Port
bind-address=127.0.0.1
mysqlx=0
skip-name-resolve=ON
local-infile=OFF
secure-file-priv=NULL
character-set-server=utf8mb4
collation-server=utf8mb4_0900_ai_ci
default-time-zone=+00:00
innodb-buffer-pool-size=64M
log-error=$($runtime.Replace('\','/'))/mysql-error.log
pid-file=$($runtime.Replace('\','/'))/mysql.pid
"@
    # MySQL Windows 옵션 파일의 경로는 시스템 코드 페이지로 읽는다 (한글 사용자 경로 지원).
    [IO.File]::WriteAllText((Join-Path $runtime 'my.ini'),$serverConfig,[Text.Encoding]::Default)
    # 초기화 중에는 서버가 네트워크에 열리지 않는다. 최초 기동의 init-file이 리슨 전에 암호와 권한을 설정한다.
    if (!(Test-Path -LiteralPath (Join-Path $dataPath 'auto.cnf'))) {
        [IO.File]::WriteAllText($pendingPath,'project-owned initialization',$utf8)
        $init = Start-Process -FilePath $daemon -WorkingDirectory $runtime -ArgumentList @('--defaults-file=my.ini','--initialize-insecure','--console') -WindowStyle Hidden -Wait -PassThru -RedirectStandardOutput (Join-Path $runtime 'initialize.log') -RedirectStandardError (Join-Path $runtime 'initialize-error.log')
        if ($init.ExitCode -ne 0) { throw 'MySQL 초기화 실패: .tools/mysql/initialize-error.log를 확인하세요.' }
    }
    $bootstrap = @"
ALTER USER 'root'@'localhost' IDENTIFIED BY '$adminSecret';
CREATE DATABASE campuscode CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE DATABASE campuscode_test CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE USER 'campuscode'@'127.0.0.1' IDENTIFIED BY '$appSecret';
GRANT ALL PRIVILEGES ON campuscode.* TO 'campuscode'@'127.0.0.1';
GRANT ALL PRIVILEGES ON campuscode_test.* TO 'campuscode'@'127.0.0.1';
"@
    [IO.File]::WriteAllText((Join-Path $runtime 'bootstrap.sql'),$bootstrap,$utf8)
    [IO.File]::WriteAllText((Join-Path $runtime 'admin.cnf'),"[client]`nuser=root`npassword=$adminSecret`nhost=localhost`nport=$Port`nprotocol=TCP`n",$utf8)
    [IO.File]::WriteAllText($clientPath,"[client]`nuser=campuscode`npassword=$appSecret`nhost=127.0.0.1`nport=$Port`nprotocol=TCP`ndefault-character-set=utf8mb4`n",$utf8)
    [IO.File]::WriteAllText($configPath,"DB_URL=jdbc:mysql://127.0.0.1:$Port/campuscode?connectionTimeZone=UTC&characterEncoding=UTF-8`nMYSQL_USER=campuscode`nMYSQL_PASSWORD=$appSecret`n",$utf8)
}

# 연결 가능한 포트만 보고 재사용하지 않고, 데이터 디렉터리의 UUID와 같은 서버인지 확인한다.
function Get-ServerId {
    $ErrorActionPreference='Continue'
    Push-Location $runtime
    try {
        $result = & $client '--defaults-file=client.cnf' --connect-timeout=1 --batch --skip-column-names --execute='SELECT @@server_uuid' 2>$null
        $script:mysqlExitCode=$LASTEXITCODE
    } finally {Pop-Location}
    return $result
}
$expectedId=((Get-Content -LiteralPath (Join-Path $dataPath 'auto.cnf') | Where-Object {$_ -match '^server-uuid='}) -split '=',2)[1].Trim()
$query = Get-ServerId
if ($script:mysqlExitCode -eq 0) {
    if ($query.Trim() -ne $expectedId) { throw '연결된 서버가 이 프로젝트의 MySQL이 아닙니다.' }
    Write-Host "프로젝트 MySQL 실행 중 (127.0.0.1:$Port, campuscode)"
    return
}
$arguments = @('--defaults-file=my.ini')
$bootstrapPath = Join-Path $runtime 'bootstrap.sql'
$iniPath=Join-Path $runtime 'my.ini'
if (Test-Path -LiteralPath $bootstrapPath) {
    $ini=[IO.File]::ReadAllText($iniPath,[Text.Encoding]::Default)
    $ini=($ini -split "`r?`n" | Where-Object {$_ -notmatch '^init-file='}) -join "`n"
    [IO.File]::WriteAllText($iniPath,$ini+"`ninit-file="+$bootstrapPath.Replace('\','/')+"`n",[Text.Encoding]::Default)
}
# 별도 창을 띄우지 않고 이 프로젝트 설정으로만 시작한다. 소스·비밀번호를 프로세스 인수에 넣지 않는다.
$process = Start-Process -FilePath $daemon -WorkingDirectory $runtime -ArgumentList $arguments -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $runtime 'server-output.log') -RedirectStandardError (Join-Path $runtime 'server-error.log')
for ($attempt=0; $attempt -lt 60; $attempt++) {
    Start-Sleep -Milliseconds 500
    $process.Refresh()
    if ($process.HasExited) { throw 'MySQL 시작 실패: .tools/mysql/mysql-error.log를 확인하세요.' }
    $serverId=Get-ServerId
    if ($script:mysqlExitCode -eq 0) {
        if ($serverId.Trim() -ne $expectedId) {throw '다른 MySQL 서버가 이 포트를 사용하고 있습니다.'}
        if (Test-Path -LiteralPath $bootstrapPath) { Remove-Item -LiteralPath $bootstrapPath }
        $ini=([IO.File]::ReadAllText($iniPath,[Text.Encoding]::Default) -split "`r?`n" | Where-Object {$_ -notmatch '^init-file='}) -join "`n"
        [IO.File]::WriteAllText($iniPath,$ini,[Text.Encoding]::Default)
        if (Test-Path -LiteralPath $pendingPath) { Remove-Item -LiteralPath $pendingPath }
        Write-Host "프로젝트 MySQL 시작 완료 (127.0.0.1:$Port, campuscode)"
        return
    }
}
throw 'MySQL 시작 대기 시간 초과. .tools/mysql/mysql-error.log를 확인하세요.'
