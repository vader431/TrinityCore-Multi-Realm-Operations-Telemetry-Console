# TrinityCore Multi-Realm Cluster — Engineering Roadmap & TODO

This document tracks completed engineering milestones and the active operational backlog for the **Dual-Version (`3.4.3 Build 54261` + `11.1.0 Build 60257`) TrinityCore Multi-Realm Suite**.

---

## Completed Milestones

### Phase 1–4: Host Toolchain, Dual-Version Directory Hierarchy & Client Assets
- [x] **Cross-Distribution Linux Package Provisioning (`scripts/linux/01-setup-host.sh`)**:
  - Automated support for Fedora 40/43+ (`dnf`/`dnf5`), RHEL/AlmaLinux/Rocky 9+ (`crb` + `epel-release`), and Debian 12+ / Ubuntu 22.04 & 24.04 LTS (`apt`).
- [x] **OpenSSL Header Conflict Guard**:
  - Automated detection and blocking of `compat-openssl10-devel` (RPM) and `libssl1.0-dev` (APT) alongside OpenSSL 3.x headers.
- [x] **Version-Scoped Client Asset Pools (`scripts/linux/02-init-dirs.sh`, `04-extract-data.sh`)**:
  - Partitioned shared read-only client assets into `~/WoW-Server/data/3.4.3_54261/{dbc,gt,maps,vmaps,mmaps}` and `~/WoW-Server/data/11.1.0_60257/{dbc,gt,Cameras,maps,vmaps,mmaps}`.
  - Removed legacy unscoped `data/{dbc,maps,vmaps,mmaps}` and obsolete `3.3.5a_12340` directories.
- [x] **Dual-Branch CMake Compilation Pipeline (`scripts/linux/03-build-realms.sh`, `scripts/build-realm.sh`)**:
  - Configured `Dalaran` on `wotlk_classic` (`3.4.3 Build 54261`) and `Icecrown` on `master` (`11.1.0 Build 60257`), both compiled with `-DTOOLS=1` to produce version-matched extractors.

### Phase 5–9: Database Isolation, Custom SQL Migrations & Service Hardening
- [x] **Multi-Version Database Topology (`scripts/setup-db.sql`, `05-setup-database.sh`)**:
  - Centralized `auth` database (`realmlist` with `gamebuild = 54261` and `gamebuild = 60257`) paired with isolated `world_<realm>`, `characters_<realm>`, and `hotfixes_<realm>` schemas.
- [x] **Custom SQL Migration Suite (`sql/custom/01`–`10`)**:
  - Standardized `02_realmlist_networking.sql` realm names (`Dalaran`, `Icecrown`) to match `setup-db.sql` under `UNIQUE KEY idx_name (name)`.
- [x] **Configuration Hardening (`06-deploy-configs.sh`)**:
  - Enforced `chmod 600` (Linux) and restricted NTFS ACLs via `icacls` (Windows) on all deployed `bnetserver.conf` and `worldserver.conf` files, including `HotfixDatabaseInfo`.
- [x] **Systemd User Units & Automated Backups (`07-service-ctl.sh`, `09-backup-realms.sh`)**:
  - Configured rootless `tc-bnet.service` and `tc-world@.service` with `loginctl enable-linger $USER` and 7-day rolling `mysqldump` archives.

### Phase 13–16: Windows Suite, Docker Stack & Web Telemetry Operations
- [x] **Windows PowerShell Automation Suite (`scripts/windows/*.ps1`, `common.psm1`)**:
  - MSVC v143 x64 build pipeline, version-scoped `DataDir` forward-slash normalization, DLL staging, and multi-tab `wt.exe` launcher.
- [x] **Docker Multi-Stage Compose Stack (`docker/docker-compose.yml`, `Dockerfile.server`)**:
  - Parameterized `TC_BRANCH` (`wotlk_classic` vs. `master`), separate version-scoped volume mounts (`tc-data-343:/srv/wow-data/3.4.3_54261:ro` and `tc-data-1110:/srv/wow-data/11.1.0_60257:ro`), and `HotfixDatabaseInfo` template injection.
- [x] **2-Step Realm Provisioning Wizard (`src/components/RealmProvisionModal.tsx`)**:
  - **Step 1 (Template Selection)**: Interactive selector for Classic `3.4.3 (54261)` vs. The War Within `11.1.0 (60257)` plus 6 expansion presets (*Algalon*, *Sindragosa*, *Lordaeron*, *Dornogal*, *Undermine*, *Xal'atath*).
  - **Step 2 (Pre-Filled Configuration Fields)**: Auto-populates 14 `worldserver.conf` and `auth.realmlist` fields with a live 3-tab preview inspector (`Version-Scoped Bindings`, `worldserver.conf Preview`, `auth.realmlist SQL`).
- [x] **Lore Realm Name Randomizer & Duplicate Guard**:
  - 46 unique expansion-scoped lore realm names (zero overlap between presets, pools, and active realms) plus real-time duplicate validation across Realm Name, TCP Port (including reserved ports `1119`, `8081`, `3306`, `3000`), and Database Schemas (`world_<slug>`, `characters_<slug>`, `hotfixes_<slug>`).
- [x] **Interactive WoW Armory & 3-Tree Talent Calculator**:
  - Full 19-slot equipment inspector, GM item spawner with live GearScore/iLvl recalculation, and interactive 71-point WotLK 3-tree talent calculator with Dual-Specialization support.

---

## Upcoming Backlog & Operational Enhancements

### P1 — High Priority Infrastructure & Security (Completed in v2.3.0)
- [x] **Automated TLS Certificate Rotation for `bnetserver` (`1119` / `8081`)**:
  - Implemented post-renewal hook scripts (`scripts/linux/10-rotate-bnet-certs.sh` and `scripts/windows/10-rotate-bnet-certs.ps1`) to stage renewed or self-signed Let's Encrypt / internal PKI certificates (`bnetserver.cert.pem`, `bnetserver.key.pem`), validate RSA modulus match and expiration via OpenSSL, enforce `chmod 600` (Linux) or restricted NTFS ACLs via `icacls` (Windows), and trigger `systemctl --user reload-or-restart tc-bnet.service`.
  - Added `tc-cluster.sh cert-rotate` and `tc-cluster.ps1 cert-rotate` subcommands integrated with REST API (`POST /api/cli/execute`) and web CLI catalog.
- [x] **Automated TDB Release Downloader & Schema Updater**:
  - Implemented dual-version TDB release sync scripts (`scripts/linux/11-tdb-sync.sh` and `scripts/windows/11-tdb-sync.ps1`) that verify SHA-256 integrity, extract 7z archives, and sync matching database archives (`TDB 343.24111` for `wotlk_classic` `3.4.3` into `world_dalaran` and `TDB 1110.25021` for `master` `11.1.0` into `world_icecrown`).
  - Added `tc-cluster.sh tdb-sync` and `tc-cluster.ps1 tdb-sync` subcommands with dry-run support, table count verification, and web orchestration.
- [x] **MariaDB Buffer Pool & InnoDB Tuning Profile (`resources/mariadb-trinity.cnf`)**:
  - Provided production-hardened MariaDB configuration snippet (`innodb_buffer_pool_size = 2G`, `innodb_buffer_pool_instances = 2`, `innodb_flush_log_at_trx_commit = 2`, `innodb_log_file_size = 512M`, `max_allowed_packet = 128M`, `table_open_cache = 4096`, query cache disabled) optimized for concurrent multi-version `world_*` and `hotfixes_*` queries.
  - Added runtime configuration audit into `05-setup-database.sh` to check live MariaDB server variables against the recommended profile.

### P2 — Telemetry, Observability & High Availability (Completed in v2.4.0)
- [x] **Prometheus / OpenMetrics Exporter (`/api/metrics`)**:
  - Implemented live Prometheus/OpenMetrics text format exporter at `/api/metrics` exposing `trinitycore_cluster_info`, `trinitycore_service_up` (bnetserver, mariadb, worldserver per realm), `trinitycore_network_rtt_latency_milliseconds`, `trinitycore_realm_players_online`, `trinitycore_realm_players_peak`, `trinitycore_realm_players_max`, `trinitycore_realm_faction_balance` (Alliance/Horde), `trinitycore_realm_uptime_seconds`, `trinitycore_world_update_diff_milliseconds`, `trinitycore_backup_archive_total`, `trinitycore_backup_newest_age_seconds`, `trinitycore_backup_offsite_replicated`, and `trinitycore_crash_dumps_total`.
- [x] **Off-Site Backup Replication (`rclone` / S3 Target)**:
  - Extended `09-backup-realms.sh` and `09-backup-realms.ps1` with SHA-256 archive manifest calculation (`SHA256SUMS`) and automated off-site cloud sync using `rclone copy` with checksum verification.
  - Added physical replication endpoint `POST /api/backups/:id/replicate` with interactive UI cloud sync buttons in `SqlExplorer.tsx`.
- [x] **Automated Crash Dump Symbolizer (`gdb` / `cdb` Backtrace Harvester)**:
  - Created automated diagnostic harvesters `scripts/linux/12-harvest-crash-dumps.sh` and `scripts/windows/12-harvest-crash-dumps.ps1` to detect core dumps, decode stack traces via GDB (`thread apply all bt full`) / CDB, and write reports into `WoW-Server/logs/crashes/`.
  - Added `crash-dump` subcommands to `tc-cluster.sh` and `tc-cluster.ps1`, wired to `POST /api/cli/execute` and an interactive **Harvest & Symbolize Crashes** trigger in `GmConsolePanel.tsx`.

### P3 — Gameplay & Realm Management Extensions (Completed in v2.5.0)
- [x] **Dynamic Realm Cloning / Snapshot Forking**:
  - Implemented realm cloning and Public Test Realm (PTR) forking in `src/components/RealmProvisionModal.tsx` and `POST /api/realms`.
  - Enables operators to fork any existing active realm (`world_<source>` and `characters_<source>`), carry over character snapshots with fresh unique GUIDs, configure sandbox PTR MOTDs, and write isolated physical `worldserver.conf` files.
- [x] **Scheduled Realm Maintenance & Rolling Restart Countdown**:
  - Implemented the Scheduled Realm Maintenance Coordinator in `src/components/GmConsolePanel.tsx` and `POST /api/realms/maintenance`.
  - Broadcasts in-game countdown warnings (`.server restart <seconds>`), persists player session data, executes clean daemon termination, and runs automated InnoDB defragmentation and table maintenance via `09_optimize_tables.sql`.
