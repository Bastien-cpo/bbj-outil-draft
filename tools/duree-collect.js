// Winrate selon la durée → DUREE_RAW de src/duree.js. À exécuter dans la page lolalytics ouverte (navigateur intégré du PC), sans les commentaires. Environ 1 minute, 4 pages à la fois.
// 1er appel : lance la collecte. Ensuite, évaluer DU_OUT() : { fait, total, echecs, raw }. Mettre à jour PATCH avant.
const PATCH = "16.24";
const SLUG = {"266":"aatrox","103":"ahri","84":"akali","166":"akshan","12":"alistar","799":"ambessa","32":"amumu","34":"anivia","1":"annie","523":"aphelios","22":"ashe","136":"aurelionsol","893":"aurora","268":"azir","432":"bard","200":"belveth","53":"blitzcrank","63":"brand","201":"braum","233":"briar","51":"caitlyn","164":"camille","69":"cassiopeia","31":"chogath","42":"corki","122":"darius","131":"diana","119":"draven","36":"drmundo","245":"ekko","60":"elise","28":"evelynn","81":"ezreal","9":"fiddlesticks","114":"fiora","105":"fizz","3":"galio","41":"gangplank","86":"garen","150":"gnar","79":"gragas","104":"graves","887":"gwen","120":"hecarim","74":"heimerdinger","910":"hwei","420":"illaoi","39":"irelia","427":"ivern","40":"janna","59":"jarvaniv","24":"jax","126":"jayce","202":"jhin","222":"jinx","145":"kaisa","429":"kalista","43":"karma","30":"karthus","38":"kassadin","55":"katarina","10":"kayle","141":"kayn","85":"kennen","121":"khazix","203":"kindred","240":"kled","96":"kogmaw","897":"ksante","7":"leblanc","64":"leesin","89":"leona","876":"lillia","127":"lissandra","805":"locke","236":"lucian","117":"lulu","99":"lux","54":"malphite","90":"malzahar","57":"maokai","11":"masteryi","800":"mel","902":"milio","21":"missfortune","62":"wukong","82":"mordekaiser","25":"morgana","950":"naafiri","267":"nami","75":"nasus","111":"nautilus","518":"neeko","76":"nidalee","895":"nilah","56":"nocturne","20":"nunu","2":"olaf","61":"orianna","516":"ornn","80":"pantheon","78":"poppy","555":"pyke","246":"qiyana","133":"quinn","497":"rakan","33":"rammus","421":"reksai","526":"rell","888":"renata","58":"renekton","107":"rengar","92":"riven","68":"rumble","13":"ryze","360":"samira","113":"sejuani","235":"senna","147":"seraphine","875":"sett","35":"shaco","98":"shen","102":"shyvana","27":"singed","14":"sion","15":"sivir","72":"skarner","901":"smolder","37":"sona","16":"soraka","50":"swain","517":"sylas","134":"syndra","223":"tahmkench","163":"taliyah","91":"talon","44":"taric","17":"teemo","412":"thresh","18":"tristana","48":"trundle","23":"tryndamere","4":"twistedfate","29":"twitch","77":"udyr","6":"urgot","110":"varus","67":"vayne","45":"veigar","161":"velkoz","711":"vex","254":"vi","234":"viego","112":"viktor","8":"vladimir","106":"volibear","19":"warwick","498":"xayah","101":"xerath","5":"xinzhao","157":"yasuo","777":"yone","83":"yorick","804":"yunara","350":"yuumi","904":"zaahen","154":"zac","238":"zed","221":"zeri","115":"ziggs","26":"zilean","142":"zoe","143":"zyra"};
window.DU = []; window.DU_KO = []; window.DU_N = 0;
const lireDuree = async (slug, lane) => {
  const h = await (await fetch(`/lol/${slug}/build/?lane=${lane}&tier=diamond_plus&patch=30`)).text(), m = h.match(/<script type="qwik\/json">([\s\S]*?)<\/script>/);
  const O = JSON.parse(m[1]).objs, D = v => { if (typeof v === "string") v = O[parseInt(v, 36)]; return v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, D(x)])) : v; };
  return D(O.find(o => o && typeof o === "object" && !Array.isArray(o) && "timeWin" in o));
};
window.DU_OUT = () => ({ fait: DU.length, total: DU_N, echecs: DU_KO, raw: DU.join("|") });
(async () => {
  const J = [];
  for (const l of ["top", "jungle", "middle", "bottom", "support"]) {
    const L = await (await fetch(`https://a1.lolalytics.com/mega/?v=1&tier=diamond_plus&queue=ranked&region=all&ep=list&patch=${PATCH}&lane=${l}`)).json();
    Object.entries(L.cid).filter(([, v]) => v.pr >= 0.5).forEach(([c]) => J.push([l, c]));
  }
  DU_N = J.length; let k = 0;
  await Promise.all(Array.from({ length: 4 }, async () => { while (k < J.length) { const [l, c] = J[k++]; try {
    const t = await lireDuree(SLUG[c], l), s = (o, a, b) => { let x = 0; for (let i = a; i <= b; i++) x += o[i] || 0; return x; }, wr = (a, b) => Math.round(1000 * s(t.timeWin, a, b) / s(t.time, a, b));
    DU.push([(l === "bottom" ? "A" : l[0].toUpperCase()) + c, wr(1, 3), wr(4, 5), wr(6, 7)].join(":"));
  } catch (e) { DU_KO.push(l + c); } } }));
})();
"lancé";
