<#
.SYNOPSIS
Screenshots every screen of Mimi's 3D Print Shop at phone, tablet and desktop widths, for UI review.

.DESCRIPTION
Runs tests\screenshots.js: serves the repo root (or $env:MIMI_APP_DIR) on a free 127.0.0.1 port and
takes 32 shots (320, 375, 768 and 1280 px wide; empty, picked, added, list, bottom, sent, send failed,
keyboard focus), named <width>-<state>.png, plus report.txt with each shot's horizontal overflow and any
console errors. Exits non-zero if any shot overflows or logs an error. Needs the test dependencies
(run tests\Run-Tests.ps1 once first).

.PARAMETER OutDir
Folder for the screenshots and report.txt. Default tests\test-results\screenshots (git-ignored).

.PARAMETER WhatIf
List the files it would write, without starting a server or a browser.

.EXAMPLE
& .\tests\Take-Screenshots.ps1 -OutDir "$env:TEMP\mimi-shots"
#>
[CmdletBinding()]
param(
    [string]$OutDir = (Join-Path $PSScriptRoot 'test-results\screenshots'),
    [switch]$WhatIf
)

$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    $argList = @('screenshots.js', '--out', $OutDir)
    if ($WhatIf) { $argList += '--dry-run' }
    & node @argList
    if ($LASTEXITCODE -ne 0) { throw "screenshots.js failed (exit $LASTEXITCODE)" }
}
finally {
    Pop-Location
}
