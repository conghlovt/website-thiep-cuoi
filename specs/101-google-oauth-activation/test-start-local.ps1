$ErrorActionPreference = 'Stop'
$fixtureDirectory = Join-Path $PSScriptRoot '.tmp-config-tests'
New-Item -ItemType Directory -Path $fixtureDirectory -Force | Out-Null
$launcher = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..\THIEP_CUOI_ONL\be\start-local.ps1'))
$validPath = Join-Path $fixtureDirectory 'fixture-valid.json'
$invalidPath = Join-Path $fixtureDirectory 'fixture-invalid.json'
$desktopPath = Join-Path $fixtureDirectory 'fixture-desktop.json'
$partialPath = Join-Path $fixtureDirectory 'fixture-partial.json'
$fixturePaths = @($validPath,$invalidPath,$desktopPath,$partialPath)
$checks = [ordered]@{}
try {
    '{"web":{"client_id":"test-client.apps.googleusercontent.com","client_secret":"not-a-real-client-secret","redirect_uris":["http://localhost:5183/login/oauth2/code/google"]}}' | Set-Content -LiteralPath $validPath -Encoding utf8
    '{invalid:NOT_REAL_SENSITIVE_TEST_MARKER' | Set-Content -LiteralPath $invalidPath -Encoding utf8
    '{"installed":{"client_id":"test","client_secret":"test"}}' | Set-Content -LiteralPath $desktopPath -Encoding utf8
    '{"web":{"client_id":"test"}}' | Set-Content -LiteralPath $partialPath -Encoding utf8
    $beforeId = [Environment]::GetEnvironmentVariable('GOOGLE_CLIENT_ID','Process')
    $beforeSecret = [Environment]::GetEnvironmentVariable('GOOGLE_CLIENT_SECRET','Process')
    $result = & $launcher -GoogleCredentialsFile $validPath -ValidateOnly
    $checks.validWeb = $result.GoogleConfigured -and $result.JsonWebClient -and $result.ExpectedCallbackPresent
    $checks.validationDoesNotChangeEnvironment = ([Environment]::GetEnvironmentVariable('GOOGLE_CLIENT_ID','Process') -eq $beforeId) -and ([Environment]::GetEnvironmentVariable('GOOGLE_CLIENT_SECRET','Process') -eq $beforeSecret)
    try { & $launcher -GoogleCredentialsFile $invalidPath -ValidateOnly | Out-Null; $checks.malformedIsSafe = $false } catch { $checks.malformedIsSafe = -not $_.Exception.Message.Contains('NOT_REAL_SENSITIVE_TEST_MARKER') }
    try { & $launcher -GoogleCredentialsFile $desktopPath -ValidateOnly | Out-Null; $checks.desktopRejected = $false } catch { $checks.desktopRejected = $true }
    try { & $launcher -GoogleCredentialsFile $partialPath -ValidateOnly | Out-Null; $checks.partialRejected = $false } catch { $checks.partialRejected = $true }
    $allPassed = -not ($checks.Values -contains $false)
    [pscustomobject]@{checks=$checks;allPassed=$allPassed} | ConvertTo-Json -Depth 4 | Set-Content (Join-Path $PSScriptRoot 'startup-tests.json') -Encoding utf8
    Write-Output ('startup_checks=' + $checks.Count + '; all_passed=' + $allPassed)
    if (-not $allPassed) { throw 'Startup validation checks failed.' }
} finally {
    foreach($fixturePath in $fixturePaths){if(Test-Path -LiteralPath $fixturePath){Remove-Item -LiteralPath $fixturePath -Force}}
    if((Test-Path -LiteralPath $fixtureDirectory) -and @(Get-ChildItem -LiteralPath $fixtureDirectory -Force).Count -eq 0){Remove-Item -LiteralPath $fixtureDirectory}
}
