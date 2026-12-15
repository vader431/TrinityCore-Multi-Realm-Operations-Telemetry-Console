#!/usr/bin/env bash
# ==============================================================================
# scripts/linux/common.sh - TrinityCore Multi-Realm Shared Core Library
# ==============================================================================
# Adheres strictly to UNIX LF line endings and POSIX portability standards.
# Provides cross-distribution detection (Fedora 43+, RHEL 9+, Debian 12+, Ubuntu),
# ANSI colored logging, path definitions, and database helper functions.
# ==============================================================================

set -eo pipefail

# --- Color Constants ---
readonly COLOR_RESET="\033[0m"
readonly COLOR_BOLD="\033[1m"
readonly COLOR_RED="\033[38;5;196m"
readonly COLOR_GREEN="\033[38;5;40m"
readonly COLOR_YELLOW="\033[38;5;214m"
readonly COLOR_BLUE="\033[38;5;39m"
readonly COLOR_CYAN="\033[38;5;51m"
readonly COLOR_MAGENTA="\033[38;5;207m"
readonly COLOR_DIM="\033[38;5;244m"

# --- Standard Directory Hierarchy Paths (Multi-Version 3.4.3 + 11.1.0) ---
export WOW_SERVER_ROOT="${WOW_SERVER_ROOT:-$HOME/WoW-Server}"
export DATA_DIR="${DATA_DIR:-$WOW_SERVER_ROOT/data}"
export DATA_DIR_343="${DATA_DIR_343:-$DATA_DIR/3.4.3_54261}"
export DATA_DIR_1110="${DATA_DIR_1110:-$DATA_DIR/11.1.0_60257}"
export REALMS_DIR="${REALMS_DIR:-$WOW_SERVER_ROOT/Realms}"
export BACKUP_DIR="${BACKUP_DIR:-$WOW_SERVER_ROOT/backups}"
export TC_SOURCE="${TC_SOURCE:-$HOME/TrinityCore}"
export TC_SOURCE_343="${TC_SOURCE_343:-$HOME/TrinityCore-3.4.3}"
export TC_SOURCE_1110="${TC_SOURCE_1110:-$TC_SOURCE}"

# Resolves version-scoped DataDir for a given realm or version tag
resolve_version_data_dir() {
    local target="${1:-11.1.0}"
    case "$target" in
        Dalaran|dalaran|3.4.3|54261|wotlk_classic|*_classic_*)
            echo "$DATA_DIR_343"
            ;;
        *)
            echo "$DATA_DIR_1110"
            ;;
    esac
}

# Resolves TrinityCore git branch for a given realm or version tag
resolve_version_branch() {
    local target="${1:-11.1.0}"
    case "$target" in
        Dalaran|dalaran|3.4.3|54261|wotlk_classic)
            echo "wotlk_classic"
            ;;
        *)
            echo "master"
            ;;
    esac
}

# --- Database & Cluster Defaults ---
export DB_HOST="${DB_HOST:-127.0.0.1}"
export DB_PORT="${DB_PORT:-3306}"
export DB_USER="${DB_USER:-trinity}"
export DB_PASS="${DB_PASS:-trinity}"
export DB_ROOT_USER="${DB_ROOT_USER:-root}"
export DB_ROOT_PASS="${DB_ROOT_PASS:-}"

# Load .env if present
if [[ -f "$WOW_SERVER_ROOT/.env" ]]; then
    # shellcheck disable=SC1091
    source "$WOW_SERVER_ROOT/.env"
elif [[ -f "$(dirname "${BASH_SOURCE[0]}")/../../.env" ]]; then
    # shellcheck disable=SC1091
    source "$(dirname "${BASH_SOURCE[0]}")/../../.env"
fi

# --- Logging Functions ---
log_info() {
    printf "${COLOR_BLUE}[INFO]${COLOR_RESET} %s\n" "$*"
}

log_success() {
    printf "${COLOR_GREEN}[SUCCESS]${COLOR_RESET} %s\n" "$*"
}

log_warn() {
    printf "${COLOR_YELLOW}[WARN]${COLOR_RESET} %s\n" "$*" >&2
}

log_error() {
    printf "${COLOR_RED}[ERROR]${COLOR_RESET} %s\n" "$*" >&2
}

log_header() {
    echo -e "\n${COLOR_BOLD}${COLOR_CYAN}================================================================${COLOR_RESET}"
    echo -e "${COLOR_BOLD}${COLOR_CYAN}  $*${COLOR_RESET}"
    echo -e "${COLOR_BOLD}${COLOR_CYAN}================================================================${COLOR_RESET}\n"
}

# --- Pre-Flight Safety Checks ---
check_not_root() {
    if [[ $EUID -eq 0 && "${ALLOW_CONTAINER_EXEC:-0}" != "1" ]]; then
        log_error "Server daemons and cluster scripts must NEVER be executed directly as root."
        log_error "Please run as a dedicated unprivileged user (e.g. $USER) with sudo capabilities."
        exit 1
    fi
}

# --- Cross-Distribution Detection ---
# Detects OS Family: fedora, rhel, or debian
detect_os_family() {
    if [[ ! -f /etc/os-release ]]; then
        echo "unknown"
        return 1
    fi

    # shellcheck disable=SC1091
    source /etc/os-release
    
    local id_lower
    id_lower="$(echo "${ID:-}" | tr '[:upper:]' '[:lower:]')"
    local id_like_lower
    id_like_lower="$(echo "${ID_LIKE:-}" | tr '[:upper:]' '[:lower:]')"

    if [[ "$id_lower" == "fedora" ]]; then
        echo "fedora"
    elif [[ "$id_lower" =~ ^(rhel|almalinux|rocky|centos)$ ]] || [[ "$id_like_lower" =~ rhel|centos|fedora ]]; then
        echo "rhel"
    elif [[ "$id_lower" =~ ^(debian|ubuntu|linuxmint|pop)$ ]] || [[ "$id_like_lower" =~ debian|ubuntu ]]; then
        echo "debian"
    else
        echo "unsupported"
    fi
}

check_supported_os() {
    local family
    family="$(detect_os_family)"
    # shellcheck disable=SC1091
    source /etc/os-release
    local version="${VERSION_ID:-0}"

    case "$family" in
        fedora)
            log_info "Detected OS: Fedora Linux ${VERSION_ID:-unknown} (Architecture: $(uname -m))"
            # Minimum recommended: Fedora 43+ or modern 40+
            ;;
        rhel)
            log_info "Detected OS: Enterprise Linux ${NAME:-RHEL} ${VERSION_ID:-unknown}"
            ;;
        debian)
            log_info "Detected OS: Debian-family ${NAME:-Debian} ${VERSION_ID:-unknown}"
            ;;
        *)
            log_warn "Unrecognized Linux distribution family: ${NAME:-unknown}. Proceeding with standard POSIX assumptions."
            ;;
    esac
}

# --- OpenSSL Conflict Guard ---
check_openssl_conflict() {
    local family
    family="$(detect_os_family)"

    if [[ "$family" == "fedora" || "$family" == "rhel" ]]; then
        if rpm -q compat-openssl10-devel &>/dev/null; then
            log_error "CRITICAL CONFLICT DETECTED: 'compat-openssl10-devel' is installed!"
            log_error "It conflicts with 'openssl-devel' on /usr/include/openssl headers."
            log_error "TrinityCore natively supports OpenSSL 1.1 and 3.x."
            log_error "Run: sudo dnf remove -y compat-openssl10-devel"
            return 1
        fi
        log_success "OpenSSL conflict check passed: compat-openssl10-devel is not installed."
    elif [[ "$family" == "debian" ]]; then
        if dpkg -s libssl1.0-dev &>/dev/null; then
            log_error "CRITICAL CONFLICT DETECTED: 'libssl1.0-dev' is installed!"
            log_error "Remove it and install libssl-dev: sudo apt-get remove -y libssl1.0-dev && sudo apt-get install -y libssl-dev"
            return 1
        fi
        log_success "OpenSSL conflict check passed: libssl1.0-dev is not installed."
    fi
    return 0
}

# --- Systemd User Lingering Helper ---
ensure_user_lingering() {
    if command -v loginctl &>/dev/null; then
        local user_name
        user_name="$(whoami)"
        if ! loginctl show-user "$user_name" 2>/dev/null | grep -q "Linger=yes"; then
            log_info "Enabling systemd user lingering for '$user_name' to persist headless background services..."
            sudo loginctl enable-linger "$user_name" || log_warn "Could not enable linger automatically. Run: sudo loginctl enable-linger $user_name"
        else
            log_success "Systemd user lingering is already active for '$user_name'."
        fi
    fi
}

# --- Database SQL Execution Helper ---
exec_sql() {
    local query="$1"
    local db="${2:-}"
    
    local cmd=(mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER")
    if [[ -n "$DB_PASS" ]]; then
        cmd+=("-p$DB_PASS")
    fi
    if [[ -n "$db" ]]; then
        cmd+=("$db")
    fi

    "${cmd[@]}" -e "$query"
}

exec_sql_root() {
    local query="$1"
    local db="${2:-}"

    local cmd=(mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_ROOT_USER")
    if [[ -n "$DB_ROOT_PASS" ]]; then
        cmd+=("-p$DB_ROOT_PASS")
    fi
    if [[ -n "$db" ]]; then
        cmd+=("$db")
    fi

    "${cmd[@]}" -e "$query"
}

exec_sql_file_root() {
    local file_path="$1"
    local db="${2:-}"

    if [[ ! -f "$file_path" ]]; then
        log_error "SQL script file not found: $file_path"
        return 1
    fi

    local cmd=(mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_ROOT_USER")
    if [[ -n "$DB_ROOT_PASS" ]]; then
        cmd+=("-p$DB_ROOT_PASS")
    fi
    if [[ -n "$db" ]]; then
        cmd+=("$db")
    fi

    "${cmd[@]}" < "$file_path"
}
