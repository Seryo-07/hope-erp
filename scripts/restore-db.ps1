
$ErrorActionPreference = "Stop"

$PgBin = "C:\Program Files\PostgreSQL\17\bin"
$PgRestore = Join-Path $PgBin "pg_restore.exe"
$Psql = Join-Path $PgBin "psql.exe"

if (!(Test-Path $PgRestore) -or !(Test-Path $Psql)) {
    throw "PostgreSQL 17 pg_restore.exe or psql.exe not found."
}

Write-Host "=== HOPE ERP DATABASE RESTORE ===" -ForegroundColor Cyan
Write-Host "WARNING: Restore only to a separate, EMPTY target database." -ForegroundColor Red

$BackupFile = Read-Host "Full path of the .dump backup file"

if (!(Test-Path -LiteralPath $BackupFile -PathType Leaf)) {
    throw "Backup file does not exist."
}

Write-Host "Validating backup archive..." -ForegroundColor Yellow
& $PgRestore --list $BackupFile | Out-Null

if ($LASTEXITCODE -ne 0) {
    throw "Invalid or unreadable backup archive."
}

$DbHost = Read-Host "Target database host"
$DbPort = Read-Host "Database port (press Enter for 5432)"
if ([string]::IsNullOrWhiteSpace($DbPort)) {
    $DbPort = "5432"
}

$DbName = Read-Host "Target database name"
$DbUser = Read-Host "Target database username"

if ([string]::IsNullOrWhiteSpace($DbHost) -or
    [string]::IsNullOrWhiteSpace($DbName) -or
    [string]::IsNullOrWhiteSpace($DbUser)) {
    throw "Host, database name, and username are required."
}

$PortNumber = 0
if (![int]::TryParse($DbPort, [ref]$PortNumber) -or
    $PortNumber -lt 1 -or $PortNumber -gt 65535) {
    throw "Invalid database port."
}

$SecurePassword = Read-Host "Target database password" -AsSecureString
$Bstr = [IntPtr]::Zero

try {
    $Bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($SecurePassword)
    $env:PGPASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($Bstr)
    $env:PGSSLMODE = "require"

    Write-Host "Checking target database..." -ForegroundColor Yellow

    $CheckSql = "SELECT COUNT(*) FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE n.nspname = 'public' AND c.relkind IN ('r','p','v','m','S','f');"

    $ObjectCount = & $Psql `
        --host=$DbHost `
        --port=$PortNumber `
        --username=$DbUser `
        --dbname=$DbName `
        --no-password `
        --tuples-only `
        --no-align `
        --command=$CheckSql

    if ($LASTEXITCODE -ne 0) {
        throw "Could not inspect target database. Restore cancelled."
    }

    if ([int]::Parse("$ObjectCount".Trim()) -gt 0) {
        throw "Target public schema is not empty. Restore cancelled."
    }

    Write-Host "Target database public schema is empty." -ForegroundColor Green

    $Confirmation = Read-Host "Type RESTORE TO EMPTY DATABASE to continue"

    if ($Confirmation -cne "RESTORE TO EMPTY DATABASE") {
        throw "Restore cancelled."
    }

    Write-Host "Starting restore of public schema..." -ForegroundColor Yellow

    & $PgRestore `
        --host=$DbHost `
        --port=$PortNumber `
        --username=$DbUser `
        --dbname=$DbName `
        --no-password `
        --no-owner `
        --no-privileges `
        --schema=public `
        --exit-on-error `
        --single-transaction `
        $BackupFile

    if ($LASTEXITCODE -ne 0) {
        throw "Restore failed. pg_restore exit code: $LASTEXITCODE"
    }

    Write-Host "RESTORE COMPLETED SUCCESSFULLY!" -ForegroundColor Green
}
finally {
    Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
    Remove-Item Env:PGSSLMODE -ErrorAction SilentlyContinue

    if ($Bstr -ne [IntPtr]::Zero) {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($Bstr)
    }

    if ($null -ne $SecurePassword) {
        $SecurePassword.Dispose()
    }
}
