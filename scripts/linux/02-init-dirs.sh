#!/usr/bin/env bash
# ==============================================================================
# scripts/linux/02-init-dirs.sh - Multi-Version Directory Hierarchy Provisioning
# ==============================================================================
# Sets up the unified multi-realm directory structure with version-scoped client data pools:
# ~/WoW-Server/
#   ├── data/
#   │   ├── 3.4.3_54261/  (WotLK Classic 3.4.3: dbc, gt, maps, vmaps, mmaps)
#   │   └── 11.1.0_60257/ (The War Within 11.1.0: dbc, gt, Cameras, maps, vmaps, mmaps)
#   ├── Realms/ (Dalaran [3.4.3], Icecrown [11.1.0] instances)
#   └── backups/ (timestamped database and config dumps)
# ==============================================================================

set -eo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
source "$SCRIPT_DIR/common.sh"

log_header "Provisioning TrinityCore Multi-Version Directory Hierarchy (3.4.3 + 11.1.0)"
check_not_root

REALMS=("Dalaran" "Icecrown")

log_info "Creating base directory root: $WOW_SERVER_ROOT"
mkdir -p "$WOW_SERVER_ROOT"

log_info "Creating version-scoped client asset pools under: $DATA_DIR"
log_info "  -> WotLK Classic (3.4.3 Build 54261): $DATA_DIR_343/{dbc,gt,maps,vmaps,mmaps}"
mkdir -p "$DATA_DIR_343"/{dbc,gt,maps,vmaps,mmaps}

log_info "  -> The War Within (11.1.0 Build 60257): $DATA_DIR_1110/{dbc,gt,Cameras,maps,vmaps,mmaps}"
mkdir -p "$DATA_DIR_1110"/{dbc,gt,Cameras,maps,vmaps,mmaps}

# Maintain top-level fallback directories for legacy compatibility
mkdir -p "$DATA_DIR"/{dbc,maps,vmaps,mmaps}

log_info "Creating realm directory instances..."
for realm in "${REALMS[@]}"; do
    local_realm_dir="$REALMS_DIR/$realm"
    realm_branch="$(resolve_version_branch "$realm")"
    realm_data="$(resolve_version_data_dir "$realm")"
    log_info "  -> Initializing: $local_realm_dir/{bin,etc,logs} (Branch: $realm_branch -> DataDir: $realm_data)"
    mkdir -p "$local_realm_dir"/{bin,etc,logs}
    chmod 755 "$local_realm_dir"
    chmod 700 "$local_realm_dir/etc" # protect configuration files
done

log_info "Creating backup destination repository: $BACKUP_DIR"
mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"

log_info "Verifying directory permissions..."
chmod -R u+rwX,go+rX "$DATA_DIR"

log_success "Multi-version directory hierarchy successfully provisioned at $WOW_SERVER_ROOT"
echo ""
tree -L 3 "$WOW_SERVER_ROOT" 2>/dev/null || find "$WOW_SERVER_ROOT" -maxdepth 3 -type d
