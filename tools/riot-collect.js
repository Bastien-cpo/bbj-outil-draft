// Collecte API Riot (remplace op.gg). Lancé par .github/workflows/riot.yml, ou à la main avec RIOT_API_KEY dans l'environnement.
//   node tools/riot-collect.js prep "<Adversaire>" "<joueurs>" [lien]   → préparation adverse (team.json, via tools/prep_build.py)
//        <joueurs> : lien multi op.gg, ou « Pseudo#TAG,Pseudo#TAG,… », rôle facultatif devant : « T:Pseudo#TAG ». Sans rôle : poste le plus joué.
//   node tools/riot-collect.js nous                                    → solo Q de nos joueurs (OUR_SOLOQ dans src/meta.js), comptes dans tools/riot-comptes.json
// Parties classées solo (file 420) d'EUW. Chaque partie lue est gardée dans db/riot/ : un passage suivant ne lit que les nouvelles.
// Limites de la clé personnelle : 20 requêtes / s et 100 / 2 min → on reste à 95 par 2 min.
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const R = path.join(__dirname, ".."), KEY = process.env.RIOT_API_KEY;
const N = +process.env.RIOT_N || 100;                                  // parties récentes lues par compte adverse (nos joueurs : toute la saison, 1 000 au plus)
if (!KEY) { console.error("RIOT_API_KEY manquante"); process.exit(1); }

// Noms de champions : numéro Riot → nom de l'outil (RIOT_KEYS_RAW de src/gen4.js)
const RK = {}; (/RIOT_KEYS_RAW="([^"]*)"/.exec(fs.readFileSync(path.join(R, "src/gen4.js"), "utf8")) || [, ""])[1].split("|").forEach(t => { const [k, n] = t.split(":"); if (n) RK[k] = n; });
const POS = { TOP: "T", JUNGLE: "J", MIDDLE: "M", BOTTOM: "A", UTILITY: "S" };
const TIER = { IRON: "Fer", BRONZE: "Bronze", SILVER: "Argent", GOLD: "Or", PLATINUM: "Platine", EMERALD: "Émeraude", DIAMOND: "Diamant", MASTER: "Maître", GRANDMASTER: "Grand Maître", CHALLENGER: "Challenger" };

// Requêtes avec rythme imposé et reprise sur 429 / 5xx
const sent = []; const sleep = ms => new Promise(r => setTimeout(r, ms));
async function api(host, p) {
  for (let essai = 0; essai < 6; essai++) {
    const now = Date.now(); while (sent.length && now - sent[0] > 120000) sent.shift();
    if (sent.length >= 95) { await sleep(120000 - (now - sent[0]) + 200); continue; }
    if (sent.length && now - sent[sent.length - 1] < 60) await sleep(60);
    sent.push(Date.now());
    const r = await fetch(`https://${host}.api.riotgames.com${p}`, { headers: { "X-Riot-Token": KEY } });
    if (r.ok) return r.json();
    if (r.status === 404) return null;
    if (r.status === 401 || r.status === 403) throw new Error(`Clé refusée par Riot (${r.status}) : vérifier le secret RIOT_API_KEY`);
    await sleep(r.status === 429 ? (+r.headers.get("retry-after") || 5) * 1000 : 3000 * (essai + 1));
  }
  throw new Error("Riot ne répond pas : " + p);
}

const slug = id => id.replace(/[^\p{L}\p{N}]+/gu, "_");
const cacheF = id => path.join(R, "db/riot", slug(id) + ".json");
// Une ligne par partie : [id, date ms, patch, champion, poste, victoire 0/1, k, d, a, champion en face]
async function compte(id, n = N, depuis = 0) {
  const [name, tag] = id.split("#"); if (!tag) throw new Error(`Riot ID sans #TAG : ${id}`);
  const acc = await api("europe", `/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(name.trim())}/${encodeURIComponent(tag.trim())}`);
  if (!acc) throw new Error(`Compte introuvable : ${id}`);
  const lg = (await api("euw1", `/lol/league/v4/entries/by-puuid/${acc.puuid}`) || []).find(e => e.queueType === "RANKED_SOLO_5x5");
  let c = { rows: [] }; try { c = JSON.parse(fs.readFileSync(cacheF(id), "utf8")); } catch (e) {}
  const known = new Set(c.rows.map(r => r[0])), ids = [];
  for (let s = 0; s < n; s += 100) { const L = await api("europe", `/lol/match/v5/matches/by-puuid/${acc.puuid}/ids?queue=420&type=ranked&start=${s}&count=${Math.min(100, n - s)}${depuis ? "&startTime=" + Math.floor(depuis / 1000) : ""}`) || []; ids.push(...L); if (L.length < 100) break; }
  let neuf = 0;
  for (const m of ids) {
    if (known.has(m)) continue;
    const g = await api("europe", `/lol/match/v5/matches/${m}`); if (!g || !g.info) continue;
    if (g.info.gameDuration < 300) continue;                         // remake
    const P = g.info.participants, me = P.find(x => x.puuid === acc.puuid); if (!me) continue;
    const pos = POS[me.teamPosition] || "", opp = P.find(x => x.teamId !== me.teamId && x.teamPosition === me.teamPosition);
    const nm = x => RK[String(x.championId)] || x.championName;
    c.rows.push([m, g.info.gameCreation, g.info.gameVersion.split(".").slice(0, 2).join("."), nm(me), pos, me.win ? 1 : 0, me.kills, me.deaths, me.assists, opp ? nm(opp) : ""]); neuf++;
  }
  c.rows.sort((a, b) => b[1] - a[1]); fs.mkdirSync(path.dirname(cacheF(id)), { recursive: true }); fs.writeFileSync(cacheF(id), JSON.stringify(c));
  console.log(`${id} : ${neuf} nouvelles parties, ${c.rows.length} gardées`);
  return { id, rows: c.rows, rank: lg ? `${TIER[lg.tier] || lg.tier}${["MASTER", "GRANDMASTER", "CHALLENGER"].includes(lg.tier) ? "" : " " + ({ I: 1, II: 2, III: 3, IV: 4 }[lg.rank] || lg.rank)} ${lg.leaguePoints} LP` : "Non classé", w: lg ? lg.wins : 0, l: lg ? lg.losses : 0 };
}

// Stats par champion : [nom, games, winrate %, KDA] triées par games
function parChamp(rows) {
  const S = {}; rows.forEach(r => { const s = S[r[3]] = S[r[3]] || { g: 0, w: 0, k: 0, d: 0, a: 0 }; s.g++; s.w += r[5]; s.k += r[6]; s.d += r[7]; s.a += r[8]; });
  return Object.entries(S).map(([c, s]) => [c, s.g, Math.round(100 * s.w / s.g), Math.round(100 * (s.k + s.a) / Math.max(1, s.d)) / 100]).sort((a, b) => b[1] - a[1]);
}
const posteMajeur = rows => { const n = {}; rows.forEach(r => r[4] && (n[r[4]] = (n[r[4]] || 0) + 1)); return Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0] || "M"; };

function lireJoueurs(s) {
  if (/op\.gg/.test(s)) { const q = decodeURIComponent((/summoners=([^&]+)/.exec(s) || [, ""])[1]).replace(/\+/g, " "); return q.split(",").map(x => ({ id: x.trim().replace(/-([^-]+)$/, "#$1") })).filter(x => x.id); }
  return s.split(",").map(x => x.trim()).filter(Boolean).map(x => { const m = /^([TJMAS]):(.+)$/.exec(x); return m ? { role: m[1], id: m[2].trim() } : { id: x }; });
}

async function prep(opp, joueurs, lien) {
  const L = lireJoueurs(joueurs); if (!L.length) throw new Error("Aucun joueur lu");
  const ajout = !!process.env.RIOT_AJOUT, old = ajout ? JSON.parse(fs.readFileSync(path.join(R, "team.json"), "utf8")).prep || {} : {};
  const out = [`opponent: ${ajout && old.opponent ? old.opponent : opp}`, `link: ${lien || (/op\.gg/.test(joueurs) ? joueurs : "") || (ajout ? old.link || "" : "")}`];
  const nouveaux = []; for (const j of L) { const c = await compte(j.id); nouveaux.push({ j, c, role: j.role || posteMajeur(c.rows) }); }
  // Remplaçant de dernière minute : on garde les joueurs déjà préparés aux autres postes
  if (ajout) for (const q of old.players || []) if (!nouveaux.some(n => n.role === q.role)) {
    out.push(`@${q.role} ${q.name} | ${q.rank || "-"} | ${q.peak || "-"} | ${q.w || 0} ${q.l || 0}`, (q.champs || []).map(x => x.join(" ")).join("; "));
    if (q.note) out.push("note: " + q.note);
    for (const [cn, V] of Object.entries(q.vs || {})) out.push(`vs ${cn}: ${V.map(v => v.join(" ")).join(", ")}`);
  }
  for (const { j, c, role } of nouveaux) {
    const rows = c.rows.filter(r => !r[4] || r[4] === role);
    const ch = parChamp(rows).slice(0, 25);
    out.push(`@${role} ${c.id} | ${c.rank} | - | ${c.w} ${c.l}`, ch.map(x => x.join(" ")).join("; "));
    for (const [cn] of ch.slice(0, 10)) {                              // « vs » des 10 champions les plus joués (op.gg : 5) ; sans requête de plus
      const V = {}; rows.filter(r => r[3] === cn && r[9]).forEach(r => { const v = V[r[9]] = V[r[9]] || [0, 0]; v[0]++; v[1] += r[5]; });
      const vs = Object.entries(V).sort((a, b) => b[1][0] - a[1][0]).map(([o, [g, w]]) => `${o} ${g} ${Math.round(100 * w / g)}`);
      if (vs.length) out.push(`vs ${cn}: ${vs.join(", ")}`);
    }
  }
  const f = path.join(require("os").tmpdir(), "prep-riot.txt"); fs.writeFileSync(f, out.join("\n") + "\n");
  console.log(execFileSync("python3", [path.join(R, "tools/prep_build.py"), f], { encoding: "utf8" }));
}

async function nous() {
  const C = JSON.parse(fs.readFileSync(path.join(R, "tools/riot-comptes.json"), "utf8")), depuis = Date.parse(C.depuis || "2026-01-01");
  const neuf = {};
  for (const [joueur, ids] of Object.entries(C.joueurs)) {
    let rows = []; for (const id of ids) rows.push(...(await compte(id, +process.env.RIOT_N || 1000, depuis)).rows); // toute la saison : sinon les totaux (Ornn 327 games) fondraient
    const ch = parChamp(rows.filter(r => r[1] >= depuis)).filter(x => x[1] >= 3).map(x => `${x[0]}:${x[1]}:${x[2]}`).join("|");
    if (ch) neuf[joueur] = ch; else console.log(`${joueur} : aucune partie, ligne actuelle gardée`);
  }
  const f = path.join(R, "src/meta.js"); let s = fs.readFileSync(f, "utf8");
  s = s.replace(/(const OUR_SOLOQ = \{\n)([\s\S]*?)(\n\};)/, (_, a, corps, z) => a + corps.split("\n").map(l => { const m = /^  "([^"]+)":"[^"]*"(,?)$/.exec(l); return m && neuf[m[1]] ? `  "${m[1]}":"${neuf[m[1]]}"${m[2]}` : l; }).join("\n") + z);
  s = s.replace(/^\/\/ Solo Q de nos joueurs \(.*$/m, `// Solo Q de nos joueurs (API Riot, parties classées solo depuis le ${C.depuis}, mise à jour ${new Date().toISOString().slice(0, 10)}, tous leurs comptes cumulés, champions ≥ 3 games) : champion:games:WR`);
  fs.writeFileSync(f, s); console.log("OUR_SOLOQ mis à jour");
}

const [mode, ...a] = process.argv.slice(2);
(mode === "prep" ? prep(a[0] || "Adversaire", a[1] || "", a[2]) : mode === "nous" ? nous() : Promise.reject(new Error("mode : prep ou nous")))
  .catch(e => { console.error("ÉCHEC : " + e.message); process.exit(1); });
