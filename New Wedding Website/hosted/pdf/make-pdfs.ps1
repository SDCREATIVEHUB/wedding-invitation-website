# Makes one PDF per access code.
# Usage:  .\make-pdfs.ps1 -Codes "ROSE-4821","ROSE-7730" [-Link "https://your-site"]
param([Parameter(Mandatory)][string[]]$Codes, [string]$Link = "https://sdcreativehub.pages.dev")
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$edge = @("C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe","C:\Program Files\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) { throw "Microsoft Edge not found" }
$out = Join-Path $here "output"; New-Item -ItemType Directory -Force $out | Out-Null
$tpl = Get-Content (Join-Path $here "guide-template.html") -Raw -Encoding UTF8
foreach ($c in $Codes) {
  $safe = $c -replace '[^\w-]', ''
  $html = Join-Path $out "$safe.html"
  ($tpl -replace '\{\{CODE\}\}', $c -replace '\{\{LINK\}\}', ($Link -replace '^https?://','')) | Set-Content $html -Encoding UTF8
  & $edge --headless --disable-gpu --no-pdf-header-footer --virtual-time-budget=8000 "--print-to-pdf=$out\Wedding-Website-Guide-$safe.pdf" ("file:///" + ($html -replace '\\','/')) | Out-Null
  Remove-Item $html
  Write-Host "Made Wedding-Website-Guide-$safe.pdf"
}

