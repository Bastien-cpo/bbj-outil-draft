// Compare deux versions du moteur sur toutes nos drafts : à chacun de nos picks, le n° 1 conseillé à chaque poste encore ouvert. La game jugée est retirée de l'historique.
// Usage : git worktree add /tmp/avant origin/main ; node tools/compare.js /tmp/avant [detail.json]
const fs=require("fs"), path=require("path");
const JOUE=`(()=>{ const res=[], H0=history, A0=ARCH, K=keysOf(H0.series), MO={A:"eq"};
 const S=[...H0.series.map(s=>({s,arch:false})),...A0.filter(s=>s.games.some(g=>g.draft)&&!s.games.every(g=>K.has(pickKey(g)))).map(s=>({s,arch:true}))];
 const norm=(g,arch)=>{ if(!arch) return g; const by={}; g.actions.forEach(a=>{if(a)by[a.name]=a.role}); return {...g,actions:g.draft.map((n,i)=>n?{name:n,role:STEPS[i][0]==="pick"?by[n]:undefined,flex:false}:null)}; };
 // Contribution de chaque source à la note, en points de x : équipe, pros, solo Q, compo
 const src=(c,r,ctx,y)=>{ const tw=y.parts.reduce((t,p)=>t+p[2],0)||1, o={eq:0,pro:0,sq:0,co:0}, w=proWeight(c,r)*proKnown(c,r), pa=proAdj(c,r), me=metaInfo(c,r).v, bi=blindInfo(cfg,c,r);
  y.parts.forEach(([l,v,p])=>{ const k=170*p/tw; if(l==="Affinité") o.eq+=k*v; else if(l==="Méta"){ o.pro+=k*w*(pa-0.5); o.sq+=k*(1-w)*(me-0.5); } else if(l==="Timing"||l==="1er pick pro"||l==="Duo") o.pro+=k*v; else if(l==="Synergie"||l==="Matchup") o.sq+=k*v; else if(l==="Blind"){ const pp=ctx.firstPick||ctx.redDuo?0:BL_WP*(bi.pos-0.5); o.pro+=k*pp; o.sq+=k*(v-pp); } else o.co+=k*v; });
  o.sq+=2.5*crossEdge(c,r,ctx.enemies).v+6*crossRisk(c,r,ctx).v; return o; };
 for(const {s,arch} of S){ const G=s.games.map(g=>g.draft||!arch?norm(g,arch):null);
  G.forEach((g,gi)=>{ if(!g) return; const id=s.date+" G"+(gi+1), key=pickKey(g), drop=L=>L.map(x=>({...x,games:x.games.filter(y=>pickKey(y)!==key)}));
   history={...H0,series:drop(H0.series)}; ARCH=drop(A0); prep={opponent:"",link:"",players:[],lineup:{...DEF_LINEUP,...s.lineup}}; refreshTeamFP();
   const L={locked:G.slice(0,gi).flatMap(x=>x?x.actions.filter((a,k)=>a&&STEPS[k][0]==="pick").map(a=>a.name):[]),games:G.slice(0,gi).filter(Boolean)}; let no=0;
   const fin=g.actions.every(Boolean)?analyzeFinal(cfg,{side:g.side,actions:g.actions},prep,prep.lineup).win:null;
   STEPS.forEach(([t,c],i)=>{ if(c!==g.side||!g.actions[i]) return; const d={side:g.side,actions:g.actions.map((a,k)=>k<i?a:null)};
    if(t==="ban"){ res.push({ban:1,id,opp:s.opponent,i,l:recommendBans(cfg,L,d,prep,prep.lineup,5).map(x=>x.name)}); return; }
    no++; const R=recommendPicks(cfg,L,d,prep.lineup,60), ctx=pickContext(d,prep.lineup,L); ctx.cfg=cfg;
    const P=k=>d.actions.map((a,j)=>a&&STEPS[j][0]==="pick"&&(STEPS[j][1]===g.side)===k?a.name+" "+a.role:0).filter(Boolean);
    for(const r in R){ const l=R[r].list.filter(y=>!y.offpool); if(!l.length) continue;
     const T=l.filter(y=>["S","A","B"].includes(y.tier)).map(y=>src(y.name,r,ctx,y));
     res.push({id,opp:s.opponent,side:g.side,no,i,r,fin,us:P(true),them:P(false),joue:g.actions[i].role===r?g.actions[i].name:null,src:T,
      l:l.map(y=>({n:y.name,s:y.score,x:+y.x.toFixed(1),t:y.tier,v:y.verdict,a:y.args,al:y.alert,b:y.botl,p:y.parts.map(q=>[q[0],+q[1].toFixed(2),+q[2].toFixed(1)])}))}); } }); }); }
 return JSON.stringify(res); })()`;
const joue=d=>JSON.parse(require(path.resolve(d,"tests/harnais.js"))().run(JOUE));
const A=joue(process.argv[2]), B=joue(path.join(__dirname,"..")), key=x=>[x.id,x.opp,x.i,x.r].join("|"), M=new Map(B.map(x=>[key(x),x]));
if(process.argv[3]) fs.writeFileSync(process.argv[3],JSON.stringify({A,B}));
const P=A.filter(x=>!x.ban).map(a=>({a,b:M.get(key(a))})), moy=L=>L.length?L.reduce((t,x)=>t+x,0)/L.length:0, med=L=>L.slice().sort((x,y)=>x-y)[L.length>>1];
const note=(o,n)=>(o.l.find(x=>x.n===n)||{}).s;
console.log("Poste : n° 1 changés / conseils · l'ancien n° 1 perd · le nouveau gagne · écart de note du n° 1 (moyen, max) · ancien n° 1 sorti du top 3");
for(const r of ["T","J","M","A","S","tout"]){ const L=P.filter(p=>r==="tout"||p.a.r===r), C=L.filter(p=>p.a.l[0].n!==p.b.l[0].n), dn=C.map(p=>note(p.b,p.a.l[0].n)-p.a.l[0].s), up=C.map(p=>p.b.l[0].s-(note(p.a,p.b.l[0].n)??0)), e=L.map(p=>Math.abs(p.b.l[0].s-p.a.l[0].s));
 console.log(`${r} : ${C.length}/${L.length} · ${moy(dn).toFixed(1)} · +${moy(up).toFixed(1)} · ${moy(e).toFixed(1)}, ${Math.max(...e)} · ${C.filter(p=>p.b.l.findIndex(x=>x.n===p.a.l[0].n)>2).length}`); }
const sd=L=>{ const m=moy(L); return moy(L.map(x=>Math.abs(x-m))); };
console.log("Balance (part de chaque source dans les écarts entre nos S, A et B d'un même poste) : équipe / pros / solo Q / compo");
for(const [n,f] of [["1er pick",x=>x.no===1],["Picks 2-3",x=>x.no===2||x.no===3],["Picks 4-5",x=>x.no>3]]) for(const [v,k] of [["avant","a"],["après","b"]]){ const o={eq:0,pro:0,sq:0,co:0}; P.map(p=>p[k]).filter(x=>f(x)&&x.src.length>1).forEach(x=>{ for(const s in o) o[s]+=sd(x.src.map(y=>y[s])); }); const T=Object.values(o).reduce((a,b)=>a+b,0); console.log(` ${n} ${v} : ${Object.values(o).map(x=>Math.round(100*x/T)+" %").join(" / ")}`); }
for(const n of [4,5]) console.log(`Pick ${n}, x médian du n° 1 / de tous : avant ${med(P.filter(p=>p.a.no===n).map(p=>p.a.l[0].x))} / ${med(P.filter(p=>p.a.no===n).flatMap(p=>p.a.l.map(x=>x.x)))} · après ${med(P.filter(p=>p.a.no===n).map(p=>p.b.l[0].x))} / ${med(P.filter(p=>p.a.no===n).flatMap(p=>p.b.l.map(x=>x.x)))}`);
const Q=A.filter(x=>x.ban), BB=new Map(B.filter(x=>x.ban).map(x=>[x.id+x.opp+x.i,x])); console.log(`Bans : 1er conseil changé ${Q.filter(q=>BB.get(q.id+q.opp+q.i).l[0]!==q.l[0]).length}/${Q.length}, top 5 (ensemble) ${Q.filter(q=>BB.get(q.id+q.opp+q.i).l.slice().sort().join()!==q.l.slice().sort().join()).length}`);
const F=[...new Map(P.filter(p=>p.a.fin!=null).map(p=>[p.a.id+p.a.opp,[p.a.fin,p.b.fin]])).values()]; console.log(`Pourcentage de fin : ${F.length} games, écart moyen ${moy(F.map(x=>Math.abs(x[0]-x[1]))).toFixed(1)}, max ${Math.max(...F.map(x=>Math.abs(x[0]-x[1])))}, moyenne ${moy(F.map(x=>x[0])).toFixed(1)} → ${moy(F.map(x=>x[1])).toFixed(1)}`);
const cnt=(k,re)=>P.filter(p=>re.test(p[k].l[0].a.join("|")+"|"+(p[k].l[0].al||""))).length; for(const [n,re] of [["Counter",/Counter /],["Synergie avec",/Synergie avec/],["Duo avéré avec",/Duo avéré avec/],["Sûr en blind",/Sûr en blind/],["Exceptionnel",/Exceptionnel/],["Risqué en blind",/Risqué en blind/]]) console.log(`« ${n} » sur le n° 1 : ${cnt("a",re)} → ${cnt("b",re)}`);
