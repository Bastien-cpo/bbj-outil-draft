// Rejoue nos drafts complètes : à chacun de nos picks, rang de notre choix dans les conseils de l'outil. La game jugée est retirée de l'historique.
// node tools/rejeu.js            résumé
// node tools/rejeu.js f.json     détail de chaque pick dans un fichier
const fs=require("fs"), {run}=require("../tests/harnais")();
const out=run(`(()=>{ const res=[];
 const H0=history, A0=ARCH, K=keysOf(H0.series);
 const S=[...H0.series.map(s=>({s,arch:false})),...A0.filter(s=>s.games.some(g=>g.draft)&&!s.games.every(g=>K.has(pickKey(g)))).map(s=>({s,arch:true}))];
 const norm=(g,arch)=>{ if(!arch) return g; const by={}; g.actions.forEach(a=>{if(a)by[a.name]=a.role}); return {...g,actions:g.draft.map((n,i)=>n?{name:n,role:STEPS[i][0]==="pick"?by[n]:undefined,flex:false}:null)}; };
 for(const {s,arch} of S){ const G=s.games.map(g=>g.draft||!arch?norm(g,arch):null);
  G.forEach((g,gi)=>{ if(!g) return; const id=s.date+" G"+(gi+1), key=pickKey(g);
   const drop=L=>L.map(x=>({...x,games:x.games.filter(y=>pickKey(y)!==key)}));
   history={...H0,series:drop(H0.series)}; ARCH=drop(A0); prep={opponent:"",link:"",players:[],lineup:{...DEF_LINEUP,...s.lineup}}; refreshTeamFP();
   const L={locked:G.slice(0,gi).flatMap(x=>x?x.actions.filter((a,k)=>a&&STEPS[k][0]==="pick").map(a=>a.name):[]),games:G.slice(0,gi).filter(Boolean)};
      const row={id,opp:s.opponent,type:s.type,side:g.side,result:g.result,lineup:s.lineup,actions:g.actions.map(a=>a&&[a.name,a.role]),picks:[],bans:[]};
   let no=0;
   STEPS.forEach(([t,c],i)=>{ if(c!==g.side||!g.actions[i]) return; const d={side:g.side,actions:g.actions.map((a,k)=>k<i?a:null)}, me=g.actions[i];
    if(t==="ban"){ const R=recommendBans(cfg,L,d,prep,prep.lineup,60).map(x=>x.name); row.bans.push({i,ban:me.name,rank:R.indexOf(me.name)+1,top:R.slice(0,5)}); return; }
    no++; const R=recommendPicks(cfg,L,d,prep.lineup,60); const mk=y=>({n:y.name,x:+y.x.toFixed(1),s:y.score,p:(y.parts||[]).map(q=>[q[0],+q[1].toFixed(2),+q[2].toFixed(1)])});
    const cc=pickContext(d,prep.lineup,L); cc.cfg=cfg; let m=null; try{m=scorePick(cfg,me.name,me.role,cc);}catch(e){}
    const roles={}; for(const r in R) roles[r]=R[r].list.filter(y=>!y.offpool).slice(0,6).map(mk);
    const all=Object.entries(R).flatMap(([r,v])=>v.list.filter(y=>!y.offpool).map(y=>({r,n:y.name,x:y.x}))).sort((a,b)=>b.x-a.x);
    const LR=(R[me.role]?R[me.role].list:[]).filter(y=>!y.offpool);
    row.picks.push({no,i,name:me.name,role:me.role,pid:prep.lineup[me.role],tier:tierFor(cfg,prep.lineup[me.role],me.role,me.name),rank:LR.findIndex(y=>y.name===me.name)+1,of:LR.length,rankAll:all.findIndex(y=>y.n===me.name&&y.r===me.role)+1,mine:m&&mk(m),top:LR[0]&&mk(LR[0]),best:all[0],roles,prio:Object.fromEntries(Object.entries(R).map(([r,v])=>[r,v.prio]))}); });
   res.push(row); }); }
 return JSON.stringify(res); })()`);
const J=JSON.parse(out), P=J.flatMap(g=>g.picks), pc=(L,k)=>Math.round(100*L.filter(p=>p.rank>=1&&p.rank<=k).length/L.length)+" %";
if(process.argv[2]) fs.writeFileSync(process.argv[2],out);
console.log(`${J.length} games, ${P.length} picks · top 1 ${pc(P,1)} · top 3 ${pc(P,3)} · top 5 ${pc(P,5)}`);
for(const r of "TJMAS"){ const L=P.filter(p=>p.role===r); console.log(`${r} : top 3 ${pc(L,3)}`); }
