---
name: trinitycore-multirealm
description: >-
  Provides end-to-end procedures, runbooks, and automation templates for compiling,
  configuring, deploying, and managing TrinityCore multi-realm servers on Linux (Fedora 43+,
  RHEL 9+, Debian 12+, Ubuntu 22.04/24.04 LTS) and Windows (Visual Studio 2022 MSVC v143,
  PowerShell automation). Use this skill when building TrinityCore, setting up multiple
  isolated realms with shared data (DBC/maps/vmaps/mmaps), configuring bnetserver or
  worldserver, registering realms in the database, or orchestrating server daemons via
  systemd user services, Windows Terminal, or PowerShell scripts.
---

# TrinityCore Multi-Realm Management Skill

This skill guides the preparation, compilation, database setup, configuration, and orchestration of a multi-realm TrinityCore environment across modern Linux distributions and Windows.

## Quick Workflow Index

1. [Prerequisites & Cross-Distro Dependency Check](#1-prerequisites--cross-distro-dependency-check)
2. [Building Realm Binaries](#2-compilation--installation)
3. [Client Data Extraction & Shared Directory](#3-shared-client-data-extraction)
4. [Database & Realm Registration](#4-database--realm-registration)
5. [Configuration Deployment](#5-configuration-templates)
6. [Daemon Orchestration (Systemd / Interactive)](#6-server-orchestration)
7. [Native Windows & PowerShell](#7-native-windows-release--powershell-orchestration)
8. [Docker Container Stack](#8-docker-container-deployment--orchestration)

---

## 1. Prerequisites & Cross-Distro Dependency Check

### A. Fedora 43+ / Workstation & Server:
```bash
# Verify conflicting compat-openssl10-devel is absent
rpm -q compat-openssl10-devel # Must return "package not installed"

sudo dnf install -y \
  git clang cmake make gcc gcc-c++ \
  mariadb-server mariadb-devel \
  openssl-devel bzip2-devel readline-devel ncurses-devel \
  boost-devel libcurl-devel systemd-devel zlib-devel \
  p7zip p7zip-plugins ninja-build python3 nodejs npm xfce4-terminal
```

### B. Enterprise Linux 9+ (RHEL, AlmaLinux 9+, Rocky Linux 9+):
```bash
# Enable CRB and EPEL
sudo dnf config-manager --set-enabled crb
sudo dnf install -y epel-release

sudo dnf install -y \
  git clang cmake make gcc gcc-c++ \
  mariadb-server mariadb-devel \
  openssl-devel bzip2-devel readline-devel ncurses-devel \
  boost-devel libcurl-devel systemd-devel zlib-devel \
  p7zip p7zip-plugins ninja-build python3 nodejs npm
```

### C. Debian 12+ (Bookworm) & Ubuntu 22.04 / 24.04 LTS:
```bash
sudo apt-get update
sudo apt-get install -y \
  build-essential clang cmake ninja-build \
  mariadb-server libmariadb-dev \
  libssl-dev libbz2-dev libreadline-dev libncurses-dev \
  libboost-all-dev libcurl4-openssl-dev libsystemd-dev zlib1g-dev \
  p7zip-full python3 nodejs npm xfce4-terminal
```

---

## 2. Compilation & Installation

Detailed documentation: [references/cmake-compilation.md](../../references/cmake-compilation.md)

- **Primary Realm (Dalaran - with Extractors)**:
  ```bash
  ./scripts/build-realm.sh Dalaran 1
  ```
- **Secondary Realm (Icecrown - Core Only, No Tools)**:
  ```bash
  ./scripts/build-realm.sh Icecrown 0
  ```

---

## 3. Shared Client Data Extraction

All realms share a single client data repository located at `$HOME/WoW-Server/data`.

1. Prepare directory structure:
   ```bash
   mkdir -p ~/WoW-Server/data/{dbc,maps,vmaps,mmaps}
   ```
2. Run automated extraction:
   ```bash
   ./scripts/linux/04-extract-data.sh /path/to/wow/client
   ```

---

## 4. Database & Realm Registration

Detailed guide: [references/database-realms.md](../../references/database-realms.md)

Initialize schemas, application users, and custom migrations:
```bash
./scripts/linux/05-setup-database.sh
```

---

## 5. Configuration Deployment

Deploy hardened configurations (`chmod 600`):
```bash
./scripts/linux/06-deploy-configs.sh
```

---

## 6. Server Orchestration

Detailed lifecycle guide: [references/service-orchestration.md](../../references/service-orchestration.md)

### Mode A: Production (Systemd User Units)
```bash
systemctl --user daemon-reload
systemctl --user enable --now tc-bnet.service
systemctl --user enable --now tc-world@Dalaran.service
systemctl --user enable --now tc-world@Icecrown.service
```

### Mode B: Linux Master CLI:
```bash
./scripts/linux/tc-cluster.sh <command>
```

---

## 7. Native Windows Release & PowerShell Orchestration

```powershell
.\scripts\windows\tc-cluster.ps1 <command>
```

| Lifecycle Step | PowerShell Command |
| :--- | :--- |
| **Toolchain Audit** | `.\scripts\windows\tc-cluster.ps1 host-setup` |
| **Directory Init** | `.\scripts\windows\tc-cluster.ps1 init-dirs` |
| **MSVC Release Build & DLL Staging** | `.\scripts\windows\tc-cluster.ps1 build` |
| **Client Data Extraction** | `.\scripts\windows\tc-cluster.ps1 extract -ClientDir "C:\Games\WoW"` |
| **Database Provisioning** | `.\scripts\windows\tc-cluster.ps1 db-init` |
| **Deploy Configurations** | `.\scripts\windows\tc-cluster.ps1 config-deploy` |
| **Windows Terminal Session** | `.\scripts\windows\tc-cluster.ps1 start` |
| **Health Audit** | `.\scripts\windows\tc-cluster.ps1 health` |
| **Firewall Setup** | `.\scripts\windows\tc-cluster.ps1 firewall` |

---

## 8. Docker Container Deployment & Orchestration

```bash
cp docker/.env.example docker/.env
./scripts/linux/tc-cluster.sh docker-up
```
