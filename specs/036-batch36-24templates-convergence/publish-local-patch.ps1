param(
  [Parameter(Mandatory=$true)][string]$Source,
  [Parameter(Mandatory=$true)][string]$Generated,
  [Parameter(Mandatory=$true)][string]$Destination,
  [Parameter(Mandatory=$true)][int]$X,
  [Parameter(Mandatory=$true)][int]$Y,
  [Parameter(Mandatory=$true)][int]$Width,
  [Parameter(Mandatory=$true)][int]$Height,
  [int]$Feather = 0
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$original = [System.Drawing.Bitmap]::FromFile($Source)
$generatedImage = [System.Drawing.Bitmap]::FromFile($Generated)
$scaled = New-Object System.Drawing.Bitmap($original.Width,$original.Height)
try {
  $graphics = [System.Drawing.Graphics]::FromImage($scaled)
  try {
    $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $graphics.DrawImage($generatedImage,0,0,$original.Width,$original.Height)
  } finally { $graphics.Dispose() }
  if ($Feather -gt 0) {
    for ($py=$Y; $py -lt $Y+$Height; $py++) { for ($px=$X; $px -lt $X+$Width; $px++) {
      $edge=[Math]::Min([Math]::Min($px-$X,$X+$Width-1-$px),[Math]::Min($py-$Y,$Y+$Height-1-$py))
      $alpha=[Math]::Min(1.0,$edge/[double]$Feather); $alpha=$alpha*$alpha*(3-2*$alpha)
      $p=$original.GetPixel($px,$py);$q=$scaled.GetPixel($px,$py)
      $original.SetPixel($px,$py,[System.Drawing.Color]::FromArgb($p.A,[int][Math]::Round($p.R*(1-$alpha)+$q.R*$alpha),[int][Math]::Round($p.G*(1-$alpha)+$q.G*$alpha),[int][Math]::Round($p.B*(1-$alpha)+$q.B*$alpha)))
    }}
  } else {
  $patchGraphics = [System.Drawing.Graphics]::FromImage($original)
  try {
    $rectangle = New-Object System.Drawing.Rectangle($X,$Y,$Width,$Height)
    $patchGraphics.DrawImage($scaled,$rectangle,$rectangle,[System.Drawing.GraphicsUnit]::Pixel)
  } finally { $patchGraphics.Dispose() }
  }
  $original.Save($Destination,[System.Drawing.Imaging.ImageFormat]::Png)
} finally {
  $original.Dispose()
  $generatedImage.Dispose()
  $scaled.Dispose()
}
