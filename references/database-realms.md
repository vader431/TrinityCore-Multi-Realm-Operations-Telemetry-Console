# Database Architecture & Multi-Version Realm Registry Reference

This reference documents the relational database architecture, `auth.realmlist` multi-build routing table, and least-privilege user design for dual-version TrinityCore clusters (`3.4.3 Build 54261` + `11.1.0 Build 60257`).

---

## 1. Database Topology

A dual-version TrinityCore cluster uses a **Centralized Auth + Isolated Per-Realm World, Characters & Hotfixes** topology:

```text
MariaDB Instance (Port 3306)
├── auth                             # Shared Battle.net accounts, bans, RBAC, realmlist (builds 54261 & 60257)
├── world_dalaran                    # Dalaran (Realm 1 · 3.4.3): Northrend creatures, quests, loot (TDB 343.24111)
├── characters_dalaran               # Dalaran (Realm 1 · 3.4.3): Player characters, inventory, guilds, mail
├── hotfixes_dalaran                 # Dalaran (Realm 1 · 3.4.3): DB2 hotfix cache (VerifiedBuild 54261)
├── world_icecrown                   # Icecrown (Realm 2 · 11.1.0): Khaz Algar creatures, quests, delves (TDB 1110.25021)
├── characters_icecrown              # Icecrown (Realm 2 · 11.1.0): Independent player characters & warbands
└── hotfixes_icecrown                # Icecrown (Realm 2 · 11.1.0): DB2 hotfix cache (VerifiedBuild 60257)
```

---

## 2. Realmlist Schema (`auth.realmlist`)

The `auth.realmlist` table advertises realms to connected clients and uses `gamebuild` so `bnetserver` marks compatible realms active for the player's client version:

| Column | Type | Dalaran (Realm 1) | Icecrown (Realm 2) | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `INT` | `1` | `2` | Must match `RealmID` in `worldserver.conf` |
| `name` | `VARCHAR(32)` | `Dalaran` | `Icecrown` | Unique display name (`UNIQUE KEY idx_name`) |
| `address` | `VARCHAR(255)` | `127.0.0.1` | `127.0.0.1` | Public WAN IP or DDNS FQDN |
| `localAddress` | `VARCHAR(255)` | `127.0.0.1` | `127.0.0.1` | Local network IP for LAN routing |
| `port` | `SMALLINT` | `8085` | `8086` | Must match `WorldServerPort` in `worldserver.conf` |
| `icon` | `TINYINT` | `0` (Normal PvE) | `1` (PvP) | Realm ruleset icon |
| `timezone` | `TINYINT` | `1` | `1` | Server timezone identifier |
| `gamebuild` | `INT` | `54261` (`3.4.3`) | `60257` (`11.1.0`) | Client build number required to enter the realm |

---

## 3. Dedicated Database Users & Least Privilege

1. **`trinity` (Application Daemon User)**:
   - Full read/write access to `auth`, `world_<realm>`, `characters_<realm>`, and `hotfixes_<realm>`.
   - Bound strictly to `127.0.0.1` / `localhost` or private container bridge networks.

2. **`tc_web_ro` (Telemetry & Status Dashboard User)**:
   - Read-only (`SELECT`) privileges strictly on `auth.realmlist`, `auth.uptime`, `auth.account_access`, and character/guild census tables (`web/sql/setup-web-user.sql`).
   - Prevents web-facing telemetry queries from mutating game state or player inventories.
