[CmdletBinding()]
param(
    [string]$GoogleCredentialsFile,
    [switch]$ValidateOnly,
    [switch]$PrepareOnly,
    [switch]$Offline,
    [string]$MavenRepository = (Join-Path ([Environment]::GetFolderPath('UserProfile')) '.m2\repository')
)

$ErrorActionPreference = 'Stop'
$backendDirectory = $PSScriptRoot
$workspaceDirectory = [IO.Path]::GetFullPath((Join-Path $backendDirectory '..\..'))
$googleClient = $null
$jwtSecretPath = Join-Path $backendDirectory '.jwt-local-secret'
$adminMfaKeyPath = Join-Path $backendDirectory '.admin-mfa-local-key'
$localConfigPath = Join-Path $backendDirectory '.env'

if (-not $GoogleCredentialsFile) {
    $googleCredentialCandidates = @(Get-ChildItem -LiteralPath $workspaceDirectory -Filter 'client_secret*.json' -File)
    if ($googleCredentialCandidates.Count -gt 1) {
        throw 'Multiple Google credential files found. Specify -GoogleCredentialsFile explicitly.'
    }
    if ($googleCredentialCandidates.Count -eq 1) {
        $GoogleCredentialsFile = $googleCredentialCandidates[0].FullName
    }
}

if ($GoogleCredentialsFile) {
    try {
        $googleDocument = Get-Content -LiteralPath $GoogleCredentialsFile -Raw -Encoding UTF8 | ConvertFrom-Json
    } catch {
        throw 'Cannot read the Google credential JSON. No credential content was logged.'
    }
    $googleClient = $googleDocument.web
    if (-not $googleClient -or [string]::IsNullOrWhiteSpace([string]$googleClient.client_id) -or
            [string]::IsNullOrWhiteSpace([string]$googleClient.client_secret)) {
        throw 'Use a Google Web application credential JSON with a client ID and client secret.'
    }
}

$googleCallbackOrigin = $env:OAUTH_CALLBACK_ORIGIN
if (-not $googleCallbackOrigin) { $googleCallbackOrigin = $env:OAUTH_FRONTEND_URL }
if (-not $googleCallbackOrigin) { $googleCallbackOrigin = 'http://localhost:5183' }
$googleExpectedCallback = $googleCallbackOrigin.TrimEnd('/') + '/login/oauth2/code/google'
$googleHasCredentials = [bool]$googleClient -or
    (-not [string]::IsNullOrWhiteSpace($env:GOOGLE_CLIENT_ID) -and -not [string]::IsNullOrWhiteSpace($env:GOOGLE_CLIENT_SECRET))

if ($ValidateOnly) {
    [pscustomobject]@{
        GoogleConfigured = $googleHasCredentials
        JsonWebClient = [bool]$googleClient
        ExpectedCallbackPresent = [bool]($googleClient -and (@($googleClient.redirect_uris) -contains $googleExpectedCallback))
        ExpectedCallback = $googleExpectedCallback
    }
    return
}

$originalGoogleClientId = [Environment]::GetEnvironmentVariable('GOOGLE_CLIENT_ID', 'Process')
$originalJwtSecret = [Environment]::GetEnvironmentVariable('JWT_SECRET', 'Process')
$originalAdminMfaKey = [Environment]::GetEnvironmentVariable('ADMIN_MFA_KEY', 'Process')
$originalAdminCookieSecure = [Environment]::GetEnvironmentVariable('ADMIN_COOKIE_SECURE', 'Process')
$originalAdminAllowedOrigins = [Environment]::GetEnvironmentVariable('ADMIN_ALLOWED_ORIGINS', 'Process')
$originalGoogleClientSecret = [Environment]::GetEnvironmentVariable('GOOGLE_CLIENT_SECRET', 'Process')
$googleTransportLogNames = @(
    'LOGGING_LEVEL_ORG_SPRINGFRAMEWORK_WEB_CLIENT',
    'LOGGING_LEVEL_ORG_SPRINGFRAMEWORK_HTTP_CLIENT',
    'LOGGING_LEVEL_ORG_SPRINGFRAMEWORK_HTTP_CONVERTER',
    'LOGGING_LEVEL_ORG_SPRINGFRAMEWORK_SECURITY_OAUTH2_CLIENT',
    'LOGGING_LEVEL_ORG_APACHE_HC_CLIENT5_HTTP',
    'LOGGING_LEVEL_ORG_APACHE_HC_CORE5_HTTP'
)
$originalGoogleTransportLogLevels = @{}
foreach ($googleTransportLogName in $googleTransportLogNames) {
    $originalGoogleTransportLogLevels[$googleTransportLogName] = [Environment]::GetEnvironmentVariable($googleTransportLogName, 'Process')
}
$backendExitCode = 1
try {
    # This explicit local launcher supplies a stable private encryption key for Owner MFA.
    # The application itself never creates a production key or weakens its Secure cookie default.
    if ([string]::IsNullOrWhiteSpace($originalAdminMfaKey)) {
        if (-not (Test-Path -LiteralPath $adminMfaKeyPath)) {
            $adminRandomBytes = New-Object byte[] 32
            $adminRandom = [Security.Cryptography.RandomNumberGenerator]::Create()
            try {
                $adminRandom.GetBytes($adminRandomBytes)
                $adminKeyText = [Convert]::ToBase64String($adminRandomBytes)
                try {
                    $adminKeyFile = [IO.File]::Open($adminMfaKeyPath, [IO.FileMode]::CreateNew, [IO.FileAccess]::Write, [IO.FileShare]::None)
                    try {
                        $adminKeyBytes = [Text.Encoding]::UTF8.GetBytes($adminKeyText)
                        $adminKeyFile.Write($adminKeyBytes, 0, $adminKeyBytes.Length)
                    } finally {
                        $adminKeyFile.Dispose()
                        if ($adminKeyBytes) { [Array]::Clear($adminKeyBytes, 0, $adminKeyBytes.Length) }
                    }
                } catch [IO.IOException] {
                    if (-not (Test-Path -LiteralPath $adminMfaKeyPath)) { throw }
                }
            } finally {
                $adminRandom.Dispose()
                [Array]::Clear($adminRandomBytes, 0, $adminRandomBytes.Length)
                $adminKeyText = $null
            }
            if ($env:OS -eq 'Windows_NT') {
                $adminAccess = Get-Acl -LiteralPath $adminMfaKeyPath
                $adminAccess.SetAccessRuleProtection($true, $false)
                $adminIdentity = [Security.Principal.WindowsIdentity]::GetCurrent().User
                $adminAccess.AddAccessRule([Security.AccessControl.FileSystemAccessRule]::new($adminIdentity, 'FullControl', 'Allow'))
                $adminAccess.AddAccessRule([Security.AccessControl.FileSystemAccessRule]::new([Security.Principal.SecurityIdentifier]::new('S-1-5-18'), 'FullControl', 'Allow'))
                Set-Acl -LiteralPath $adminMfaKeyPath -AclObject $adminAccess
            }
        }
        $localAdminMfaKey = [IO.File]::ReadAllText($adminMfaKeyPath).Trim()
        try { $decodedAdminMfaKey = [Convert]::FromBase64String($localAdminMfaKey) }
        catch { throw 'The local MFA key is invalid. Restore its private backup or provide ADMIN_MFA_KEY; do not replace an existing key without a recovery plan.' }
        try {
            if ($decodedAdminMfaKey.Length -ne 32) { throw 'The local MFA key must contain exactly 32 random bytes. Restore its private backup or provide ADMIN_MFA_KEY.' }
        } finally { [Array]::Clear($decodedAdminMfaKey, 0, $decodedAdminMfaKey.Length) }
        [Environment]::SetEnvironmentVariable('ADMIN_MFA_KEY', $localAdminMfaKey, 'Process')
        $localAdminMfaKey = $null
    }
    if ([string]::IsNullOrWhiteSpace($originalAdminCookieSecure)) {
        [Environment]::SetEnvironmentVariable('ADMIN_COOKIE_SECURE', 'false', 'Process')
    }
    if ([string]::IsNullOrWhiteSpace($originalAdminAllowedOrigins)) {
        # Let Spring load an explicit local allowlist from .env. An environment
        # default here would silently override LAN origins configured in that file.
        $hasLocalAdminOrigins = (Test-Path -LiteralPath $localConfigPath) -and
            [bool](Select-String -LiteralPath $localConfigPath -Pattern '^\s*ADMIN_ALLOWED_ORIGINS\s*=' -Quiet)
        if (-not $hasLocalAdminOrigins) {
            [Environment]::SetEnvironmentVariable('ADMIN_ALLOWED_ORIGINS', 'http://localhost:5184,http://127.0.0.1:5184', 'Process')
        }
    }
    if ([string]::IsNullOrWhiteSpace($originalJwtSecret)) {
        if (-not (Test-Path -LiteralPath $jwtSecretPath)) {
            $randomBytes = New-Object byte[] 64
            $random = [Security.Cryptography.RandomNumberGenerator]::Create()
            try { $random.GetBytes($randomBytes) } finally { $random.Dispose() }
            [IO.File]::WriteAllText($jwtSecretPath, [Convert]::ToBase64String($randomBytes), [Text.UTF8Encoding]::new($false))
            if ($env:OS -eq 'Windows_NT') {
                $access = Get-Acl -LiteralPath $jwtSecretPath
                $access.SetAccessRuleProtection($true, $false)
                $identity = [Security.Principal.WindowsIdentity]::GetCurrent().User
                $access.AddAccessRule([Security.AccessControl.FileSystemAccessRule]::new($identity, 'FullControl', 'Allow'))
                $access.AddAccessRule([Security.AccessControl.FileSystemAccessRule]::new([Security.Principal.SecurityIdentifier]::new('S-1-5-18'), 'FullControl', 'Allow'))
                Set-Acl -LiteralPath $jwtSecretPath -AclObject $access
            }
        }
        $localJwtSecret = [IO.File]::ReadAllText($jwtSecretPath).Trim()
        if ($localJwtSecret.Length -lt 44) { throw 'The local JWT key is invalid. Restore its private backup or provide JWT_SECRET.' }
        [Environment]::SetEnvironmentVariable('JWT_SECRET', $localJwtSecret, 'Process')
    }
    # OAuth token requests can carry confidential form fields. Keep transport
    # logging below DEBUG without changing the rest of the application's logs.
    foreach ($googleTransportLogName in $googleTransportLogNames) {
        [Environment]::SetEnvironmentVariable($googleTransportLogName, 'INFO', 'Process')
    }
    if ($googleClient) {
        [Environment]::SetEnvironmentVariable('GOOGLE_CLIENT_ID', [string]$googleClient.client_id, 'Process')
        [Environment]::SetEnvironmentVariable('GOOGLE_CLIENT_SECRET', [string]$googleClient.client_secret, 'Process')
        if (@($googleClient.redirect_uris) -notcontains $googleExpectedCallback) {
            Write-Warning 'The downloaded JSON does not list the expected callback. Check the Google Console redirect allowlist.'
        }
    }
    # Prepare direct Maven startup once, using only this checkout's managed local
    # keys. Preserve user-authored .env files and never export external key overrides.
    if (-not (Test-Path -LiteralPath $localConfigPath) -and
            [string]::IsNullOrWhiteSpace($originalJwtSecret) -and
            [string]::IsNullOrWhiteSpace($originalAdminMfaKey)) {
        $localSettings = [ordered]@{
            JWT_SECRET = [Environment]::GetEnvironmentVariable('JWT_SECRET', 'Process')
            ADMIN_MFA_KEY = [Environment]::GetEnvironmentVariable('ADMIN_MFA_KEY', 'Process')
            ADMIN_COOKIE_SECURE = [Environment]::GetEnvironmentVariable('ADMIN_COOKIE_SECURE', 'Process')
            ADMIN_ALLOWED_ORIGINS = [Environment]::GetEnvironmentVariable('ADMIN_ALLOWED_ORIGINS', 'Process')
        }
        if ($googleClient) {
            $localSettings.GOOGLE_CLIENT_ID = [string]$googleClient.client_id
            $localSettings.GOOGLE_CLIENT_SECRET = [string]$googleClient.client_secret
        }
        $localLines = @('# Private local Maven configuration. Do not commit or share.')
        foreach ($entry in $localSettings.GetEnumerator()) {
            # This is Java .properties syntax, not a shell script or quoted dotenv.
            $escaped = ([string]$entry.Value).Replace('\', '\\').Replace("`r", '\r').Replace("`n", '\n').Replace("`t", '\t')
            if ($escaped.StartsWith(' ')) { $escaped = '\' + $escaped }
            $localLines += [string]$entry.Key + '=' + $escaped
        }
        $localConfigFile = $null
        try {
            $localConfigFile = [IO.File]::Open($localConfigPath, [IO.FileMode]::CreateNew, [IO.FileAccess]::Write, [IO.FileShare]::None)
            $localConfigFile.Dispose()
            $localConfigFile = $null
            # Restrict the empty file before putting credentials in it.
            if ($env:OS -eq 'Windows_NT') {
                Set-Acl -LiteralPath $localConfigPath -AclObject (Get-Acl -LiteralPath $jwtSecretPath)
            }
            [IO.File]::WriteAllText($localConfigPath, ($localLines -join "`n") + "`n", [Text.UTF8Encoding]::new($false))
        } finally {
            if ($localConfigFile) { $localConfigFile.Dispose() }
            $localSettings = $null
            $localLines = $null
            $escaped = $null
        }
    }
    Write-Host ('Google OAuth credentials configured: ' + $googleHasCredentials)
    if ($PrepareOnly) {
        Write-Host ('Local Maven configuration present: ' + (Test-Path -LiteralPath $localConfigPath))
        $backendExitCode = 0
    } else {
        Push-Location -LiteralPath $backendDirectory
        try {
            $mavenArguments = @('-B', "-Dmaven.repo.local=$MavenRepository")
            if ($Offline) { $mavenArguments += '-o' }
            $mavenArguments += 'spring-boot:run'
            & (Join-Path $backendDirectory 'mvnw.cmd') @mavenArguments
            $backendExitCode = $LASTEXITCODE
        } finally {
            Pop-Location
        }
    }
} finally {
    [Environment]::SetEnvironmentVariable('JWT_SECRET', $originalJwtSecret, 'Process')
    [Environment]::SetEnvironmentVariable('ADMIN_MFA_KEY', $originalAdminMfaKey, 'Process')
    [Environment]::SetEnvironmentVariable('ADMIN_COOKIE_SECURE', $originalAdminCookieSecure, 'Process')
    [Environment]::SetEnvironmentVariable('ADMIN_ALLOWED_ORIGINS', $originalAdminAllowedOrigins, 'Process')
    [Environment]::SetEnvironmentVariable('GOOGLE_CLIENT_ID', $originalGoogleClientId, 'Process')
    [Environment]::SetEnvironmentVariable('GOOGLE_CLIENT_SECRET', $originalGoogleClientSecret, 'Process')
    foreach ($googleTransportLogName in $googleTransportLogNames) {
        [Environment]::SetEnvironmentVariable($googleTransportLogName, $originalGoogleTransportLogLevels[$googleTransportLogName], 'Process')
    }
}
exit $backendExitCode
