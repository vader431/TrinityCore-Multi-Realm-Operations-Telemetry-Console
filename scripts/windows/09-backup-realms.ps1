# ==============================================================================
# scripts/windows/09-backup-realms.ps1 - Windows Automated Database Backups
# ==============================================================================
$PSScriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition
Import-Module "$PSScriptRoot/common.psm1" -Force

Write-Header "TrinityCore Windows Database Backup Routine"

$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$targetDir = "$env:BACKUP_DIR/$timestamp"
New-Item -ItemType Directory -Force -Path $targetDir | Out-Null

Write-Info "Destination Directory: $targetDir"

$databases = @("auth", "characters_dalaran", "hotfixes_dalaran", "characters_icecrown", "hotfixes_icecrown")
foreach ($db in $databases) {
    Write-Info "Exporting $db..."
    $dumpFile = "$targetDir/${db}_${timestamp}.sql"
    & mysqldump.exe -h $env:DB_HOST -P $env:DB_PORT -u $env:DB_USER $(if ($env:DB_PASS) { "-p$($env:DB_PASS)" }) --single-transaction --routines $db --result-file=$dumpFile

    if (Test-Path $dumpFile) {
        $zipFile = "$targetDir/${db}_${timestamp}.zip"
        Compress-Archive -Path $dumpFile -DestinationPath $zipFile -Force
        Remove-Item -Path $dumpFile -Force
        Write-Success "  [OK] Compressed: $zipFile"
    }
}

# Generate SHA-256 Checksums
Write-Info "Calculating SHA-256 archive checksums..."
$zipFiles = Get-ChildItem -Path $targetDir -Filter "*.zip"
$manifest = @()
foreach ($zf in $zipFiles) {
    $hash = (Get-FileHash -Path $zf.FullName -Algorithm SHA256).Hash
    $manifest += "$hash  $($zf.Name)"
    & icacls.exe $zf.FullName /inheritance:r /grant:r "$($env:USERNAME):(R,W)" | Out-Null
}
$manifestFile = "$targetDir/SHA256SUMS"
$manifest | Set-Content -Path $manifestFile -Encoding UTF8
& icacls.exe $manifestFile /inheritance:r /grant:r "$($env:USERNAME):(R,W)" | Out-Null
Write-Success "  [OK] SHA256SUMS written and secured."

# Off-Site Backup Replication (rclone / S3 Target)
$rcloneRemote = $env:RCLONE_REMOTE
if (-not $rcloneRemote) { $rcloneRemote = $env:S3_BACKUP_REMOTE }

if ($rcloneRemote) {
    if (Get-Command rclone -ErrorAction SilentlyContinue) {
        Write-Info "Replicating snapshot to remote endpoint: $rcloneRemote/$timestamp..."
        & rclone copy $targetDir "$rcloneRemote/$timestamp" --checksum --transfers 4 --fast-list
        Write-Success "  [OK] Off-site replication completed."
    } else {
        Write-Warn "RCLONE_REMOTE defined but 'rclone.exe' not found in PATH."
    }
} else {
    Write-Info "No off-site replication remote configured (set RCLONE_REMOTE=s3:bucket/wow-backups)."
}

Write-Info "Pruning backups older than 7 days..."
Get-ChildItem -Path $env:BACKUP_DIR -Directory | Where-Object { $_.CreationTime -lt (Get-Date).AddDays(-7) } | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue

Write-Success "Backup routine finished."
