<#
.SYNOPSIS
Mutation check for the browser tests: every hand-written mutant of index.html should make the suite fail.

.DESCRIPTION
Runs tests\mutate.js. It copies index.html into a scratch folder, applies one mutant from tests\mutants.js
at a time, and runs the Playwright suite against the copy on its own port. The repo's index.html is never
changed. Results go to tests\test-results\mutation.txt. Exits 0 when every mutant not marked equivalent is
killed, 1 when some survive, 2 when a mutant no longer applies or the unmutated copy fails.
Do not run it at the same time as Run-Tests.ps1: both use tests\test-results.

.PARAMETER Only
Run only the mutants whose id matches this regex (e.g. '^send-').

.PARAMETER ScratchDir
Folder for the mutated copy. Default: $env:TEMP\mimi-mutants.

.PARAMETER Port
Port the copy is served on. Default 0: pick a free port at start.

.PARAMETER Workers
How many browser workers each suite run uses (0 = Playwright's default).

.PARAMETER WhatIf
Only check that every mutant applies exactly once; write nothing and run nothing.

.EXAMPLE
& .\tests\Run-Mutation.ps1 -WhatIf

.EXAMPLE
& .\tests\Run-Mutation.ps1 -Only '^toast-' -Workers 4
#>
[CmdletBinding()]
param(
    [string]$Only,
    [string]$ScratchDir = (Join-Path $env:TEMP 'mimi-mutants'),
    [int]$Port = 0,
    [int]$Workers = 0,
    [switch]$WhatIf
)

$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    if (-not (Test-Path (Join-Path $PSScriptRoot 'node_modules\@playwright\test'))) {
        throw 'Run .\tests\Run-Tests.ps1 once first: it installs the test dependencies'
    }
    $argList = @((Join-Path $PSScriptRoot 'mutate.js'), '--scratch', $ScratchDir)
    if ($Port -gt 0) { $argList += @('--port', $Port) }
    if ($Only) { $argList += @('--only', $Only) }
    if ($Workers -gt 0) { $argList += @('--workers', $Workers) }
    if ($WhatIf) { $argList += '--dry-run' }
    & node @argList
    exit $LASTEXITCODE
} finally {
    Pop-Location
}
