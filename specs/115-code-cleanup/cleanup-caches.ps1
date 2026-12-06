param([switch]$Apply, [string]$ReportName)
$ErrorActionPreference = 'Stop'
$workspace = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../..'))
$prefix = $workspace.TrimEnd('\') + '\'
$candidates = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'storage-audit.json') -Raw | ConvertFrom-Json
$results = @()

function Get-CheckedFiles([string]$Directory) {
    foreach ($item in Get-ChildItem -LiteralPath $Directory -Force -ErrorAction Stop) {
        if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) {
            throw "Reparse point found under cleanup target."
        }
        if ($item.PSIsContainer) { Get-CheckedFiles $item.FullName }
        else { $item }
    }
}

function Test-ActiveProfile([string]$Directory) {
    $needle = $Directory.Replace('/', '\').ToLowerInvariant()
    foreach ($process in Get-CimInstance Win32_Process -Filter "Name = 'chrome.exe' OR Name = 'msedge.exe'") {
        if ($process.CommandLine -and $process.CommandLine.Replace('/', '\').ToLowerInvariant().Contains($needle)) {
            return $true
        }
    }
    return $false
}

foreach ($candidate in $candidates) {
    $entry = [ordered]@{path=$candidate.path; status='pending'; filesRemoved=0; bytesRemoved=0}
    try {
        $allowed = $candidate.path -eq 'scripts/__pycache__' -or (
            $candidate.kind -eq 'qa-browser-profile' -and
            $candidate.path -match '^(\.tmp-editor-(audit|responsive)/|specs/11[1-4]-[^/]+/browser-checks/)[^/]+-profile$'
        )
        if (!$allowed) { throw 'Target is outside the exact cleanup policy.' }
        $absolute = [IO.Path]::GetFullPath((Join-Path $workspace $candidate.path))
        if (!$absolute.StartsWith($prefix, [StringComparison]::OrdinalIgnoreCase)) { throw 'Target escaped workspace.' }
        if (!(Test-Path -LiteralPath $absolute)) { $entry.status='already-absent'; $results += [pscustomobject]$entry; continue }
        $resolved = (Resolve-Path -LiteralPath $absolute).ProviderPath
        if (![String]::Equals($absolute, $resolved, [StringComparison]::OrdinalIgnoreCase)) { throw 'Resolved target changed.' }
        $ancestor = Get-Item -LiteralPath $absolute -Force
        while ($ancestor.FullName.StartsWith($prefix, [StringComparison]::OrdinalIgnoreCase)) {
            if ($ancestor.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Target has a reparse ancestor.' }
            $ancestor = $ancestor.Parent
        }
        if (Test-ActiveProfile $absolute) { $entry.status='skipped-active'; $results += [pscustomobject]$entry; continue }
        $files = @(Get-CheckedFiles $absolute)
        $byteCount = ($files | Measure-Object -Property Length -Sum).Sum
        $entry.filesBefore = $files.Count
        $entry.bytesBefore = $byteCount
        if ($Apply) {
            if (Test-ActiveProfile $absolute) { throw 'Profile became active before removal.' }
            Remove-Item -LiteralPath $absolute -Recurse -Force -ErrorAction Stop
            if (Test-Path -LiteralPath $absolute) { throw 'Target still exists after removal.' }
            $entry.status='removed'
            $entry.filesRemoved=$files.Count
            $entry.bytesRemoved=$byteCount
        } else { $entry.status='verified-dry-run' }
    } catch {
        $entry.status='skipped-error'
        $entry.reason=$_.Exception.Message
    }
    $results += [pscustomobject]$entry
}
$name = if ($ReportName) { $ReportName } elseif ($Apply) { 'cleanup-results.json' } else { 'cleanup-dry-run.json' }
if ($name -ne [IO.Path]::GetFileName($name) -or !$name.EndsWith('.json')) { throw 'Expected a JSON report filename.' }
$results | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath (Join-Path $PSScriptRoot $name) -Encoding UTF8
$results | Select-Object path,status,filesRemoved,bytesRemoved | Format-Table -AutoSize
