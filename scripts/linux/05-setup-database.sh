#!/usr/bin/env bash
# ==============================================================================
# scripts/linux/05-setup-database.sh - Database Provisioning & Schema Pipeline
# ==============================================================================
# Executes master setup-db.sql, imports TrinityCore base schemas if available,
# registers realms in auth.realmlist, and runs custom SQL migrations in sql/custom/.
# ==============================================================================

set -eo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
source "$SCRIPT_DIR/common.sh"

log_header "TrinityCore Multi-Realm Database Provisioning"
check_not_root

ROOT_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"

log_info "Step 1/4: Initializing cluster databases and application users..."
if [[ -f "$ROOT_DIR/scripts/setup-db.sql" ]]; then
    exec_sql_file_root "$ROOT_DIR/scripts/setup-db.sql"
    log_success "Base databases and users created successfully."
else
    log_error "Setup SQL script not found at $ROOT_DIR/scripts/setup-db.sql"
    exit 1
fi

# Step 2: Base TrinityCore schemas if source exists
log_info "Step 2/4: Checking for TrinityCore base schemas in '$TC_SOURCE/sql/base'..."
if [[ -d "$TC_SOURCE/sql/base" ]]; then
    if [[ -f "$TC_SOURCE/sql/base/auth_database.sql" ]]; then
        log_info "Importing base auth schema into 'auth'..."
        exec_sql_file_root "$TC_SOURCE/sql/base/auth_database.sql" "auth"
    fi

    if [[ -f "$TC_SOURCE/sql/base/characters_database.sql" ]]; then
        log_info "Importing base characters schema into 'characters_dalaran'..."
        exec_sql_file_root "$TC_SOURCE/sql/base/characters_database.sql" "characters_dalaran"
        log_info "Importing base characters schema into 'characters_icecrown'..."
        exec_sql_file_root "$TC_SOURCE/sql/base/characters_database.sql" "characters_icecrown"
    fi
    log_success "TrinityCore base schemas imported."
else
    log_info "TrinityCore source sql/base not found. Assuming databases were previously initialized or managed via automatic TDB updater."
fi

# Step 3: Run custom SQL enhancements
log_info "Step 3/4: Executing custom SQL enhancement migrations..."
CUSTOM_SQL_DIR="$ROOT_DIR/sql/custom"

if [[ -d "$CUSTOM_SQL_DIR/auth" ]]; then
    for sql_file in "$CUSTOM_SQL_DIR"/auth/*.sql; do
        if [[ -f "$sql_file" ]]; then
            log_info "  Applying to auth: $(basename "$sql_file")"
            exec_sql_file_root "$sql_file" "auth" || log_warn "  Notice on $(basename "$sql_file")"
        fi
    done
fi

if [[ -d "$CUSTOM_SQL_DIR/world" ]]; then
    for sql_file in "$CUSTOM_SQL_DIR"/world/*.sql; do
        if [[ -f "$sql_file" ]]; then
            log_info "  Applying to world_dalaran: $(basename "$sql_file")"
            exec_sql_file_root "$sql_file" "world_dalaran" 2>/dev/null || true
            log_info "  Applying to world_icecrown: $(basename "$sql_file")"
            exec_sql_file_root "$sql_file" "world_icecrown" 2>/dev/null || true
        fi
    done
fi

# Step 4: Verify Realm Registration
log_info "Step 4/5: Verifying cluster realm registrations..."
exec_sql "SELECT id, name, address, port, gamebuild FROM realmlist ORDER BY id ASC;" "auth" || true

# Step 5: Check MariaDB / MySQL Tuning Profile
log_info "Step 5/5: Auditing MariaDB / MySQL InnoDB runtime parameters against tuning profile..."
log_info "  Recommended profile: $ROOT_DIR/resources/mariadb-trinity.cnf"
MAX_PACKET=$(exec_sql "SHOW VARIABLES LIKE 'max_allowed_packet';" "auth" 2>/dev/null | tail -n 1 | awk '{print $2}' || echo "0")
BUFFER_POOL=$(exec_sql "SHOW VARIABLES LIKE 'innodb_buffer_pool_size';" "auth" 2>/dev/null | tail -n 1 | awk '{print $2}' || echo "0")
TRX_COMMIT=$(exec_sql "SHOW VARIABLES LIKE 'innodb_flush_log_at_trx_commit';" "auth" 2>/dev/null | tail -n 1 | awk '{print $2}' || echo "1")

if [[ "$MAX_PACKET" -gt 0 ]]; then
    MAX_PACKET_MB=$(( MAX_PACKET / 1024 / 1024 ))
    BUFFER_POOL_MB=$(( BUFFER_POOL / 1024 / 1024 ))
    log_info "  Live parameters: max_allowed_packet=${MAX_PACKET_MB}MB, innodb_buffer_pool=${BUFFER_POOL_MB}MB, innodb_flush_log_at_trx_commit=$TRX_COMMIT"
    if [[ "$MAX_PACKET_MB" -lt 64 ]]; then
        log_warn "  [NOTICE] max_allowed_packet (${MAX_PACKET_MB}MB) is lower than recommended 128MB for large DB2 hotfixes."
        log_warn "  Install resources/mariadb-trinity.cnf to /etc/mysql/mariadb.conf.d/ or /etc/my.cnf.d/"
    else
        log_success "  [OK] max_allowed_packet is configured appropriately (${MAX_PACKET_MB}MB)."
    fi
fi

log_success "Database provisioning and custom migration pipeline finished!"
