# ==============================================================================
# scripts/windows/01-setup-host.ps1 - Windows Host Audit & Toolchain Setup
# ==============================================================================
param([switch]$InstallMissing)

$PSScriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition
Import-Module "$PSScriptRoot/common.psm1" -Force

Write-Header "TrinityCore Windows Host Toolchain Audit"

function Check-Tool([string]$Name, [string]$CommandName, [string]$WingetId) {
    $found = Get-Command $CommandName -ErrorAction SilentlyContinue
    if ($found) {
        Write-Success "  [OK] $Name found ($($found.Source))"
        return $true
    } else {
        Write-Warn "  [MISSING] $Name was not found in PATH."
        if ($InstallMissing -and $WingetId) {
            Write-Info "  Attempting automated installation via winget: $WingetId"
            winget install --id $WingetId -e --silent --accept-source-agreements --accept-package-agreements
        }
        return $false
    }
}

Write-Info "Auditing core build tools and dependencies..."
Check-Tool "Git for Windows" "git.exe" "Git.Git"
Check-Tool "CMake" "cmake.exe" "Kitware.CMake"
Check-Tool "7-Zip" "7z.exe" "7zip.7zip"
Check-Tool "Node.js" "node.exe" "OpenJS.NodeJS.LTS"
Check-Tool "MariaDB / MySQL Client" "mysql.exe" "MariaDB.Server"

# Check Environment Variables
Write-Info "Checking development library environment variables..."
if ($env:BOOST_ROOT -and (Test-Path $env:BOOST_ROOT)) {
    Write-Success "  [OK] BOOST_ROOT is set: $env:BOOST_ROOT"
} else {
    Write-Warn "  [MISSING] BOOST_ROOT is not set or directory not found. Please set BOOST_ROOT (e.g. C:\local\boost_1_84_0)."
}

if ($env:OPENSSL_ROOT_DIR -and (Test-Path $env:OPENSSL_ROOT_DIR)) {
    Write-Success "  [OK] OPENSSL_ROOT_DIR is set: $env:OPENSSL_ROOT_DIR"
} else {
    Write-Warn "  [MISSING] OPENSSL_ROOT_DIR is not set. TrinityCore requires OpenSSL 3.x Win64 (e.g. C:\Program Files\OpenSSL-Win64)."
}

Write-Success "Host environment audit complete."
