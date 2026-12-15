#!/usr/bin/env bash
# ==============================================================================
# scripts/launch-terminals.sh - Interactive Desktop Multi-Tab Terminal Launcher
# ==============================================================================
# Launches a single XFCE Terminal window with dedicated, titled tabs for:
# 1. BnetServer (Central Auth)
# 2. Realm: Dalaran (8085)
# 3. Realm: Icecrown (8086)
# ==============================================================================

set -eo pipefail

SERVER_ROOT="${WOW_SERVER_ROOT:-$HOME/WoW-Server}"

if ! command -v xfce4-terminal &>/dev/null; then
    echo "Error: xfce4-terminal is not installed. Please install it or use systemd services."
    exit 1
fi

xfce4-terminal \
  --title="TrinityCore Multi-Realm Cluster" \
  --tab --working-directory="$SERVER_ROOT/Realms/Dalaran/bin" \
        --title="BnetServer (1119)" --command="./bnetserver -c ../etc/bnetserver.conf" \
  --tab --working-directory="$SERVER_ROOT/Realms/Dalaran/bin" \
        --title="Realm: Dalaran (8085)" --command="./worldserver -c ../etc/worldserver.conf" \
  --tab --working-directory="$SERVER_ROOT/Realms/Icecrown/bin" \
        --title="Realm: Icecrown (8086)" --command="./worldserver -c ../etc/worldserver.conf"
