[CmdletBinding()]
param(
    [string]$Email,
    [string]$FullName,
    [switch]$PromoteExisting,
    [switch]$ResetPassword,
    [switch]$AllowRemote,
    [switch]$SkipBuild,
    [switch]$Offline
)

$ErrorActionPreference = 'Stop'
$backendDirectory = $PSScriptRoot
$jarPath = Join-Path $backendDirectory 'target\wedding-invitation-api-1.0.0.jar'

if (-not $Email) { $Email = Read-Host 'Owner email' }
$Email = $Email.Trim().ToLowerInvariant()
if (-not $Email -or $Email.Contains([char]0)) { throw 'Enter an Owner email.' }

if (-not $SkipBuild) {
    Push-Location -LiteralPath $backendDirectory
    try {
        $mavenArguments = @('-B', '-DskipTests', 'package')
        if ($Offline) { $mavenArguments = @('-o') + $mavenArguments }
        & (Join-Path $backendDirectory 'mvnw.cmd') @mavenArguments
        if ($LASTEXITCODE -ne 0) { throw 'Backend build failed; no Owner was changed.' }
    } finally { Pop-Location }
}
if (-not (Test-Path -LiteralPath $jarPath -PathType Leaf)) { throw 'Build the backend JAR before using -SkipBuild.' }
$javaCommand = (Get-Command java -CommandType Application -ErrorAction Stop).Source

function Invoke-OwnerSetupCommand([hashtable]$Request) {
    # Passwords travel only through the child process stdin, never arguments, env, or a file.
    $processInfo = New-Object Diagnostics.ProcessStartInfo
    $processInfo.FileName = $javaCommand
    $processInfo.WorkingDirectory = $backendDirectory
    $processInfo.UseShellExecute = $false
    $processInfo.CreateNoWindow = $true
    $processInfo.RedirectStandardInput = $true
    $processInfo.RedirectStandardOutput = $true
    $processInfo.RedirectStandardError = $true
    $processInfo.Arguments = '-Dloader.main=vn.thiepcuoi.auth.setup.OwnerSetupCommand -cp "' + $jarPath + '" org.springframework.boot.loader.launch.PropertiesLauncher'
    if ($AllowRemote) { $processInfo.Arguments += ' --allow-remote' }
    $process = New-Object Diagnostics.Process
    $process.StartInfo = $processInfo
    $inputBytes = $null
    try {
        if (-not $process.Start()) { throw 'Could not start the Owner setup process.' }
        $outputTask = $process.StandardOutput.ReadToEndAsync()
        $errorTask = $process.StandardError.ReadToEndAsync()
        $inputBytes = [Text.Encoding]::UTF8.GetBytes(($Request | ConvertTo-Json -Compress -Depth 4))
        $process.StandardInput.BaseStream.Write($inputBytes, 0, $inputBytes.Length)
        $process.StandardInput.Close()
        $process.WaitForExit()
        $commandOutput = $outputTask.GetAwaiter().GetResult()
        $commandError = $errorTask.GetAwaiter().GetResult()
        if ($process.ExitCode -ne 0) {
            if ($commandError.Trim()) { throw $commandError.Trim() }
            throw 'Owner setup failed. No credential was logged.'
        }
        return $commandOutput | ConvertFrom-Json
    } finally {
        if ($inputBytes) { [Array]::Clear($inputBytes, 0, $inputBytes.Length) }
        $process.Dispose()
    }
}

$inspection = Invoke-OwnerSetupCommand @{ email = $Email; inspect = $true }
if ($inspection.exists -and $inspection.accountStatus -ne 'ACTIVE') { throw 'This account is locked. Owner setup does not silently unlock accounts.' }
if ($inspection.exists -and $inspection.role -eq 'USER' -and -not $PromoteExisting) {
    throw 'This email belongs to an existing customer. Review the email and run with -PromoteExisting to explicitly grant Owner. The password and customer data will remain unchanged unless -ResetPassword is also supplied.'
}
if ($inspection.exists -and $inspection.role -eq 'OWNER' -and -not $ResetPassword) {
    Write-Host 'This account is already an active Owner. No password, MFA or account data was changed.'
    return
}
if (($inspection.ownerCount -gt 0) -and $inspection.role -ne 'OWNER') { throw 'An Owner already exists. This initial setup tool cannot create another Owner.' }

$request = @{ email = $Email; promoteExisting = [bool]$PromoteExisting; resetPassword = [bool]$ResetPassword }
if ($FullName) { $request.fullName = $FullName }
$passwordAddress = [IntPtr]::Zero
$confirmAddress = [IntPtr]::Zero
$password = $null
$confirmation = $null
try {
    if (-not $inspection.exists -or $ResetPassword) {
        $password = Read-Host 'New Owner password (at least 12 characters, at most 72 UTF-8 bytes)' -AsSecureString
        $confirmation = Read-Host 'Confirm new password' -AsSecureString
        $passwordAddress = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($password)
        $confirmAddress = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($confirmation)
        $plainPassword = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordAddress)
        $plainConfirmation = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($confirmAddress)
        if ($plainPassword -cne $plainConfirmation) { throw 'Passwords do not match. No account was changed.' }
        $request.password = $plainPassword
    }
    $result = Invoke-OwnerSetupCommand $request
    Write-Host ('Owner setup completed: ' + $result.action + ' (' + $result.email + ').')
    Write-Host 'Open http://localhost:5184/admin/login and complete Authenticator setup. No password was printed or stored by this script.'
} finally {
    $request.password = $null
    $plainPassword = $null
    $plainConfirmation = $null
    if ($passwordAddress -ne [IntPtr]::Zero) { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordAddress) }
    if ($confirmAddress -ne [IntPtr]::Zero) { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($confirmAddress) }
    if ($password) { $password.Dispose() }
    if ($confirmation) { $confirmation.Dispose() }
}
