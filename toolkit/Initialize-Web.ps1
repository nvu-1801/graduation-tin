[CmdletBinding()]
param(
    [switch]$InstallDependencies,
    [ValidatePattern('^(latest|\d+\.\d+\.\d+)$')]
    [string]$ScaffoldVersion = 'latest'
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
$repoRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$webPath = Join-Path $repoRoot 'web'
if (Test-Path -LiteralPath $webPath) { throw 'web/ exists. Inspect it manually; no files changed.' }
$nodeCommand = Get-Command node -ErrorAction Stop
$npxCommand = Get-Command npx.cmd -ErrorAction Stop
$nodeText = & $nodeCommand.Source --version
if ($LASTEXITCODE -ne 0) { throw 'Cannot read Node version.' }
$nodeVersion = [version]($nodeText.Trim().TrimStart('v'))
if ($nodeVersion.Major -ne 24) { throw "Use Node 24 LTS (.node-version). Found $nodeText." }
Push-Location -LiteralPath $repoRoot
try {
    & $npxCommand.Source --yes "create-next-app@$ScaffoldVersion" web --ts --tailwind --eslint --app --src-dir --use-npm --import-alias '@/*' --skip-install --disable-git --no-agents-md --no-agent-feedback --yes
    if ($LASTEXITCODE -ne 0) { throw 'Scaffold failed. Inspect partial web/ before retrying.' }
    if (-not (Test-Path -LiteralPath (Join-Path $webPath 'package.json'))) { throw 'Missing web/package.json.' }
    $copies = @(
        @{ Source='templates\env.example'; Target='.env.example' },
        @{ Source='templates\vercel.example.json'; Target='vercel.json' },
        @{ Source='templates\tokens.css'; Target='src\styles\tokens.css' }
    )
    foreach ($item in $copies) {
        $targetPath = Join-Path $webPath $item.Target
        if (Test-Path -LiteralPath $targetPath) { throw "Refusing overwrite: $targetPath" }
        New-Item -ItemType Directory -Path (Split-Path -Parent $targetPath) -Force | Out-Null
        Copy-Item -LiteralPath (Join-Path $PSScriptRoot $item.Source) -Destination $targetPath
    }
    if ($InstallDependencies) {
        Push-Location -LiteralPath $webPath
        try {
            $npmCommand = Get-Command npm.cmd -ErrorAction Stop
            & $npmCommand.Source install
            if ($LASTEXITCODE -ne 0) { throw 'npm install failed.' }
        } finally { Pop-Location }
    }
    Write-Host 'Created web/. No DB, cloud resource, push or deployment performed.'
    Write-Host 'Inspect package.json; install dependencies; add typecheck/unit/E2E scripts.'
    Write-Host 'Import tokens.css. Copy .env.example to ignored .env.local when connecting Supabase.'
} finally { Pop-Location }
