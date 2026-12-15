# ==============================================================================
# scripts/windows/04-extract-data.ps1 - Windows Multi-Version Asset Extraction
# ==============================================================================
param(
    [Parameter(Mandatory = $true)]
    [string]$ClientDir,
    [string]$Version = "auto",
    [string]$OutDir = ""
)

$PSScriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition
Import-Module "$PSScriptRoot/common.psm1" -Force

Write-Header "TrinityCore Multi-Version Client Asset Extraction Pipeline (Windows)"

$detectedVersion = if ($Version -ne "auto") {
    $Version
} elseif ($ClientDir -match "_classic_|3\.4\.3") {
    "3.4.3"
} else {
    "11.1.0"
}

$toolsBin = if ($detectedVersion -eq "3.4.3") {
    "$env:REALMS_DIR/Dalaran/bin"
} else {
    "$env:REALMS_DIR/Icecrown/bin"
}

$targetDataDir = if ($OutDir) {
    $OutDir
} elseif ($detectedVersion -eq "3.4.3") {
    $env:DATA_DIR_343
} else {
    $env:DATA_DIR_1110
}

if (-not (Test-Path $ClientDir)) {
    Write-ErrorLog "Client directory not found: $ClientDir"
    exit 1
}

$extractors = @("mapextractor.exe", "vmap4extractor.exe", "vmap4assembler.exe", "mmaps_generator.exe")
foreach ($t in $extractors) {
    if (-not (Test-Path "$toolsBin/$t")) {
        Write-ErrorLog "Required extractor tool '$t' for version $detectedVersion not found in '$toolsBin'."
        exit 1
    }
}

New-Item -ItemType Directory -Force -Path $targetDataDir | Out-Null
$tempWork = "$env:TEMP/tc-extract-$detectedVersion"
New-Item -ItemType Directory -Force -Path $tempWork | Out-Null
Set-Location $tempWork

Write-Info "Detected Client Version:    $detectedVersion"
Write-Info "Using Branch Extractors:    $toolsBin"
Write-Info "Version-Scoped Target Pool: $targetDataDir"

Write-Info "Step 1/4: Running mapextractor.exe ($detectedVersion) for DB2/DBC, GameTables and Maps..."
& "$toolsBin/mapextractor.exe" -i $ClientDir -o $tempWork -e 7 -f 0

@("dbc", "gt", "Cameras", "maps") | ForEach-Object {
    if (Test-Path "$tempWork/$_") {
        Move-Item -Path "$tempWork/$_" -Destination $targetDataDir -Force
    }
}

Write-Info "Step 2/4: Running vmap4extractor.exe..."
& "$toolsBin/vmap4extractor.exe" -d "$ClientDir/Data"

Write-Info "Step 3/4: Assembling VMaps with vmap4assembler.exe..."
New-Item -ItemType Directory -Force -Path "$tempWork/vmaps" | Out-Null
& "$toolsBin/vmap4assembler.exe" "$tempWork/buildings" "$tempWork/vmaps"

if (Test-Path "$tempWork/vmaps") {
    Move-Item -Path "$tempWork/vmaps" -Destination $targetDataDir -Force
}

Write-Info "Step 4/4: Generating MMaps with mmaps_generator.exe..."
New-Item -ItemType Directory -Force -Path "$tempWork/mmaps" | Out-Null
& "$toolsBin/mmaps_generator.exe"

if (Test-Path "$tempWork/mmaps") {
    Move-Item -Path "$tempWork/mmaps" -Destination $targetDataDir -Force
}

Remove-Item -Path $tempWork -Recurse -Force -ErrorAction SilentlyContinue
Write-Success "Client asset extraction ($detectedVersion) complete. Version-scoped data staged at: $targetDataDir"
