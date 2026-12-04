# Scripts

One line per script: name, purpose, example.

| Script | Purpose | Example |
|---|---|---|
| `tests\Run-Tests.ps1` | Install (first run) and run the Playwright browser tests; `-Quiet` prints one line, or the failures; `-Workers` caps parallel tests; `-Coverage` prints line coverage of the inline script and the lines no test ran | `& .\tests\Run-Tests.ps1 -Quiet -Coverage` |
| `tests\Run-Mutation.ps1` | Apply each mutant in `tests\mutants.js` to a scratch copy of `index.html` and run the suite on it; lists survivors; `-WhatIf` only checks the mutants apply | `& .\tests\Run-Mutation.ps1 -Workers 4` |
