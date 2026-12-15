#!/usr/bin/env bash
# ==============================================================================
# scripts/linux/tc-cluster.sh - TrinityCore Linux Master Cluster Orchestrator
# ==============================================================================
# Unified CLI interface for managing compilation, extraction, database migrations,
# configuration deployment, service lifecycle, health diagnostics, and docker stacks.
# ==============================================================================

set -eo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"

# shellcheck disable=SC1091
source "$SCRIPT_DIR/common.sh"

COMMAND="${1:-help}"
shift || true

show_help() {
    cat << 'EOF'
TrinityCore Multi-Realm Cluster Management CLI (Linux)

Usage:
  ./scripts/linux/tc-cluster.sh <command> [options]

Core Lifecycle Commands:
  host-setup       Install toolchains and dependencies (Fedora 43+, RHEL 9+, Debian 12+)
  init-dirs        Provision standard ~/WoW-Server directory hierarchy
  build [realm]    Compile realm instances (Dalaran with tools, Icecrown core-only, or 'all')
  extract <path>   Run asset extractors against game client into shared ~/WoW-Server/data
  db-init          Provision auth and world/character databases and run custom SQL migrations
  config-deploy    Generate and deploy hardened bnetserver.conf & worldserver.conf (chmod 600)
  start [realm]    Start cluster services via systemd user units
  stop [realm]     Stop cluster services via systemd user units
  restart [realm]  Restart cluster services
  status           Show systemd user service status
  health           Run network socket, database, and asset diagnostic probes
  backup           Dump auth and character databases with 7-day retention cleanup
  cert-rotate      Rotate/generate and validate BnetServer TLS 1.3 certificates (chmod 600)
  tdb-sync [realm] Download, verify (SHA-256), and sync matching TDB release to world database
  crash-dump       Harvest system core dumps and symbolize GDB backtraces for worldserver
  terminals        Launch interactive multi-tab XFCE terminal session

Web Telemetry Commands:
  web-setup        Install dependencies for web status dashboard
  web-start        Start the web telemetry server
  web-stop         Stop the web telemetry server
  web-status       Check web telemetry daemon health

Docker Container Orchestration:
  docker-build     Build container images (Dockerfile.server & Dockerfile.web)
  docker-up        Start the containerized multi-realm cluster in background
  docker-down      Stop containerized cluster
  docker-restart   Restart containers
  docker-status    View running container status and health
  docker-logs      Tail real-time logs from containers
  docker-console   Attach to live worldserver GM console (default: tc-world-dalaran)

EOF
}

case "$COMMAND" in
    host-setup)
        "$SCRIPT_DIR/01-setup-host.sh" "$@"
        ;;
    init-dirs)
        "$SCRIPT_DIR/02-init-dirs.sh" "$@"
        ;;
    build)
        "$SCRIPT_DIR/03-build-realms.sh" "$@"
        ;;
    extract)
        "$SCRIPT_DIR/04-extract-data.sh" "$@"
        ;;
    db-init)
        "$SCRIPT_DIR/05-setup-database.sh" "$@"
        ;;
    config-deploy)
        "$SCRIPT_DIR/06-deploy-configs.sh" "$@"
        ;;
    start)
        "$SCRIPT_DIR/07-service-ctl.sh" start "$@"
        ;;
    stop)
        "$SCRIPT_DIR/07-service-ctl.sh" stop "$@"
        ;;
    restart)
        "$SCRIPT_DIR/07-service-ctl.sh" restart "$@"
        ;;
    status)
        "$SCRIPT_DIR/07-service-ctl.sh" status "$@"
        ;;
    health)
        "$SCRIPT_DIR/08-health-check.sh" "$@"
        ;;
    backup)
        "$SCRIPT_DIR/09-backup-realms.sh" "$@"
        ;;
    cert-rotate|rotate-certs)
        "$SCRIPT_DIR/10-rotate-bnet-certs.sh" "$@"
        ;;
    tdb-sync|sync-tdb)
        "$SCRIPT_DIR/11-tdb-sync.sh" "$@"
        ;;
    crash-dump|crash-harvest|symbolize)
        "$SCRIPT_DIR/12-harvest-crash-dumps.sh" "$@"
        ;;
    terminals)
        "$SCRIPT_DIR/07-service-ctl.sh" interactive "$@"
        ;;
    web-setup)
        log_info "Installing web dependencies..."
        npm install
        ;;
    web-start)
        log_info "Starting telemetry web server on port 3000..."
        npm run dev
        ;;
    web-stop)
        log_info "Stopping web services..."
        pkill -f "vite" || true
        ;;
    web-status)
        curl -s http://127.0.0.1:3000/api/status | jq . || curl -s http://127.0.0.1:3000/
        ;;
    docker-build)
        docker compose -f "$ROOT_DIR/docker/docker-compose.yml" build
        ;;
    docker-up)
        docker compose -f "$ROOT_DIR/docker/docker-compose.yml" up -d
        ;;
    docker-down)
        docker compose -f "$ROOT_DIR/docker/docker-compose.yml" down
        ;;
    docker-restart)
        docker compose -f "$ROOT_DIR/docker/docker-compose.yml" restart
        ;;
    docker-status)
        docker compose -f "$ROOT_DIR/docker/docker-compose.yml" ps
        ;;
    docker-logs)
        docker compose -f "$ROOT_DIR/docker/docker-compose.yml" logs -f
        ;;
    docker-console)
        local container="${1:-tc-world-dalaran}"
        log_info "Attaching to $container console. Detach with Ctrl+P, Ctrl+Q."
        docker attach "$container"
        ;;
    help|--help|-h)
        show_help
        ;;
    *)
        log_error "Unknown command: '$COMMAND'"
        show_help
        exit 1
        ;;
esac
