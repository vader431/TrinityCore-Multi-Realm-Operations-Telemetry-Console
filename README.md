# TrinityCore Dual-Version Multi-Realm Cluster & Telemetry Suite

Production infrastructure, cross-platform automation scripts, custom SQL migrations, Docker orchestration, and real-time web operations dashboard for **TrinityCore multi-realm clusters** running **Wrath of the Lich King Classic (`3.4.3 Build 54261`)** and **The War Within (`11.1.0 Build 60257`)** side-by-side behind a single unified `bnetserver` authentication gateway.

---

## 1. Architecture Overview

Modern TrinityCore branches (`wotlk_classic` and `master`) share the unified Battle.net TLS 1.3 Protobuf RPC login protocol (`bnetserver` on TCP port `1119` and REST port `8081`). This allows a single central `auth` database and `bnetserver` daemon to authenticate accounts and dynamically route each client build (`gamebuild = 54261` vs. `gamebuild = 60257`) to version-compatible `worldserver` realms.

| Realm | ID | Client Version & Build | Git Branch | TDB Release | TCP Port | Ruleset & Rates | Version-Scoped `DataDir` |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Dalaran** | `1` | `3.4.3 (54261)` WotLK Classic | `wotlk_classic` | `TDB 343.24111` | `8085` | `1x XP` Blizzlike PvE | `~/WoW-Server/data/3.4.3_54261` |
| **Icecrown** | `2` | `11.1.0 (60257)` The War Within | `master` | `TDB 1110.25021` | `8086` | `7x XP` High-Rate PvP | `~/WoW-Server/data/11.1.0_60257` |

---

## 2. Version-Scoped Directory Layout

Because DB2 structures, GameTables (`gt/`), camera splines (`Cameras/`), and binary map headers differ between `3.4.3` (`54261`) and `11.1.0` (`60257`), client assets are partitioned into version-scoped read-only pools under `~/WoW-Server/data/<version>_<build>/`. Multiple realms of the same expansion share their respective pool read-only without duplicating gigabytes of `.map`, `.vmtree`, and `.mmtile` files.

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
    │   │   ├── etc/                # bnetserver.conf, worldserver.conf (chmod 600)
    │   │   └── logs/               # bnetserver.log, worldserver.log, DBErrors.log
    │   └── Icecrown/               # RealmID 2, Port 8086 (11.1.0 Build 60257 · 7x PvP)
    │       ├── bin/                # worldserver (11.1.0), 11.1.0 extractors
    │       ├── etc/                # worldserver.conf (chmod 600)
    │       └── logs/               # worldserver.log, DBErrors.log
    └── backups/                    # Automated mysqldump + config archives (7-day retention)
```

---

## 3. Database Topology (`MariaDB 10.11+ / MySQL 8.0+`)

Each realm binds to three isolated schemas (`world_<realm>`, `characters_<realm>`, and `hotfixes_<realm>`) while sharing the central `auth` database:

- **`auth` (Shared Cluster Authentication & Realmlist)**:
  - Stores SRP6/Battle.net accounts (`account`, `battlenet_accounts`), global and per-realm RBAC grants (`account_access`, `rbac_account_permissions`), bans (`account_banned`, `ip_banned`), and `realmlist` (`gamebuild = 54261` for Dalaran, `gamebuild = 60257` for Icecrown).
- **`world_<realm>` (Isolated World Content)**:
  - `world_dalaran` (`TDB 343.24111`) and `world_icecrown` (`TDB 1110.25021`).
- **`characters_<realm>` (Isolated Player State)**:
  - `characters_dalaran` and `characters_icecrown` (characters, inventory, guilds, arena teams, mail, auction house).
- **`hotfixes_<realm>` (Isolated DB2 Hotfix Cache)**:
  - `hotfixes_dalaran` (`VerifiedBuild 54261`) and `hotfixes_icecrown` (`VerifiedBuild 60257`).

---

## 4. Realm Provisioning Wizard & Template System

The web dashboard includes a 2-step **Realm Provisioning Wizard** (`src/components/RealmProvisionModal.tsx`):

1. **Step 1 — Template Selection (Game Version & Preset Archetypes)**:
   - Select between **Wrath of the Lich King Classic (`3.4.3 Build 54261`)** and **The War Within (`11.1.0 Build 60257`)**.
   - Choose from expansion-tuned presets (*Algalon 1x PvE*, *Sindragosa 5x PvP*, *Lordaeron Hardcore 1x* for `3.4.3`; *Dornogal 1x PvE*, *Undermine Instant 80*, *Xal'atath Seasonal 3x PvP* for `11.1.0`).
   - Includes a **Lore Realm Name Randomizer** (`Randomize` button + quick-pick chips) backed by **46 unique lore realm names** (23 per expansion) with zero duplicates across presets, pools, or active realms.
2. **Step 2 — Auto-Populated `worldserver.conf` & Real-Time Duplicate Guard**:
   - Automatically populates 14 configuration parameters (`DataDir`, `BindIP`, `WorldServerPort`, `MaxPlayerLevel`, `Rate.XP.Kill`, `Rate.XP.Quest`, `Rate.XP.Explore`, `Rate.Drop.Item.Referenced`, `vmap.enableLOS`, `vmap.enableHeight`, `mmap.enablePathFinding`, `Motd`, and `world_*/characters_*/hotfixes_*` schemas).
   - **Real-Time Duplicate & Collision Guard**: Continuously validates that the Realm Name, TCP Port (including reserved ports `1119`, `8081`, `3306`, `3000`), and Database Schema slugs have zero collisions before writing `resources/deployed/<realm>_worldserver.conf` (`chmod 600`) and binding a live TCP listener.

---

## 5. Cross-Platform CLI Orchestration

### Linux (`scripts/linux/tc-cluster.sh`)
Supports **Fedora 40/43+**, **RHEL / AlmaLinux / Rocky Linux 9+** (with CRB & EPEL), and **Debian 12+ / Ubuntu 22.04 & 24.04 LTS**:

```bash
# 1. Install compiler toolchain & check OpenSSL header conflicts
./scripts/linux/tc-cluster.sh host-setup

# 2. Initialize version-scoped data/3.4.3_54261 & data/11.1.0_60257 directories
./scripts/linux/tc-cluster.sh init-dirs

# 3. Compile Dalaran (wotlk_classic) and Icecrown (master) with -DTOOLS=1
./scripts/linux/tc-cluster.sh build all

# 4. Extract client assets (auto-detects 3.4.3 vs 11.1.0 client build)
./scripts/linux/tc-cluster.sh extract /games/World_of_Warcraft/_classic_
./scripts/linux/tc-cluster.sh extract /games/World_of_Warcraft/_retail_

# 5. Initialize MariaDB schemas (auth, world_*, characters_*, hotfixes_*) & run 10 custom migrations
./scripts/linux/tc-cluster.sh db-init

# 6. Deploy hardened configs (chmod 600) and start systemd user services
./scripts/linux/tc-cluster.sh config-deploy
./scripts/linux/tc-cluster.sh start all
./scripts/linux/tc-cluster.sh health
```

### Windows PowerShell (`scripts/windows/tc-cluster.ps1`)
Supports **Windows 10/11 & Windows Server 2022** with Visual Studio 2022 (`MSVC v143 x64`):

```powershell
.\scripts\windows\tc-cluster.ps1 host-setup -InstallMissing
.\scripts\windows\tc-cluster.ps1 init-dirs
.\scripts\windows\tc-cluster.ps1 build all
.\scripts\windows\tc-cluster.ps1 extract -ClientDir "C:\Games\World of Warcraft\_retail_"
.\scripts\windows\tc-cluster.ps1 db-init
.\scripts\windows\tc-cluster.ps1 config-deploy
.\scripts\windows\tc-cluster.ps1 start all
```

### Docker Compose (`docker/docker-compose.yml`)
```bash
docker compose -f docker/docker-compose.yml up -d
```

---

## 6. Web Telemetry & Operations Dashboard (`Port 3000`)

### Running Locally
```bash
npm install
npm run dev      # Starts Express + Vite middleware + TCP daemon listeners on port 3000
npm run build    # Compiles production frontend bundle into dist/
npm run lint     # Runs TypeScript strict typecheck (tsc --noEmit)
```

### Backend REST API Endpoints (`server.ts`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/bootstrap` | Hydrates full cluster state (`realms`, `clusterStatus`, `players`, `guilds`, `accounts`, `bans`, `logs`, `backups`, `tasks`, `migrations`). |
| `GET` | `/api/cluster/status` | Executes live TCP loopback socket probes (`1119`, `3306`, `3000`, `8085`, `8086+`) and verifies version-scoped `DataDir` assets. |
| `POST` | `/api/realms` | Provisions a new isolated realm, validates zero duplicates across name/port/schema, binds a live TCP listener, and writes `<realm>_worldserver.conf` (`chmod 600`). |
| `POST` | `/api/realms/:id/toggle` | Starts or stops a realm's TCP listener and transitions its `tc-world@<Realm>.service` state. |
| `PUT` | `/api/realms/:id/config` | Updates a realm's `worldserver.conf` parameters and re-applies `chmod 600` on disk. |
| `POST` | `/api/gm/execute` | Executes RA/SOAP GM console commands (`.server info`, `.announce`, `.reload config`, `.saveall`, `.tele`, `.lookup player`, `.ban account`). |
| `POST` | `/api/players/unstuck` | Teleports a stuck character to their faction homebind (`10_unstuck_character.sql`). |
| `POST` | `/api/armory/characters/:guid/equip` | Equips an item in a character's Armory slot and recalculates Average Item Level, GearScore, and primary attributes. |
| `POST` | `/api/armory/characters/:guid/spec` | Switches active Dual-Talent specialization. |
| `POST` | `/api/armory/characters/:guid/talents` | Persists 3-tree talent point allocations and major/minor glyphs. |
| `POST` | `/api/accounts/rbac` | Creates SRP6 accounts or updates `account_access` SecurityLevel (`0`–`3`) and RBAC permissions (`192`–`195`). |
| `POST` | `/api/accounts/ban` / `/unban` | Manages account and IP bans in `auth.account_banned` and `auth.ip_banned`. |
| `POST` | `/api/logs/audit` | Performs live filesystem permission (`chmod 600`), SQL migration integrity, and loopback socket audits. |
| `POST` | `/api/backups` | Generates a real `gzip`/`zstd` compressed SQL dump archive with SHA-256 checksum in `data/backups/`. |
| `GET` | `/api/backups/:id/download` | Downloads a physical `.sql.gz` or `.sql.zst` backup snapshot. |
| `POST` | `/api/sql/query` | Executes read-only inspection and maintenance queries against `auth`, `world_*`, `characters_*`, and `hotfixes_*`. |
| `POST` | `/api/cli/execute` | Runs whitelisted operational scripts (`08-health-check.sh`, `02-init-dirs.sh`, `06-deploy-configs.sh`, `tc-cluster.sh`) and returns live stdout. |

---

## 7. Reference Guides

- [`AGENTS.md`](./AGENTS.md) — Distribution matrix, multi-version directory layout, and security rules.
- [`CHANGELOG.md`](./CHANGELOG.md) — Versioned release history and architectural milestones.
- [`TODO.md`](./TODO.md) — Completed engineering phases and upcoming operational backlog.
- [`references/cmake-compilation.md`](./references/cmake-compilation.md) — Dual-branch CMake flags (`wotlk_classic` + `master`) and OpenSSL conflict guards.
- [`references/database-realms.md`](./references/database-realms.md) — Multi-version database topology (`auth`, `world_*`, `characters_*`, `hotfixes_*`).
- [`references/service-orchestration.md`](./references/service-orchestration.md) — Systemd user units (`tc-bnet.service`, `tc-world@.service`) and lingering.
- [`references/official-wow-servers-cheatsheet.md`](./references/official-wow-servers-cheatsheet.md) — Official realm archetypes, client builds, and GM command reference.
