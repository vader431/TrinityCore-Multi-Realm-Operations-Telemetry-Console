# ==============================================================================
# scripts/windows/06-deploy-configs.ps1 - Windows Multi-Version Config Deployment
# ==============================================================================
$PSScriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition
$RootDir = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
Import-Module "$PSScriptRoot/common.psm1" -Force

Write-Header "TrinityCore Multi-Version Config Deployment (Forward Slashes & NTFS ACLs)"

$bnetTemplate = "$RootDir/resources/bnetserver.conf.template"
$worldTemplate = "$RootDir/resources/worldserver.conf.template"

# Ensure all paths use FORWARD SLASHES for TrinityCore config parser!
$forwardDataDir343 = ConvertTo-ForwardSlashes $env:DATA_DIR_343
$forwardDataDir1110 = ConvertTo-ForwardSlashes $env:DATA_DIR_1110
$forwardDalaranDir = ConvertTo-ForwardSlashes "$($env:REALMS_DIR)/Dalaran"
$forwardIcecrownDir = ConvertTo-ForwardSlashes "$($env:REALMS_DIR)/Icecrown"

# 1. Deploy BnetServer Config
Write-Info "Deploying centralized bnetserver.conf..."
$bnetContent = Get-Content $bnetTemplate -Raw
$bnetContent = $bnetContent.Replace('${DB_HOST}', $env:DB_HOST)
$bnetContent = $bnetContent.Replace('${DB_PORT}', $env:DB_PORT)
$bnetContent = $bnetContent.Replace('${DB_USER}', $env:DB_USER)
$bnetContent = $bnetContent.Replace('${DB_PASS}', $env:DB_PASS)
$bnetContent = $bnetContent.Replace('${REALM_DIR}', $forwardDalaranDir)

$bnetOut = "$env:REALMS_DIR/Dalaran/etc/bnetserver.conf"
Set-Content -Path $bnetOut -Value $bnetContent -Encoding UTF8 -NoNewline
Write-Success "  [DEPLOYED] $bnetOut"

# 2. Deploy Dalaran WorldServer Config (WotLK Classic 3.4.3 Build 54261)
Write-Info "Deploying Dalaran worldserver.conf (3.4.3 -> $forwardDataDir343)..."
$dalaranContent = Get-Content $worldTemplate -Raw
$dalaranContent = $dalaranContent.Replace('${REALM_ID}', '1')
$dalaranContent = $dalaranContent.Replace('${REALM_PORT}', '8085')
$dalaranContent = $dalaranContent.Replace('${REALM_NAME}', 'Dalaran')
$dalaranContent = $dalaranContent.Replace('${DATA_DIR}', $forwardDataDir343)
$dalaranContent = $dalaranContent.Replace('${DB_HOST}', $env:DB_HOST)
$dalaranContent = $dalaranContent.Replace('${DB_PORT}', $env:DB_PORT)
$dalaranContent = $dalaranContent.Replace('${DB_USER}', $env:DB_USER)
$dalaranContent = $dalaranContent.Replace('${DB_PASS}', $env:DB_PASS)
$dalaranContent = $dalaranContent.Replace('${WORLD_DB}', 'world_dalaran')
$dalaranContent = $dalaranContent.Replace('${CHAR_DB}', 'characters_dalaran')
$dalaranContent = $dalaranContent.Replace('${HOTFIX_DB}', 'hotfixes_dalaran')
$dalaranContent = $dalaranContent.Replace('${RATE_XP_KILL}', '1')
$dalaranContent = $dalaranContent.Replace('${RATE_XP_QUEST}', '1')
$dalaranContent = $dalaranContent.Replace('${RATE_XP_EXPLORE}', '1')
$dalaranContent = $dalaranContent.Replace('${REALM_DIR}', $forwardDalaranDir)

$dalaranOut = "$env:REALMS_DIR/Dalaran/etc/worldserver.conf"
Set-Content -Path $dalaranOut -Value $dalaranContent -Encoding UTF8 -NoNewline
Write-Success "  [DEPLOYED] $dalaranOut"

# 3. Deploy Icecrown WorldServer Config (The War Within 11.1.0 Build 60257)
Write-Info "Deploying Icecrown worldserver.conf (11.1.0 -> $forwardDataDir1110)..."
$icecrownContent = Get-Content $worldTemplate -Raw
$icecrownContent = $icecrownContent.Replace('${REALM_ID}', '2')
$icecrownContent = $icecrownContent.Replace('${REALM_PORT}', '8086')
$icecrownContent = $icecrownContent.Replace('${REALM_NAME}', 'Icecrown')
$icecrownContent = $icecrownContent.Replace('${DATA_DIR}', $forwardDataDir1110)
$icecrownContent = $icecrownContent.Replace('${DB_HOST}', $env:DB_HOST)
$icecrownContent = $icecrownContent.Replace('${DB_PORT}', $env:DB_PORT)
$icecrownContent = $icecrownContent.Replace('${DB_USER}', $env:DB_USER)
$icecrownContent = $icecrownContent.Replace('${DB_PASS}', $env:DB_PASS)
$icecrownContent = $icecrownContent.Replace('${WORLD_DB}', 'world_icecrown')
$icecrownContent = $icecrownContent.Replace('${CHAR_DB}', 'characters_icecrown')
$icecrownContent = $icecrownContent.Replace('${HOTFIX_DB}', 'hotfixes_icecrown')
$icecrownContent = $icecrownContent.Replace('${RATE_XP_KILL}', '7')
$icecrownContent = $icecrownContent.Replace('${RATE_XP_QUEST}', '7')
$icecrownContent = $icecrownContent.Replace('${RATE_XP_EXPLORE}', '7')
$icecrownContent = $icecrownContent.Replace('${REALM_DIR}', $forwardIcecrownDir)

$icecrownOut = "$env:REALMS_DIR/Icecrown/etc/worldserver.conf"
Set-Content -Path $icecrownOut -Value $icecrownContent -Encoding UTF8 -NoNewline
Write-Success "  [DEPLOYED] $icecrownOut"

# 4. Harden NTFS ACLs with icacls
Write-Info "Hardening NTFS permissions on credential-bearing configuration files..."
$currentUser = [System.Security.Principal.WindowsIdentity]::GetCurrent().Name
@($bnetOut, $dalaranOut, $icecrownOut) | ForEach-Object {
    & icacls.exe $_ /inheritance:r /grant:r "${currentUser}:(R,W)" "Administrators:(R,W)" | Out-Null
    Write-Success "  [PROTECTED] ACLs restricted for $_"
}

Write-Success "Multi-version configuration deployment and ACL hardening complete."
