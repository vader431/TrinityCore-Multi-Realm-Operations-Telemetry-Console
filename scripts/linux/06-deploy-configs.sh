#!/usr/bin/env bash
# ==============================================================================
# scripts/linux/06-deploy-configs.sh - Multi-Version Config Deployment & Hardening
# ==============================================================================
# Deploys active configuration files (.conf) for BnetServer and Realm WorldServers:
# - Dalaran:  RealmID 1, Port 8085, Build 54261 (3.4.3), DataDir: $DATA_DIR_343
# - Icecrown: RealmID 2, Port 8086, Build 60257 (11.1.0), DataDir: $DATA_DIR_1110
# Enforces chmod 600 on all configuration files to safeguard database passwords.
# ==============================================================================

set -eo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
source "$SCRIPT_DIR/common.sh"

ROOT_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"

log_header "TrinityCore Multi-Version Config Deployment & Security Hardening"
check_not_root

BNET_TEMPLATE="$ROOT_DIR/resources/bnetserver.conf.template"
WORLD_TEMPLATE="$ROOT_DIR/resources/worldserver.conf.template"

if [[ ! -f "$BNET_TEMPLATE" || ! -f "$WORLD_TEMPLATE" ]]; then
    log_error "Configuration templates not found in $ROOT_DIR/resources."
    exit 1
fi

# 1. Deploy Central BnetServer Config in Primary Realm (Dalaran/etc)
log_info "Step 1/3: Deploying centralized BnetServer configuration (TLS 1.3 Port 1119 / REST 8081)..."
mkdir -p "$REALMS_DIR/Dalaran/etc/certs" "$REALMS_DIR/Dalaran/logs"
REALM_DIR="$REALMS_DIR/Dalaran"

# Ensure TLS 1.3 certificates exist for bnetserver
if [[ ! -f "$REALMS_DIR/Dalaran/etc/certs/bnetserver.cert.pem" || ! -f "$REALMS_DIR/Dalaran/etc/certs/bnetserver.key.pem" ]]; then
    log_info "Generating initial TLS 1.3 certificate for BnetServer..."
    "$SCRIPT_DIR/10-rotate-bnet-certs.sh" --generate-self-signed || log_warn "Notice generating TLS certificates"
fi

sed \
    -e "s|\${DB_HOST}|$DB_HOST|g" \
    -e "s|\${DB_PORT}|$DB_PORT|g" \
    -e "s|\${DB_USER}|$DB_USER|g" \
    -e "s|\${DB_PASS}|$DB_PASS|g" \
    -e "s|\${REALM_DIR}|$REALM_DIR|g" \
    "$BNET_TEMPLATE" > "$REALMS_DIR/Dalaran/etc/bnetserver.conf"

chmod 600 "$REALMS_DIR/Dalaran/etc/bnetserver.conf"
log_success "  [OK] $REALMS_DIR/Dalaran/etc/bnetserver.conf deployed (chmod 600)"

# 2. Deploy Realm 1: Dalaran WorldServer Config (WotLK Classic 3.4.3 Build 54261)
log_info "Step 2/3: Deploying Dalaran (RealmID 1, Port 8085, 3.4.3 Build 54261, DataDir: $DATA_DIR_343)..."
sed \
    -e "s|\${REALM_ID}|1|g" \
    -e "s|\${REALM_PORT}|8085|g" \
    -e "s|\${REALM_NAME}|Dalaran|g" \
    -e "s|\${DATA_DIR}|$DATA_DIR_343|g" \
    -e "s|\${DB_HOST}|$DB_HOST|g" \
    -e "s|\${DB_PORT}|$DB_PORT|g" \
    -e "s|\${DB_USER}|$DB_USER|g" \
    -e "s|\${DB_PASS}|$DB_PASS|g" \
    -e "s|\${WORLD_DB}|world_dalaran|g" \
    -e "s|\${CHAR_DB}|characters_dalaran|g" \
    -e "s|\${HOTFIX_DB}|hotfixes_dalaran|g" \
    -e "s|\${RATE_XP_KILL}|1|g" \
    -e "s|\${RATE_XP_QUEST}|1|g" \
    -e "s|\${RATE_XP_EXPLORE}|1|g" \
    -e "s|\${REALM_DIR}|$REALMS_DIR/Dalaran|g" \
    "$WORLD_TEMPLATE" > "$REALMS_DIR/Dalaran/etc/worldserver.conf"

chmod 600 "$REALMS_DIR/Dalaran/etc/worldserver.conf"
log_success "  [OK] $REALMS_DIR/Dalaran/etc/worldserver.conf deployed (chmod 600)"

# 3. Deploy Realm 2: Icecrown WorldServer Config (The War Within 11.1.0 Build 60257)
log_info "Step 3/3: Deploying Icecrown (RealmID 2, Port 8086, 11.1.0 Build 60257, DataDir: $DATA_DIR_1110)..."
mkdir -p "$REALMS_DIR/Icecrown/etc" "$REALMS_DIR/Icecrown/logs"
sed \
    -e "s|\${REALM_ID}|2|g" \
    -e "s|\${REALM_PORT}|8086|g" \
    -e "s|\${REALM_NAME}|Icecrown|g" \
    -e "s|\${DATA_DIR}|$DATA_DIR_1110|g" \
    -e "s|\${DB_HOST}|$DB_HOST|g" \
    -e "s|\${DB_PORT}|$DB_PORT|g" \
    -e "s|\${DB_USER}|$DB_USER|g" \
    -e "s|\${DB_PASS}|$DB_PASS|g" \
    -e "s|\${WORLD_DB}|world_icecrown|g" \
    -e "s|\${CHAR_DB}|characters_icecrown|g" \
    -e "s|\${HOTFIX_DB}|hotfixes_icecrown|g" \
    -e "s|\${RATE_XP_KILL}|7|g" \
    -e "s|\${RATE_XP_QUEST}|7|g" \
    -e "s|\${RATE_XP_EXPLORE}|7|g" \
    -e "s|\${REALM_DIR}|$REALMS_DIR/Icecrown|g" \
    "$WORLD_TEMPLATE" > "$REALMS_DIR/Icecrown/etc/worldserver.conf"

chmod 600 "$REALMS_DIR/Icecrown/etc/worldserver.conf"
log_success "  [OK] $REALMS_DIR/Icecrown/etc/worldserver.conf deployed (chmod 600)"

log_success "All multi-version configuration files deployed and hardened with chmod 600."
