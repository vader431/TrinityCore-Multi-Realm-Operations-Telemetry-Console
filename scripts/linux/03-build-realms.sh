#!/usr/bin/env bash
# ==============================================================================
# scripts/linux/03-build-realms.sh - Multi-Version TrinityCore Build Orchestrator
# ==============================================================================
# Builds and installs TrinityCore instances across multiple client versions:
# - Dalaran (3.4.3 Build 54261, branch: wotlk_classic):
#     Compiled with -DTOOLS=1 so 3.4.3 DB2/Map/VMap/MMap extractors are generated.
# - Icecrown (11.1.0 Build 60257, branch: master):
#     Compiled with -DTOOLS=1 so 11.1.0 DB2/Map/VMap/MMap extractors are generated.
# - Additional realms on an already-built branch can pass EnableTools=0 to skip tools.
# ==============================================================================

set -eo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
source "$SCRIPT_DIR/common.sh"

log_header "TrinityCore Multi-Version Compilation & Installation (3.4.3 + 11.1.0)"
check_not_root
check_openssl_conflict

TARGET_REALM="${1:-all}"
TARGET_VERSION="${2:-auto}"
BUILD_TYPE="${BUILD_TYPE:-Release}"
NPROCS="$(nproc 2>/dev/null || echo 4)"

build_single_realm() {
    local realm_name="$1"
    local version_tag="$2"
    local build_tools="$3"

    local branch
    branch="$(resolve_version_branch "$version_tag")"
    local source_dir="$TC_SOURCE_1110"
    if [[ "$branch" == "wotlk_classic" && -d "$TC_SOURCE_343" ]]; then
        source_dir="$TC_SOURCE_343"
    fi

    local install_prefix="$REALMS_DIR/$realm_name"
    local build_dir="$source_dir/build-$realm_name-$branch"

    log_info "----------------------------------------------------------------"
    log_info "Building Realm:   $realm_name"
    log_info "Target Branch:    $branch ($version_tag)"
    log_info "Source Repo:      $source_dir"
    log_info "Install Prefix:   $install_prefix"
    log_info "Tools Enabled:    $build_tools (-DTOOLS=$build_tools)"
    log_info "Build Directory:  $build_dir"
    log_info "----------------------------------------------------------------"

    if [[ ! -d "$source_dir" || ! -f "$source_dir/CMakeLists.txt" ]]; then
        log_error "TrinityCore source repository for branch '$branch' not found at '$source_dir'."
        log_info "To clone the required branch, run:"
        log_info "  git clone -b $branch --depth 1 https://github.com/TrinityCore/TrinityCore.git $source_dir"
        exit 1
    fi

    mkdir -p "$build_dir"
    cd "$build_dir"

    local cmake_generator=""
    if command -v ninja &>/dev/null; then
        cmake_generator="-GNinja"
    fi

    log_info "Configuring CMake project for $realm_name ($branch)..."
    cmake "$source_dir" \
        ${cmake_generator} \
        -DCMAKE_INSTALL_PREFIX="$install_prefix" \
        -DCMAKE_BUILD_TYPE="$BUILD_TYPE" \
        -DTOOLS="$build_tools" \
        -DWITH_WARNINGS=0 \
        -DSCRIPTS=static

    log_info "Compiling with $NPROCS concurrent threads..."
    if [[ -n "$cmake_generator" ]]; then
        ninja -j"$NPROCS"
        log_info "Installing binaries to $install_prefix..."
        ninja install
    else
        make -j"$NPROCS"
        log_info "Installing binaries to $install_prefix..."
        make install
    fi

    log_info "Verifying built binaries in $install_prefix/bin..."
    if [[ "$build_tools" -eq 1 ]]; then
        for bin in bnetserver worldserver mapextractor vmap4extractor vmap4assembler mmaps_generator; do
            if [[ -f "$install_prefix/bin/$bin" ]]; then
                log_success "  [OK] $bin ($branch) verified."
            else
                log_warn "  [MISSING] $bin was not found in $install_prefix/bin."
            fi
        done
    else
        for bin in worldserver; do
            if [[ -f "$install_prefix/bin/$bin" ]]; then
                log_success "  [OK] $bin ($branch) verified."
            else
                log_warn "  [MISSING] $bin was not found in $install_prefix/bin."
            fi
        done
    fi

    log_success "Realm '$realm_name' ($branch) built and installed successfully!"
}

case "$TARGET_REALM" in
    Dalaran)
        build_single_realm "Dalaran" "3.4.3" 1
        ;;
    Icecrown)
        build_single_realm "Icecrown" "11.1.0" 1
        ;;
    all)
        log_info "Beginning multi-version compilation: Dalaran (3.4.3 wotlk_classic) and Icecrown (11.1.0 master)..."
        build_single_realm "Dalaran" "3.4.3" 1
        build_single_realm "Icecrown" "11.1.0" 1
        ;;
    *)
        RESOLVED_VER="${TARGET_VERSION}"
        if [[ "$RESOLVED_VER" == "auto" ]]; then
            RESOLVED_VER="11.1.0"
        fi
        build_single_realm "$TARGET_REALM" "$RESOLVED_VER" 0
        ;;
esac

log_success "Multi-version realm build process completed."
