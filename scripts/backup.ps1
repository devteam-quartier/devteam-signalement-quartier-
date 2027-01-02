# Sauvegarde de la base Neon (lecture seule)
# Utilisation, depuis la racine du projet :
#   powershell -ExecutionPolicy Bypass -File scripts\backup.ps1

$ErrorActionPreference = "Stop"
$racine = Split-Path -Parent $PSScriptRoot

# Cherche DATABASE_URL dans .env, puis dans backend\.env
$url = $null
foreach ($fichier in @("$racine\.env", "$racine\backend\.env")) {
    if (Test-Path $fichier) {
        $ligne = Get-Content $fichier | Where-Object { $_ -match '^\s*DATABASE_URL\s*=' } | Select-Object -First 1
        if ($ligne -and $ligne -match 'neon\.tech') {
            $url = ($ligne -split '=', 2)[1].Trim().Trim('"').Trim("'")
            break
        }
    }
}
if (-not $url) {
    Write-Host "Aucune adresse Neon trouvee dans .env ou backend\.env" -ForegroundColor Red
    exit 1
}

# pg_dump utilise la connexion directe de Neon (sans -pooler)
$env:DATABASE_URL = $url -replace '-pooler\.', '.'
# pg_dump ne reconnait pas le parametre charset
$env:DATABASE_URL = ($env:DATABASE_URL -replace '(?<=[?&])charset=[^&]*&?', '') -replace '[?&]$', ''

$dossier = Join-Path $racine "backups"
New-Item -ItemType Directory -Force -Path $dossier | Out-Null
$nom = "neon_{0}.sql" -f (Get-Date -Format "yyyy-MM-dd_HH-mm-ss")

docker run --rm -e DATABASE_URL -v "${dossier}:/backup" postgres:18-alpine sh -c "pg_dump -d `$DATABASE_URL --no-owner --no-privileges -f /backup/$nom"
$code = $LASTEXITCODE
Remove-Item Env:\DATABASE_URL

if ($code -ne 0) {
    Write-Host "La sauvegarde a echoue." -ForegroundColor Red
    exit 1
}
Write-Host "Sauvegarde creee : backups\$nom" -ForegroundColor Green