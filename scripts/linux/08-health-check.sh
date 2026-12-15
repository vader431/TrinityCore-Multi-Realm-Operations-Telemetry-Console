#!/usr/bin/env bash
# ==============================================================================
# scripts/linux/08-health-check.sh - Cluster Diagnostic & Health Probes
# ==============================================================================
# Non-destructive socket audit, database connection testing, realmlist validation,
# security layer inspection (SELinux/AppArmor/Firewalls), and clean tabular report.
# ==============================================================================

set -eo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
source "$SCRIPT_DIR/common.sh"

log_header "TrinityCore Multi-Realm Cluster Diagnostic Audit"

# 1. OS & Distribution Information
FAMILY="$(detect_os_family)"
# shellcheck disable=SC1091
[[ -f /etc/os-release ]] && source /etc/os-release
OS_NAME="${PRETTY_NAME:-$NAME}"

echo -e "${COLOR_BOLD}Host Environment:${COLOR_RESET}"
echo "  Distribution:      $OS_NAME (Family: $FAMILY, Arch: $(uname -m))"
echo "  Kernel Version:    $(uname -r)"

# Security layer checks
SELINUX_STATUS="Not Installed / Disabled"
if command -v getenforce &>/dev/null; then
    SELINUX_STATUS="$(getenforce 2>/dev/null || echo 'Unknown')"
fi
APPARMOR_STATUS="Not Active"
if command -v aa-status &>/dev/null && sudo aa-status --enabled 2>/dev/null; then
    APPARMOR_STATUS="Enforcing / Active"
fi
echo "  SELinux Mode:      $SELINUX_STATUS"
echo "  AppArmor Mode:     $APPARMOR_STATUS"

FIREWALL_INFO="None"
if command -v firewall-cmd &>/dev/null && sudo firewall-cmd --state &>/dev/null; then
    FIREWALL_INFO="firewalld (active)"
elif command -v ufw &>/dev/null && sudo ufw status | grep -q "Status: active"; then
    FIREWALL_INFO="ufw (active)"
fi
echo "  Firewall Status:   $FIREWALL_INFO"
echo ""

# 2. Socket Probe Helper
probe_port() {
    local host="$1"
    local port="$2"
    local service_label="$3"

    if (echo > /dev/tcp/"$host"/"$port") 2>/dev/null; then
        printf "  %-24s Port %-5s %b[ONLINE]%b\n" "$service_label" "$port" "$COLOR_GREEN" "$COLOR_RESET"
    else
        printf "  %-24s Port %-5s %b[OFFLINE]%b\n" "$service_label" "$port" "$COLOR_RED" "$COLOR_RESET"
    fi
}

echo -e "${COLOR_BOLD}Cluster Network Socket Audits:${COLOR_RESET}"
probe_port "$DB_HOST" "$DB_PORT" "MariaDB SQL Engine"
probe_port "127.0.0.1" "1119" "BnetServer Auth"
probe_port "127.0.0.1" "8085" "Realm: Dalaran (ID 1)"
probe_port "127.0.0.1" "8086" "Realm: Icecrown (ID 2)"
probe_port "127.0.0.1" "3000" "Web Status Dashboard"
echo ""

# 3. Database Connectivity & Realm Registry Check
echo -e "${COLOR_BOLD}Database Connectivity & Realm Registry:${COLOR_RESET}"
if command -v mysql &>/dev/null && exec_sql "SELECT 1;" "auth" &>/dev/null; then
    log_success "Database authentication successful on '$DB_HOST:$DB_PORT'."
    echo ""
    echo "Registered Realms in 'auth.realmlist':"
    exec_sql "SELECT id, name, address, port, population, gamebuild FROM realmlist ORDER BY id ASC;" "auth" || true
elif (echo > /dev/tcp/"$DB_HOST"/"$DB_PORT") 2>/dev/null; then
    log_success "Database TCP socket verified on '$DB_HOST:$DB_PORT'."
else
    log_warn "Unable to query 'auth' database with configured credentials."
fi
echo ""

# 4. Systemd User Services Audit
if command -v systemctl &>/dev/null; then
    echo -e "${COLOR_BOLD}Systemd User Daemons:${COLOR_RESET}"
    check_unit() {
        local unit="$1"
        local status
        status="$(systemctl --user is-active "$unit" 2>/dev/null || echo "inactive")"
        if [[ "$status" == "active" ]]; then
            printf "  %-30s %b[ACTIVE]%b\n" "$unit" "$COLOR_GREEN" "$COLOR_RESET"
        else
            printf "  %-30s %b[%s]%b\n" "$unit" "$COLOR_YELLOW" "${status^^}" "$COLOR_RESET"
        fi
    }
    check_unit "tc-bnet.service"
    check_unit "tc-world@Dalaran.service"
    check_unit "tc-world@Icecrown.service"
fi
echo ""

# 5. Version-Scoped Client Data Assets Verification
echo -e "${COLOR_BOLD}Version-Scoped Client Asset Pools:${COLOR_RESET}"
for pool_entry in "3.4.3_54261 (WotLK Classic):$DATA_DIR_343" "11.1.0_60257 (The War Within):$DATA_DIR_1110"; do
    pool_label="${pool_entry%%:*}"
    pool_path="${pool_entry#*:}"
    echo "  Pool [$pool_label] -> $pool_path"
    for sub in dbc gt maps vmaps mmaps; do
        if [[ -d "$pool_path/$sub" ]]; then
            count="$(find "$pool_path/$sub" -maxdepth 1 -type f 2>/dev/null | wc -l || echo 0)"
            printf "    %-10s %b[READY]%b (%s files)\n" "$sub" "$COLOR_GREEN" "$COLOR_RESET" "$count"
        else
            printf "    %-10s %b[MISSING]%b\n" "$sub" "$COLOR_RED" "$COLOR_RESET"
        fi
    done
done
echo ""
log_success "Multi-version health check probe routine concluded."
