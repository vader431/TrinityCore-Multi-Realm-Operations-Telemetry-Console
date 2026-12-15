# ==============================================================================
# scripts/windows/02-init-dirs.ps1 - Windows Multi-Version Directory Hierarchy
# ==============================================================================
$PSScriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition
Import-Module "$PSScriptRoot/common.psm1" -Force

Write-Header "Provisioning TrinityCore Multi-Version Directory Hierarchy (Windows: 3.4.3 + 11.1.0)"

$realms = @("Dalaran", "Icecrown")

Write-Info "Base Server Root: $env:WOW_SERVER_ROOT"
New-Item -ItemType Directory -Force -Path $env:WOW_SERVER_ROOT | Out-Null

Write-Info "Creating version-scoped client data pool (3.4.3 Build 54261): $env:DATA_DIR_343"
@("dbc", "gt", "maps", "vmaps", "mmaps") | ForEach-Object {
    New-Item -ItemType Directory -Force -Path "$($env:DATA_DIR_343)/$_" | Out-Null
}

Write-Info "Creating version-scoped client data pool (11.1.0 Build 60257): $env:DATA_DIR_1110"
@("dbc", "gt", "Cameras", "maps", "vmaps", "mmaps") | ForEach-Object {
    New-Item -ItemType Directory -Force -Path "$($env:DATA_DIR_1110)/$_" | Out-Null
}

Write-Info "Creating realm instance folders: $env:REALMS_DIR"
foreach ($realm in $realms) {
    Write-Info "  -> Realm: $realm"
    @("bin", "etc", "logs") | ForEach-Object {
        New-Item -ItemType Directory -Force -Path "$($env:REALMS_DIR)/$realm/$_" | Out-Null
    }
}

Write-Info "Creating backup repository: $env:BACKUP_DIR"
New-Item -ItemType Directory -Force -Path $env:BACKUP_DIR | Out-Null

Write-Success "Multi-version directory hierarchy successfully provisioned on Windows."
Get-ChildItem -Path $env:WOW_SERVER_ROOT -Depth 2 | Select-Object FullName
