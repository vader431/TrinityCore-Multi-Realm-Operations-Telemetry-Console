#!/usr/bin/env bash
# ==============================================================================
# scripts/linux/01-setup-host.sh - Host Environment & Dependencies Provisioning
# ==============================================================================
# Automates package installation across Fedora 43+, Enterprise Linux 9+ (RHEL/Alma/Rocky),
# and Debian 12+ / Ubuntu 22.04/24.04 LTS.
# Enforces OpenSSL conflict checks, enables MariaDB, and configures firewall rules.
# ==============================================================================

set -eo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
source "$SCRIPT_DIR/common.sh"

log_header "TrinityCore Host Setup & Dependency Provisioning"
check_not_root
check_supported_os

FAMILY="$(detect_os_family)"

case "$FAMILY" in
    fedora)
        log_info "Running Fedora package installation via dnf..."
        
        # Guard: check for conflicting compat-openssl10-devel
        if rpm -q compat-openssl10-devel &>/dev/null; then
            log_warn "Detected conflicting 'compat-openssl10-devel'. Removing it now..."
            sudo dnf remove -y compat-openssl10-devel
        fi

        sudo dnf install -y \
            git clang cmake make gcc gcc-c++ \
            mariadb-server mariadb-devel \
            openssl-devel bzip2-devel readline-devel ncurses-devel \
            boost-devel libcurl-devel systemd-devel zlib-devel \
            p7zip p7zip-plugins ninja-build python3 nodejs npm xfce4-terminal
        ;;

    rhel)
        log_info "Configuring Enterprise Linux 9+ (RHEL/AlmaLinux/Rocky Linux)..."
        
        # Guard against compat openssl
        if rpm -q compat-openssl10-devel &>/dev/null; then
            sudo dnf remove -y compat-openssl10-devel
        fi

        # Enable CRB (CodeReady Linux Builder) and EPEL
        log_info "Enabling CRB and EPEL repositories..."
        if command -v dnf &>/dev/null; then
            sudo dnf config-manager --set-enabled crb 2>/dev/null || sudo dnf config-manager --enable powertools 2>/dev/null || true
            sudo dnf install -y epel-release || true
        fi

        sudo dnf install -y \
            git clang cmake make gcc gcc-c++ \
            mariadb-server mariadb-devel \
            openssl-devel bzip2-devel readline-devel ncurses-devel \
            boost-devel libcurl-devel systemd-devel zlib-devel \
            p7zip p7zip-plugins ninja-build python3 nodejs npm
        ;;

    debian)
        log_info "Updating APT caches and installing Debian/Ubuntu packages..."
        
        if dpkg -s libssl1.0-dev &>/dev/null; then
            log_warn "Removing conflicting 'libssl1.0-dev'..."
            sudo apt-get remove -y libssl1.0-dev
        fi

        sudo apt-get update
        sudo apt-get install -y \
            build-essential clang cmake ninja-build \
            mariadb-server libmariadb-dev \
            libssl-dev libbz2-dev libreadline-dev libncurses-dev \
            libboost-all-dev libcurl4-openssl-dev libsystemd-dev zlib1g-dev \
            p7zip-full python3 nodejs npm xfce4-terminal
        ;;

    *)
        log_error "Unsupported distribution family. Please install dependencies manually."
        exit 1
        ;;
esac

# Verify OpenSSL
check_openssl_conflict

# Ensure MariaDB service is enabled and started
log_info "Ensuring MariaDB daemon is active..."
if command -v systemctl &>/dev/null; then
    sudo systemctl enable --now mariadb || sudo systemctl enable --now mysql
    log_success "MariaDB service is active and enabled."
fi

# Firewall automation (optional check)
if command -v firewall-cmd &>/dev/null && sudo firewall-cmd --state &>/dev/null; then
    log_info "Configuring firewalld rules for TrinityCore ports (1119, 8085, 8086, 3000)..."
    sudo firewall-cmd --zone=public --add-port=1119/tcp --permanent
    sudo firewall-cmd --zone=public --add-port=8085/tcp --permanent
    sudo firewall-cmd --zone=public --add-port=8086/tcp --permanent
    sudo firewall-cmd --zone=public --add-port=3000/tcp --permanent
    sudo firewall-cmd --reload
    log_success "Firewalld rules registered."
elif command -v ufw &>/dev/null && sudo ufw status | grep -q "Status: active"; then
    log_info "Configuring UFW rules for TrinityCore ports (1119, 8085, 8086, 3000)..."
    sudo ufw allow 1119/tcp comment 'TrinityCore BnetServer'
    sudo ufw allow 8085/tcp comment 'TrinityCore Realm 1 Dalaran'
    sudo ufw allow 8086/tcp comment 'TrinityCore Realm 2 Icecrown'
    sudo ufw allow 3000/tcp comment 'TrinityCore Web Dashboard'
    log_success "UFW rules registered."
fi

# Enable systemd lingering for current user
ensure_user_lingering

log_success "Host setup complete! Ensure MariaDB is secured via 'sudo mysql_secure_installation'."
