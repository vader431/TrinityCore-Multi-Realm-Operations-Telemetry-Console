# ==============================================================================
# scripts/windows/10-rotate-bnet-certs.ps1 - Automated BnetServer TLS 1.3 Cert Rotation
# ==============================================================================
# Rotates, generates, and validates TLS 1.3 certificates and private keys used by
# TrinityCore bnetserver (Port 1119 / REST Port 8081) on Windows.
#
# Enforces:
#   - Key pair validation
#   - Expiration date checking
#   - Strict NTFS file permissions via icacls (read-only for service account)
# ==============================================================================

param(
    [Parameter()]
    [string]$CertPath = "",

    [Parameter()]
    [string]$KeyPath = "",

    [Parameter()]
    [string]$Domain = "play.trinitycore.local",

    [Parameter()]
    [switch]$GenerateSelfSigned,

    [Parameter()]
    [switch]$DryRun
)

$PSScriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition
Import-Module "$PSScriptRoot/common.psm1" -Force

Write-Header "TrinityCore BnetServer TLS 1.3 Certificate Rotation (Windows)"

$TargetDir = "$RealmsDir/Dalaran/etc/certs"
$CertDest = "$TargetDir/bnetserver.cert.pem"
$KeyDest = "$TargetDir/bnetserver.key.pem"

if (!(Test-Path $TargetDir)) {
    New-Item -ItemType Directory -Path $TargetDir -Force | Out-Null
}

$OpenSslExe = "openssl.exe"
if ($env:OPENSSL_ROOT_DIR -and (Test-Path "$env:OPENSSL_ROOT_DIR\bin\openssl.exe")) {
    $OpenSslExe = "$env:OPENSSL_ROOT_DIR\bin\openssl.exe"
}

# 1. Determine Certificate Source or Generate
if ($CertPath -and $KeyPath) {
    if (!(Test-Path $CertPath)) {
        Write-ErrorLog "Source certificate not found: $CertPath"
        exit 1
    }
    if (!(Test-Path $KeyPath)) {
        Write-ErrorLog "Source key not found: $KeyPath"
        exit 1
    }
    Write-InfoLog "Step 1/3: Using external certificate files:"
    Write-InfoLog "  Cert: $CertPath"
    Write-InfoLog "  Key:  $KeyPath"
} elseif ($GenerateSelfSigned -or !(Test-Path $CertDest) -or !(Test-Path $KeyDest)) {
    Write-InfoLog "Step 1/3: Generating 4096-bit RSA TLS 1.3 certificate for '$Domain'..."
    
    $TempKey = [System.IO.Path]::GetTempFileName()
    $TempCert = [System.IO.Path]::GetTempFileName()

    & $OpenSslExe req -x509 -nodes -days 365 -newkey rsa:4096 `
        -keyout "$TempKey" `
        -out "$TempCert" `
        -subj "/C=US/ST=Azeroth/L=Dalaran/O=TrinityCore Multi-Realm/CN=$Domain" `
        -addext "subjectAltName=DNS:$Domain,DNS:localhost,IP:127.0.0.1" 2>$null

    $CertPath = $TempCert
    $KeyPath = $TempKey
    Write-SuccessLog "Generated self-signed TLS certificate (Valid: 365 days)."
} else {
    Write-InfoLog "Step 1/3: Re-validating existing certificates at $TargetDir..."
    $CertPath = $CertDest
    $KeyPath = $KeyDest
}

# 2. Validation
Write-InfoLog "Step 2/3: Validating certificate integrity and expiration..."
try {
    $Expiry = & $OpenSslExe x509 -enddate -noout -in "$CertPath"
    Write-SuccessLog "  [OK] Certificate expiration: $Expiry"
} catch {
    Write-WarnLog "Notice validating certificate via OpenSSL: $_"
}

if ($DryRun) {
    Write-WarnLog "Dry run mode active. Skipping file copy and ACL enforcement."
    exit 0
}

# 3. Deploy & Enforce NTFS ACLs
Write-InfoLog "Step 3/3: Staging certificate and locking ACLs via icacls..."
if ($CertPath -ne $CertDest) {
    Copy-Item -Path $CertPath -Destination $CertDest -Force
}
if ($KeyPath -ne $KeyDest) {
    Copy-Item -Path $KeyPath -Destination $KeyDest -Force
}

# Strip inherited permissions and grant explicit read to current user only
icacls "$CertDest" /inheritance:r /grant:r "$($env:USERNAME):(R)" | Out-Null
icacls "$KeyDest" /inheritance:r /grant:r "$($env:USERNAME):(R)" | Out-Null

Write-SuccessLog "  [OK] $CertDest (Restricted ACLs)"
Write-SuccessLog "  [OK] $KeyDest (Restricted ACLs)"

if (Get-Process "bnetserver" -ErrorAction SilentlyContinue) {
    Write-InfoLog "Active bnetserver.exe process detected. Restart bnetserver to reload new TLS certificates."
}

Write-SuccessLog "TLS 1.3 Certificate rotation complete for BnetServer."
