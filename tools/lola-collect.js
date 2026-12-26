// Collecte lolalytics (solo Q : méta Diamant+, le reste Émeraude+) — à lancer dans la page https://lolalytics.com/...
// Mettre à jour PATCH (et SLUG si nouveau champion), puis exécuter le fichier sans les commentaires (≈ 1 100 requêtes, 3-5 min) → résumé.
// Sans échec, le fichier lola-emeraude-<patch>-30j.txt est téléchargé (Bastien clique sur Enregistrer) → dossier Téléchargements → tools/maj_patch.py.
// Format de sortie (une ligne par bloc) :
//   AVG|lane|patch|avgWr|analysed
//   LIST|lane|patch|cid:wr:pr:br:games,...
//   WIN|30   (fenêtre des CTR/TEAM), TIER|emerald_plus (leur niveau)
//   CTR|lane|vslane|cid|cid2:d2:n,...      (d2 du point de vue de cid)
//   X|lane|vslane|cid|cid2:d2:n,...        (duels entre rôles différents, ≥ 300 games → tools/croise.py)
//   TEAM|lane|cid|lane2|cid2:d2:n,...      (Normalised Synergy Delta = d2)
// PATCH = patch en cours (méta), OLD = patch des Worlds (évolution), WIN = fenêtre des matchups et synergies (30 jours : le Δ2 neutralise la force du patch, il faut du volume)
const PATCH = "16.24", OLD = "16.20", WIN = "30", PR_MIN = 0.5, N_MIN = 100;
// Méta en Diamant+ ; duels, synergies et counters entre rôles en Émeraude+ (2,2 fois plus de parties, décision du 26/12)
const B = `https://a1.lolalytics.com/mega/?v=1&queue=ranked&region=all&tier=`, TIER = "emerald_plus";
// Numéro Riot → nom lolalytics (généré depuis RIOT_KEYS_RAW de src/gen4.js ; ajouter les nouveaux champions)
const SLUG = {"266":"aatrox","103":"ahri","84":"akali","166":"akshan","12":"alistar","799":"ambessa","32":"amumu","34":"anivia","1":"annie","523":"aphelios","22":"ashe","136":"aurelionsol","893":"aurora","268":"azir","432":"bard","200":"belveth","53":"blitzcrank","63":"brand","201":"braum","233":"briar","51":"caitlyn","164":"camille","69":"cassiopeia","31":"chogath","42":"corki","122":"darius","131":"diana","119":"draven","36":"drmundo","245":"ekko","60":"elise","28":"evelynn","81":"ezreal","9":"fiddlesticks","114":"fiora","105":"fizz","3":"galio","41":"gangplank","86":"garen","150":"gnar","79":"gragas","104":"graves","887":"gwen","120":"hecarim","74":"heimerdinger","910":"hwei","420":"illaoi","39":"irelia","427":"ivern","40":"janna","59":"jarvaniv","24":"jax","126":"jayce","202":"jhin","222":"jinx","145":"kaisa","429":"kalista","43":"karma","30":"karthus","38":"kassadin","55":"katarina","10":"kayle","141":"kayn","85":"kennen","121":"khazix","203":"kindred","240":"kled","96":"kogmaw","897":"ksante","7":"leblanc","64":"leesin","89":"leona","876":"lillia","127":"lissandra","805":"locke","236":"lucian","117":"lulu","99":"lux","54":"malphite","90":"malzahar","57":"maokai","11":"masteryi","800":"mel","902":"milio","21":"missfortune","62":"wukong","82":"mordekaiser","25":"morgana","950":"naafiri","267":"nami","75":"nasus","111":"nautilus","518":"neeko","76":"nidalee","895":"nilah","56":"nocturne","20":"nunu","2":"olaf","61":"orianna","516":"ornn","80":"pantheon","78":"poppy","555":"pyke","246":"qiyana","133":"quinn","497":"rakan","33":"rammus","421":"reksai","526":"rell","888":"renata","58":"renekton","107":"rengar","92":"riven","68":"rumble","13":"ryze","360":"samira","113":"sejuani","235":"senna","147":"seraphine","875":"sett","35":"shaco","98":"shen","102":"shyvana","27":"singed","14":"sion","15":"sivir","72":"skarner","901":"smolder","37":"sona","16":"soraka","50":"swain","517":"sylas","134":"syndra","223":"tahmkench","163":"taliyah","91":"talon","44":"taric","17":"teemo","412":"thresh","18":"tristana","48":"trundle","23":"tryndamere","4":"twistedfate","29":"twitch","77":"udyr","6":"urgot","110":"varus","67":"vayne","45":"veigar","161":"velkoz","711":"vex","254":"vi","234":"viego","112":"viktor","8":"vladimir","106":"volibear","19":"warwick","498":"xayah","101":"xerath","5":"xinzhao","157":"yasuo","777":"yone","83":"yorick","804":"yunara","350":"yuumi","904":"zaahen","154":"zac","238":"zed","221":"zeri","115":"ziggs","26":"zilean","142":"zoe","143":"zyra"};
const XV = { jungle: ["top", "middle", "bottom", "support"], top: ["middle", "bottom", "support"], middle: ["bottom", "support"] };
const LANES = ["top", "jungle", "middle", "bottom", "support"];
const get = async (q, tries = 3) => { for (let i = 0; i < tries; i++) { try { const r = await fetch(B + (q.startsWith("&ep=list") ? "diamond_plus" : TIER) + q); if (r.ok) return await r.json(); } catch (e) {} await new Promise(s => setTimeout(s, 800)); } return null; };
const out = [`WIN|${WIN}`, `TIER|${TIER}`], jobs = [], fails = [];
for (const p of [PATCH, OLD]) for (const lane of LANES) {
  const l = await get(`&ep=list&patch=${p}&lane=${lane}`);
  out.push(`AVG|${lane}|${p}|${l.avgWr}|${l.analysed}`);
  const rows = Object.entries(l.cid).filter(([, v]) => v.games > 0).map(([c, v]) => `${c}:${v.wr}:${v.pr}:${v.br}:${v.games}`);
  out.push(`LIST|${lane}|${p}|${rows.join(",")}`);
  if (p === PATCH) for (const [c, v] of Object.entries(l.cid)) if (v.pr >= PR_MIN) {
    if (!SLUG[c]) { fails.push(`nom inconnu ${c}`); continue; } const s = SLUG[c];
    const vs = lane === "bottom" ? ["bottom", "support"] : [lane];
    vs.forEach(v2 => jobs.push(async () => { const r = await get(`&ep=counter&patch=${WIN}&c=${s}&lane=${lane}&vslane=${v2}`);
      if (!r || !r.counters) return fails.push(`ctr ${c} ${lane}`);
      out.push(`CTR|${lane}|${v2}|${c}|` + r.counters.filter(x => x.n >= N_MIN).map(x => `${x.cid}:${x.d2}:${x.n}`).join(",")); }));
    (XV[lane] || []).forEach(v2 => jobs.push(async () => { const r = await get(`&ep=counter&patch=${WIN}&c=${s}&lane=${lane}&vslane=${v2}`);
      if (!r || !r.counters) return fails.push(`croisé ${c} ${lane} ${v2}`);
      out.push(`X|${lane}|${v2}|${c}|` + r.counters.filter(x => x.n >= 300).map(x => `${x.cid}:${x.d2}:${x.n}`).join(",")); }));
    jobs.push(async () => { const r = await get(`&ep=build-team&patch=${WIN}&c=${s}&lane=${lane}`);
      if (!r || !r.team) return fails.push(`team ${c} ${lane}`);
      for (const l2 in r.team) out.push(`TEAM|${lane}|${c}|${l2}|` + r.team[l2].filter(x => x[5] >= N_MIN).map(x => `${x[0]}:${x[3]}:${x[5]}`).join(",")); });
  }
}
let k = 0; await Promise.all(Array.from({ length: 6 }, async () => { while (k < jobs.length) await jobs[k++](); }));
window.LL_OUT = out.join("\n");
if (!fails.length) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([window.LL_OUT], { type: "text/plain" })); a.download = `lola-emeraude-${PATCH}-${WIN}j.txt`; document.body.appendChild(a); a.click(); }
({ requetes: jobs.length, echecs: fails.length, detail: fails.slice(0, 15), caracteres: window.LL_OUT.length, morceaux: Math.ceil(window.LL_OUT.length / 40000) });
