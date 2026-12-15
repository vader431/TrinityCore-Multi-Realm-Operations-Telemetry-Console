# TrinityCore Multi-Realm Container Cluster

A complete, production-ready containerized deployment stack for multi-realm TrinityCore environments.

---

## 1. Quickstart

```bash
# 1. Setup environment defaults (.env)
cp docker/.env.example docker/.env

# 2. Build or start cluster
./scripts/linux/tc-cluster.sh docker-up
# On Windows:
.\scripts\windows\tc-cluster.ps1 docker-up

# 3. View status and logs
docker compose -f docker/docker-compose.yml ps
docker compose -f docker/docker-compose.yml logs -f

# 4. Attach to live GM console
docker attach tc-world-dalaran # Detach: Ctrl+P, Ctrl+Q
```

---

## 2. Container Architecture

| Service | Container Name | Internal Port | External Port | Role |
| :--- | :--- | :--- | :--- | :--- |
| **`tc-db`** | `tc-db` | 3306 | 3306 | MariaDB 11.4 LTS with auto-migrated schemas |
| **`tc-bnetserver`** | `tc-bnetserver` | 1119 | 1119 | Single Central Auth Daemon |
| **`tc-world-dalaran`** | `tc-world-dalaran` | 8085 | 8085 | Primary Realm: Dalaran (Blizzlike 1x) |
| **`tc-world-icecrown`** | `tc-world-icecrown` | 8086 | 8086 | Secondary Realm: Icecrown (High-Rate 7x) |
| **`tc-web`** | `tc-web` | 3000 | 3000 | Real-time Telemetry & Web Operations Console |
| **`tc-extractor`** | `tc-extractor` | - | - | On-demand client data extraction utility |

---

## 3. Shared Data Volumes

- **`tc_wow_data`**: Stores shared `dbc`, `maps`, `vmaps`, and `mmaps`. Mounted read-only across all realm instances to prevent duplicating multi-gigabyte client assets.
- **`tc_db_data`**: Persistent MariaDB database storage.
