# BBJ - Fin de serie : exporte les parties personnalisees du client LoL et envoie leurs stats a BBJ Outil Draft.
# Lance par le bouton "Fin de serie" de l'outil (lien bbj-export://), ou a la main. Le client LoL doit etre ouvert.
param([string]$Lien = "", [string]$Fichier = "", [switch]$Veille)
$ErrorActionPreference = 'Stop'
$dir = $PSScriptRoot; $out = Join-Path $dir 'parties'; $log = $(if ($Veille) { Join-Path $env:TEMP 'bbj-veille-essai.txt' } else { Join-Path $dir 'log.txt' })

# Timeline compacte (or et CS par minute, XP a 15 min, kills, objectifs, tours) pour l'analyse de la game dans l'outil
function Compact-Timeline($d, $tl, $ourTeam) {
  if (-not $tl -or -not $tl.frames) { return $null }
  $P = @($d.participants | Sort-Object participantId)
  $idx = @{}; $sd = @{}; $pl = @()
  for ($i = 0; $i -lt $P.Count; $i++) { $q = $P[$i]; $idx[[int]$q.participantId] = $i; $sd[[int]$q.participantId] = $(if ([int]$q.teamId -eq [int]$ourTeam) { 0 } else { 1 }); $pl += ,@($sd[[int]$q.participantId], [int]$q.championId) }
  $g = @(); $c = @(); for ($i = 0; $i -lt $P.Count; $i++) { $g += ,(New-Object System.Collections.ArrayList); $c += ,(New-Object System.Collections.ArrayList) }
  $x15 = @(0) * $P.Count; $ev = New-Object System.Collections.ArrayList
  $pos = @(); $lv = @(); for ($i = 0; $i -lt $P.Count; $i++) { $pos += ,(New-Object System.Collections.ArrayList); $lv += ,(New-Object System.Collections.ArrayList) }
  $mon = @{ DRAGON = 'D'; RIFTHERALD = 'H'; BARON_NASHOR = 'B'; HORDE = 'V'; ATAKHAN = 'A' }
  $fi = 0
  foreach ($f in $tl.frames) {
    foreach ($q in $P) { $k = [int]$q.participantId; $pf = $f.participantFrames."$k"; $i = $idx[$k]
      [void]$g[$i].Add([int]$pf.totalGold); [void]$c[$i].Add([int]$pf.minionsKilled + [int]$pf.jungleMinionsKilled)
      [void]$lv[$i].Add([int]$pf.level); if ($pf.position) { [void]$pos[$i].Add(@([int][math]::Round($pf.position.x / 100), [int][math]::Round($pf.position.y / 100))) } else { [void]$pos[$i].Add($null) }
      if ($fi -eq 15) { $x15[$i] = [int]$pf.xp } }
    foreach ($e in $f.events) {
      $t = [int][math]::Floor($e.timestamp / 1000); $kid = [int]$e.killerId
      if ($e.type -eq 'CHAMPION_KILL' -and $idx.ContainsKey([int]$e.victimId)) { [void]$ev.Add(@($t, 'K', (1 - $sd[[int]$e.victimId]), $idx[[int]$e.victimId])) }
      elseif ($e.type -eq 'ELITE_MONSTER_KILL' -and $sd.ContainsKey($kid)) { $ty = $mon["$($e.monsterType)"]; if (-not $ty) { $ty = '?' }; [void]$ev.Add(@($t, $ty, $sd[$kid], ("$($e.monsterSubType)" -replace '_DRAGON',''))) }
      elseif ($e.type -eq 'BUILDING_KILL' -and ([int]$e.teamId -eq 100 -or [int]$e.teamId -eq 200)) { $lost = $(if ([int]$e.teamId -eq [int]$ourTeam) { 0 } else { 1 }); [void]$ev.Add(@($t, $(if ($e.buildingType -eq 'TOWER_BUILDING') { 'T' } else { 'I' }), (1 - $lost), (("$($e.laneType)" -replace '_LANE','') + ':' + ("$($e.towerType)" -replace '_TURRET','')))) }
    }
    $fi++
  }
  # v2 : + niveau et position (x/100, y/100) de chaque joueur a chaque minute (deplacements, jungle, regroupements)
  return [ordered]@{ v = 2; p = $pl; g = @($g | ForEach-Object { ,@($_.ToArray()) }); c = @($c | ForEach-Object { ,@($_.ToArray()) }); x15 = $x15; ev = @($ev.ToArray()); lv = @($lv | ForEach-Object { ,@($_.ToArray()) }); pos = @($pos | ForEach-Object { ,@($_.ToArray()) }) }
}
# Stats d'un joueur : base (lue par l'outil) + x = details pour l'analyse du gameplay
function Player-Stats($p) {
  $s = $p.stats
  return [ordered]@{ c = $p.championId; k = $s.kills; d = $s.deaths; a = $s.assists; gold = $s.goldEarned; cs = ($s.totalMinionsKilled + $s.neutralMinionsKilled); dmg = $s.totalDamageDealtToChampions; vis = $s.visionScore
    x = [ordered]@{ lvl = $s.champLevel; items = @($s.item0, $s.item1, $s.item2, $s.item3, $s.item4, $s.item5, $s.item6); sp = @($p.spell1Id, $p.spell2Id); rune = $s.perk0; runes2 = $s.perkSubStyle
      taken = $s.totalDamageTaken; mitig = $s.damageSelfMitigated; heal = $s.totalHeal; shield = $s.totalDamageShieldedOnTeammates; cc = $s.timeCCingOthers
      wards = $s.wardsPlaced; wkill = $s.wardsKilled; pinks = $s.visionWardsBoughtInGame; obj = $s.damageDealtToObjectives; turret = $s.damageDealtToTurrets
      fb = [bool]$s.firstBloodKill; fbA = [bool]$s.firstBloodAssist; dead = $s.totalTimeSpentDead; multi = $s.largestMultiKill; spree = $s.largestKillingSpree } }
}
New-Item -ItemType Directory -Force -Path $out | Out-Null
$entete = "=== Fin de serie " + (Get-Date).ToString('s') + $(if ($Fichier) { " (" + (Split-Path $Fichier -Leaf) + ")" } else { "" }) + " ==="
Set-Content -Path $log -Value $entete -Encoding UTF8
function Log($m) { Add-Content -Path $log -Value ((Get-Date).ToString('HH:mm:ss') + '  ' + $m) -Encoding UTF8; Write-Host $m }
try {
  Log "Recherche du client LoL..."
  $n = 3; if ($Lien -match '[?&]n=(\d+)') { $n = [int]$Matches[1] }
  # Mode fichier (bouton Fin de serie -> Telechargements -> veille) : la serie et les champions de chaque draft
  $serie = $null
  if ($Fichier) { $serie = ([IO.File]::ReadAllText($Fichier, [Text.Encoding]::UTF8) | ConvertFrom-Json).serie; if (-not $serie -or -not $serie.cids) { throw "Fichier de serie illisible : $Fichier" }; $n = @($serie.cids).Count }
  $heures = 10; if ($Lien -match '[?&]h=(\d+)') { $heures = [int]$Matches[1] }
  # 1) Connexion au client (ligne de commande du client, sinon lockfile)
  $port = $null; $token = $null
  $proc = Get-CimInstance Win32_Process -Filter "Name='LeagueClientUx.exe'" -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($proc -and $proc.CommandLine) {
    if ($proc.CommandLine -match '--app-port=(\d+)') { $port = $Matches[1] }
    if ($proc.CommandLine -match '--remoting-auth-token=([\w-]+)') { $token = $Matches[1] }
  }
  if (-not $port) { foreach ($lf in @('C:\Riot Games\League of Legends\lockfile','D:\Riot Games\League of Legends\lockfile')) { if (Test-Path $lf) { $p = (Get-Content $lf -Raw).Split(':'); $port = $p[2]; $token = $p[3]; break } } }
  if (-not $port) { if ($Veille) { throw "ATTENTE : client LoL ferme" }; throw "Client League of Legends introuvable : ouvre le client, puis reclique 'Fin de serie'." }
  Log "Client LoL trouve (port $port)"
  [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
  if ($PSVersionTable.PSVersion.Major -lt 6 -and -not ('BBJTrust' -as [type])) {
    Add-Type @"
using System.Net; using System.Security.Cryptography.X509Certificates;
public class BBJTrust : ICertificatePolicy { public bool CheckValidationResult(ServicePoint s, X509Certificate c, WebRequest r, int p) { return true; } }
"@
    [Net.ServicePointManager]::CertificatePolicy = New-Object BBJTrust
  }
  $auth = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes("riot:$token"))
  function Get-Lcu($path) { $q = @{ Uri = "https://127.0.0.1:$port$path"; Headers = @{ Authorization = "Basic $auth" } }; if ($PSVersionTable.PSVersion.Major -ge 6) { $q.SkipCertificateCheck = $true }; Invoke-RestMethod @q }

  # 2) Nos parties personnalisees des 10 dernieres heures
  $me = Get-Lcu "/lol-summoner/v1/current-summoner"; Log "Connecte au client : $($me.gameName)"
  $hist = Get-Lcu "/lol-match-history/v1/products/lol/current-summoner/matches?begIndex=0&endIndex=30"
  $since = [DateTimeOffset]::UtcNow.AddHours(-$heures).ToUnixTimeMilliseconds()
  if ($serie) {
    # Chaque draft est reliee a LA partie perso dont les 10 champions sont exactement ceux de la draft (7 derniers jours) :
    # les autres parties personnalisees de l'historique sont ignorees
    $hist = Get-Lcu "/lol-match-history/v1/products/lol/current-summoner/matches?begIndex=0&endIndex=80"
    $since = [DateTimeOffset]::UtcNow.AddDays(-7).ToUnixTimeMilliseconds()
    $cand = @($hist.games.games) | Where-Object { ($_.gameType -eq 'CUSTOM_GAME' -or $_.queueId -eq 0) -and $_.gameCreation -ge $since }
    $used = @{}; $games = @(); $manque = @(); $detail = @{}
    $k = 0
    foreach ($ids in @($serie.cids)) {
      # Un pick manque dans la draft (temps ecoule, champion inconnu de l'outil) : les 8 ou 9 connus suffisent a reconnaitre la partie
      $need = @(@($ids) | ForEach-Object { [int]$_ } | Where-Object { $_ })
      # La liste de l'historique ne contient que NOTRE joueur : on charge le detail de la partie (10 participants) pour comparer
      $hit = $null
      foreach ($c in @($cand | Sort-Object gameCreation)) {
        if ($used.ContainsKey([string]$c.gameId)) { continue }
        $mine = @($c.participants | ForEach-Object { [int]$_.championId })
        if ($mine.Count -lt 10) { if ($need.Count -eq 10 -and -not ($mine | Where-Object { $need -contains $_ })) { continue }; if (-not $detail.ContainsKey([string]$c.gameId)) { $detail[[string]$c.gameId] = Get-Lcu "/lol-match-history/v1/games/$($c.gameId)" }; $full = $detail[[string]$c.gameId] } else { $full = $c }
        $all = @($full.participants | ForEach-Object { [int]$_.championId })
        if ($need.Count -ge 8 -and -not ($need | Where-Object { $all -notcontains $_ })) { $hit = $full; break }
      }
      $k++
      if ($hit) { $used[[string]$hit.gameId] = 1; $games += $hit } else { $manque += "game $k" }
    }
    if ($manque.Count) { throw ("ATTENTE : pas encore dans l'historique LoL : " + ($manque -join ', ')) }
    Log "$($games.Count) partie(s) reliee(s) aux drafts (champions identiques)"
  } else {
  $games = @($hist.games.games) | Where-Object { ($_.gameType -eq 'CUSTOM_GAME' -or $_.queueId -eq 0) -and $_.gameCreation -ge $since } | Sort-Object gameCreation
  $games = @($games | Select-Object -Last $n)
  }
  Log "$($games.Count) partie(s) personnalisee(s) retenue(s) sur $heures h"
  if (-not $games.Count) { throw "Aucune partie personnalisee depuis $heures h dans l'historique du client." }

  $ordre = @('T','J','M','A','S')
  $res = @()
  foreach ($g in $games) {
    $id = $g.gameId; $d = Get-Lcu "/lol-match-history/v1/games/$id"
    $file = Join-Path $out "$id.json"
    $tl = $null
    if (-not (Test-Path $file)) { try { $tl = Get-Lcu "/lol-match-history/v1/game-timelines/$id" } catch {}; ([ordered]@{ exportedAt = (Get-Date).ToString('s'); game = $d; timeline = $tl }) | ConvertTo-Json -Depth 100 -Compress | Out-File -FilePath $file -Encoding utf8 }
    else { try { $tl = (Get-Content $file -Raw -Encoding utf8 | ConvertFrom-Json).timeline } catch {} }
    $pid0 = ($d.participantIdentities | Where-Object { $_.player.puuid -eq $me.puuid } | Select-Object -First 1).participantId
    $ourTeam = ($d.participants | Where-Object { $_.participantId -eq $pid0 }).teamId
    if (-not $ourTeam) { $ourTeam = 100 }
    $side = @{}
    foreach ($t in 100, 200) {
      $ps = @($d.participants | Where-Object { $_.teamId -eq $t } | Sort-Object participantId)
      $m = [ordered]@{}; $i = 0
      foreach ($p in $ps) {
        $lane = "$($p.timeline.lane)"; $role = "$($p.timeline.role)"
        $r = switch -Regex ($lane) { 'TOP' {'T'} 'JUNGLE' {'J'} 'MID' {'M'} 'BOT' { if ($role -match 'SUPPORT') {'S'} else {'A'} } default {$null} }
        if (-not $r -or $m.Contains($r)) { $r = $ordre[$i] }
        $s = $p.stats
        $m[$r] = (Player-Stats $p)
        $i++
      }
      # roles en double ou manquants : ordre du lobby
      if ($m.Count -ne 5) { $m = [ordered]@{}; $i = 0; foreach ($p in $ps) { $s = $p.stats; $m[$ordre[$i]] = (Player-Stats $p); $i++ } }
      $side[$t] = $m
    }
    $obj = @{}
    foreach ($tm in $d.teams) { $obj[[int]$tm.teamId] = [ordered]@{ towers = $tm.towerKills; drakes = $tm.dragonKills; barons = $tm.baronKills; herald = $tm.riftHeraldKills; grubs = $(if ($tm.hordeKills) { $tm.hordeKills } else { 0 }) }; if ([int]$tm.teamId -eq $ourTeam) { $win = ($tm.win -eq 'Win') } }
    $them = 300 - $ourTeam
    $tlc = $null; try { $tlc = Compact-Timeline $d $tl $ourTeam } catch { Log "Timeline non lue pour $id : $($_.Exception.Message)" }
    $res += [ordered]@{ gameId = $id; at = $d.gameCreation; min = [math]::Round($d.gameDuration / 60); win = $win; us = $side[$ourTeam]; them = $side[$them]; objUs = $obj[$ourTeam]; objThem = $obj[$them]; tl = $tlc }
    Log ("Partie {0} : {1} min, {2}" -f $id, [math]::Round($d.gameDuration / 60), $(if ($win) {'victoire'} else {'defaite'}))
  }
  # 3) Publication sur GitHub (toute l'equipe la recoit) : la serie envoyee par l'outil + les stats, ajoutee a team.json
  $pub = "non publiee (pas de cle GitHub)"
  $tokFile = Join-Path $dir 'github-token.txt'
  # Sans cle, rien n'est publie : on echoue clairement et le fichier reste dans Telechargements
  if ($serie -and -not (Test-Path $tokFile)) { throw 'Cle GitHub introuvable (github-token.txt) : serie NON publiee.' }
  if (-not $serie -and $Lien -match '[?&]s=([\w-]+)') {
    $b = $Matches[1].Replace('-','+').Replace('_','/'); while ($b.Length % 4) { $b += '=' }
    $serie = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($b)) | ConvertFrom-Json }
  if ($serie -and (Test-Path $tokFile)) {
    if ($serie.PSObject.Properties['cids']) { $serie.PSObject.Properties.Remove('cids') }
    $gs = @($serie.games)
    for ($i = 0; $i -lt $gs.Count; $i++) {
      $x = $res[$res.Count - $gs.Count + $i]; if (-not $x) { continue }
      $st = [ordered]@{ gameId = $x.gameId; min = $x.min; us = $x.us; them = $x.them; objUs = $x.objUs; objThem = $x.objThem }
      if ($x.tl) { $st.tl = $x.tl }
      $gs[$i] | Add-Member -NotePropertyName stats -NotePropertyValue $st -Force
      if (-not $gs[$i].result) { $gs[$i] | Add-Member -NotePropertyName result -NotePropertyValue $(if ($x.win) {'W'} else {'L'}) -Force }
    }
    $serieJson = $serie | ConvertTo-Json -Depth 30 -Compress
    $tok = (Get-Content $tokFile -Raw).Trim()
    $api = 'https://api.github.com/repos/Bastien-cpo/bbj-outil-draft/contents/team.json'
    $h = @{ Authorization = "Bearer $tok"; 'User-Agent' = 'bbj-export'; Accept = 'application/vnd.github+json' }
    Log "Publication GitHub..."
    $cur = Invoke-RestMethod -Uri $api -Headers $h
    $txt = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String(($cur.content -replace '\s','')))
    if ($serie.id -and ($txt -match ('"id"\s*:\s*' + $serie.id + '\s*,'))) { $pub = "deja publiee" } else {
      # team.json peut etre compact ou indente : on tolere les espaces autour du marqueur
      $mh = [regex]::Match($txt, '"history"\s*:\s*\{\s*"series"\s*:\s*\[\s*'); if (-not $mh.Success) { throw "team.json : format inattendu, serie non publiee." }
      $k = $mh.Index + $mh.Length; $sep = $(if ($txt.Substring($k, 1) -eq ']') { '' } else { ',' })
      $txt = $txt.Substring(0, $k) + $serieJson + $sep + $txt.Substring($k)
      $now = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
      $txt = [regex]::Replace($txt, '^\{\s*"at"\s*:\s*\d+', '{"at":' + $now)
      $body = @{ message = "Historique : serie vs $($serie.opponent) du $($serie.date) (stats du client)"; content = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($txt)); sha = $cur.sha } | ConvertTo-Json
      Invoke-RestMethod -Method Put -Uri $api -Headers $h -Body ([Text.Encoding]::UTF8.GetBytes($body)) -ContentType 'application/json; charset=utf-8' | Out-Null
      $pub = "publiee sur GitHub (visible par l'equipe d'ici 1 a 2 minutes)"
      # Sauvegarde des fichiers bruts du client (partie + timeline, compresses) dans db/raw : rien n'est perdu
      foreach ($x in $res) {
        $f = Join-Path $out "$($x.gameId).json"; if (-not (Test-Path $f)) { continue }
        $rawApi = "https://api.github.com/repos/Bastien-cpo/bbj-outil-draft/contents/db/raw/$($x.gameId).json.gz"
        try { Invoke-RestMethod -Uri $rawApi -Headers $h | Out-Null; continue } catch {}
        $ms = New-Object IO.MemoryStream; $gz = New-Object IO.Compression.GZipStream($ms, [IO.Compression.CompressionMode]::Compress)
        # Depot public : pseudos et identifiants de compte retires (la version complete reste dans le dossier parties du PC)
        $brut = Get-Content $f -Raw -Encoding utf8 | ConvertFrom-Json
        foreach ($pi in @($brut.game.participantIdentities)) { $pi.PSObject.Properties.Remove('player') }
        $bytes = [Text.Encoding]::UTF8.GetBytes(($brut | ConvertTo-Json -Depth 100 -Compress)); $gz.Write($bytes, 0, $bytes.Length); $gz.Close()
        $rb = @{ message = "Brut : partie $($x.gameId)"; content = [Convert]::ToBase64String($ms.ToArray()) } | ConvertTo-Json
        try { Invoke-RestMethod -Method Put -Uri $rawApi -Headers $h -Body ([Text.Encoding]::UTF8.GetBytes($rb)) -ContentType 'application/json; charset=utf-8' | Out-Null; Log "Brut sauvegarde : $($x.gameId)" } catch { Log "Brut non sauvegarde ($($x.gameId)) : $($_.Exception.Message)" }
      }
    }
  }
  Log "Serie $pub"
  # 4) Envoi a l'outil de ce navigateur
  # le lien #import reste court : la timeline passe uniquement par team.json (GitHub)
  $resImp = @($res | ForEach-Object { $o = [ordered]@{}; foreach ($k in $_.Keys) { if ($k -ne 'tl') { $o[$k] = $_[$k] } }; $o })
  $json = ([ordered]@{ v = 1; games = $resImp }) | ConvertTo-Json -Depth 10 -Compress
  $b64 = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($json)).TrimEnd('=').Replace('+','-').Replace('/','_')
  if (-not $Veille) { Start-Process ("https://bastien-cpo.github.io/bbj-outil-draft/#import=" + $b64) }
  Log "Stats envoyees a l'outil dans le navigateur. Termine."
} catch {
  Log ("ERREUR : " + $_ + "  (ligne " + $_.InvocationInfo.ScriptLineNumber + ")")
  if ($Veille) { throw }
  Add-Type -AssemblyName PresentationFramework; [System.Windows.MessageBox]::Show("$_", "BBJ - Fin de serie") | Out-Null
}
