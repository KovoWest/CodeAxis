# 역할: 현재 사용자 로그인 때 개발 서버 감시를 시작한다. 관리자·다른 사용자 설정은 변경하지 않는다.
param([switch]$Remove)
$ErrorActionPreference='Stop'
$startup=[Environment]::GetFolderPath('Startup')
$shortcut=Join-Path $startup 'CodeAxis.lnk'
if($Remove){if(Test-Path -LiteralPath $shortcut){Remove-Item -LiteralPath $shortcut};Write-Host 'CodeAxis 자동 시작 해제 완료';return}
$shell=New-Object -ComObject WScript.Shell
$link=$shell.CreateShortcut($shortcut)
$link.TargetPath=(Get-Command powershell.exe).Source
$link.Arguments='-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "'+(Join-Path $PSScriptRoot 'Start-CodeAxis.ps1')+'"'
$link.WorkingDirectory=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$link.WindowStyle=7
$link.Save()
Write-Host '현재 사용자 로그인 시 CodeAxis 자동 시작이 등록되었습니다.'
