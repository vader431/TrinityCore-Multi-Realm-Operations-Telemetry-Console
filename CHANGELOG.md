# Changelog: TrinityCore Multi-Realm Management Suite

All notable changes to the multi-realm deployment system, dual-version architecture, provisioning wizard, and operational runbooks are documented here.

---

## [2.6.0] - 2026-11-10

### Added
- **Sleek Dark Command Deck WebUI Architecture**:
  - Implemented Obsidian Command Deck palette (`#070A11` canvas) with Blizzard-authentic Amber Gold (`#F59E0B`) highlights, frosted backdrop blur (`backdrop-blur-xl bg-slate-900/60 border border-slate-800/80`), and subtle ambient glow effects.
  - Built `src/components/AppSidebar.tsx`: Unified collapsible left rail ($260\text{px} \leftrightarrow 72\text{px}$) with persistent preference storage, workspace badges, and live core daemon health monitors (`bnetserver:1119` and `MariaDB:3306`).
  - Built `src/components/CommandHeader.tsx`: Floating command bar with contextual breadcrumbs, real-time loopback TCP socket RTT pulse indicator, quick audit trigger, and high-density mode switch.
  - Built `src/components/Sparkline.tsx`: Zero-dependency, lightweight pure SVG micro-graphs with linear gradient fills and animated pulsing endpoints for realm ping latency and world loop tick trends.
  - Built `src/components/FactionIcons.tsx`: Vector SVG iconography featuring Alliance Golden Lion, Horde Crimson Crest, Wrath of the Lich King Frost Rune (`3.4.3`), and The War Within Titan Core (`11.1.0`).
  - Added High-Density **Dense Mode** toggle with persistent `localStorage` preference support for compact GM operations and streamlined data views.

---

## [2.5.0] - 2026-11-10

### Added
- **Dynamic Realm Cloning & Public Test Realm (PTR) Forking**:
  - Added snapshot forking to `src/components/RealmProvisionModal.tsx` allowing operators to clone an existing realm (`Dalaran`, `Icecrown`, or custom instances).
  - Automatically clones source database references, carries over player character snapshots with distinct GUIDs, configures sandbox PTR MOTD banners, and provisions new isolated database schemas (`world_<slug>`, `characters_<slug>`).
  - Deploys customized physical `resources/deployed/<realm>_worldserver.conf` files with `chmod 600` permissions.
- **Scheduled Realm Maintenance & In-Game Countdown Coordinator**:
  - Implemented the maintenance coordinator in `src/components/GmConsolePanel.tsx` with targeted realm multi-selection, customizable countdown timers (10s, 30s, 60s, 180s, 300s), and live player announcement broadcasts.
  - Added REST endpoint `POST /api/realms/maintenance` that safely disconnects active player sessions, flushes character states to database, resets daemons cleanly, and automatically executes `sql/custom/maintenance/09_optimize_tables.sql` to reclaim extents and defragment InnoDB indexes.

---

## [2.4.0] - 2026-11-10

### Added
- **Prometheus & OpenMetrics Exporter (`GET /api/metrics`)**:
  - Implemented standard Prometheus text format (`version=0.0.4`) telemetry exporter on `/api/metrics` exposing:
    - `trinitycore_cluster_info`: Static cluster network ports and host bindings.
    - `trinitycore_service_up`: Real-time TCP availability (1 = UP, 0 = DOWN) for `bnetserver`, `mariadb`, and `worldserver` instances.
    - `trinitycore_network_rtt_latency_milliseconds`: Direct TCP handshake round-trip latency.
    - `trinitycore_realm_players_online`, `peak`, and `max`: Player populations and peak counts across all active realms.
    - `trinitycore_realm_faction_balance`: Alliance vs. Horde player distributions.
    - `trinitycore_realm_uptime_seconds`: Continuous process uptime in seconds.
    - `trinitycore_world_update_diff_milliseconds`: World loop tick delay (diff).
    - `trinitycore_backup_archive_total`, `age_seconds`, and `offsite_replicated`: Snapshot counts, age in seconds, and off-site replication status.
    - `trinitycore_crash_dumps_total`: Indexed crash diagnostics count.
- **Off-Site Backup Replication (`rclone` / S3 Target)**:
  - Enhanced `scripts/linux/09-backup-realms.sh` and `scripts/windows/09-backup-realms.ps1` to calculate SHA-256 archive manifests (`SHA256SUMS`) with `chmod 600` / restricted ACLs.
  - Implemented automated off-site cloud replication via `rclone copy --checksum --fast-list` targeting `$RCLONE_REMOTE` or `$S3_BACKUP_REMOTE`.
  - Added REST endpoint `POST /api/backups/:id/replicate` with real-time replication status and interactive cloud sync buttons in `src/components/SqlExplorer.tsx`.
- **Automated Crash Dump Symbolizer & GDB Backtrace Harvester**:
  - Created automated diagnostic tools `scripts/linux/12-harvest-crash-dumps.sh` and `scripts/windows/12-harvest-crash-dumps.ps1` to locate `core.*` and `.dmp` files across server directories, invoke `gdb` (`thread apply all bt full`) / `cdb`, and extract symbolized stack traces with actionable remediation hints into `$WOW_SERVER_ROOT/logs/crashes/`.
  - Added `crash-dump` subcommands to `tc-cluster.sh` and `tc-cluster.ps1`, wired to `POST /api/cli/execute` and an interactive **Harvest & Symbolize Crashes** trigger in `src/components/GmConsolePanel.tsx`.

---

## [2.3.0] - 2026-11-10

### Added
- **Automated TLS Certificate Rotation for `bnetserver` (`1119` / REST `8081`)**:
  - Created post-renewal hook scripts (`scripts/linux/10-rotate-bnet-certs.sh` and `scripts/windows/10-rotate-bnet-certs.ps1`) supporting both Let's Encrypt / external cert directories and self-signed 4096-bit RSA cert generation.
  - Implemented OpenSSL validation checking public key hash alignment between certificate and private key (`openssl x509 -modulus` == `openssl rsa -modulus`), plus expiration verification (`openssl x509 -checkend`).
  - Staged certificates to `$REALMS_DIR/Dalaran/etc/certs/` (`bnetserver.cert.pem` and `bnetserver.key.pem`) and enforced strict file security with `chmod 600` on Linux and restricted NTFS ACLs via `icacls` on Windows.
  - Automated seamless reload/restart of `tc-bnet.service` via `systemctl --user` with fallback detection for non-systemd container environments.
  - Added `tc-cluster.sh cert-rotate` and `tc-cluster.ps1 cert-rotate` subcommands, with live API execution in `POST /api/cli/execute` and browser execution in `CliOrchestrator.tsx`.
- **Automated TDB Release Downloader & Schema Updater**:
  - Implemented dual-version TDB release synchronization scripts (`scripts/linux/11-tdb-sync.sh` and `scripts/windows/11-tdb-sync.ps1`) targeting official TrinityCore database releases:
    - `wotlk_classic` `3.4.3 (Build 54261)`: Synchronizes `TDB 343.24111` into `world_dalaran`.
    - `master` `11.1.0 (Build 60257)`: Synchronizes `TDB 1110.25021` into `world_icecrown`.
  - Added SHA-256 archive checksum verification against upstream hashes, automated extraction of multi-gigabyte `.7z` archives via `7z`/`7za`, table count verification, and optional `--dry-run` inspection.
  - Added `tc-cluster.sh tdb-sync` and `tc-cluster.ps1 tdb-sync` subcommands with live API execution in `POST /api/cli/execute` and web UI orchestration.
- **MariaDB Buffer Pool & InnoDB Production Tuning Profile (`resources/mariadb-trinity.cnf`)**:
  - Created production-grade MariaDB configuration snippet tailored for multi-realm workloads:
    - `innodb_buffer_pool_size = 2G` with `innodb_buffer_pool_instances = 2` for high-throughput world query caching.
    - `innodb_flush_log_at_trx_commit = 2` for significant write throughput gains with 1-second crash recovery resilience.
    - `innodb_log_file_size = 512M` and `innodb_log_buffer_size = 64M` for heavy spell and quest event processing.
    - `max_allowed_packet = 128M` for large DBC/hotfix and blob queries.
    - `table_open_cache = 4096` and disabled query cache to eliminate lock contention on MariaDB 10.6+.
  - Updated `scripts/linux/05-setup-database.sh` to automatically audit live MariaDB variables against recommended values and print non-disruptive optimization advisories.

---

## [2.2.0] - 2026-11-10

### Added
- **2-Step Realm Provisioning Wizard (`src/components/RealmProvisionModal.tsx`)**:
  - **Step 1 — Template Selection (Game Version & Preset Archetypes)**: Added interactive version cards for **Wrath of the Lich King Classic (`3.4.3 Build 54261` · `wotlk_classic` · `TDB 343.24111`)** and **The War Within (`11.1.0 Build 60257` · `master` · `TDB 1110.25021`)**, paired with 6 expansion-tuned archetype presets (*Algalon 1x PvE*, *Sindragosa 5x PvP*, *Lordaeron Hardcore 1x*, *Dornogal 1x PvE*, *Undermine Instant 80*, *Xal'atath Seasonal 3x PvP*) and a one-click **Reset Fields to Template** action.
  - **Step 2 — Auto-Populated `worldserver.conf` & `auth.realmlist` Fields**: Selecting a game version or preset automatically populates 14 configuration fields (`DataDir`, `BindIP`, `WorldServerPort`, `MaxPlayerLevel`, `Rate.XP.Kill`, `Rate.XP.Quest`, `Rate.XP.Explore`, `Rate.Drop.Item.Referenced`, `vmap.enableLOS`, `vmap.enableHeight`, `mmap.enablePathFinding`, `Motd`, `PlayerLimit`, and isolated database schemas).
  - **Live 3-Tab Configuration & SQL Inspector**: Added real-time preview tabs (**Version-Scoped Bindings**, **`worldserver.conf` Preview**, and **`auth.realmlist` SQL**) inside the provisioning modal.
  - **End-to-End Config Persistence (`POST /api/realms`)**: Persists all customized `worldserver.conf` template settings to `data/cluster-state.json` and writes the physical `resources/deployed/<realm>_worldserver.conf` file with `chmod 600` permissions.
- **Lore Realm Name Randomizer & Real-Time Duplicate Guard**:
  - Added a **Randomize** button and quick-pick lore chips backed by **46 unique expansion-scoped realm names** (23 for `3.4.3` WotLK Classic and 23 for `11.1.0` The War Within) with zero overlap between presets, pools, or active realms.
  - Added real-time duplicate and collision validation in both the UI and `POST /api/realms` across `auth.realmlist.name`, TCP ports (including reserved cluster ports `1119`, `8081`, `3306`, `3000`), and isolated database schemas (`world_<slug>`, `characters_<slug>`, `hotfixes_<slug>`).
- **Project Documentation & Engineering Roadmap**:
  - Created root `README.md` with full dual-version architecture diagrams, directory layout, CLI quickstarts, and REST API documentation.
  - Created `TODO.md` tracking completed milestones (Phases 1–16) and prioritized P1/P2/P3 backlog items.
  - Updated `references/cmake-compilation.md` and `references/database-realms.md` for dual-version (`3.4.3` + `11.1.0`) operations.

### Changed
- **Dual-Version Multi-Realm Architecture (`3.4.3 Build 54261` + `11.1.0 Build 60257`)**:
  - Upgraded **Dalaran (RealmID 1)** to **WotLK Classic `3.4.3 (Build 54261)`** (`wotlk_classic` branch) and **Icecrown (RealmID 2)** to **The War Within `11.1.0 (Build 60257)`** (`master` branch) so both realms share a single unified `bnetserver` (Port `1119` / REST `8081`).
  - Partitioned shared client data into version-scoped pools (`~/WoW-Server/data/3.4.3_54261` and `~/WoW-Server/data/11.1.0_60257`) across all Linux scripts (`scripts/linux/*.sh`), Windows PowerShell scripts (`scripts/windows/*.ps1`, `common.psm1`), Docker Compose volumes (`docker/docker-compose.yml`), and configuration templates (`HotfixDatabaseInfo` added).
- **Duplicate & Redundancy Cleanup**:
  - Removed obsolete `data/wow-data/3.3.5a_12340` and duplicate unscoped `data/wow-data/{dbc,maps,vmaps,mmaps}` directories.
  - Standardized `auth.realmlist` realm names (`Dalaran`, `Icecrown`) across `scripts/setup-db.sql`, `sql/custom/auth/02_realmlist_networking.sql`, and `src/data/clusterSeed.ts` to prevent duplicate key collisions on `idx_name`.
  - Added automatic startup deduplication for persisted realms and backup archives in `server.ts`.

---

## [2.1.0] - 2026-11-09

### Added
- **Interactive Official WoW Armory & 3-Tree Talent Calculator**:
  - 19-slot character equipment inspector with GM Item Spawner (`src/components/ArmoryItemEditorModal.tsx`) and live Average Item Level / WotLK GearScore recalculation.
  - Authentic 71-point 3-tree talent calculator (`src/components/WotlkTalentCalculator.tsx`, `src/data/wotlkTalentTrees.ts`) with tier prerequisite validation, Major/Minor glyph slots, and Dual-Talent Specialization switching.

---

## [2.0.0] - 2026-11-08

### Added
- **Multi-Distribution Linux Support (Phase 12)**:
  - Cross-distribution detection module (`detect_os_family`, `check_supported_os`) in `scripts/linux/common.sh`.
  - Full automated package provisioning for Enterprise Linux 9+ (RHEL, AlmaLinux 9+, Rocky Linux 9+) enabling CRB and EPEL 9.
  - Full automated package provisioning for Debian 12+ (Bookworm) and Ubuntu 22.04/24.04 LTS with equivalent build suites.
  - Automated detection and removal of conflicting OpenSSL 1.0 packages (`compat-openssl10-devel` on RPM and `libssl1.0-dev` on Debian).
  - Headless user service persistence via automated `loginctl enable-linger $USER`.
  - Integrated `firewalld` and `ufw` port registrations (`1119`, `8085`, `8086`, `3000`).
- **Custom SQL Enhancements & QoL Migrations (`sql/custom/`)**:
  - `01_create_admin_accounts.sql`: Pre-seeded GM/Admin accounts with elevated RBAC roles.
  - `02_realmlist_networking.sql`: Dual internal and external WAN IP/FQDN routing configurations.
  - `03_realm_motd.sql`: Tailored MOTD per realm (Dalaran PvE vs Icecrown PvP).
  - `04_game_teleports.sql`: Teleport waypoints in `game_tele` for major cities and Northrend raid entrances.
  - `05_qol_world_features.sql`: Quality-of-life adjustments for corpse speed and taxi routes.
  - `06_custom_utility_npcs.sql`: Standard utility NPC spawns (Teleporter, Beastmaster, Profession Trainer, Vendor).
  - `07_starter_packages.sql`: 4x Netherweave Bags starting inventory for all fresh characters.
  - `08_welcome_mail.sql`: Level 1 automated welcome mailbox package.
  - `09_optimize_tables.sql`: InnoDB defragmentation and maintenance query.
  - `10_unstuck_character.sql`: Emergency homebind reset for stuck characters.
- **Native Windows Release & PowerShell Automation Suite (Phase 13)**:
  - Visual Studio 2022 (MSVC v143 x64) compilation pipeline with `-A x64`.
  - Runtime DLL dependency harvester (OpenSSL 3.x, MariaDB Connector/C, Boost DLLs).
  - Forward-slash path conversion for `DataDir` in TrinityCore `.conf` files.
  - Windows Defender Firewall rules and Windows Terminal (`wt.exe`) multi-tab sessions.
- **Docker Multi-Realm Compose Stack (Phase 14)**:
  - Multi-stage Debian 12 slim container (`< 350 MB`) and Node.js 20 telemetry image.
  - Anti-rollback protection (`stop_grace_period: 60s`) and interactive console attachments.
- **Interactive Multi-Realm Telemetry Dashboard**:
  - Live socket audits, realm status cards, player census modal, and CLI generator.
