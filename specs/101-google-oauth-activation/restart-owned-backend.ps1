$ErrorActionPreference = 'Stop'
$googleListener = Get-NetTCPConnection -LocalPort 8093 -State Listen | Select-Object -First 1
$googleMain = Get-CimInstance Win32_Process -Filter "ProcessId=$($googleListener.OwningProcess)"
$googleArgumentMatch = [regex]::Match($googleMain.CommandLine, '@(?:"([^"]+)"|(\S+))')
$googleArgumentFile = if ($googleArgumentMatch.Groups[1].Success) { $googleArgumentMatch.Groups[1].Value } else { $googleArgumentMatch.Groups[2].Value }
$googleArguments = [regex]::Replace((Get-Content -LiteralPath $googleArgumentFile -Raw -Encoding utf8),'[\\/]+','/').ToLowerInvariant()
if (-not $googleArguments.Contains('d:/developer/website/thiep_cuoi_onl/backend') -or -not $googleMain.CommandLine.Contains('vn.thiepcuoi.WeddingInvitationApplication')) { throw 'Backend project does not match; stopped before modifying processes.' }
$googleLauncherId = [int](Get-Content (Join-Path $PSScriptRoot 'backend-runtime.pid') -Raw)
$googleLauncher = Get-CimInstance Win32_Process -Filter "ProcessId=$googleLauncherId"
if (-not $googleLauncher.CommandLine.Contains('be\start-local.ps1')) { throw 'Owned launcher does not match.' }
$googleTree = [System.Collections.Generic.List[int]]::new(); $googleTree.Add($googleLauncherId)
for ($index=0; $index -lt $googleTree.Count; $index++) {
    foreach($child in @(Get-CimInstance Win32_Process -Filter "ParentProcessId=$($googleTree[$index])")) {
        if(-not $googleTree.Contains([int]$child.ProcessId)){$googleTree.Add([int]$child.ProcessId)}
    }
}
if(-not $googleTree.Contains([int]$googleMain.ProcessId)){throw 'Backend is not a descendant of the owned launcher.'}
for($index=$googleTree.Count-1;$index -ge 0;$index--){Stop-Process -Id $googleTree[$index] -Force -ErrorAction SilentlyContinue}
$googleStarted = Start-Process -FilePath 'powershell.exe' -ArgumentList '-NoProfile','-ExecutionPolicy','Bypass','-File','D:\developer\Website\THIEP_CUOI_ONL\be\start-local.ps1','-Offline' -WorkingDirectory 'D:\developer\Website\THIEP_CUOI_ONL\backend' -WindowStyle Hidden -RedirectStandardOutput (Join-Path $PSScriptRoot 'backend-runtime.log') -RedirectStandardError (Join-Path $PSScriptRoot 'backend-runtime-error.log') -PassThru
$googleStarted.Id | Set-Content (Join-Path $PSScriptRoot 'backend-runtime.pid')
$googleStarted.Id | Set-Content 'D:\developer\Website\specs\099-account-social-auth\backend-runtime.pid'
Write-Output 'Owned backend restarted with local Google credentials and restrained HTTP transport logging.'
