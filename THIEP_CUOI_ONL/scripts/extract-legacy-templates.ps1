# Giải nén bộ mẫu thiệp gốc (CineLove & Chung Đôi) từ file zip vào frontend/public/legacy.
# Chỉ lấy phần cần cho trang mẫu/demo (bỏ các ngôn ngữ khác và công cụ phụ) để giảm dung lượng.
# Thư mục đích được .gitignore vì chứa tài nguyên nhị phân lớn; production nên đẩy lên Object Storage/CDN.
param(
    [string]$ProjectRoot = (Split-Path -Parent $PSScriptRoot),
    [string]$ArchiveRoot = (Join-Path (Split-Path -Parent $PSScriptRoot) '..\reference-assets\archives')
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem

$targetRoot = Join-Path $ProjectRoot 'frontend\public\legacy'

$sources = @(
    @{
        Zip     = Join-Path $ArchiveRoot '1cinelove.me.zip'
        Dest    = Join-Path $targetRoot 'cinelove'
        Include = @(
            '^cinelove\.me/template/',
            '^cinelove\.me/templates(\.html|/)',
            '^cinelove\.me/_next/',
            '^cinelove\.me/(images|font)/',
            '^_external/'
        )
        Exclude = @()
    },
    @{
        Zip     = Join-Path $ArchiveRoot 'chungdoi.com.zip'
        Dest    = Join-Path $targetRoot 'chungdoi'
        Include = @(
            '^chungdoi\.com/vi/mau-thiep(\.html|/)',
            '^chungdoi\.com/_next/',
            '^chungdoi\.com/(images|fonts)/',
            '^chungdoi\.com/[^/]+\.(webp|png|svg|ico|json|js|css)$',
            '^_external/'
        )
        Exclude = @(
            '^_external/assets\.chungdoi\.com/template-(previews|showcase)/(?!vi/)'
        )
    }
)

foreach ($source in $sources) {
    if (-not (Test-Path $source.Zip)) {
        Write-Warning "Không tìm thấy file: $($source.Zip)"
        continue
    }

    $zip = [System.IO.Compression.ZipFile]::OpenRead($source.Zip)
    try {
        $count = 0
        $failed = New-Object System.Collections.Generic.List[string]
        foreach ($entry in $zip.Entries) {
            if ([string]::IsNullOrEmpty($entry.Name)) { continue }

            $path = $entry.FullName
            $included = $false
            foreach ($pattern in $source.Include) { if ($path -match $pattern) { $included = $true; break } }
            if (-not $included) { continue }

            $excluded = $false
            foreach ($pattern in $source.Exclude) { if ($path -match $pattern) { $excluded = $true; break } }
            if ($excluded) { continue }

            # Tiền tố \\?\ cho phép đường dẫn > 260 ký tự (ảnh crop của CineLove có tên rất dài)
            $destination = '\\?\' + (Join-Path $source.Dest ($path -replace '/', '\'))
            $directory = [System.IO.Path]::GetDirectoryName($destination)
            [System.IO.Directory]::CreateDirectory($directory) | Out-Null

            if ([System.IO.File]::Exists($destination) -and ((New-Object System.IO.FileInfo($destination)).Length -eq $entry.Length)) { continue }

            try {
                [System.IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $destination, $true)
                $count++
            }
            catch {
                # Một số file có tên không hợp lệ trên Windows; ghi lại để kiểm tra thay vì dừng toàn bộ
                $failed.Add("$path :: $($_.Exception.InnerException.Message)")
            }
        }
        Write-Output "Đã giải nén $count file từ $([System.IO.Path]::GetFileName($source.Zip))"
        if ($failed.Count -gt 0) {
            Write-Warning "Bỏ qua $($failed.Count) file lỗi:"
            $failed | Select-Object -First 20 | ForEach-Object { Write-Output "  $_" }
        }
    }
    finally {
        $zip.Dispose()
    }
}
