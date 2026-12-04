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

.PARAMETER Workers
How many browser workers run at once (Playwright's default is half the CPU cores). Use fewer on a
busy machine, where page loads can hit the 30 s test timeout.

.PARAMETER Coverage
Record Chromium's JS coverage of the page script in every test, then print the line coverage of
index.html's inline script and the lines no test ran (tests\coverage-report.js). Exits non-zero if a
test fails or coverage is below -MinCoverage.

.PARAMETER MinCoverage
With -Coverage, the lowest line coverage (percent) that still passes. Default 0.

.EXAMPLE
& .\tests\Run-Tests.ps1 -Quiet
#>
[CmdletBinding()]
param(
    [switch]$Quiet,
    [string]$Grep,
    [int]$Workers = 0,
    [switch]$Coverage,
    [double]$MinCoverage = 0
)

$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    if (-not (Test-Path (Join-Path $PSScriptRoot 'node_modules\@playwright\test'))) {
        # ci installs exactly the locked tree and fails if package.json and the lockfile disagree
        npm ci --no-fund --no-audit | Out-Null
        if ($LASTEXITCODE -ne 0) { throw 'npm ci failed' }
        npx playwright install chromium | Out-Null
        if ($LASTEXITCODE -ne 0) { throw 'playwright install failed' }
    }
    $covDir = Join-Path $PSScriptRoot 'test-results\coverage'
    if (Test-Path $covDir) { Remove-Item -Recurse -Force $covDir }
    if ($Coverage) { $env:MIMI_COVERAGE = '1' } else { Remove-Item Env:MIMI_COVERAGE -ErrorAction SilentlyContinue }
    $argList = @('playwright', 'test')
    if ($Grep) { $argList += @('--grep', $Grep) }
    if ($Workers -gt 0) { $argList += @('--workers', $Workers) }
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
    } else {
        & npx @argList
        $code = $LASTEXITCODE
    }
    if ($Coverage) {
        & node (Join-Path $PSScriptRoot 'coverage-report.js') --min $MinCoverage
        if ($LASTEXITCODE -ne 0 -and $code -eq 0) { $code = $LASTEXITCODE }
    }
    exit $code
} finally {
    Pop-Location
}
