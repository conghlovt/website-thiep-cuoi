$ErrorActionPreference = 'Stop'
$migrationAppRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..\THIEP_CUOI_ONL'))
$migrationMoves = @(
    @{ Source = 'frontend'; Destination = 'fe\web' },
    @{ Source = 'frontend-admin'; Destination = 'fe\admin' },
    @{ Source = 'backend'; Destination = 'be' }
)
# Validate every target before the first recursive directory move.
foreach ($migrationMove in $migrationMoves) {
    foreach ($migrationRelative in @($migrationMove.Source, $migrationMove.Destination)) {
        $migrationAbsolute = [IO.Path]::GetFullPath((Join-Path $migrationAppRoot $migrationRelative))
        if (-not $migrationAbsolute.StartsWith($migrationAppRoot + '\', [StringComparison]::OrdinalIgnoreCase)) {
            throw 'Migration path escapes the application root.'
        }
    }
    if (-not (Test-Path -LiteralPath (Join-Path $migrationAppRoot $migrationMove.Source) -PathType Container)) {
        throw ('Missing source: ' + $migrationMove.Source)
    }
    if (Test-Path -LiteralPath (Join-Path $migrationAppRoot $migrationMove.Destination)) {
        throw ('Destination exists, refusing to overwrite: ' + $migrationMove.Destination)
    }
}
New-Item -ItemType Directory -Path (Join-Path $migrationAppRoot 'fe') -Force | Out-Null
foreach ($migrationMove in $migrationMoves) {
    Move-Item -LiteralPath (Join-Path $migrationAppRoot $migrationMove.Source) -Destination (Join-Path $migrationAppRoot $migrationMove.Destination)
    Write-Output ($migrationMove.Source + ' -> ' + $migrationMove.Destination)
}
