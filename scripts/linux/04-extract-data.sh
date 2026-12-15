#!/usr/bin/env bash
# ==============================================================================
# scripts/linux/04-extract-data.sh - Multi-Version Client Asset Extraction Pipeline
# ==============================================================================
# Executes branch-matched TrinityCore extractors (mapextractor, vmap4extractor,
# vmap4assembler, mmaps_generator) and routes output into the version-scoped
# client data repository:
#   - 3.4.3 (Build 54261, _classic_):  ~/WoW-Server/data/3.4.3_54261
#   - 11.1.0 (Build 60257, _retail_):  ~/WoW-Server/data/11.1.0_60257
# ==============================================================================

set -eo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
source "$SCRIPT_DIR/common.sh"

log_header "TrinityCore Multi-Version Client Asset Extraction Pipeline"
check_not_root

CLIENT_DIR="${1:-}"
VERSION_FLAG="${2:-auto}"
OUT_OVERRIDE="${3:-}"

if [[ -z "$CLIENT_DIR" ]]; then
    log_error "Missing client directory argument."
    echo "Usage: $0 <path-to-wow-client> [3.4.3|11.1.0] [output-data-dir]"
    echo "Examples:"
    echo "  $0 /games/World_of_Warcraft/_classic_ 3.4.3"
    echo "  $0 /games/World_of_Warcraft/_retail_  11.1.0"
    exit 1
fi

# Support inline '--out <dir>' passed from web UI CLI orchestrator
if [[ "$VERSION_FLAG" == "--out" && -n "$OUT_OVERRIDE" ]]; then
    TARGET_DATA_DIR="$OUT_OVERRIDE"
    if [[ "$CLIENT_DIR" == *"_classic_"* || "$TARGET_DATA_DIR" == *"3.4.3"* ]]; then
        DETECTED_VERSION="3.4.3"
    else
        DETECTED_VERSION="11.1.0"
    fi
else
    if [[ "$VERSION_FLAG" == "auto" ]]; then
        if [[ "$CLIENT_DIR" == *"_classic_"* || "$CLIENT_DIR" == *"3.4.3"* ]]; then
            DETECTED_VERSION="3.4.3"
        else
            DETECTED_VERSION="11.1.0"
        fi
    else
        DETECTED_VERSION="$VERSION_FLAG"
    fi
    TARGET_DATA_DIR="${OUT_OVERRIDE:-$(resolve_version_data_dir "$DETECTED_VERSION")}"
fi

if [[ "$DETECTED_VERSION" == "3.4.3" ]]; then
    TOOLS_BIN_DIR="${TOOLS_BIN_DIR:-$REALMS_DIR/Dalaran/bin}"
else
    TOOLS_BIN_DIR="${TOOLS_BIN_DIR:-$REALMS_DIR/Icecrown/bin}"
fi

if [[ ! -d "$CLIENT_DIR" ]]; then
    log_error "WoW client directory does not exist: $CLIENT_DIR"
    exit 1
fi

for tool in mapextractor vmap4extractor vmap4assembler mmaps_generator; do
    if [[ ! -x "$TOOLS_BIN_DIR/$tool" ]]; then
        log_error "Extraction tool '$tool' for version $DETECTED_VERSION not found in '$TOOLS_BIN_DIR'."
        log_info "Compile the matching branch first: ./scripts/linux/03-build-realms.sh $( [[ "$DETECTED_VERSION" == "3.4.3" ]] && echo Dalaran || echo Icecrown )"
        exit 1
    fi
done

mkdir -p "$TARGET_DATA_DIR"
WORK_DIR="/tmp/tc-extractor-${DETECTED_VERSION}-$$"
mkdir -p "$WORK_DIR"
cd "$WORK_DIR"

log_info "Detected Client Version:    $DETECTED_VERSION"
log_info "Using Branch Extractors:    $TOOLS_BIN_DIR"
log_info "Temporary Work Directory:   $WORK_DIR"
log_info "Version-Scoped Target Pool: $TARGET_DATA_DIR"

# 1. DBC/DB2, GameTables (gt), and Maps extraction
log_info "Step 1/4: Running mapextractor ($DETECTED_VERSION) for DB2/DBC, GameTables & Maps..."
"$TOOLS_BIN_DIR/mapextractor" -i "$CLIENT_DIR" -o "$WORK_DIR" -e 7 -f 0

for subdir in dbc gt Cameras maps; do
    if [[ -d "$WORK_DIR/$subdir" ]]; then
        log_info "Moving $subdir to $TARGET_DATA_DIR/$subdir..."
        rm -rf "${TARGET_DATA_DIR:?}/$subdir"
        mv "$WORK_DIR/$subdir" "$TARGET_DATA_DIR/"
    fi
done

# 2. VMaps Extraction
log_info "Step 2/4: Running vmap4extractor ($DETECTED_VERSION)..."
"$TOOLS_BIN_DIR/vmap4extractor" -d "$CLIENT_DIR/Data"

# 3. VMaps Assembly
log_info "Step 3/4: Assembling VMaps with vmap4assembler..."
mkdir -p "$WORK_DIR/vmaps"
"$TOOLS_BIN_DIR/vmap4assembler" "$WORK_DIR/buildings" "$WORK_DIR/vmaps"

if [[ -d "$WORK_DIR/vmaps" ]]; then
    log_info "Moving assembled vmaps to $TARGET_DATA_DIR/vmaps..."
    rm -rf "${TARGET_DATA_DIR:?}/vmaps"
    mv "$WORK_DIR/vmaps" "$TARGET_DATA_DIR/"
fi
rm -rf "$WORK_DIR/buildings"

# 4. Movement Maps (MMaps) Generation
log_info "Step 4/4: Generating MMaps with mmaps_generator..."
mkdir -p "$WORK_DIR/mmaps"
"$TOOLS_BIN_DIR/mmaps_generator" --threads "$(nproc)"

if [[ -d "$WORK_DIR/mmaps" ]]; then
    log_info "Moving generated mmaps to $TARGET_DATA_DIR/mmaps..."
    rm -rf "${TARGET_DATA_DIR:?}/mmaps"
    mv "$WORK_DIR/mmaps" "$TARGET_DATA_DIR/"
fi

cd "$WOW_SERVER_ROOT"
rm -rf "$WORK_DIR"
chmod -R 755 "$TARGET_DATA_DIR"

log_success "Version-scoped asset extraction ($DETECTED_VERSION) completed!"
log_info "DBC/DB2, gt, Maps, VMaps, and MMaps are now staged in: $TARGET_DATA_DIR"
