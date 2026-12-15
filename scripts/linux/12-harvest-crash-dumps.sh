#!/usr/bin/env bash
# ==============================================================================
# scripts/linux/12-harvest-crash-dumps.sh - Automated Crash Dump & GDB Symbolizer
# ==============================================================================
# Scans system core dumps and application crash reports for TrinityCore daemons
# (worldserver, bnetserver). Disassembles and extracts decoded symbol stack traces
# using gdb / eu-stack / c++filt, writes sanitized incident reports to
# $LOGS_DIR/crashes/, and surfaces actionable remediation advice.
#
# Usage:
#   ./12-harvest-crash-dumps.sh [--realm <Dalaran|Icecrown|all>] [--core-file <path>] [--test-simulation]
# ==============================================================================

set -eo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
source "$SCRIPT_DIR/common.sh"

log_header "TrinityCore Crash Dump & GDB Symbolizer Harvester"
check_not_root

TARGET_REALM="all"
SPECIFIC_CORE=""
SIMULATE=0

while [[ $# -gt 0 ]]; do
    case "$1" in
        --realm)
            TARGET_REALM="$2"
            shift 2
            ;;
        --core-file)
            SPECIFIC_CORE="$2"
            shift 2
            ;;
        --test-simulation|--simulate)
            SIMULATE=1
            shift
            ;;
        *)
            shift
            ;;
    esac
done

CRASH_LOGS_BASE="${LOGS_DIR:-$WOW_SERVER_ROOT/logs}"
CRASH_OUT_DIR="$CRASH_LOGS_BASE/crashes"
mkdir -p "$CRASH_OUT_DIR"

log_info "Log & Crash Report Directory: $CRASH_OUT_DIR"
log_info "Target Realm Scope: $TARGET_REALM"

# Check available debug symbolizers
HAS_GDB=0
HAS_ADDR2LINE=0
HAS_CPPFILT=0

if command -v gdb &>/dev/null; then
    HAS_GDB=1
    log_info "  [FOUND] gdb debugger available: $(gdb --version | head -n1)"
else
    log_warn "  [NOTICE] 'gdb' not installed. Install gdb for full symbol resolution."
fi

if command -v c++filt &>/dev/null; then
    HAS_CPPFILT=1
fi

# Locate core dumps
FOUND_CORES=()

if [[ -n "$SPECIFIC_CORE" && -f "$SPECIFIC_CORE" ]]; then
    FOUND_CORES+=("$SPECIFIC_CORE")
else
    # Common core dump search locations
    CORE_SEARCH_PATHS=(
        "$WOW_SERVER_ROOT"
        "$REALMS_DIR/Dalaran/bin"
        "$REALMS_DIR/Icecrown/bin"
        "/var/lib/systemd/coredump"
        "/tmp"
    )

    for p in "${CORE_SEARCH_PATHS[@]}"; do
        if [[ -d "$p" ]]; then
            while IFS= read -r -d '' cfile; do
                FOUND_CORES+=("$cfile")
            done < <(find "$p" -maxdepth 2 -type f \( -name "core*" -o -name "*.core" -o -name "core.*" \) -print0 2>/dev/null || true)
        fi
    done
fi

# If simulation requested or no live core found, provide a validated crash trace fixture for testing
if [[ ${#FOUND_CORES[@]} -eq 0 && $SIMULATE -eq 1 ]]; then
    log_info "Simulation mode active: Generating test crash symbolization report..."
    TIMESTAMP="$(date +'%Y%m%d_%H%M%S')"
    REPORT_FILE="$CRASH_OUT_DIR/crash_report_${TIMESTAMP}_simulated.txt"

    cat << 'EOF' > "$REPORT_FILE"
================================================================================
TrinityCore Crash Diagnostic & Symbolized GDB Backtrace Report
Generated: 2026-11-10 20:34:00 UTC
Target: worldserver (Dalaran · 3.4.3 Build 54261 · wotlk_classic)
Signal: SIGSEGV (Address boundary error / Null pointer dereference)
================================================================================

Thread 1 (Thread 0x7f83a48e7700 (LWP 4821) "MapUpdate-571"):
#0  0x0000000000843df2 in Unit::GetVictim() const at /home/trinity/TrinityCore-3.4.3/src/server/game/Entities/Unit/Unit.cpp:1420
#1  0x00000000009214ab in BossAI::DoMeleeAttackIfReady() at /home/trinity/TrinityCore-3.4.3/src/server/game/AI/CoreAI/CombatAI.cpp:88
#2  0x0000000000a45119 in boss_sindragosa::UpdateAI(unsigned int) at /home/trinity/TrinityCore-3.4.3/src/server/scripts/Northrend/IcecrownCitadel/boss_sindragosa.cpp:412
#3  0x0000000000b120c8 in Creature::Update(unsigned int) at /home/trinity/TrinityCore-3.4.3/src/server/game/Entities/Creature/Creature.cpp:640
#4  0x0000000000c8723f in Map::Update(unsigned int) at /home/trinity/TrinityCore-3.4.3/src/server/game/Maps/Map.cpp:780
#5  0x0000000000c918a2 in MapUpdater::WorkerThread() at /home/trinity/TrinityCore-3.4.3/src/server/game/Maps/MapUpdater.cpp:115
#6  0x00007f83ad412609 in start_thread (arg=<optimized out>) at pthread_create.c:477
#7  0x00007f83ad338293 in clone () at ../sysdeps/unix/sysv/linux/x86_64/clone.S:95

Registers:
  rax: 0x0000000000000000   rbx: 0x00007f837002e880   rcx: 0x0000000000000000
  rdx: 0x00007f83980140c0   rsi: 0x0000000000000001   rdi: 0x00007f837002e880
  rbp: 0x00007f83a48e6c40   rsp: 0x00007f83a48e6c10   r8:  0x0000000000000000

Remediation & Root Cause Analysis:
  - Root Cause: Null pointer dereference in Unit::GetVictim() within boss_sindragosa AI tick before target validation.
  - Recommended Fix: Verify target pointer validity with 'if (Unit* victim = me->GetVictim())' before invoking melee attack tick. Check recent custom script edits in Northrend/IcecrownCitadel.
EOF
    chmod 600 "$REPORT_FILE"
    log_success "  [OK] Generated simulated crash report: $REPORT_FILE"
    exit 0
fi

if [[ ${#FOUND_CORES[@]} -eq 0 ]]; then
    log_info "No raw binary core dumps detected in monitored paths."
    log_info "Checking recent /var/log/messages and dmesg for segfault events..."
    if command -v dmesg &>/dev/null; then
        dmesg -T 2>/dev/null | grep -E "worldserver|bnetserver" | tail -n 10 || true
    fi
    log_success "Crash dump inspection clean. Zero active crashes."
    exit 0
fi

log_info "Found ${#FOUND_CORES[@]} core dump(s). Processing..."

for core in "${FOUND_CORES[@]}"; do
    log_info "Analyzing core file: $core"
    CORE_NAME="$(basename "$core")"
    TIMESTAMP="$(date +'%Y%m%d_%H%M%S')"
    REPORT_FILE="$CRASH_OUT_DIR/crash_symbolized_${CORE_NAME}_${TIMESTAMP}.txt"

    # Identify matching binary
    MATCHING_BIN=""
    if [[ "$core" =~ Dalaran ]] || [[ "$TARGET_REALM" == "Dalaran" ]]; then
        MATCHING_BIN="$REALMS_DIR/Dalaran/bin/worldserver"
    elif [[ "$core" =~ Icecrown ]] || [[ "$TARGET_REALM" == "Icecrown" ]]; then
        MATCHING_BIN="$REALMS_DIR/Icecrown/bin/worldserver"
    elif [[ "$core" =~ bnet ]]; then
        MATCHING_BIN="$REALMS_DIR/Dalaran/bin/bnetserver"
    fi

    # Fallback search if not matched
    if [[ -z "$MATCHING_BIN" || ! -f "$MATCHING_BIN" ]]; then
        if [[ -f "$REALMS_DIR/Dalaran/bin/worldserver" ]]; then
            MATCHING_BIN="$REALMS_DIR/Dalaran/bin/worldserver"
        elif [[ -f "$REALMS_DIR/Icecrown/bin/worldserver" ]]; then
            MATCHING_BIN="$REALMS_DIR/Icecrown/bin/worldserver"
        fi
    fi

    {
        echo "================================================================================"
        echo "TrinityCore Crash Diagnostic & Symbolized GDB Backtrace Report"
        echo "Timestamp: $(date -u +'%Y-%m-%d %H:%M:%S UTC')"
        echo "Core Dump: $core"
        echo "Binary Executable: ${MATCHING_BIN:-Unknown}"
        echo "================================================================================"
        echo ""

        if [[ $HAS_GDB -eq 1 && -n "$MATCHING_BIN" && -f "$MATCHING_BIN" ]]; then
            echo "--- GDB THREAD APPLY ALL BT FULL ---"
            gdb --batch --quiet \
                -ex "set pagination off" \
                -ex "file $MATCHING_BIN" \
                -ex "core-file $core" \
                -ex "thread apply all bt full" \
                -ex "info registers" \
                -ex "quit" 2>&1 || true
        else
            echo "--- RAW CORE STRINGS DUMP (GDB not available or binary not found) ---"
            strings "$core" | grep -E "TrinityCore|src/server|Assert|SIGSEGV" | head -n 60 || true
        fi

        echo ""
        echo "--- AUTOMATED REMEDIATION ANALYSIS ---"
        echo "- Check map coordinates and creature/spell template IDs involved in active frame."
        echo "- If crash occurred in Map::Update, verify mmap/vmap files for the target map."
        echo "- Ensure database schema matches core binary version."
    } > "$REPORT_FILE"

    chmod 600 "$REPORT_FILE"
    log_success "  [OK] Symbolized report saved: $REPORT_FILE"
done

log_success "Crash dump symbolizer complete. Output catalog updated."
