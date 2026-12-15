#!/usr/bin/env bash
# ==============================================================================
# docker/entrypoints/init-db.sh - Container Database Initializer
# ==============================================================================
# Invoked on initial MariaDB container startup from /docker-entrypoint-initdb.d/
# Synchronizes WAN address in auth.realmlist and runs custom SQL migrations.
# ==============================================================================

set -eo pipefail

echo "================================================================"
echo "Initializing TrinityCore Database Container..."
echo "================================================================"

REALM_WAN_ADDRESS="${REALM_WAN_ADDRESS:-127.0.0.1}"

# Apply custom SQL enhancements if directory is mounted
if [[ -d "/opt/sql/custom" ]]; then
    echo "Running custom SQL migrations from /opt/sql/custom/..."
    
    if [[ -d "/opt/sql/custom/auth" ]]; then
        for f in /opt/sql/custom/auth/*.sql; do
            if [[ -f "$f" ]]; then
                echo "  Applying to auth: $(basename "$f")"
                mariadb -u root -p"$MYSQL_ROOT_PASSWORD" auth < "$f" || true
            fi
        done
    fi

    if [[ -d "/opt/sql/custom/world" ]]; then
        for f in /opt/sql/custom/world/*.sql; do
            if [[ -f "$f" ]]; then
                echo "  Applying to world_dalaran: $(basename "$f")"
                mariadb -u root -p"$MYSQL_ROOT_PASSWORD" world_dalaran < "$f" 2>/dev/null || true
                mariadb -u root -p"$MYSQL_ROOT_PASSWORD" world_icecrown < "$f" 2>/dev/null || true
            fi
        done
    fi
fi

# Synchronize realmlist WAN address
echo "Synchronizing auth.realmlist with WAN address: $REALM_WAN_ADDRESS"
mariadb -u root -p"$MYSQL_ROOT_PASSWORD" auth -e "
UPDATE realmlist SET address = '$REALM_WAN_ADDRESS' WHERE id IN (1, 2);
SELECT id, name, address, port FROM realmlist;
"

echo "Database container initialization complete!"
