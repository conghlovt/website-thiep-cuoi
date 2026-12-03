$assetRoot = (Resolve-Path 'THIEP_CUOI_ONL/frontend/public/images/covers/cleaned/batch084').Path
$supportRoot = New-Item -ItemType Directory -Force -Path 'specs/084-watermark-repair/support-assets'
$activeNames = (Get-Content 'specs/084-watermark-repair/replacements.json' -Raw | ConvertFrom-Json).PSObject.Properties.Value | ForEach-Object { Split-Path $_ -Leaf }
Get-ChildItem -LiteralPath $assetRoot -File | Where-Object { $_.Name -notin $activeNames } | ForEach-Object {
  if (-not $_.FullName.StartsWith($assetRoot + '\')) { throw 'Asset outside repair folder' }
  Copy-Item -LiteralPath $_.FullName -Destination $supportRoot.FullName
  Remove-Item -LiteralPath $_.FullName
}
