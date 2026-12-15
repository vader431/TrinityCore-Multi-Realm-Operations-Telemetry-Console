#!/usr/bin/env bash
# ==============================================================================
# docker/entrypoints/entrypoint-extractor.sh - Multi-Version Container Asset Extractor
# ==============================================================================
# Extracts DB2/DBC, GameTables (gt), Maps, VMaps, and MMaps into version-scoped
# /opt/trinity/data/3.4.3_54261 or /opt/trinity/data/11.1.0_60257.
# ==============================================================================

set -eo pipefail

CLIENT_VERSION="${CLIENT_VERSION:-11.1.0_60257}"
CLIENT_DIR="/opt/wow-client"
OUTPUT_DIR="/opt/trinity/data/${CLIENT_VERSION}"

echo "================================================================"
echo "TrinityCore Containerized Multi-Version Asset Extraction Pipeline"
echo "Target Pool: ${OUTPUT_DIR}"
echo "================================================================"

if [[ ! -d "$CLIENT_DIR" || ! -d "$CLIENT_DIR/Data" ]]; then
    echo "Error: Mounted client directory /opt/wow-client does not contain game files."
    echo "Mount your 3.4.3 (_classic_) or 11.1.0 (_retail_) client via:"
    echo "  docker compose run --rm -e CLIENT_VERSION=3.4.3_54261 -v /path/to/_classic_:/opt/wow-client:ro tc-extractor"
    echo "  docker compose run --rm -e CLIENT_VERSION=11.1.0_60257 -v /path/to/_retail_:/opt/wow-client:ro tc-extractor"
    exit 1
fi

mkdir -p "$OUTPUT_DIR"/{dbc,gt,Cameras,maps,vmaps,mmaps}
cd "$OUTPUT_DIR"

echo "1/4: Extracting DB2/DBC, GameTables (gt), and Maps..."
/opt/trinity/bin/mapextractor -i "$CLIENT_DIR" -o "$OUTPUT_DIR" -e 7 -f 0

echo "2/4: Extracting VMaps..."
/opt/trinity/bin/vmap4extractor -d "$CLIENT_DIR/Data"

echo "3/4: Assembling VMaps..."
mkdir -p "$OUTPUT_DIR/vmaps"
/opt/trinity/bin/vmap4assembler "$OUTPUT_DIR/buildings" "$OUTPUT_DIR/vmaps"
rm -rf "$OUTPUT_DIR/buildings"

echo "4/4: Generating MMaps..."
mkdir -p "$OUTPUT_DIR/mmaps"
/opt/trinity/bin/mmaps_generator --threads "$(nproc)"

echo "Asset extraction completed. Version-scoped data is ready in $OUTPUT_DIR"
