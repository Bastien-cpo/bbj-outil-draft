# BBJ - Veille "Fin de serie" : tourne en arriere-plan (lancee au demarrage de Windows).
# Quand l'outil enregistre une serie (fichier bbj-serie-*.json dans Telechargements), elle relie chaque draft a la partie perso
# dont les 10 champions sont identiques dans l'historique LoL, puis publie la serie et les stats sur GitHub (bbj-export.ps1).
# Client LoL ferme ou partie pas encore dans l'historique : nouvel essai toutes les 30 s, pendant 7 jours.
$ErrorActionPreference = 'Stop'
$dir = $PSScriptRoot; $log = Join-Path $dir 'log.txt'; $fait = Join-Path $dir 'series-importees'
New-Item -ItemType Directory -Force -Path $fait | Out-Null
# Une seule veille a la fois
$mtx = New-Object Threading.Mutex($false, 'Local\BBJVeille'); if (-not $mtx.WaitOne(0)) { exit }
function Dossier-Telechargements { try { $p = (Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\User Shell Folders' -ErrorAction Stop).'{374DE290-123F-4565-9164-39C4925E467B}'; if ($p) { return [Environment]::ExpandEnvironmentVariables($p) } } catch {}; return (Join-Path $env:USERPROFILE 'Downloads') }
function Note($m) { Add-Content -Path $log -Value ((Get-Date).ToString('dd/MM HH:mm:ss') + '  [veille] ' + $m) -Encoding UTF8 }
Note "Veille demarree"
$dernier = @{}
while ($true) {
  try {
    $dl = Dossier-Telechargements
    foreach ($f in @(Get-ChildItem -Path $dl -Filter 'bbj-serie-*.json' -File -ErrorAction SilentlyContinue | Sort-Object LastWriteTime)) {
      if ((Get-Date) - $f.LastWriteTime -gt [TimeSpan]::FromDays(7)) { Move-Item $f.FullName (Join-Path $fait ("expire-" + $f.Name)) -Force; Note "Abandon (plus de 7 jours) : $($f.Name)"; continue }
      try {
        & (Join-Path $dir 'bbj-export.ps1') -Fichier $f.FullName -Veille
        Move-Item $f.FullName (Join-Path $fait $f.Name) -Force
        $essai = Join-Path $env:TEMP 'bbj-veille-essai.txt'; if (Test-Path $essai) { Add-Content -Path $log -Value (Get-Content $essai -Encoding UTF8) -Encoding UTF8 }
        Note "Serie importee : $($f.Name)"
        try { Add-Type -AssemblyName System.Windows.Forms; $n = New-Object System.Windows.Forms.NotifyIcon; $n.Icon = [System.Drawing.SystemIcons]::Information; $n.Visible = $true; $n.ShowBalloonTip(8000, 'BBJ Outil Draft', 'Serie importee et publiee sur GitHub', 'Info'); Start-Sleep 9; $n.Dispose() } catch {}
      } catch {
        $msg = ("$_" -replace '\s+\(ligne \d+\)',''); if ($dernier[$f.Name] -ne $msg) { Note "$($f.Name) : $msg"; $dernier[$f.Name] = $msg }
      }
    }
  } catch { Note "Erreur veille : $_" }
  Start-Sleep -Seconds 30
}
