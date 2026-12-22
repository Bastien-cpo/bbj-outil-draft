// Cas réels qui ont déjà mal marché (audit du 22/12/2026) : chacun doit rester corrigé. Ajouter ici tout nouveau bug reproduit, et les drafts d'exemple de Bastien.
const {run}=require("./harnais")(), E=[], ok=(t,v)=>{ if(!v) E.push(t); };
run(`var vide=()=>{ prep={opponent:"",link:"",players:[],lineup:{...DEF_LINEUP}}; live={series:{locked:[],games:[]},draft:{side:"B",actions:Array(20).fill(null)}}; ui.emptyScans=0; ui.edit=null; };
 var etat=(game,bb=[],rb=[],bp=[],rp=[],plus)=>{ const f=x=>[...x,...Array(5-x.length).fill(null)]; return {v:3,game,url:"https://drafter.lol/draft/x",blue:"BBJ",red:"Eux",bb:f(bb),rb:f(rb),bp:f(bp),rp:f(rp),...plus}; };
 var G1=()=>etat(1,["Ahri","Zed","Ashe"],["Jinx","Vi","Lux"],["Garen"],["Sett"]); var n=()=>live.draft.actions.filter(Boolean).length;`);
// Drafter
ok("outil ouvert en game 2 : le fearless incomplet doit être signalé",run(`vide(); applyDrafter(etat(2,["Ahri"])); missingGames()===1&&/Fearless incomplet/.test(missBanner())`));
ok("saut de la game 1 à la 3 : une game manquante signalée",run(`vide(); applyDrafter(G1()); applyDrafter(etat(3,["Poppy"])); missingGames()===1`));
ok("game 1 puis 2 : rien à signaler, champions verrouillés",run(`vide(); applyDrafter(G1()); applyDrafter(etat(2,["Poppy"])); missingGames()===0&&live.series.locked.join()==="Garen,Sett"`));
ok("game 6 refusée",run(`vide(); applyDrafter(etat(6,["Ahri"])); n()===0`));
ok("page Drafter illisible : la draft reste affichée",run(`vide(); applyDrafter(G1()); for(let i=0;i<20;i++) applyDrafter(etat(1,[],[],[],[],{ok:false})); n()===8`));
ok("lecture coupée puis revenue : flex manuel retrouvé",run(`vide(); applyDrafter(G1()); live.draft.actions[6].flex=true; for(let i=0;i<5;i++) applyDrafter(etat(1)); applyDrafter(G1()); n()===8&&live.draft.actions[6].flex===true`));
// Adversaire
const synd=g=>run(`vide(); enemyCandidates(cfg,live.series,{side:"B",actions:Array(20).fill(null)},{players:[{name:"X#1",role:"M",champs:[["Ahri",60,52,2],["Viktor",40,52,2],["Orianna",30,52,2]${g?`,["Syndra",${g},60,3]`:""}]}]},prep.lineup).find(r=>r.role==="M").list.find(y=>y.name==="Syndra").s`);
ok("1 à 4 games adverses comptent plus que 0, moins que 5",synd(0)<synd(1)&&synd(1)<synd(4)&&synd(4)<synd(5));
ok("un Nautilus support n'est pas une menace mid",run(`banPlan(cfg,{players:[{name:"X#1",role:"M",champs:[["Nautilus",200,55,3],["Ahri",20,50,2],["Viktor",10,50,2]]}]},DEF_LINEUP)[0].name!=="Nautilus"`));
ok("aucun ban justifié par un champion déjà interdit",run(`history.series.every(s=>s.games.every((g,gi)=>{ const locked=s.games.slice(0,gi).flatMap(x=>x.actions.filter((a,i)=>a&&STEPS[i][0]==="pick").map(a=>a.name)); prep={players:[],lineup:{...DEF_LINEUP}}; return recommendBans(cfg,{locked,games:[]},{side:"B",actions:Array(20).fill(null)},prep,prep.lineup,8).every(x=>x.why.every(w=>!/^Contre nos/.test(w)||!locked.some(n=>w.includes(n+" (")))); }))`));
// Historique
ok("rôles d'une partie importée = rôles du client LoL",run(`history.series.every(s=>s.games.every(g=>!g.stats||g.actions.every((a,i)=>!a||STEPS[i][0]!=="pick"||RIOT_KEY[String(g.stats[STEPS[i][1]===g.side?"us":"them"][a.role].c)]===a.name)))`));
ok("une publication n'efface pas une série locale récente pas encore importée",run(`(()=>{ const h=history, d=new Date().toLocaleDateString("fr-FR"); const loc={id:1,date:d,opponent:"Z",games:[{side:"B",actions:[{name:"Ahri"}]}]}; history={series:[loc,...h.series]}; const m=mergeHistory(h); const twice=mergeHistory({series:[{...loc,games:[{...loc.games[0],stats:{}}]},...h.series]}); history=h; return m.series.length===h.series.length+1&&twice.series.length===h.series.length+1; })()`));
ok("la revue reprend les conseils affichés le jour même",run(`(()=>{ const s=JSON.parse(JSON.stringify(history.series[2])), g=s.games[0], i=STEPS.findIndex(x=>x[0]==="pick"&&x[1]===g.side), a=g.actions[i]; g.log={[i]:{[a.role]:[["Teemo",99],[a.name,42]]}}; const p=draftReview(cfg,s,0,{players:[]}).picks[0]; return p.rank===2&&p.score===42&&p.top.name==="Teemo"; })()`));
ok("une partie présente dans l'archive et l'historique ne s'affiche qu'une fois",run(`(()=>{ const K=[...(history.series||[]),...archOnly()].flatMap(s=>s.games.map(pickKey)); return K.length>16&&new Set(K).size===K.length; })()`));
ok("fin de draft : les deux pourcentages font 100, des deux côtés",run(`["B","R"].every(sd=>{ const g=history.series.flatMap(s=>s.games).find(g=>g.side===sd); const h=finalHtml(g,"vg"), m=[...h.matchAll(/<b(?: class="r")?>(\\d+) %<\\/b>/g)].map(x=>+x[1]); return m.length===2&&m[0]+m[1]===100; })`));
const face=(c,jg)=>run(`(()=>{ vide(); live.draft.actions[6]={name:"Orianna",role:"M"}; live.draft.actions[7]={name:"${jg}",role:"J"}; return recommendPicks(cfg,live.series,live.draft,prep.lineup,40).A.list.find(y=>y.name==="${c}").score; })()`);
ok("ADC immobile (Jinx) : moins bonne contre Jarvan IV que contre Vi ; ADC à dash (Tristana) : l'inverse",face("Jinx","Jarvan IV")<face("Jinx","Vi")&&face("Tristana","Jarvan IV")>face("Tristana","Vi"));
ok("counter entre rôles : même écart vu des deux côtés",run(`Object.keys(CROSS).every(k=>{ const [a,r,b,q]=k.split("|"); return CROSS[k]===-CROSS[[b,q,a,r].join("|")]; })`));
if(E.length){ console.log("Cas : "+E.length+" échec(s)\n- "+E.join("\n- ")); process.exitCode=1; } else console.log("Cas : OK");
