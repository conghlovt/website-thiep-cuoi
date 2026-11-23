param([switch]$Apply)
$ErrorActionPreference = 'Stop'
$workspace = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..')).TrimEnd('\')
$changes = New-Object System.Collections.Generic.List[object]
if ($Apply -and (Test-Path -LiteralPath (Join-Path $PSScriptRoot 'operations.json'))) {
    throw 'Cleanup already applied; see operations.json. Refusing to repeat a historical migration.'
}

function Assert-WorkspacePath([string]$relative) {
    $absolute = [IO.Path]::GetFullPath((Join-Path $workspace $relative))
    if (-not $absolute.StartsWith($workspace + '\', [StringComparison]::OrdinalIgnoreCase)) {
        throw "Target outside workspace: $absolute"
    }
    $cursor = $absolute
    while ($cursor -ne $workspace) {
        if (Test-Path -LiteralPath $cursor) {
            if ((Get-Item -LiteralPath $cursor -Force).Attributes -band [IO.FileAttributes]::ReparsePoint) {
                throw "Refusing junction/symlink path: $cursor"
            }
        }
        $cursor = Split-Path -Parent $cursor
    }
    return $absolute
}

function Change([string]$action, [string]$source, [string]$destination, [string]$reason) {
    $sourcePath = Assert-WorkspacePath $source
    if (-not (Test-Path -LiteralPath $sourcePath)) { return }
    $item = Get-Item -LiteralPath $sourcePath -Force
    $children = @(if ($item.PSIsContainer) { Get-ChildItem -LiteralPath $sourcePath -Recurse -Force })
    if ($children | Where-Object { $_.Attributes -band [IO.FileAttributes]::ReparsePoint }) {
        throw "Refusing recursive operation across a junction: $sourcePath"
    }
    $bytes = if ($item.PSIsContainer) { ($children | Where-Object { -not $_.PSIsContainer } | Measure-Object Length -Sum).Sum } else { $item.Length }
    $hash = if (-not $item.PSIsContainer) { (Get-FileHash -LiteralPath $sourcePath -Algorithm SHA256).Hash.ToLowerInvariant() } else { $null }
    if ($action -eq 'move') {
        $destinationPath = Assert-WorkspacePath $destination
        if (Test-Path -LiteralPath $destinationPath) { throw "Destination already exists: $destinationPath" }
        if ($Apply) {
            New-Item -ItemType Directory -Path (Split-Path -Parent $destinationPath) -Force | Out-Null
            Move-Item -LiteralPath $sourcePath -Destination $destinationPath
        }
    } elseif ($action -eq 'delete') {
        if ($Apply) { Remove-Item -LiteralPath $sourcePath -Recurse -Force }
    } else { throw "Unknown action: $action" }
    $changes.Add([pscustomobject]@{action=$action; source=$source; destination=$destination; reason=$reason; bytes=$bytes; sha256=$hash})
    Write-Output "$action $source"
}

# Recheck duplicate proof immediately before deletion, even when previewing.
$duplicate = Assert-WorkspacePath 'THIEP_CUOI_ONL/1cinelove.me.zip'
$original = Assert-WorkspacePath '1cinelove.me.zip'
if ((Test-Path -LiteralPath $duplicate) -and (Test-Path -LiteralPath $original)) {
    if ((Get-FileHash -LiteralPath $duplicate).Hash -ne (Get-FileHash -LiteralPath $original).Hash) { throw 'Archive copies differ' }
    Change 'delete' 'THIEP_CUOI_ONL/1cinelove.me.zip' '' 'SHA-256 identical to canonical original archive'
}
foreach ($name in @('1cinelove.me.zip','cinelove.me-1794389573457.z01','cinelove.me-1794389573457.z02','cinelove.me-1794389573457.z03','cinelove.me-1794389573457.zip')) {
    Change 'move' $name "reference-assets/archives/$name" 'Canonical original template source archive'
}
Change 'move' 'THIEP_CUOI_ONL/chungdoi.com.zip' 'reference-assets/archives/chungdoi.com.zip' 'Canonical original ChungDoi source archive'
Change 'delete' 'cinelove_combined.zip' '' 'Derived archive with broken header offsets; all original split parts retained (feature003 research)'
Change 'delete' 'BOOT-INF' '' 'Stray extracted runtime configuration; authoritative configuration is backend/src/main/resources/application.yml'
Change 'move' 'scratch' 'tools/investigation' 'Historical one-off analysis, restoration tools and screenshots'
Change 'move' 'mehappy_rules.css' 'tools/investigation/reference/mehappy_rules.css' 'Unreferenced historical stylesheet retained for provenance'
Change 'move' 'THIEP_CUOI_ONL/backup_regression_20261111' 'tools/investigation/baselines/20261111' 'Keep unique pre-fix baseline outside app source'
Change 'move' 'THIEP_CUOI_ONL/Bao_cao_phan_tich_luong_chinh_sua_thiep_CineLove.docx' 'THIEP_CUOI_ONL/docs/reports/Bao_cao_phan_tich_luong_chinh_sua_thiep_CineLove.docx' 'Project analysis report'
Change 'move' 'THIEP_CUOI_ONL/HUONG_DAN_GOI_PHONG_BAN_AGENCY.md' 'THIEP_CUOI_ONL/docs/agency-guide.md' 'Agent usage documentation'
Change 'move' 'THIEP_CUOI_ONL/project-tasks/cinelove-editor-tasklist.md' 'THIEP_CUOI_ONL/docs/history/cinelove-editor-tasklist.md' 'Historical task list; current work is tracked in workspace specs'
foreach ($path in @(
    'THIEP_CUOI_ONL/frontend/src/App.css',
    'THIEP_CUOI_ONL/frontend/src/index.css',
    'THIEP_CUOI_ONL/frontend/src/assets/hero.png',
    'THIEP_CUOI_ONL/frontend/src/assets/react.svg',
    'THIEP_CUOI_ONL/frontend/src/assets/vite.svg',
    'THIEP_CUOI_ONL/frontend/src/pages/CreateInvitationPage.tsx',
    'THIEP_CUOI_ONL/frontend/src/features/invitation/SlidingDoorsOpeningOverlay.tsx',
    'THIEP_CUOI_ONL/frontend/src/features/templates/templateRegistry.ts',
    'THIEP_CUOI_ONL/frontend/src/features/templates/templateDataMap.json',
    'THIEP_CUOI_ONL/scripts/build-template-data-map.js'
)) { Change 'delete' $path '' 'No consumers in static import graph or maintained routes/scripts; obsolete scaffold and its generator' }
foreach ($path in @(
    'THIEP_CUOI_ONL/frontend/src/features/invitation/templateDomSync.ts.bak',
    'THIEP_CUOI_ONL/frontend/src/features/invitation/cineLoveFeedLayout.css.bak'
)) { Change 'delete' $path '' 'Obsolete source backup; historical baseline retained separately' }
foreach ($path in @('THIEP_CUOI_ONL/frontend/src/assets','THIEP_CUOI_ONL/frontend/src/features/templates','THIEP_CUOI_ONL/project-tasks')) {
    $absolute = Assert-WorkspacePath $path
    if ((Test-Path -LiteralPath $absolute) -and -not (Get-ChildItem -LiteralPath $absolute -Force)) { Change 'delete' $path '' 'Empty directory after consolidation' }
}
if ($Apply -and $changes.Count -gt 0) {
    $report = Join-Path $PSScriptRoot 'operations.json'
    if (Test-Path -LiteralPath $report) { throw 'Refusing to overwrite existing operation report' }
    $changes | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath $report -Encoding UTF8
}
