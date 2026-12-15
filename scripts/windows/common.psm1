# ==============================================================================
# scripts/windows/common.psm1 - TrinityCore Windows PowerShell Core Module
# ==============================================================================
# Strict forward-slash path conversion, ANSI logging, MSVC/CMake/Boost detection,
# and MySQL database execution helpers for native Windows deployments.
# ==============================================================================

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

# Default Root Directories (uses E:\WoW-Server if available, falls back to C:\WoW-Server)
if (Test-Path "E:\") {
    $env:WOW_SERVER_ROOT = if ($env:WOW_SERVER_ROOT) { $env:WOW_SERVER_ROOT } else { "E:/WoW-Server" }
} else {
    $env:WOW_SERVER_ROOT = if ($env:WOW_SERVER_ROOT) { $env:WOW_SERVER_ROOT } else { "C:/WoW-Server" }
}

$env:DATA_DIR = "$($env:WOW_SERVER_ROOT)/data"
$env:DATA_DIR_343 = "$($env:DATA_DIR)/3.4.3_54261"
$env:DATA_DIR_1110 = "$($env:DATA_DIR)/11.1.0_60257"
$env:REALMS_DIR = "$($env:WOW_SERVER_ROOT)/Realms"
$env:BACKUP_DIR = "$($env:WOW_SERVER_ROOT)/backups"
$env:TC_SOURCE = if ($env:TC_SOURCE) { $env:TC_SOURCE } else { "$HOME/TrinityCore" }
$env:TC_SOURCE_343 = if ($env:TC_SOURCE_343) { $env:TC_SOURCE_343 } else { "$HOME/TrinityCore-3.4.3" }
$env:TC_SOURCE_1110 = if ($env:TC_SOURCE_1110) { $env:TC_SOURCE_1110 } else { $env:TC_SOURCE }

# Database Defaults
$env:DB_HOST = if ($env:DB_HOST) { $env:DB_HOST } else { "127.0.0.1" }
$env:DB_PORT = if ($env:DB_PORT) { $env:DB_PORT } else { "3306" }
$env:DB_USER = if ($env:DB_USER) { $env:DB_USER } else { "trinity" }
$env:DB_PASS = if ($env:DB_PASS) { $env:DB_PASS } else { "trinity" }
$env:DB_ROOT_USER = if ($env:DB_ROOT_USER) { $env:DB_ROOT_USER } else { "root" }
$env:DB_ROOT_PASS = if ($env:DB_ROOT_PASS) { $env:DB_ROOT_PASS } else { "" }

function Write-Info([string]$Message) {
    Write-Host "[INFO] $Message" -ForegroundColor Cyan
}

function Write-Success([string]$Message) {
    Write-Host "[SUCCESS] $Message" -ForegroundColor Green
}

function Write-Warn([string]$Message) {
    Write-Host "[WARN] $Message" -ForegroundColor Yellow
}

function Write-ErrorLog([string]$Message) {
    Write-Host "[ERROR] $Message" -ForegroundColor Red
}

function Write-Header([string]$Title) {
    Write-Host "`n================================================================" -ForegroundColor Cyan
    Write-Host "  $Title" -ForegroundColor Cyan
    Write-Host "================================================================`n" -ForegroundColor Cyan
}

# Converts Windows backslashes to forward slashes for TrinityCore configuration files
function ConvertTo-ForwardSlashes([string]$PathString) {
    return $PathString.Replace('\', '/')
}

# Executes SQL query via mysql.exe
function Invoke-TcMySql([string]$Query, [string]$Database = "") {
    $mysqlCmd = Get-Command "mysql.exe" -ErrorAction SilentlyContinue
    if (-not $mysqlCmd) {
        Write-ErrorLog "mysql.exe was not found in system PATH."
        return $false
    }

    $argsList = @("-h", $env:DB_HOST, "-P", $env:DB_PORT, "-u", $env:DB_USER)
    if ($env:DB_PASS) { $argsList += "-p$($env:DB_PASS)" }
    if ($Database) { $argsList += $Database }
    $argsList += @("-e", $Query)

    & mysql.exe $argsList
}

Export-ModuleMember -Function Write-Info, Write-Success, Write-Warn, Write-ErrorLog, Write-Header, ConvertTo-ForwardSlashes, Invoke-TcMySql
