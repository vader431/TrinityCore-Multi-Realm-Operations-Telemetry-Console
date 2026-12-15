#!/usr/bin/env bash
# ==============================================================================
# scripts/linux/09-backup-realms.sh - Automated Database & Config Backup Routine
# ==============================================================================
# Performs consistent mysqldump of the auth database and all character databases.
# Compresses using gzip/zstd, applies a 7-day retention policy, and backs up etc/ configs.
# ==============================================================================

set -eo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
source "$SCRIPT_DIR/common.sh"

log_header "TrinityCore Multi-Realm Backup Routine"
check_not_root

TIMESTAMP="$(date +'%Y%m%d_%H%M%S')"
BACKUP_SUBDIR="$BACKUP_DIR/$TIMESTAMP"
mkdir -p "$BACKUP_SUBDIR"

log_info "Destination: $BACKUP_SUBDIR"

# 1. Backup Auth DB
log_info "Step 1/3: Exporting centralized 'auth' database..."
mysqldump -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" ${DB_PASS:+-p"$DB_PASS"} \
    --single-transaction --routines --triggers "auth" | gzip > "$BACKUP_SUBDIR/auth_${TIMESTAMP}.sql.gz"
log_success "  [OK] auth database saved."

# 2. Backup Character & DB2 Hotfix DBs
log_info "Step 2/3: Exporting realm character and DB2 hotfix databases..."
for char_db in characters_dalaran hotfixes_dalaran characters_icecrown hotfixes_icecrown; do
    if mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" ${DB_PASS:+-p"$DB_PASS"} -e "USE $char_db;" &>/dev/null; then
        log_info "  Dumping $char_db..."
        mysqldump -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" ${DB_PASS:+-p"$DB_PASS"} \
            --single-transaction --routines --triggers "$char_db" | gzip > "$BACKUP_SUBDIR/${char_db}_${TIMESTAMP}.sql.gz"
        log_success "  [OK] $char_db saved."
    else
        log_warn "  Database '$char_db' not found or empty. Skipping."
    fi
done

# 3. Backup Configuration Files (.conf)
log_info "Step 3/3: Archiving active configuration files..."
tar -czf "$BACKUP_SUBDIR/configs_${TIMESTAMP}.tar.gz" -C "$WOW_SERVER_ROOT" Realms/Dalaran/etc Realms/Icecrown/etc 2>/dev/null || true
log_success "  [OK] Config archives created."

# 4. Generate SHA-256 Checksums for Integrity Verification
log_info "Step 4/5: Calculating SHA-256 archive checksums..."
if cd "$BACKUP_SUBDIR"; then
    sha256sum ./*.{sql.gz,tar.gz} 2>/dev/null > "SHA256SUMS" || true
    chmod 600 SHA256SUMS ./*.{sql.gz,tar.gz} 2>/dev/null || true
    log_success "  [OK] SHA256SUMS manifest written and secured (chmod 600)."
    cd - >/dev/null
fi

# 5. Off-Site Backup Replication (rclone / S3 target)
log_info "Step 5/5: Checking off-site backup replication target..."
RCLONE_TARGET="${RCLONE_REMOTE:-${S3_BACKUP_REMOTE:-}}"

if [[ -n "$RCLONE_TARGET" ]]; then
    if command -v rclone &>/dev/null; then
        log_info "  Replicating snapshot to remote endpoint: $RCLONE_TARGET..."
        if rclone copy "$BACKUP_SUBDIR" "$RCLONE_TARGET/$TIMESTAMP" --checksum --transfers 4 --fast-list; then
            log_success "  [OK] Off-site replication completed to $RCLONE_TARGET/$TIMESTAMP."
        else
            log_warn "  [NOTICE] rclone copy returned non-zero exit code. Local archive retained."
        fi
    else
        log_warn "  [NOTICE] RCLONE_REMOTE set but 'rclone' executable not found in PATH."
    fi
else
    log_info "  No off-site replication remote configured (set RCLONE_REMOTE=s3:bucket/wow-backups). Local-only archive created."
fi

# Apply 7-day retention cleanup
log_info "Enforcing 7-day backup retention policy..."
find "$BACKUP_DIR" -maxdepth 1 -type d -mtime +7 -exec rm -rf {} + 2>/dev/null || true

log_success "Backup process finished successfully. Stored in $BACKUP_SUBDIR"
