param([switch]$SkipMySqlStart)
$ErrorActionPreference='Stop'
if (!$SkipMySqlStart) { & (Join-Path $PSScriptRoot 'Start-MySql.ps1') }
$projectRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$validJava = $env:JAVA_HOME -and (Test-Path -LiteralPath (Join-Path $env:JAVA_HOME 'bin\javac.exe'))
if ($validJava) {$validJava = (Get-Item -LiteralPath (Join-Path $env:JAVA_HOME 'bin\javac.exe')).VersionInfo.FileMajorPart -ge 17}
if (!$validJava) {
    $compiler = Get-Command javac.exe -ErrorAction Stop
    $env:JAVA_HOME = Split-Path (Split-Path $compiler.Source)
}
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
Push-Location (Join-Path $projectRoot 'backend')
try { & mvn.cmd '-Dmaven.repo.local=../.tools/m2' spring-boot:run; if ($LASTEXITCODE -ne 0) {throw '백엔드 실행 실패'} } finally {Pop-Location}
