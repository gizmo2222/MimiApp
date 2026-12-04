<#
.SYNOPSIS
Runs the Playwright browser tests for Mimi's 3D Print Shop.

.DESCRIPTION
Installs the dev-only test dependencies and Chromium on first use, then runs every spec in
tests\specs against the repo root served on http://127.0.0.1:8765/. Exits non-zero if any test fails.
The app itself (index.html) stays dependency-free; only this folder has a package.json.

.PARAMETER Quiet
Print only a one-line result, plus the failing tests' output when something fails.

.PARAMETER Grep
Run only the tests whose title matches this pattern.

.EXAMPLE
& .\tests\Run-Tests.ps1 -Quiet
#>
[CmdletBinding()]
param(
    [switch]$Quiet,
    [string]$Grep
)

$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    if (-not (Test-Path (Join-Path $PSScriptRoot 'node_modules\@playwright\test'))) {
        npm install --no-fund --no-audit | Out-Null
        if ($LASTEXITCODE -ne 0) { throw 'npm install failed' }
        npx playwright install chromium | Out-Null
        if ($LASTEXITCODE -ne 0) { throw 'playwright install failed' }
    }
    $argList = @('playwright', 'test')
    if ($Grep) { $argList += @('--grep', $Grep) }
    if ($Quiet) {
        $log = Join-Path $PSScriptRoot 'test-results\last-run.txt'
        New-Item -ItemType Directory -Force (Split-Path $log) | Out-Null
        Remove-Item Env:FORCE_COLOR -ErrorAction SilentlyContinue
        $env:NO_COLOR = '1'
        $ErrorActionPreference = 'Continue'
        $argList += @('--reporter=line')
        $out = & npx @argList 2>&1 | ForEach-Object { "$_" }
        $code = $LASTEXITCODE
        [System.IO.File]::WriteAllText($log, ($out -join "`n"))
        if ($code -eq 0) {
            ($out | Where-Object { $_ -match '^\s*\d+ passed' }) -join ' '
        } else {
            $out | Where-Object { $_ -notmatch '^\[\d+/\d+\]' -and $_ -notmatch 'Warning: The .NO_COLOR|trace-warnings' }
        }
        exit $code
    } else {
        & npx @argList
        exit $LASTEXITCODE
    }
} finally {
    Pop-Location
}
