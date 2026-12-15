#!/usr/bin/env bash
# ==============================================================================
# scripts/build-realm.sh - Multi-Version Standalone Realm Compilation Helper
# ==============================================================================
# Usage:
#   ./scripts/build-realm.sh <RealmName> <EnableTools: 0|1> [Branch: wotlk_classic|master]
# Examples:
#   ./scripts/build-realm.sh Dalaran  1 wotlk_classic  (3.4.3 Build 54261 + extractors)
#   ./scripts/build-realm.sh Icecrown 1 master         (11.1.0 Build 60257 + extractors)
#   ./scripts/build-realm.sh Algalon  0 wotlk_classic  (Additional 3.4.3 realm, core only)
# ==============================================================================

set -eo pipefail

REALM_NAME="${1:-Dalaran}"
BUILD_TOOLS="${2:-1}"
BRANCH="${3:-auto}"

if [[ "$BRANCH" == "auto" ]]; then
    if [[ "$REALM_NAME" == "Dalaran" || "$REALM_NAME" == "Algalon" || "$REALM_NAME" == "Sindragosa" ]]; then
        BRANCH="wotlk_classic"
    else
        BRANCH="master"
    fi
fi

if [[ "$BRANCH" == "wotlk_classic" && -d "${HOME}/TrinityCore-3.4.3" ]]; then
    TC_SOURCE="${TC_SOURCE:-$HOME/TrinityCore-3.4.3}"
else
    TC_SOURCE="${TC_SOURCE:-$HOME/TrinityCore}"
fi

INSTALL_PREFIX="${HOME}/WoW-Server/Realms/${REALM_NAME}"
BUILD_DIR="${TC_SOURCE}/build-${REALM_NAME}-${BRANCH}"

echo "================================================================"
echo "Compiling Realm: $REALM_NAME"
echo "Target Branch:   $BRANCH"
echo "Source Repo:     $TC_SOURCE"
echo "Install Prefix:  $INSTALL_PREFIX"
echo "Extract Tools:   $BUILD_TOOLS (-DTOOLS=$BUILD_TOOLS)"
echo "Build Dir:       $BUILD_DIR"
echo "================================================================"

if [[ ! -d "$TC_SOURCE" ]]; then
    echo "Error: TrinityCore source directory not found at $TC_SOURCE"
    echo "Clone branch '$BRANCH' via: git clone -b $BRANCH --depth 1 https://github.com/TrinityCore/TrinityCore.git $TC_SOURCE"
    exit 1
fi

mkdir -p "$BUILD_DIR"
cd "$BUILD_DIR"

cmake "$TC_SOURCE" \
    -DCMAKE_INSTALL_PREFIX="$INSTALL_PREFIX" \
    -DCMAKE_BUILD_TYPE=Release \
    -DTOOLS="$BUILD_TOOLS" \
    -DWITH_WARNINGS=0 \
    -DSCRIPTS=static

make -j"$(nproc)"
make install

echo "Successfully compiled and installed $REALM_NAME ($BRANCH) to $INSTALL_PREFIX"
