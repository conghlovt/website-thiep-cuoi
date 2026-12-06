[CmdletBinding()]
param(
    [string]$GoogleCredentialsFile,
    [switch]$ValidateOnly,
    [switch]$Offline,
    [string]$MavenRepository = (Join-Path ([Environment]::GetFolderPath('UserProfile')) '.m2\repository')
)

$ErrorActionPreference = 'Stop'
$backendDirectory = $PSScriptRoot
$workspaceDirectory = [IO.Path]::GetFullPath((Join-Path $backendDirectory '..\..'))
$googleClient = $null
$jwtSecretPath = Join-Path $backendDirectory '.jwt-local-secret'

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
    Write-Host ('Google OAuth credentials configured: ' + $googleHasCredentials)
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
} finally {
    [Environment]::SetEnvironmentVariable('JWT_SECRET', $originalJwtSecret, 'Process')
    [Environment]::SetEnvironmentVariable('GOOGLE_CLIENT_ID', $originalGoogleClientId, 'Process')
    [Environment]::SetEnvironmentVariable('GOOGLE_CLIENT_SECRET', $originalGoogleClientSecret, 'Process')
    foreach ($googleTransportLogName in $googleTransportLogNames) {
        [Environment]::SetEnvironmentVariable($googleTransportLogName, $originalGoogleTransportLogLevels[$googleTransportLogName], 'Process')
    }
}
exit $backendExitCode
