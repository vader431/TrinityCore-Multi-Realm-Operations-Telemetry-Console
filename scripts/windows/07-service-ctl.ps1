# ==============================================================================
# scripts/windows/07-service-ctl.ps1 - Windows Process Management & Firewall
# ==============================================================================
param(
    [string]$Action = "start",
    [string]$Realm = "all"
)

$PSScriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition
Import-Module "$PSScriptRoot/common.psm1" -Force

Write-Header "TrinityCore Windows Process Controller ($Action)"

switch ($Action.ToLower()) {
    "start" {
        $wt = Get-Command "wt.exe" -ErrorAction SilentlyContinue
        if ($wt) {
            Write-Info "Launching Windows Terminal multi-tab cluster session..."
            $dalaranBin = "$env:REALMS_DIR/Dalaran/bin"
            $icecrownBin = "$env:REALMS_DIR/Icecrown/bin"

            $cmd = "wt.exe " +
                   "--title `"BnetServer (1119)`" -d `"$dalaranBin`" cmd /k `"`"$dalaranBin/bnetserver.exe`" -c `"$env:REALMS_DIR/Dalaran/etc/bnetserver.conf`"`" `; " +
                   "new-tab --title `"Realm: Dalaran (8085)`" -d `"$dalaranBin`" cmd /k `"`"$dalaranBin/worldserver.exe`" -c `"$env:REALMS_DIR/Dalaran/etc/worldserver.conf`"`" `; " +
                   "new-tab --title `"Realm: Icecrown (8086)`" -d `"$icecrownBin`" cmd /k `"`"$icecrownBin/worldserver.exe`" -c `"$env:REALMS_DIR/Icecrown/etc/worldserver.conf`"`""

            Invoke-Expression $cmd
            Write-Success "Windows Terminal launched with active realm tabs."
        } else {
            Write-Warn "Windows Terminal (wt.exe) not found. Starting standalone background processes..."
            Start-Process -FilePath "$env:REALMS_DIR/Dalaran/bin/bnetserver.exe" -ArgumentList "-c `"$env:REALMS_DIR/Dalaran/etc/bnetserver.conf`"" -WorkingDirectory "$env:REALMS_DIR/Dalaran/bin"
            Start-Process -FilePath "$env:REALMS_DIR/Dalaran/bin/worldserver.exe" -ArgumentList "-c `"$env:REALMS_DIR/Dalaran/etc/worldserver.conf`"" -WorkingDirectory "$env:REALMS_DIR/Dalaran/bin"
            Start-Process -FilePath "$env:REALMS_DIR/Icecrown/bin/worldserver.exe" -ArgumentList "-c `"$env:REALMS_DIR/Icecrown/etc/worldserver.conf`"" -WorkingDirectory "$env:REALMS_DIR/Icecrown/bin"
            Write-Success "Daemons launched."
        }
    }

    "stop" {
        Write-Info "Terminating running TrinityCore processes..."
        Stop-Process -Name "worldserver" -Force -ErrorAction SilentlyContinue
        Stop-Process -Name "bnetserver" -Force -ErrorAction SilentlyContinue
        Write-Success "Processes stopped."
    }

    "restart" {
        & $PSCommandPath -Action "stop"
        Start-Sleep -Seconds 2
        & $PSCommandPath -Action "start" -Realm $Realm
    }

    "status" {
        $procs = Get-Process -Name "worldserver", "bnetserver" -ErrorAction SilentlyContinue
        if ($procs) {
            $procs | Select-Object Id, ProcessName, WorkingSet64, CPU | Format-Table -AutoSize
        } else {
            Write-Warn "No active TrinityCore daemons detected."
        }
    }

    "firewall" {
        Write-Info "Registering Windows Defender Firewall rules for ports 1119, 8085, 8086, 3000, 3306..."
        $rules = @(
            @{ Name = "TrinityCore_Bnet"; Port = 1119 },
            @{ Name = "TrinityCore_Dalaran"; Port = 8085 },
            @{ Name = "TrinityCore_Icecrown"; Port = 8086 },
            @{ Name = "TrinityCore_WebStatus"; Port = 3000 },
            @{ Name = "TrinityCore_MariaDB"; Port = 3306 }
        )

        foreach ($r in $rules) {
            Remove-NetFirewallRule -DisplayName $r.Name -ErrorAction SilentlyContinue
            New-NetFirewallRule -DisplayName $r.Name -Direction Inbound -Action Allow -Protocol TCP -LocalPort $r.Port | Out-Null
            Write-Success "  [FIREWALL ALLOW] TCP $($r.Port) ($($r.Name))"
        }
    }
}
