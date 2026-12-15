# ==============================================================================
# scripts/windows/tc-cluster.ps1 - Master Cluster CLI Orchestrator for Windows
# ==============================================================================
# Unified PowerShell interface for MSVC compilation, DLL harvesting, directory setup,
# database migrations, forward-slash config deployment, and Windows Terminal sessions.
# ==============================================================================

param(
    [Parameter(Position = 0)]
    [string]$Command = "help",

    [Parameter(Position = 1)]
    [string]$Target = "all",

    [Parameter()]
    [string]$ClientDir = "",

    [Parameter()]
    [switch]$InstallMissing
)

$PSScriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition
Import-Module "$PSScriptRoot/common.psm1" -Force

function Show-Help() {
    Write-Host @"
TrinityCore Multi-Realm Cluster Management CLI (Windows PowerShell)

Usage:
  .\scripts\windows\tc-cluster.ps1 <command> [options]

Commands:
  host-setup       Audit toolchain & install missing packages via winget
  init-dirs        Provision standard E:\WoW-Server or C:\WoW-Server hierarchy
  build [realm]    Generate & build MSVC v143 Release binaries and stage runtime DLLs
  extract          Extract DBC, Maps, VMaps, and MMaps (-ClientDir <path>)
  db-init          Provision auth, character & world databases + run custom migrations
  config-deploy    Deploy hardened bnetserver.conf & worldserver.conf (forward-slashes)
  start [realm]    Launch unified Windows Terminal (wt.exe) session with multi-tab layout
  stop [realm]     Stop running realm processes (bnetserver.exe, worldserver.exe)
  status           Show running daemons and process IDs
  health           Run TCP socket probes and database validation
  backup           Export auth and character databases with 7-day retention
  cert-rotate      Rotate/generate and validate BnetServer TLS 1.3 certificates
  tdb-sync [realm] Download, verify, and sync matching TDB release to world database
  crash-dump       Scan and symbolize Windows crash minidumps (.dmp) with stack traces
  firewall         Register inbound Windows Defender Firewall rules (1119, 8085, 8086, 3000)
  terminals        Alias for start (launches Windows Terminal multi-tab session)

Docker Container Orchestration:
  docker-build     Build Docker images
  docker-up        Start compose cluster in background
  docker-down      Stop containers
  docker-logs      Tail container logs
  docker-console   Attach to live worldserver container console

"@
}

switch ($Command.ToLower()) {
    "host-setup" {
        & "$PSScriptRoot/01-setup-host.ps1" -InstallMissing:$InstallMissing
    }
    "setup-host" {
        & "$PSScriptRoot/01-setup-host.ps1" -InstallMissing:$InstallMissing
    }
    "init-dirs" {
        & "$PSScriptRoot/02-init-dirs.ps1"
    }
    "build" {
        & "$PSScriptRoot/03-build-realms.ps1" -Realm $Target
    }
    "extract" {
        & "$PSScriptRoot/04-extract-data.ps1" -ClientDir $ClientDir
    }
    "db-init" {
        & "$PSScriptRoot/05-setup-database.ps1"
    }
    "config-deploy" {
        & "$PSScriptRoot/06-deploy-configs.ps1"
    }
    "start" {
        & "$PSScriptRoot/07-service-ctl.ps1" -Action "start" -Realm $Target
    }
    "stop" {
        & "$PSScriptRoot/07-service-ctl.ps1" -Action "stop" -Realm $Target
    }
    "restart" {
        & "$PSScriptRoot/07-service-ctl.ps1" -Action "restart" -Realm $Target
    }
    "status" {
        & "$PSScriptRoot/07-service-ctl.ps1" -Action "status"
    }
    "health" {
        & "$PSScriptRoot/08-health-check.ps1"
    }
    "backup" {
        & "$PSScriptRoot/09-backup-realms.ps1"
    }
    "cert-rotate" {
        & "$PSScriptRoot/10-rotate-bnet-certs.ps1"
    }
    "rotate-certs" {
        & "$PSScriptRoot/10-rotate-bnet-certs.ps1"
    }
    "tdb-sync" {
        & "$PSScriptRoot/11-tdb-sync.ps1" -Realm $Target
    }
    "sync-tdb" {
        & "$PSScriptRoot/11-tdb-sync.ps1" -Realm $Target
    }
    "crash-dump" {
        & "$PSScriptRoot/12-harvest-crash-dumps.ps1" -Realm $Target
    }
    "symbolize" {
        & "$PSScriptRoot/12-harvest-crash-dumps.ps1" -Realm $Target
    }
    "firewall" {
        & "$PSScriptRoot/07-service-ctl.ps1" -Action "firewall"
    }
    "terminals" {
        & "$PSScriptRoot/07-service-ctl.ps1" -Action "start"
    }
    "docker-build" {
        docker compose -f "$PSScriptRoot/../../docker/docker-compose.yml" build
    }
    "docker-up" {
        docker compose -f "$PSScriptRoot/../../docker/docker-compose.yml" up -d
    }
    "docker-down" {
        docker compose -f "$PSScriptRoot/../../docker/docker-compose.yml" down
    }
    "docker-logs" {
        docker compose -f "$PSScriptRoot/../../docker/docker-compose.yml" logs -f
    }
    "docker-console" {
        docker attach tc-world-dalaran
    }
    "help" {
        Show-Help
    }
    default {
        Write-ErrorLog "Unknown command: '$Command'"
        Show-Help
    }
}
