#!/usr/bin/env bash
# ==============================================================================
# docker/entrypoints/entrypoint-world.sh - Container WorldServer Entrypoint
# ==============================================================================

set -eo pipefail

echo "================================================================"
echo "Starting TrinityCore WorldServer Container: ${REALM_NAME}"
echo "RealmID: ${REALM_ID} | Port: ${REALM_PORT} | XP: ${RATE_XP}x"
echo "================================================================"

# Wait for DB service
echo "Waiting for database service at ${DB_HOST}:${DB_PORT}..."
until timeout 1 bash -c "cat < /dev/null > /dev/tcp/${DB_HOST}/${DB_PORT}" 2>/dev/null; do
    sleep 2
done

# Render configuration from template
envsubst < /etc/trinity/worldserver.conf.template > /etc/trinity/worldserver.conf

# Trap signals for anti-rollback graceful shutdown
trap 'echo "Received SIGTERM/SIGINT. Initiating graceful worldserver shutdown..."; kill -TERM "$CHILD_PID" 2>/dev/null' TERM INT

/opt/trinity/bin/worldserver -c /etc/trinity/worldserver.conf &
CHILD_PID=$!

wait "$CHILD_PID"
