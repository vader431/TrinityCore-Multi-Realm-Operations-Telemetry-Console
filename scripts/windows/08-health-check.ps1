# ==============================================================================
# scripts/windows/08-health-check.ps1 - Windows Multi-Version Cluster Diagnostics
# ==============================================================================
$PSScriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition
Import-Module "$PSScriptRoot/common.psm1" -Force

Write-Header "TrinityCore Windows Multi-Version Cluster Diagnostic Probes (3.4.3 + 11.1.0)"

function Check-Port([string]$Label, [string]$HostName, [int]$Port) {
    $res = Test-NetConnection -ComputerName $HostName -Port $Port -WarningAction SilentlyContinue
    if ($res.TcpTestSucceeded) {
        Write-Success "  $($Label.PadRight(28)) Port $($Port.ToString().PadRight(5)) [ONLINE]"
    } else {
        Write-Warn    "  $($Label.PadRight(28)) Port $($Port.ToString().PadRight(5)) [OFFLINE]"
    }
}

Write-Info "Probing TCP cluster network sockets..."
Check-Port "MariaDB Server" $env:DB_HOST [int]$env:DB_PORT
Check-Port "BnetServer Auth" "127.0.0.1" 1119
Check-Port "Realm: Dalaran (3.4.3)" "127.0.0.1" 8085
Check-Port "Realm: Icecrown (11.1.0)" "127.0.0.1" 8086
Check-Port "Web Dashboard" "127.0.0.1" 3000

Write-Info "`nChecking realm registrations in 'auth.realmlist'..."
Invoke-TcMySql "SELECT id, name, address, port, population, gamebuild FROM realmlist;" "auth"

$pools = @(
    @{ Label = "3.4.3_54261 (WotLK Classic)"; Path = $env:DATA_DIR_343 },
    @{ Label = "11.1.0_60257 (The War Within)"; Path = $env:DATA_DIR_1110 }
)

foreach ($pool in $pools) {
    Write-Info "`nVerifying version-scoped client data pool [$($pool.Label)] in $($pool.Path)..."
    @("dbc", "gt", "maps", "vmaps", "mmaps") | ForEach-Object {
        $p = "$($pool.Path)/$_"
        if (Test-Path $p) {
            $count = (Get-ChildItem -Path $p -File -ErrorAction SilentlyContinue).Count
            Write-Host "  $($_): Found ($count files)"
        } else {
            Write-Warn "  $($_): Missing directory"
        }
    }
}

Write-Success "`nMulti-version diagnostic audit complete."
