[CmdletBinding()]
param(
    [ValidateSet('unused-source','generated')][string]$Group = 'unused-source',
    [ValidateSet('cleanup-manifest.json','cleanup-final-manifest.json')][string]$ManifestFile = 'cleanup-manifest.json'
)
$ErrorActionPreference = 'Stop'
$cleanupWorkspace = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..'))
$cleanupManifest = Get-Content -LiteralPath (Join-Path $PSScriptRoot $ManifestFile) -Raw -Encoding UTF8 | ConvertFrom-Json
$cleanupTargets = @($cleanupManifest | Where-Object { if ($Group -eq 'generated') { $_.kind -in @('browser-profile','python-cache','test-directory','test-file') } else { $_.kind -eq 'unused-source' } })
$cleanupActiveProfiles = @(Get-CimInstance Win32_Process | Where-Object { $_.Name -in @('chrome.exe','msedge.exe') } | ForEach-Object {
    if ($_.CommandLine -match '--user-data-dir=(?:"([^"]+)"|([^\s]+))') {
        $cleanupProfile = if ($Matches[1]) { $Matches[1] } else { $Matches[2] }
        try { [IO.Path]::GetFullPath($cleanupProfile).TrimEnd('\','/') } catch { }
    }
})
# Preflight every exact target before any deletion; never use a wildcard path.
foreach ($cleanupTarget in $cleanupTargets) {
    $cleanupAbsolute = [IO.Path]::GetFullPath((Join-Path $cleanupWorkspace $cleanupTarget.path))
    if (-not $cleanupAbsolute.StartsWith($cleanupWorkspace + '\', [StringComparison]::OrdinalIgnoreCase)) { throw 'Cleanup path escapes workspace' }
    if ($cleanupTarget.path -match '(^|/)(\.git|node_modules|public|uploads|data_pg5433|reference-assets|spec-kit)(/|$)') { throw ('Protected path: ' + $cleanupTarget.path) }
    $cleanupWalk = Get-Item -LiteralPath $cleanupAbsolute -Force
    while ($cleanupWalk.FullName -ne $cleanupWorkspace) {
        if ($cleanupWalk.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw ('Reparse target forbidden: ' + $cleanupTarget.path) }
        $cleanupWalk = if ($cleanupWalk -is [IO.DirectoryInfo]) { $cleanupWalk.Parent } else { $cleanupWalk.Directory }
        if (-not $cleanupWalk) { throw 'Cleanup ancestor check failed' }
    }
    if ($cleanupTarget.kind -eq 'unused-source') {
        if (-not $cleanupTarget.path.StartsWith('THIEP_CUOI_ONL/fe/web/src/')) { throw 'Source path outside approved FE root' }
        if ((Get-FileHash -LiteralPath $cleanupAbsolute -Algorithm SHA256).Hash -ne $cleanupTarget.sha256) { throw ('Source changed after audit: ' + $cleanupTarget.path) }
    } elseif ($cleanupTarget.kind -eq 'browser-profile') {
        if (-not (Test-Path -LiteralPath (Join-Path $cleanupAbsolute 'Local State')) -or -not (Test-Path -LiteralPath (Join-Path $cleanupAbsolute 'Default') -PathType Container)) { throw 'Missing isolated profile markers' }
    } elseif ($cleanupTarget.kind -eq 'python-cache') {
        if ((Split-Path -Leaf $cleanupAbsolute) -ne '__pycache__') { throw 'Invalid bytecode cache path' }
    } elseif ($cleanupTarget.kind -eq 'test-directory') {
        if ((Split-Path -Parent $cleanupAbsolute) -ne $PSScriptRoot -or (Split-Path -Leaf $cleanupAbsolute) -notmatch '^\.tmp-(checks|plugin-[A-Za-z0-9]{6})$') { throw 'Invalid owned test directory' }
    } elseif ($cleanupTarget.kind -eq 'test-file') {
        if ($cleanupAbsolute -ne (Join-Path $PSScriptRoot '.tmp-archived-sources.json')) { throw 'Invalid owned test file' }
    } else { throw 'Unknown cleanup target kind' }
    if ($cleanupTarget.kind -ne 'unused-source' -and (Test-Path -LiteralPath $cleanupAbsolute -PathType Container)) {
        $cleanupNestedLinks = @(Get-ChildItem -LiteralPath $cleanupAbsolute -Recurse -Force -Attributes ReparsePoint -ErrorAction Stop)
        if ($cleanupNestedLinks.Count) { throw ('Nested reparse point forbidden: ' + $cleanupTarget.path) }
    }
}
$cleanupResults = @()
foreach ($cleanupTarget in $cleanupTargets) {
    $cleanupAbsolute = [IO.Path]::GetFullPath((Join-Path $cleanupWorkspace $cleanupTarget.path))
    if ($cleanupActiveProfiles -contains $cleanupAbsolute.TrimEnd('\','/')) {
        $cleanupResults += [pscustomobject]@{ path=$cleanupTarget.path; kind=$cleanupTarget.kind; status='retained-active'; bytes=0; files=0 }
        continue
    }
    try {
        if ($cleanupTarget.kind -in @('unused-source','test-file')) { Remove-Item -LiteralPath $cleanupAbsolute -Force -ErrorAction Stop }
        else { Remove-Item -LiteralPath $cleanupAbsolute -Recurse -Force -ErrorAction Stop }
        $cleanupResults += [pscustomobject]@{ path=$cleanupTarget.path; kind=$cleanupTarget.kind; status='removed'; bytes=$cleanupTarget.bytes; files=$cleanupTarget.files }
    } catch {
        $cleanupResults += [pscustomobject]@{ path=$cleanupTarget.path; kind=$cleanupTarget.kind; status='failed-or-partial'; bytes=0; files=0; reason=$_.Exception.Message }
    }
}
$cleanupResultName = if ($ManifestFile -eq 'cleanup-final-manifest.json') { 'cleanup-final-' + $Group + '.json' } else { 'cleanup-' + $Group + '.json' }
$cleanupResults | ConvertTo-Json -Depth 5 | Set-Content -Encoding UTF8 (Join-Path $PSScriptRoot $cleanupResultName)
$cleanupResults | Group-Object status | Select-Object Name,Count | Format-Table
if (@($cleanupResults | Where-Object status -eq 'failed-or-partial').Count) { exit 1 }
