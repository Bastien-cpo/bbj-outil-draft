# BBJ - Importer les series : a lancer a la main (double-clic sur "Importer les series.bat") apres une serie.
# Pour chaque fichier bbj-serie-*.json enregistre par le bouton "Fin de serie" dans Telechargements, relie chaque draft a la partie
# perso dont les 10 champions sont identiques dans l'historique LoL, puis publie la serie et les stats sur GitHub (bbj-export.ps1).
# Rien ne tourne en arriere-plan : le script fait une passe et s'arrete. Le client LoL doit etre ouvert.
# Lance aussi par le lien bbj-import:// du bouton "Fin de serie" (une seule passe, rien ne reste en arriere-plan) : on attend alors que le telechargement de la serie soit fini.
param([string]$Lien = '')
$ErrorActionPreference = 'Stop'
$dir = $PSScriptRoot; $log = Join-Path $dir 'log.txt'; $fait = Join-Path $dir 'series-importees'
New-Item -ItemType Directory -Force -Path $fait | Out-Null
function Dossier-Telechargements { try { $p = (Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\User Shell Folders' -ErrorAction Stop).'{374DE290-123F-4565-9164-39C4925E467B}'; if ($p) { return [Environment]::ExpandEnvironmentVariables($p) } } catch {}; return (Join-Path $env:USERPROFILE 'Downloads') }
function Note($m) { $l = (Get-Date).ToString('dd/MM HH:mm:ss') + '  ' + $m; Write-Host $m; Add-Content -Path $log -Value $l -Encoding UTF8 }
if ($Lien) { Write-Host 'Import lance par Fin de serie...'; for ($i = 0; $i -lt 20; $i++) { if (@(Get-ChildItem -Path (Dossier-Telechargements) -Filter 'bbj-serie-*.json' -File -ErrorAction SilentlyContinue).Count) { Start-Sleep -Seconds 1; break }; Start-Sleep -Seconds 1 } }
$dernier = @{}; $nb = 0
try {
    $dl = Dossier-Telechargements
    foreach ($f in @(Get-ChildItem -Path $dl -Filter 'bbj-serie-*.json' -File -ErrorAction SilentlyContinue | Sort-Object LastWriteTime)) {
      if ((Get-Date) - $f.LastWriteTime -gt [TimeSpan]::FromDays(7)) { Move-Item $f.FullName (Join-Path $fait ("expire-" + $f.Name)) -Force; Note "Abandon (plus de 7 jours) : $($f.Name)"; continue }
      try {
        & (Join-Path $dir 'bbj-export.ps1') -Fichier $f.FullName -Veille
        Move-Item $f.FullName (Join-Path $fait $f.Name) -Force
        $essai = Join-Path $env:TEMP 'bbj-veille-essai.txt'; if (Test-Path $essai) { Add-Content -Path $log -Value (Get-Content $essai -Encoding UTF8) -Encoding UTF8 }
        Note "Serie importee : $($f.Name)"; $nb++
      } catch {
        $msg = ("$_" -replace '\s+\(ligne \d+\)',''); Note "$($f.Name) : $msg"
      }
    }
  } catch { Note "Erreur : $_" }

$reste = @(Get-ChildItem -Path (Dossier-Telechargements) -Filter 'bbj-serie-*.json' -File -ErrorAction SilentlyContinue).Count
if ($nb -eq 0 -and $reste -eq 0) { Write-Host "Aucune serie a importer (pas de fichier bbj-serie dans Telechargements)." }
elseif ($reste) { Write-Host "$reste serie(s) pas encore importee(s) : ouvre le client LoL (ou attends que les parties apparaissent dans l'historique) et relance." }
else { Write-Host "Termine : $nb serie(s) publiee(s) sur GitHub. L'outil les affiche d'ici 1 a 2 minutes." }
if ($Lien) { Write-Host ''; Read-Host 'Appuie sur Entree pour fermer' | Out-Null }
