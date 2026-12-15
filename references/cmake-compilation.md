# CMake & Compilation Reference: Dual-Version TrinityCore Multi-Realm

This reference details the CMake flags, branch-specific source trees, tool extraction switches, and OpenSSL conflict rules for dual-version TrinityCore deployments (`3.4.3 Build 54261` + `11.1.0 Build 60257`).

---

## 1. Dual-Branch Compilation Matrix

Because client map/DB2 extractors (`mapextractor`, `vmap4extractor`, `vmap4assembler`, `mmaps_generator`) are tightly coupled to the client binary format of their expansion, the primary realm of **each distinct game version** must be compiled with `-DTOOLS=1`:

| Realm | Client Version & Build | Git Branch | Source Directory | `-DTOOLS` | Target Install Prefix | Binaries Installed |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Dalaran** | `3.4.3 (54261)` WotLK Classic | `wotlk_classic` | `~/TrinityCore-3.4.3` | `1` | `~/WoW-Server/Realms/Dalaran` | `bnetserver`, `worldserver` (3.4.3), 3.4.3 extractors |
| **Icecrown** | `11.1.0 (60257)` The War Within | `master` | `~/TrinityCore` | `1` | `~/WoW-Server/Realms/Icecrown` | `worldserver` (11.1.0), 11.1.0 extractors |
| **Additional Same-Version Realm** | `3.4.3` or `11.1.0` | `wotlk_classic` / `master` | Matching branch source | `0` | `~/WoW-Server/Realms/<RealmName>` | `worldserver` (reuses version-scoped `DataDir` pool) |

---

## 2. CMake Parameters & Build Flags

```bash
# Example: Building Dalaran (WotLK Classic 3.4.3 Build 54261)
cmake ~/TrinityCore-3.4.3 \
  -DCMAKE_INSTALL_PREFIX=$HOME/WoW-Server/Realms/Dalaran \
  -DCMAKE_BUILD_TYPE=Release \
  -DTOOLS=1 \
  -DWITH_WARNINGS=0 \
  -DSCRIPTS=static \
  -GNinja

# Example: Building Icecrown (The War Within 11.1.0 Build 60257)
cmake ~/TrinityCore \
  -DCMAKE_INSTALL_PREFIX=$HOME/WoW-Server/Realms/Icecrown \
  -DCMAKE_BUILD_TYPE=Release \
  -DTOOLS=1 \
  -DWITH_WARNINGS=0 \
  -DSCRIPTS=static \
  -GNinja
```

### Flag Reference:
- `-DCMAKE_INSTALL_PREFIX`: Isolates each realm's binaries (`bin/`) and configuration files (`etc/`) in its own dedicated directory (`~/WoW-Server/Realms/<RealmName>`).
- `-DTOOLS=1`: Compiles the 4 branch-matched client extractors used to populate `~/WoW-Server/data/3.4.3_54261` or `~/WoW-Server/data/11.1.0_60257`.
- `-DWITH_WARNINGS=0`: Suppresses non-fatal compiler warnings for clean CI/CD output.
- `-DSCRIPTS=static`: Statically links C++ boss, spell, and instance scripts for production runtime performance.

---

## 3. Dependency Header Separation & Conflict Resolution

### The OpenSSL Conflict Rule:
- Both `wotlk_classic` and `master` use modern OpenSSL 3.x APIs provided by `openssl-devel` (Fedora/RHEL) or `libssl-dev` (Debian/Ubuntu).
- **NEVER** install `compat-openssl10-devel` on Fedora/RHEL or `libssl1.0-dev` on Debian/Ubuntu. These legacy packages overwrite `/usr/include/openssl/*` headers and cause compilation or linker failures.
- Verify clean headers on RPM distributions:
  ```bash
  rpm -q compat-openssl10-devel # Must return "package compat-openssl10-devel is not installed"
  ```
