// Notes de référence : montre exactement quelles notes un changement a fait bouger, et s'il touche nos conseils ou l'adversaire auto.
// node tests/notes.js        compare au dernier état accepté (tests/notes.json)
// node tests/notes.js --maj  accepte les nouvelles notes
const fs=require("fs"), F=__dirname+"/notes.json", {run}=require("./harnais")();
// Drafts réelles jouées par l'équipe (historique), arrêtées à chacun de nos picks : des situations qui comptent, avec le profil de l'équipe
const now=run(`(()=>{ const eq={}, adv={}, bans={}; history={series:history.series.slice(-5)}; /* les 5 plus anciennes : une série importée ensuite ne change pas la référence */ history.series.slice().reverse().forEach(s=>s.games.forEach((g,gi)=>{ if(!g.actions.every(Boolean)) return;
  prep={opponent:"",link:"",players:[],lineup:{...DEF_LINEUP,...s.lineup}}; refreshTeamFP(); const id=s.date+" G"+(gi+1), L={locked:s.games.slice(0,gi).flatMap(x=>x.actions.filter((a,k)=>a&&STEPS[k][0]==="pick").map(a=>a.name)),games:s.games.slice(0,gi)};
  STEPS.forEach(([t,c],i)=>{ if(t!=="pick"&&c!==g.side) return; const d={side:g.side,actions:g.actions.map((a,k)=>k<i?a:null)};
    if(t==="ban"){ bans[id+" "+STEPS[i][1]+(i+1)]=recommendBans(cfg,L,d,prep,prep.lineup,6).map(x=>x.name).join(", "); return; }
    if(c===g.side){ const R=recommendPicks(cfg,L,d,prep.lineup,5); for(const r in R) eq[id+" "+STEPS[i][1]+(i+1)+" "+r]=R[r].list.slice(0,5).map(x=>x.name+" "+x.score).join(", "); }
    else { live={series:L,draft:d,sideManual:1}; ui.simCfg={fam:false,plan:"D",lvl:"x",seed:1}; live.draft.side=g.side; const x=simEnemyChoice(); adv[id+" "+STEPS[i][1]+(i+1)]=x?x.name+" "+x.role:"-"; } }); }));
  return JSON.stringify({eq,adv,bans}); })()`);
if(process.argv.includes("--maj")){ fs.writeFileSync(F,JSON.stringify(JSON.parse(now),null,1)+"\n"); console.log("Notes : référence mise à jour"); process.exit(); }
const A=JSON.parse(fs.readFileSync(F,"utf8")), B=JSON.parse(now); let total=0;
for(const [k,nom] of [["eq","Nos picks conseillés"],["bans","Nos bans conseillés"],["adv","Adversaire auto"]]){ const ch=[...new Set([...Object.keys(A[k]),...Object.keys(B[k])])].filter(x=>A[k][x]!==B[k][x]); total+=ch.length;
  console.log(`${nom} : ${ch.length} ligne(s) changée(s) sur ${Object.keys(B[k]).length}`); ch.slice(0,process.env.TOUT?1e9:6).forEach(x=>console.log(`  ${x}\n    avant : ${A[k][x]||"-"}\n    après : ${B[k][x]||"-"}`)); }
if(total) console.log("Voulu ? Montrer ces lignes à Bastien puis : node tests/notes.js --maj (TOUT=1 pour tout voir)");
