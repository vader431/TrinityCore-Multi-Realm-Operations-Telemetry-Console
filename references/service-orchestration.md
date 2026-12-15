# Service Orchestration & Process Lifecycle Reference

This document outlines the process management models for TrinityCore multi-realm environments across modern Linux systemd user units and interactive desktop workflows.

---

## 1. Systemd User Services Model (Production)

Deploying daemons under `~/.config/systemd/user/` allows running server processes without root privileges while retaining automatic restarts, log centralization (`journalctl`), and dependency ordering.

### Units:
- `tc-bnet.service`: Central BnetServer daemon.
- `tc-world@.service`: Templated WorldServer daemon instantiated per realm (`tc-world@Dalaran.service`, `tc-world@Icecrown.service`).

### Persistent Lingering:
To keep systemd user units running after the user logs out on headless servers:
```bash
sudo loginctl enable-linger $USER
```

### Lifecycle Commands:
```bash
# Reload definitions
systemctl --user daemon-reload

# Enable on boot
systemctl --user enable --now tc-bnet.service
systemctl --user enable --now tc-world@Dalaran.service
systemctl --user enable --now tc-world@Icecrown.service

# Live Log Tailing
journalctl --user -u tc-world@Dalaran -f
```

---

## 2. Interactive Desktop Workflow (Development)

During active core or script development, inspect stdout and interactive commands using XFCE Terminal tabs:

```bash
./scripts/launch-terminals.sh
```

This launches three synchronized tabs in a single window:
1. `BnetServer (1119)`
2. `Realm: Dalaran (8085)`
3. `Realm: Icecrown (8086)`
