#!/usr/bin/env bash
# ==============================================================================
# scripts/linux/07-service-ctl.sh - Daemon Orchestration & Process Management
# ==============================================================================
# Controls TrinityCore cluster daemons via systemd user units or desktop interactive mode.
# Supports commands: install, enable, start, stop, restart, status, logs, interactive
# ==============================================================================

set -eo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
source "$SCRIPT_DIR/common.sh"

ROOT_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"

check_not_root

ACTION="${1:-status}"
REALM="${2:-all}"

SYSTEMD_USER_DIR="$HOME/.config/systemd/user"

install_units() {
    log_info "Installing systemd user service units to: $SYSTEMD_USER_DIR"
    mkdir -p "$SYSTEMD_USER_DIR"
    cp "$ROOT_DIR/resources/tc-bnet.service" "$SYSTEMD_USER_DIR/"
    cp "$ROOT_DIR/resources/tc-world@.service" "$SYSTEMD_USER_DIR/"
    systemctl --user daemon-reload
    ensure_user_lingering
    log_success "Systemd units installed and user daemon reloaded."
}

case "$ACTION" in
    install)
        install_units
        ;;

    enable)
        install_units
        log_info "Enabling cluster services..."
        systemctl --user enable tc-bnet.service
        systemctl --user enable tc-world@Dalaran.service
        systemctl --user enable tc-world@Icecrown.service
        log_success "Cluster services enabled to start on system boot."
        ;;

    start)
        log_info "Starting TrinityCore Cluster..."
        systemctl --user start tc-bnet.service
        sleep 2
        if [[ "$REALM" == "all" || "$REALM" == "Dalaran" ]]; then
            log_info "Starting realm: Dalaran..."
            systemctl --user start tc-world@Dalaran.service
        fi
        if [[ "$REALM" == "all" || "$REALM" == "Icecrown" ]]; then
            log_info "Starting realm: Icecrown..."
            systemctl --user start tc-world@Icecrown.service
        fi
        log_success "Start command issued. Check status via: $0 status"
        ;;

    stop)
        log_info "Stopping TrinityCore Cluster..."
        if [[ "$REALM" == "all" || "$REALM" == "Icecrown" ]]; then
            systemctl --user stop tc-world@Icecrown.service || true
        fi
        if [[ "$REALM" == "all" || "$REALM" == "Dalaran" ]]; then
            systemctl --user stop tc-world@Dalaran.service || true
        fi
        if [[ "$REALM" == "all" ]]; then
            systemctl --user stop tc-bnet.service || true
        fi
        log_success "Cluster services stopped."
        ;;

    restart)
        $0 stop "$REALM"
        sleep 2
        $0 start "$REALM"
        ;;

    status)
        log_header "TrinityCore Systemd User Services Status"
        systemctl --user status tc-bnet.service --no-pager || true
        echo ""
        systemctl --user status tc-world@Dalaran.service --no-pager || true
        echo ""
        systemctl --user status tc-world@Icecrown.service --no-pager || true
        ;;

    logs)
        local unit="tc-world@Dalaran.service"
        if [[ "$REALM" == "bnet" ]]; then
            unit="tc-bnet.service"
        elif [[ "$REALM" == "Icecrown" ]]; then
            unit="tc-world@Icecrown.service"
        fi
        journalctl --user -u "$unit" -f -n 50
        ;;

    interactive)
        log_info "Launching multi-tab XFCE terminal session..."
        if command -v xfce4-terminal &>/dev/null; then
            xfce4-terminal \
                --title="TrinityCore Multi-Realm" \
                --tab --working-directory="$REALMS_DIR/Dalaran/bin" \
                      --title="BnetServer" --command="./bnetserver -c ../etc/bnetserver.conf" \
                --tab --working-directory="$REALMS_DIR/Dalaran/bin" \
                      --title="Realm: Dalaran (8085)" --command="./worldserver -c ../etc/worldserver.conf" \
                --tab --working-directory="$REALMS_DIR/Icecrown/bin" \
                      --title="Realm: Icecrown (8086)" --command="./worldserver -c ../etc/worldserver.conf"
        else
            log_error "xfce4-terminal is not installed. Install via: sudo dnf install xfce4-terminal (or apt-get)"
            exit 1
        fi
        ;;

    *)
        echo "Usage: $0 {install|enable|start|stop|restart|status|logs|interactive} [Dalaran|Icecrown|bnet|all]"
        exit 1
        ;;
esac
