[CmdletBinding()]
param([ValidateSet('Dev', 'Test', 'Build')][string]$Action = 'Dev')

$ErrorActionPreference = 'Stop'
$backendRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\be'))
Push-Location -LiteralPath $backendRoot
try {
    switch ($Action) {
        'Dev' { & (Join-Path $backendRoot 'start-local.ps1') }
        'Test' { & (Join-Path $backendRoot 'mvnw.cmd') '-B' 'test' }
        'Build' { & (Join-Path $backendRoot 'mvnw.cmd') '-B' 'package' }
    }
    $backendCommandExit = $LASTEXITCODE
} finally {
    Pop-Location
}
exit $backendCommandExit
