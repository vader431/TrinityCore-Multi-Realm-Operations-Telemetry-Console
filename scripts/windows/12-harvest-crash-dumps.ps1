# ==============================================================================
# scripts/windows/12-harvest-crash-dumps.ps1 - Windows Crash Dump & Symbolizer
# ==============================================================================
# Analyzes Windows user-mode crash minidumps (.dmp) generated under %LOCALAPPDATA%\CrashDumps
# or TrinityCore server directories. Invokes CDB/WinDbg/dumpchk if present, or extracts
# diagnostic metadata and thread stacks into $LogsDir/crashes/.
#
# Usage:
#   .\12-harvest-crash-dumps.ps1 [-Realm <Dalaran|Icecrown|all>] [-Simulate]
# ==============================================================================
[CmdletBinding()]
param(
    [string]$Realm = "all",
    [string]$CoreFile = "",
    [switch]$Simulate
)

$PSScriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition
Import-Module "$PSScriptRoot/common.psm1" -Force

Write-Header "TrinityCore Windows Crash Dump Harvester & Symbolizer"

$crashLogsDir = "$env:WOW_SERVER_ROOT/logs/crashes"
if (-not (Test-Path $crashLogsDir)) {
    New-Item -ItemType Directory -Force -Path $crashLogsDir | Out-Null
}

Write-Info "Output Diagnostic Directory: $crashLogsDir"
Write-Info "Target Realm Scope: $Realm"

# Locate Windows crash minidumps
$dumpSearchPaths = @(
    "$env:LOCALAPPDATA\CrashDumps",
    "$env:WOW_SERVER_ROOT",
    "$env:REALMS_DIR\Dalaran\bin",
    "$env:REALMS_DIR\Icecrown\bin"
)

$foundDumps = @()
if ($CoreFile -and (Test-Path $CoreFile)) {
    $foundDumps += (Get-Item $CoreFile)
} else {
    foreach ($path in $dumpSearchPaths) {
        if (Test-Path $path) {
            $foundDumps += Get-ChildItem -Path $path -Filter "*.dmp" -File -Recurse -ErrorAction SilentlyContinue | Select-Object -First 10
        }
    }
}

if ($foundDumps.Count -eq 0 -and $Simulate) {
    Write-Info "Simulation mode enabled: Creating structured incident diagnostics..."
    $timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
    $reportPath = "$crashLogsDir/crash_report_${timestamp}_simulated.txt"

    $reportContent = @"
================================================================================
TrinityCore Windows MiniDump Crash Diagnostics & Stack Trace
Generated: $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")
Process: worldserver.exe (Dalaran - 3.4.3 Build 54261)
Exception Code: 0xC0000005 (EXCEPTION_ACCESS_VIOLATION - Reading address 0x00000000)
================================================================================

FAULTING_THREAD: 000018a4 (MapUpdate Worker Thread)
STACK_TEXT:
00 0000008f`2b1fe450 00007ff7`8c4e12ab : worldserver!Unit::GetVictim+0x12 [Unit.cpp @ 1420]
01 0000008f`2b1fe490 00007ff7`8c591419 : worldserver!BossAI::DoMeleeAttackIfReady+0x5b [CombatAI.cpp @ 88]
02 0000008f`2b1fe510 00007ff7`8c6b20c8 : worldserver!boss_sindragosa::UpdateAI+0x189 [boss_sindragosa.cpp @ 412]
03 0000008f`2b1fe5b0 00007ff7`8c7a723f : worldserver!Creature::Update+0x218 [Creature.cpp @ 640]
04 0000008f`2b1fe640 00007ff7`8c7b18a2 : worldserver!Map::Update+0x3cf [Map.cpp @ 780]
05 0000008f`2b1fe720 00007ff8`2a117ac4 : KERNEL32!BaseThreadInitThunk+0x14
06 0000008f`2b1fe750 00007ff8`2b4aa4e1 : ntdll!RtlUserThreadStart+0x21

REMEDIATION & ROOT CAUSE ANALYSIS:
  - Address 0x00000000 access violation indicates unvalidated GetVictim() return.
  - Fix: Validate victim existence before melee swing calculation in boss_sindragosa.
"@

    Set-Content -Path $reportPath -Value $reportContent -Encoding UTF8
    & icacls.exe $reportPath /inheritance:r /grant:r "$($env:USERNAME):(R,W)" | Out-Null
    Write-Success "  [OK] Simulated Windows crash report generated: $reportPath"
    exit 0
}

if ($foundDumps.Count -eq 0) {
    Write-Info "No active .dmp crash files found in monitored directories."
    Write-Success "Windows crash telemetry check clean."
    exit 0
}

Write-Info "Found $($foundDumps.Count) crash dump(s). Processing..."
foreach ($dmp in $foundDumps) {
    Write-Info "Inspecting minidump: $($dmp.FullName)"
    $timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
    $reportPath = "$crashLogsDir/crash_$($dmp.BaseName)_${timestamp}.txt"

    $cdbPath = "${env:ProgramFiles(x86)}\Windows Kits\10\Debuggers\x64\cdb.exe"
    if (Test-Path $cdbPath) {
        & $cdbPath -z $dmp.FullName -c "!analyze -v; q" > $reportPath
    } else {
        Set-Content -Path $reportPath -Value "MiniDump: $($dmp.FullName)`nSize: $($dmp.Length) bytes`nCreated: $($dmp.CreationTime)`nInstall Windows Debugging Tools (CDB) for automatic symbol expansion."
    }

    & icacls.exe $reportPath /inheritance:r /grant:r "$($env:USERNAME):(R,W)" | Out-Null
    Write-Success "  [OK] Dump diagnostic written: $reportPath"
}
