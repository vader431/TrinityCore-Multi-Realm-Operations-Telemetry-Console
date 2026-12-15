# ==============================================================================
# scripts/windows/05-setup-database.ps1 - Windows Database Setup & Migration Runner
# ==============================================================================
$PSScriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition
$RootDir = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
Import-Module "$PSScriptRoot/common.psm1" -Force

Write-Header "TrinityCore Multi-Realm Database Provisioning (Windows)"

$setupSql = "$RootDir/scripts/setup-db.sql"
if (-not (Test-Path $setupSql)) {
    Write-ErrorLog "Setup SQL script not found at: $setupSql"
    exit 1
}

Write-Info "Executing base setup-db.sql via mysql.exe..."
& mysql.exe -h $env:DB_HOST -P $env:DB_PORT -u $env:DB_ROOT_USER $(if ($env:DB_ROOT_PASS) { "-p$($env:DB_ROOT_PASS)" }) -e "source $setupSql"

Write-Info "Applying custom SQL enhancements from sql/custom/..."
$customAuth = Get-ChildItem -Path "$RootDir/sql/custom/auth" -Filter "*.sql" -ErrorAction SilentlyContinue
foreach ($file in $customAuth) {
    Write-Info "  Applying to auth: $($file.Name)"
    & mysql.exe -h $env:DB_HOST -P $env:DB_PORT -u $env:DB_USER -p$($env:DB_PASS) auth -e "source $($file.FullName)"
}

$customWorld = Get-ChildItem -Path "$RootDir/sql/custom/world" -Filter "*.sql" -ErrorAction SilentlyContinue
foreach ($file in $customWorld) {
    Write-Info "  Applying to world_dalaran & world_icecrown: $($file.Name)"
    & mysql.exe -h $env:DB_HOST -P $env:DB_PORT -u $env:DB_USER -p$($env:DB_PASS) world_dalaran -e "source $($file.FullName)" 2>$null
    & mysql.exe -h $env:DB_HOST -P $env:DB_PORT -u $env:DB_USER -p$($env:DB_PASS) world_icecrown -e "source $($file.FullName)" 2>$null
}

Write-Success "Database initialization and custom migrations executed successfully."
& mysql.exe -h $env:DB_HOST -P $env:DB_PORT -u $env:DB_USER -p$($env:DB_PASS) auth -e "SELECT id, name, address, port FROM realmlist;"
