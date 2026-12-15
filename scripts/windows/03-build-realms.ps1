# ==============================================================================
# scripts/windows/03-build-realms.ps1 - Multi-Version MSVC Release Build & DLL Harvester
# ==============================================================================
param(
    [string]$Realm = "all",
    [string]$Branch = "auto"
)

$PSScriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition
Import-Module "$PSScriptRoot/common.psm1" -Force

Write-Header "TrinityCore Multi-Version Visual Studio 2022 (MSVC v143) Release Build (3.4.3 + 11.1.0)"

function Stage-RuntimeDlls([string]$TargetBinDir) {
    Write-Info "Harvesting and staging runtime DLLs into: $TargetBinDir"

    if ($env:OPENSSL_ROOT_DIR -and (Test-Path "$env:OPENSSL_ROOT_DIR/bin")) {
        Get-ChildItem -Path "$env:OPENSSL_ROOT_DIR/bin" -Filter "*.dll" | ForEach-Object {
            Copy-Item -Path $_.FullName -Destination $TargetBinDir -Force
            Write-Success "  [STAGED] $($_.Name)"
        }
    }

    $mysqlDlls = @("C:\Program Files\MariaDB*\lib\libmariadb.dll", "C:\Program Files\MySQL\MySQL Server*\lib\libmysql.dll")
    foreach ($pattern in $mysqlDlls) {
        $found = Get-Item -Path $pattern -ErrorAction SilentlyContinue
        if ($found) {
            Copy-Item -Path $found[0].FullName -Destination $TargetBinDir -Force
            Write-Success "  [STAGED] $($found[0].Name)"
            break
        }
    }

    if ($env:BOOST_ROOT) {
        $boostLib = "$env:BOOST_ROOT/lib64-msvc-14.3"
        if (-not (Test-Path $boostLib)) { $boostLib = "$env:BOOST_ROOT/stage/lib" }
        if (Test-Path $boostLib) {
            Get-ChildItem -Path $boostLib -Filter "boost_*.dll" | ForEach-Object {
                Copy-Item -Path $_.FullName -Destination $TargetBinDir -Force
            }
            Write-Success "  [STAGED] Boost runtime DLLs."
        }
    }
}

function Build-RealmInstance([string]$RealmName, [string]$TargetBranch, [int]$EnableTools) {
    $sourceRepo = if ($TargetBranch -eq "wotlk_classic" -and (Test-Path "$env:TC_SOURCE_343/CMakeLists.txt")) {
        $env:TC_SOURCE_343
    } else {
        $env:TC_SOURCE_1110
    }

    if (-not (Test-Path "$sourceRepo/CMakeLists.txt")) {
        Write-ErrorLog "TrinityCore source repository for branch '$TargetBranch' not found at '$sourceRepo'."
        exit 1
    }

    $installPrefix = "$($env:REALMS_DIR)/$RealmName"
    $buildDir = "$sourceRepo/build-$RealmName-$TargetBranch"

    Write-Info "Building $RealmName (Branch=$TargetBranch, Tools=$EnableTools) -> $installPrefix"
    New-Item -ItemType Directory -Force -Path $buildDir | Out-Null
    Set-Location $buildDir

    $cmakeArgs = @(
        "-G", "Visual Studio 17 2022",
        "-A", "x64",
        "-DCMAKE_INSTALL_PREFIX=$installPrefix",
        "-DTOOLS=$EnableTools",
        "-DWITH_WARNINGS=0",
        "-DSCRIPTS=static",
        $sourceRepo
    )

    Write-Info "Invoking CMake ($TargetBranch)..."
    & cmake.exe $cmakeArgs

    Write-Info "Compiling Release target with MSVC..."
    & cmake.exe --build . --config Release --target INSTALL --parallel

    Stage-RuntimeDlls "$installPrefix/bin"
    Write-Success "$RealmName ($TargetBranch) build and installation finished."
}

if ($Realm -eq "all" -or $Realm -eq "Dalaran") {
    Build-RealmInstance "Dalaran" "wotlk_classic" 1
}
if ($Realm -eq "all" -or $Realm -eq "Icecrown") {
    Build-RealmInstance "Icecrown" "master" 1
}
if ($Realm -ne "all" -and $Realm -ne "Dalaran" -and $Realm -ne "Icecrown") {
    $resolvedBranch = if ($Branch -eq "auto") { "master" } else { $Branch }
    Build-RealmInstance $Realm $resolvedBranch 0
}

Write-Success "All multi-version target builds and DLL stagings completed."
