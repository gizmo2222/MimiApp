<#
.SYNOPSIS
Checks tests\Take-Screenshots.ps1 by running it on a scratch folder.

.DESCRIPTION
Runs the screenshot script with -WhatIf (expects 32 listed files and nothing written), then for real
into a fresh scratch folder (expects 32 PNG files and a report with no overflow or errors). Removes the
scratch folder afterwards. Exits non-zero on any failure.

.PARAMETER Scratch
The scratch folder to use. Default $env:TEMP\mimi-shots-test. It is emptied first.

.EXAMPLE
& .\tests\Test-TakeScreenshots.ps1
#>
[CmdletBinding()]
param(
    [string]$Scratch = (Join-Path $env:TEMP 'mimi-shots-test')
)

$ErrorActionPreference = 'Stop'
$script = Join-Path $PSScriptRoot 'Take-Screenshots.ps1'
if (Test-Path $Scratch) { Remove-Item -Recurse -Force $Scratch }
try {
    $listed = & $script -OutDir $Scratch -WhatIf
    if (@($listed).Count -ne 32) { throw "-WhatIf listed $(@($listed).Count) files, expected 32" }
    if (Test-Path $Scratch) { throw '-WhatIf wrote to the output folder' }

    & $script -OutDir $Scratch | Out-Null
    $png = @(Get-ChildItem $Scratch -Filter *.png)
    if ($png.Count -ne 32) { throw "wrote $($png.Count) screenshots, expected 32" }
    $report = @(Get-Content (Join-Path $Scratch 'report.txt'))
    $bad = @($report | Where-Object { $_ -notmatch 'overflow 0px$' })
    if ($report.Count -ne 32 -or $bad.Count) { throw "report.txt: $($bad -join '; ')" }
    'Take-Screenshots.ps1: ok (32 shots, no overflow, no errors)'
}
finally {
    if (Test-Path $Scratch) { Remove-Item -Recurse -Force $Scratch }
}
