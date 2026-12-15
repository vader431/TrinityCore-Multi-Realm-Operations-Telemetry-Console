#!/usr/bin/env bash
# ==============================================================================
# docker/entrypoints/entrypoint-bnet.sh - Container BnetServer Entrypoint
# ==============================================================================

set -eo pipefail

echo "================================================================"
echo "Starting TrinityCore BnetServer Container"
echo "================================================================"

# Wait for DB service
echo "Waiting for database service at ${DB_HOST}:${DB_PORT}..."
until timeout 1 bash -c "cat < /dev/null > /dev/tcp/${DB_HOST}/${DB_PORT}" 2>/dev/null; do
    sleep 2
done
echo "Database is reachable."

# Render configuration from template
envsubst < /etc/trinity/bnetserver.conf.template > /etc/trinity/bnetserver.conf

echo "Launching bnetserver..."
exec /opt/trinity/bin/bnetserver -c /etc/trinity/bnetserver.conf
