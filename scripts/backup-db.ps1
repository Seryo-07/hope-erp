$ErrorActionPreference = "Stop"

$PgBin = "C:\Program Files\PostgreSQL\17\bin"
$PgDump = Join-Path $PgBin "pg_dump.exe"
$PgRestore = Join-Path $PgBin "pg_restore.exe"

if (!(Test-Path $PgDump)) {
    throw "pg_dump.exe not found: $PgDump"
}

if (!(Test-Path $PgRestore)) {
    throw "pg_restore.exe not found: $PgRestore"
}

Write-Host "=== HOPE ERP DATABASE BACKUP ===" -ForegroundColor Cyan

$DbHost = Read-Host "Supabase database host"
$DbPort = Read-Host "Database port (press Enter for 5432)"
if ([string]::IsNullOrWhiteSpace($DbPort)) {
    $DbPort = "5432"
}

$DbName = Read-Host "Database name (press Enter for postgres)"
if ([string]::IsNullOrWhiteSpace($DbName)) {
    $DbName = "postgres"
}

$DbUser = Read-Host "Database username"
$SecurePassword = Read-Host "Database password" -AsSecureString

if ([string]::IsNullOrWhiteSpace($DbHost) -or
    [string]::IsNullOrWhiteSpace($DbUser)) {
    throw "Database host and username are required."
}

$PortNumber = 0
if (![int]::TryParse($DbPort, [ref]$PortNumber) -or
    $PortNumber -lt 1 -or $PortNumber -gt 65535) {
    throw "Invalid database port."
}

$Bstr = [IntPtr]::Zero
$BackupFile = $null

try {
    $Bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($SecurePassword)
    $env:PGPASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($Bstr)
    $env:PGSSLMODE = "require"

    $ProjectRoot = Split-Path -Parent $PSScriptRoot
    $BackupDir = Join-Path $ProjectRoot "backups"

    New-Item -ItemType Directory -Force -Path $BackupDir | Out-Null

    $Timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
    $BackupFile = Join-Path $BackupDir "hope_erp_$Timestamp.dump"

    Write-Host "Starting database backup..." -ForegroundColor Yellow

    & $PgDump `
        --host=$DbHost `
        --port=$PortNumber `
        --username=$DbUser `
        --dbname=$DbName `
        --schema=public `
        --format=custom `
        --no-password `
        --file=$BackupFile

    if ($LASTEXITCODE -ne 0) {
        throw "Database backup failed. pg_dump exit code: $LASTEXITCODE"
    }

    if (!(Test-Path $BackupFile) -or
        (Get-Item $BackupFile).Length -eq 0) {
        throw "Backup file is missing or empty."
    }

    Write-Host "Validating backup archive..." -ForegroundColor Yellow

    & $PgRestore --list $BackupFile | Out-Null

    if ($LASTEXITCODE -ne 0) {
        throw "Backup archive validation failed."
    }

    Write-Host "BACKUP SUCCESSFUL!" -ForegroundColor Green
    Write-Host "Backup location: $BackupFile"
    Write-Host "Backup size: $((Get-Item $BackupFile).Length) bytes"
}
finally {
    Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
    Remove-Item Env:PGSSLMODE -ErrorAction SilentlyContinue

    if ($Bstr -ne [IntPtr]::Zero) {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($Bstr)
    }

    $SecurePassword.Dispose()
}
