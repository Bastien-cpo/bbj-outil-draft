// Préparation op.gg — à exécuter dans la page https://op.gg/fr/lol/summoners/euw/<Pseudo>-<TAG>/champions
// Remplacer la 1re ligne avant exécution :
//   K = 1..5 → enregistre les « vs » du champion actuellement déplié, refuse les cookies, centre la ligne n°K et renvoie [x,y]
//             (déjà à l'échelle de la capture : FW = largeur du « coordinate frame » des captures, ex. 800) → faire un CLIC RÉEL (computer left_click) dessus
//   K = 0   → renvoie le résultat final : « Champ games wr kda; … » (25 max) + « vs Champ: Adv games wr, … »
// Boucle par joueur : K=1 → clic → K=2 → clic → … → K=5 → clic → K=0  (11 appels). Un seul champion se déplie à la fois.
const K = 1, FW = 800;
(() => {
  const T = s => s.replace(/\s+/g, ' | ');
  const btn = [...document.querySelectorAll('button')].find(x => /reject all|tout refuser/i.test(x.innerText)); if (btn) btn.click();
  const rows = [...document.querySelectorAll('table tbody tr')];
  const re = /^(\d+) \| ([^|]+?) \| (\d+)V \| (\d+)D \| (\d+)% \| ([\d.,]+|Parfait):1/;
  const V = window.__vs = (location.href === window.__vsUrl ? window.__vs : {}) || {}; window.__vsUrl = location.href;
  let cur = null; const champs = [];
  for (const r of rows) {
    const t = T(r.innerText), m = t.match(re);
    if (m) { cur = m[2]; if (champs.length < 25) champs.push(`${cur} ${+m[3] + +m[4]} ${m[5]} ${m[6] === 'Parfait' ? 9 : m[6].replace(',', '.')}`); continue; }
    if (!cur) continue;
    for (const x of t.matchAll(/vs \| ([^|]+?) \| (\d+)V \| (\d+)D \| (\d+)%/g)) { const L = V[cur] = V[cur] || []; const s = `${x[1]} ${+x[2] + +x[3]} ${x[4]}`; if (!L.includes(s) && L.length < 5) L.push(s); }
  }
  if (K > 0) {
    const r = rows.find(x => (T(x.innerText).match(re) || [])[1] == String(K)); if (!r) return "absent";
    r.scrollIntoView({ block: "center" }); const b = r.getBoundingClientRect(), f = FW / innerWidth;
    return [Math.round((b.left + 60) * f), Math.round((b.top + b.height / 2) * f)];
  }
  return champs.join('; ') + '\n' + Object.entries(V).map(([c, L]) => `vs ${c}: ${L.join(', ')}`).join('\n');
})()
