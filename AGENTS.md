# TrinityCore Multi-Realm Environment: Agent Architecture & Distribution Standards

This repository houses operational scripts, system configurations, and real-time telemetry dashboards for **TrinityCore multi-realm clusters** hosting isolated game realms (Dalaran, Icecrown) with unified authentication and shared client map data.

---

## 1. Cross-Distribution Support & Toolchain Matrix

All scripts and systemd units support modern Linux distributions and native Windows:

| Distribution Family | Minimum Supported Release | Package Manager | Core Prerequisite Repositories | Key Package Equivalents |
| :--- | :--- | :--- | :--- | :--- |
| **Fedora** | Fedora 43+ / 40+ | `dnf` / `dnf5` | Default official Fedora repositories | `openssl-devel`, `mariadb-devel`, `boost-devel`, `libcurl-devel`, `systemd-devel` |
| **Enterprise Linux (RHEL)** | RHEL 9+, AlmaLinux 9+, Rocky Linux 9+, CentOS Stream 9 | `dnf` | **CRB** (`crb`), **EPEL 9** (`epel-release`) | `openssl-devel`, `mariadb-devel`, `boost-devel`, `libcurl-devel`, `systemd-devel` |
| **Debian Family** | Debian 12+ (Bookworm), Ubuntu 22.04 / 24.04 LTS | `apt` | Standard main / universe | `libssl-dev`, `libmariadb-dev`, `libboost-all-dev`, `libcurl4-openssl-dev`, `libsystemd-dev` |
| **Windows** | Windows 10/11 / Server 2022 | `winget` / PowerShell | Visual Studio 2022 (MSVC v143 x64), Windows SDK | `OPENSSL_ROOT_DIR` (OpenSSL 3.x Win64), `BOOST_ROOT` (Boost 1.84+ MSVC 14.3) |

### Strict Dependency Guard:
- **Fedora/RHEL**: Never install `compat-openssl10-devel`. It conflicts on `/usr/include/openssl/*` with `openssl-devel`.
- **Debian/Ubuntu**: Never install `libssl1.0-dev`. Use `libssl-dev`.

---

## 2. Standard Multi-Version Directory Layout

```text
~/
├── TrinityCore-3.4.3/              # Cloned wotlk_classic branch (3.4.3 Build 54261)
│   └── build-Dalaran-wotlk_classic/
├── TrinityCore/                    # Cloned master branch (11.1.0 Build 60257)
│   └── build-Icecrown-master/
└── WoW-Server/                     # Runtime server root
    ├── data/                       # Version-scoped read-only client asset pools
    │   ├── 3.4.3_54261/            # Shared by all 3.4.3 WotLK Classic realms
    │   │   └── dbc/, gt/, maps/, vmaps/, mmaps/
    │   └── 11.1.0_60257/           # Shared by all 11.1.0 The War Within realms
    │       └── dbc/, gt/, Cameras/, maps/, vmaps/, mmaps/
    ├── Realms/
    │   ├── Dalaran/                # RealmID 1, Port 8085 (3.4.3 Build 54261 · 1x PvE)
    │   │   ├── bin/                # bnetserver, worldserver (3.4.3), 3.4.3 extractors
    │   │   └── etc/                # bnetserver.conf, worldserver.conf
    │   └── Icecrown/               # RealmID 2, Port 8086 (11.1.0 Build 60257 · 7x PvP)
    │       ├── bin/                # worldserver (11.1.0), 11.1.0 extractors
    │       └── etc/                # worldserver.conf
    └── backups/                    # Automated mysqldump archives (7-day retention)
```

---

## 3. Security & Operational Rules

1. **No Root Execution**: Server daemons must never execute as `root`. Run under a dedicated user (e.g. `trinity` or current user) with systemd user lingering enabled (`loginctl enable-linger $USER`).
2. **Configuration Protection**: Configuration files containing credentials must have permissions set to `chmod 600` (on Windows: restricted ACLs via `icacls`).
3. **Database Separation**:
   - `auth`: Centralized account, realm list (`gamebuild` `54261` and `60257`), and RBAC permissions.
   - `world_<realm>`, `characters_<realm>`, & `hotfixes_<realm>`: Isolated per realm.
4. **Line Endings**: Shell scripts (`.sh`), unit files (`.service`), and SQL scripts must use UNIX LF line endings.
