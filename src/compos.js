// ---- Compos types (Bastien, 23/12) : un plan de jeu par game. Une aide à part : rien ici n'entre dans les notes ni les conseils (sinon notre historique compterait deux fois). Nos games et nos habitudes d'abord, puis les synergies solo Q ; les pros en garde-fou. Vérifiées et classées par `node tools/compos.js`.
// picks : titulaire puis remplaçants qui gardent le plan. B / R : rôles pris à chaque tour, en bleu et en rouge. ban : seul ban que la compo change, contre un champion qui détruit son carry ; les autres bans visent l'adversaire (Bastien, 23/12). carry : montré le plus tard possible. test = à travailler en scrim, jamais proposée en draft.
const COMPOS=[
{n:"Protéger Jinx",g:1,plan:"F",carry:"A",picks:{T:["Darius","K'Sante","Malphite"],J:["Wukong","Skarner","Nunu"],M:["Viktor","Annie","Ryze"],A:["Jinx","Zeri","Corki"],S:["Lulu","Milio","Braum"]},B:["S","JM","AT"],R:["JS","M","A","T"],ban:"Jarvan IV",why:"Lulu, Wukong et Viktor d'abord. Jinx attend : ne pas montrer le carry. Top en dernier, selon le leur.",
 duo:"Wukong + Lulu · Jinx + Lulu · Viktor + Jinx",how:"Wukong et le top tiennent devant. Lulu booste Wukong à l'engage, puis Jinx quand elle nettoie. Viktor contrôle la zone. Combattre de face, ne pas chasser."},
{n:"Engage",g:2,plan:"E",carry:"A",picks:{T:["Trundle","Garen","Darius"],J:["Jarvan IV","Nunu","Skarner"],M:["Anivia","Orianna","Ryze"],A:["Tristana","Corki","Zeri"],S:["Nautilus","Leona"]},B:["J","MS","AT"],R:["JS","A","M","T"],why:"Jarvan IV et Nautilus partent vite, ils sont bannis ou pris. Tristana ne se montre pas en premier. Top en dernier.",
 duo:"Jarvan IV + Nautilus · Jarvan IV + Tristana · Anivia + Nautilus",how:"Jarvan IV ou Nautilus engage, Tristana saute finir, le mur d'Anivia coupe la fuite, Trundle affaiblit leur tank. Prendre l'avance tôt."},
{n:"Teamfight",g:3,plan:"E",carry:"M",picks:{T:["Ornn","Malphite","Sion"],J:["Lee Sin","Skarner","Vi"],M:["Sylas","Annie","Orianna"],A:["Ezreal","Corki"],S:["Leona","Nautilus"]},B:["J","AS","MT"],R:["AS","J","T","M"],why:"Ezreal et Leona ensemble : notre plus gros duo. Sylas en dernier, quand leurs ults sont connus.",
 duo:"Ezreal + Leona · Lee Sin + Leona",how:"Ezreal use de loin, Leona ou l'ult d'Ornn engage, Lee Sin isole un carry, Sylas vole le meilleur ult. Grouper sur les objectifs."},
{n:"Ashe-Seraphine",test:true,plan:"P",carry:"A",picks:{T:["K'Sante"],J:["Xin Zhao"],M:["Annie"],A:["Ashe"],S:["Seraphine"]},B:["M","AS","JT"],R:["AS","J","T","M"],why:"Ashe et Seraphine toujours ensemble.",
 duo:"Ashe + Seraphine · Xin Zhao + Ashe",how:"Ashe et Seraphine attrapent de loin, Xin Zhao et Annie suivent. La base la plus jouée chez les pros cette année."}];
// ---- Bandeau de compos en draft (Bastien, 23/12) : compos vraiment jouées et gagnées, réparées selon les bans, les picks et le fearless. Score de synergie à part, jamais mélangé aux notes.
// Nos games : bilan par champion et joueur, bilan par duo, compos gagnées
let _cb=null; function compoBase(lineup){ const H=(history.series||[]).concat(archOnly()), k=JSON.stringify(lineup)+H.reduce((t,s)=>t+s.games.length,0)+JSON.stringify(cfg); if(_cb&&_cb.k===k) return _cb;
  const B=_cb={k,one:{},duo:{},wins:[],pair:{},ref:0}, inc=(o,x,w)=>{ const y=o[x]=o[x]||[0,0]; y[0]++; y[1]+=w; };
  H.forEach(s=>s.games.forEach(g=>{ if(g.result!=="W"&&g.result!=="L") return; const w=g.result==="W"?1:0, L={...DEF_LINEUP,...(s.lineup||{})}, us=teamPicks(g,g.side).filter(p=>p.role); if(us.length<5) return;
    us.forEach((p,i)=>{ if(L[p.role]===lineup[p.role]) inc(B.one,p.name+"|"+p.role,w); us.slice(i+1).forEach(q=>inc(B.duo,[p.name+"|"+p.role,q.name+"|"+q.role].sort().join("+"),w)); });
    if(w) B.wins.push({id:s.date+"|"+us.map(p=>p.name).sort().join(),date:s.date,c:ROLES.map(r=>(us.find(p=>p.role===r)||{}).name||null)}); }));
  B.pool=Object.fromEntries(ROLES.map(r=>[r,CHAMP_NAMES.filter(c=>["S","A","B"].includes(tierFor(cfg,lineup[r],r,c)))]));
  B.ref=Math.max(0,...B.wins.map(x=>compoVal(B,x.c))); return B; }
// Synergie d'un duo : solo Q Diamant+ (selon les rôles) + nos résultats ensemble + l'habitude de le jouer
function compoPair(B,a,ra,b,rb){ const k=[a+"|"+ra,b+"|"+rb].sort().join("+"); if(k in B.pair) return B.pair[k]; const s=synVal(cfg,a,ra,b,rb), o=B.duo[k];
  return B.pair[k]=Math.max(0.35,synRoleW(ra,rb))*(s?Math.max(-4,Math.min(4,s.v)):0)+(o?5*(o[1]-0.55*o[0])/(o[0]+2)+0.5*Math.min(4,o[0]):0); }
const compoOne=(B,c,r)=>{ const o=B.one[c+"|"+r]||[0,0]; return 25*((o[1]+3.6)/(o[0]+6)-0.6)+Math.log2(1+o[0])-(o[0]?0:2); };
// Synergie des 5 + aisance de chacun, moins les compos bancales (faiblesses, outil manquant, dégâts d'un seul type)
function compoVal(B,L){ let v=0, m=0, w=0; const n=L.filter(Boolean); L.forEach((c,i)=>{ if(!c) return; const r=ROLES[i], d=dmgOf(c,r); v+=compoOne(B,c,r); m+=d.m*d.w; w+=d.w; for(let j=i+1;j<5;j++) if(L[j]) v+=compoPair(B,c,r,L[j],ROLES[j]); });
  return v-3*compTags(n).weak.length-2*familyGaps(n).length-(m/w<0.25||m/w>0.7?4:0); }
const compoScore=(B,v)=>Math.round(Math.max(30,Math.min(95,95-(B.ref-v)*1.1)));
// Champions possibles à un rôle, du mieux au moins bien assorti aux quatre autres
function compoOpts(B,L,i,un){ const o=new Set(L.filter((c,k)=>c&&k!==i)); return B.pool[ROLES[i]].filter(c=>c!==L[i]&&!un.has(c)&&!o.has(c)).map(c=>{ const M=L.slice(); M[i]=c; return {c,v:compoVal(B,M)}; }).sort((a,b)=>b.v-a.v); }
// 7 compos au plus, tirées de nos victoires, la plus forte d'abord. Nos meilleurs champions peuvent revenir, dans 3 compos au plus ; deux compos ont au moins 2 champions différents. Seules restent les victoires qui contiennent tous nos picks ; sinon rien, le bandeau disparaît (Bastien, 23/12)
function compoIdeas(series,draft,lineup){ const B=compoBase(lineup), un=unavailable(series,draft), mine=teamPicks(draft,draft.side).filter(p=>p.role&&!p.flex), fix=ROLES.map(r=>(mine.find(p=>p.role===r)||{}).name||null);
  const names=teamPicks(draft,draft.side).map(p=>p.name), ideas=B.wins.filter(x=>names.every(n=>x.c.includes(n))&&fix.every((c,i)=>!c||c===x.c[i])).map(x=>{ const L=x.c.map((c,i)=>fix[i]||(c&&!un.has(c)&&!fix.includes(c)&&B.pool[ROLES[i]].includes(c)?c:null)), kept=L.filter((c,i)=>c&&c===x.c[i]).length;
      for(let k=0;k<2;k++) L.forEach((c,i)=>{ if(fix[i]||(c&&c===x.c[i])) return; const o=compoOpts(B,L,i,un)[0]; if(o&&(!c||o.v>compoVal(B,L))) L[i]=o.c; });
      return {id:x.id,date:x.date,L,kept,fix,from:x.c}; }).filter(x=>x.L.every(Boolean)).map(x=>({...x,v:compoVal(B,x.L)+1.5*x.kept}));
  const out=[], n={}; ideas.sort((a,b)=>b.v-a.v).forEach(x=>{ const free=x.L.filter((c,i)=>!fix[i]); if(out.length>=7||free.some(c=>(n[c]||0)>=3)||out.some(y=>free.filter(c=>!y.L.includes(c)).length<Math.min(2,free.length))) return; out.push(x); free.forEach(c=>n[c]=(n[c]||0)+1); });
  return out; }
// ---- Plan de game de l'onglet Préparation (v3.35, demande de Bastien) : nos synergies et nos habitudes d'abord, adaptées à leurs pools, à leurs manques et à notre côté. Jamais utilisé par les notes.
// Ce qu'un champion à nous vaut contre leurs joueurs : duel de lane (0,8) + counters entre rôles, en points de winrate, pondéré par leurs games
// Duel de lane avec sa fiabilité : w = winrate de l'outil, déjà ramené vers 50 % (250 games neutres), affiché ; f = plus prudent (600 games neutres), sert à trier et à filtrer ce qu'on propose de nous-mêmes
function laneFit(I,a,b,r){ const g=ctrGet(I,a,b,r), l=g?null:ctrGet(I,b,a,r); if(!g&&!l) return null; const w=g?g[2]:100-l[2], n=+(g||l)[3]||300; return {w,n,f:50+(w-50)*(n+250)/(n+600)}; }
function champVs(cfg,c,r,P){ const I=ctrIndex(cfg); let v=0; const beats=[]; P.forEach(p=>{ const L=p.list.filter(x=>x.g>=5).slice(0,10), S=L.reduce((t,x)=>t+x.g,0)||1; L.forEach(x=>{ if(x.c===c) return; let y; if(p.role===r){ const w=laneFit(I,c,x.c,r); y=w?0.8*(w.f-50):0; if(w&&w.f>=51) beats.push([x.c,w.w,x.g]); } else y=crossVal(c,r,x.c,p.role); v+=y*x.g/S; }); }); return {v,beats:beats.sort((a,b)=>b[2]-a[2])}; }
// Leurs manques : le pool de chacun (pondéré par ses games) comparé à la moyenne des champions joués à son poste
const WEAK_AX={peel:{t:"Peu de protection pour leurs carrys",use:"engage",how:"l'engage passe"},engage:{t:"Peu d'engage",use:"poke",how:"on peut poke et scaler sans risque"},early:{t:"Début de partie faible",use:"early",how:"prendre l'avance tôt"},scaling:{t:"Fin de partie faible",use:"scaling",how:"tenir, le temps joue pour nous"},teamfight:{t:"Teamfight faible",use:"teamfight",how:"grouper et forcer les combats"}};
const _axb={}; function axisBase(r){ if(_axb[r]) return _axb[r]; const L=CHAMP_NAMES.filter(c=>CHAMPS[c].roles.includes(r)).map(c=>[c,metaInfo(c,r).pres||0]), S=L.reduce((t,x)=>t+x[1],0)||1, o={}; Object.keys(WEAK_AX).forEach(k=>o[k]=L.reduce((t,[c,w])=>t+CHAMPS[c][k]*w,0)/S); return _axb[r]=o; }
function teamWeak(P){ const Q=P.filter(p=>p.role&&p.list.length); if(Q.length<4) return []; const T=Object.keys(WEAK_AX).map(k=>{ let a=0,b=0; const who=[]; Q.forEach(p=>{ const L=p.list.filter(x=>x.g>=5), S=L.reduce((t,x)=>t+x.g,0); if(!S) return; const v=L.reduce((t,x)=>t+CHAMPS[x.c][k]*x.g,0)/S, m=axisBase(p.role)[k]; a+=v; b+=m; who.push([p,m-v]); });
    return {k,ratio:b?a/b:1,who:who.sort((x,y)=>y[1]-x[1])[0][0],...WEAK_AX[k]}; }).filter(x=>x.ratio<=0.92);
  // Un support sans enchanteur laisse ses carrys sans protection, même si la moyenne de l'équipe est correcte (exemple de Bastien)
  const s=Q.find(p=>p.role==="S"); if(s&&!T.some(x=>x.k==="peel")&&playerWeak(s)==="Presque aucun enchanteur") T.push({k:"peel",ratio:0.9,who:s,...WEAK_AX.peel,t:"Presque aucun enchanteur"});
  return T.sort((a,b)=>a.ratio-b.ratio).slice(0,2); }
// Manque d'un joueur, en une ligne : seulement ce qui est net (50 games ou plus)
function playerWeak(p){ const L=(p.list||[]).filter(x=>x.g>=5), S=L.reduce((t,x)=>t+x.g,0); if(S<50) return null; const sh=f=>L.filter(x=>f(x.c)).reduce((t,x)=>t+x.g,0)/S, r=p.role;
  if(r==="S"){ const real=ENCHANTERS_PURE; if(sh(c=>real.has(c))<0.08) return "Presque aucun enchanteur"; if(sh(c=>CHAMPS[c].engage>=2)<0.1) return "Presque aucun engage"; }
  if((r==="T"||r==="J")&&sh(c=>CHAMPS[c].dmg==="TK")<0.08) return "Presque aucun tank";
  if(r==="A"&&sh(c=>NODASH.has(c))>=0.5) return `${Math.round(100*sh(c=>NODASH.has(c)))} % d'ADC sans dash : l'engage le punit`;
  if(r==="M"&&sh(c=>dmgOf(c,"M").m<0.4)<0.08) return "Que des mids AP";
  const n=L.filter(x=>x.g>=10).length; if(n<=4) return `Pool court : ${n} champions à 10 games ou plus`;
  const nx=L.slice(1,5).filter(x=>x.wr!=null); if(nx.length>=3&&nx.every(x=>x.wr<=50)) return `Sans ${L[0].c}, il perd plus qu'il ne gagne`; return null; }
const ENCHANTERS_PURE=new Set(["Janna","Karma","Nami","Lulu","Milio","Seraphine","Sona","Soraka","Yuumi","Renata Glasc","Senna","Zilean"]);
// Surprises (v3.36, règle de Bastien) : dans nos tier lists (S à C) ou joué en équipe, presque absent de la solo Q du joueur (moins de 20 games et de 5 %, donc ni attendu ni banni),
// et surtout utile : bat nettement (52 % ou plus une fois pondéré par les games) un champion que son adversaire direct joue vraiment et qu'on laisse ouvert
function surprisePicks(cfg,P,lineup,un){ const I=ctrIndex(cfg); return P.filter(p=>p.role&&lineup[p.role]).flatMap(p=>{ const r=p.role, pid=lineup[r], sq=OUR_SQ[pid]||{}, T=Object.values(sq).reduce((t,x)=>t+(x.g||0),0)||1, L=p.list.filter(x=>x.g>=10).slice(0,6), S=p.list.reduce((t,x)=>t+x.g,0)||1;
    return CHAMP_NAMES.filter(c=>!un.has(c)).map(c=>{ const t=tierFor(cfg,pid,r,c), a=affinity(cfg,pid,r,c), g=(sq[c]||{}).g||0; if(!(["S","A","B","C"].includes(t)||(a.games||0)>=1)||g>=20||g>=0.05*T) return null;
      const H=L.filter(x=>x.c!==c).map(x=>{ const w=laneFit(I,c,x.c,r); return w&&w.f>=52?[x.c,w.w,x.g/S,w.f]:null; }).filter(Boolean).sort((x,y)=>(y[3]-50)*y[2]-(x[3]-50)*x[2]); if(!H.length) return null;
      return {c,r,g:a.games||0,wr:a.wr,sq:g,vs:H,v:H.reduce((t,x)=>t+(x[3]-50)*x[2],0)}; }).filter(Boolean).sort((x,y)=>y.v-x.v).slice(0,2); }).sort((x,y)=>y.v-x.v).slice(0,4); }
// Ordre des picks selon le côté : montrer d'abord ce qui est sûr en blind ou très demandé, prendre les duos au même tour, garder le carry et les lanes à counter pour la fin
const PLAN_TURN={B:{size:[1,2,2],after:[5,3,1],before:[0,2,4],lab:["1er pick","Picks 2-3","Picks 4-5"]},R:{size:[2,1,1,1],after:[4,2,2,0],before:[1,3,3,5],lab:["Picks 1-2","Pick 3","Pick 4","Dernier pick"]}}, PLAN_LW={T:1.3,J:0.6,M:1.2,A:0.8,S:0.6};
const _spl={}; function planSplits(sd){ if(_spl[sd]) return _spl[sd]; const rec=(L,z)=>{ if(!z.length) return [[]]; const o=[]; const pick=(k,cur,i)=>{ if(!k){ rec(L.filter(x=>!cur.includes(x)),z.slice(1)).forEach(r=>o.push([cur,...r])); return; } for(let j=i;j<L.length;j++) pick(k-1,[...cur,L[j]],j+1); }; pick(z[0],[],0); return o; }; return _spl[sd]=rec(ROLES,PLAN_TURN[sd].size); }
function planOrder(cfg,B,L,sd){ const T=PLAN_TURN[sd], q=ROLES.map((r,i)=>{ const b=blindInfo(cfg,L[i],r).badge, p=PRO[L[i]]; return {risk:PLAN_LW[r]*(b==="C"?1.6:b==="B"?0.4:1)+(r==="A"?0.8:r==="T"?0.9:0),want:p?Math.min(1,(p.p+p.b)/450):0,b}; });
  let best=null; planSplits(sd).forEach(t=>{ let v=0; t.forEach((g,k)=>{ g.forEach(r=>{ const x=q[ROLES.indexOf(r)]; v-=x.risk*T.after[k]/5+2*x.want*T.before[k]/5; }); if(g.length===2) v+=0.25*Math.max(0,compoPair(B,L[ROLES.indexOf(g[0])],g[0],L[ROLES.indexOf(g[1])],g[1])); }); if(!best||v>best.v) best={v,t}; });
  return {...best,lab:T.lab,why:turnWhy(cfg,B,L,sd,best.t)}; }
// Une phrase par tour : la raison de l'ordre proposé, ou le risque de l'ordre choisi par Bastien
function turnWhy(cfg,B,L,sd,order){ const T=PLAN_TURN[sd], q=ROLES.map((r,i)=>{ const p=PRO[L[i]]; return {b:blindInfo(cfg,L[i],r).badge,want:p?Math.min(1,(p.p+p.b)/450):0}; });
  return order.map((g,k)=>{ const x=g.map(r=>q[ROLES.indexOf(r)]), n=g.map(r=>L[ROLES.indexOf(r)]), late=n.filter((c,i)=>T.before[k]>=3&&x[i].want>=0.8), open=n.filter((c,i)=>T.after[k]>=2&&x[i].b==="C"); if(open.length) return `${open.join(" et ")} montré tôt : ils peuvent le counter`; if(late.length) return `${late.join(" et ")} risque d'être pris ou banni avant`; const duo=g.length===2&&compoPair(B,n[0],g[0],n[1],g[1])>=1.5; return !T.after[k]?"counter possible, ils ne répondent plus":duo?"duo pris d'un coup":k===0&&x.every(y=>y.b!=="C")?(x.some(y=>y.want>=0.6)?"très demandé, sûr en blind":"peu de counters"):g.includes("A")&&k>=T.size.length-2?"carry montré tard":x.some(y=>y.want>=0.6)?"très demandé":"on voit d'abord leurs picks"; }); }
// Deux plans : le meilleur, et le meilleur avec un autre style. Chaque compo type est adaptée champion par champion ; garder ses titulaires rapporte un peu (choix de Bastien)
function gamePlans(cfg,P0,lineup,sd,un,bans){ const B=compoBase(lineup), P=P0.filter(p=>p.role).map(p=>({...p,list:p.list.filter(x=>!un.has(x.c)&&!bans.includes(x.c))})), W=teamWeak(P), no=new Set([...un,...bans]), vs={}, V=(c,r)=>vs[c+r]=vs[c+r]||champVs(cfg,c,r,P);
  const pool=ROLES.map(r=>B.pool[r].filter(c=>!no.has(c)&&((B.one[c+"|"+r]||[0])[0]>=3||COMPOS.some(C=>C.picks[r].includes(c)))));
  const val=(C,L)=>{ const pr=compProfile(L).p; return compoVal(B,L)+2*L.reduce((t,c,i)=>t+V(c,ROLES[i]).v,0)+W.reduce((t,w)=>t+(1-w.ratio)*20*(pr[w.use]/(AXIS_AVG[w.use]*5)-1),0)+planOrder(cfg,B,L,sd).v+1.5*L.filter((c,i)=>C.picks[ROLES[i]][0]===c).length-(planRead(L).main===C.plan?0:8); };
  return COMPOS.filter(C=>!C.test).map(C=>{ const L=[]; ROLES.forEach((r,i)=>{ L.push(C.picks[r].concat(pool[i]).find(c=>!no.has(c)&&!L.includes(c))||null); }); if(L.some(c=>!c)) return null; let v=val(C,L);
    for(let k=0;k<3;k++){ let up=false; ROLES.forEach((r,i)=>pool[i].forEach(c=>{ if(L.includes(c)) return; const M=L.slice(); M[i]=c; const y=val(C,M); if(y>v+0.01){ L[i]=c; v=y; up=true; } })); if(!up) break; }
    // Relit le plan avec d'autres champions : Bastien change un pick, tout suit
    const read=M=>({C,L:M,v:val(C,M),W,alt:ROLES.map((r,i)=>pool[i].filter(c=>!M.includes(c)).map(c=>{ const N=M.slice(); N[i]=c; return [c,val(C,N)]; }).sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>x[0])),order:planOrder(cfg,B,M,sd),whyOf:o=>turnWhy(cfg,B,M,sd,o),vs:M.map((c,i)=>V(c,ROLES[i])),syn:compoScore(B,compoVal(B,M)),edge:M.reduce((t,c,i)=>t+V(c,ROLES[i]).v,0),changed:ROLES.map((r,i)=>C.picks[r][0]!==M[i]),read});
    return read(L); }).filter(Boolean).sort((a,b)=>b.v-a.v).filter((x,i,A)=>!i||x.L.filter(c=>!A[0].L.includes(c)).length>=2).slice(0,2); }
// Pourquoi chaque champion : les 2 raisons les plus parlantes
function planWhy(cfg,G,lineup,i){ const r=ROLES[i], c=G.L[i], B=compoBase(lineup), a=affinity(cfg,lineup[r],r,c), out=[], w=G.W.find(x=>CHAMPS[c][x.use]>=3);
  const b=G.vs[i].beats.slice(0,2); if(b.length) out.push("Bat "+b.map(x=>`${x[0]} (${String(Math.round(x[1]*10)/10).replace(".",",")}\u00a0%)`).join(", "));
  if(w) out.push({engage:"Engage, ils protègent peu",poke:"Poke, ils engagent peu",early:"Fort tôt, eux non",scaling:"Fort tard, eux non",teamfight:"Teamfight, eux non"}[w.use]);
  if(a.games>=3) out.push(`${a.games} games en équipe, ${a.wr} %`);
  const d=G.L.map((x,j)=>j===i?null:[x,compoPair(B,c,r,x,ROLES[j])]).filter(Boolean).sort((a,b)=>b[1]-a[1])[0]; if(d&&d[1]>=1.5) out.push("Duo avec "+d[0]);
  return out.slice(0,3); }
const PLAN_HOW={F:L=>`Combattre de face, protéger ${L[3]}, ne pas chasser.`,E:L=>`${[L[1],L[4],L[0]].filter(c=>CHAMPS[c].engage>=2).slice(0,2).join(" ou ")||L[1]} engage, ${L[3]} finit. Grouper sur les objectifs.`,D:()=>"Plonger leurs carrys ensemble, tôt.",K:()=>"User de loin avant chaque objectif.",P:()=>"Attraper une cible, puis prendre l'objectif.",S:L=>`${L[0]} pousse seul, les autres tiennent.`};
// Usure fearless : part du champion principal et ce qui reste derrière
function poolWear(p){ const L=(p.list||[]).slice().sort((a,b)=>b.g-a.g), S=L.reduce((t,x)=>t+x.g,0); return S>=40&&L.length>1?{main:L[0],next:L[1],share:L[0].g/S}:null; }
// Le ban de la compo prend la place du moins utile des 3 premiers bans prévus contre eux ; null s'il y est déjà
function compoSwap(C,plan){ if(!C.ban) return null; const T=(plan||[]).slice(0,3).map(x=>x.name); return T.includes(C.ban)?null:{ban:C.ban,out:T.length===3?T[2]:null}; }
// Identité de la compo (plan lu dans les familles des 5 champions) et ses 2 forces les plus au-dessus de la moyenne, sans répéter le plan (affichage seulement)
const FORCE_FR={early:"Early",scaling:"Late",teamfight:"Teamfight",engage:"Engage",peel:"Protection",poke:"Poke"};
function compoAttr(L){ const R=planRead(L), a=FAM2[L[3]], s=FAM2[L[4]], prot=s&&(s.tool.r||0)>=2&&(R.main==="F"||(a&&(a.plan.F||0)>=2)), p=compProfile(L).p, no=prot?"peel":{E:"engage",K:"poke"}[R.main];
  return {plan:prot?"Protéger "+L[3]:FAMS[R.main].fr.replace(" / teamfight","").replace(" / siège",""), forces:AXES.filter(x=>x!==no).map(x=>[x,p[x]/(AXIS_AVG[x]*5)]).filter(x=>x[1]>=1.1).sort((x,y)=>y[1]-x[1]).slice(0,2).map(x=>FORCE_FR[x[0]])}; }
// Plan de jeu de la game (v4.2, affichage seul : jamais dans les notes), pour l'équipe, une fois les 10 picks faits : comment on gagne, puis au plus 3 consignes par phase, avec le nom des champions.
// Seuils des lanes : 51,5 % et 48,5 % (53,5 et 46,5 si estimé). À 55 %, l'ancien seuil, aucune lane de nos 88 games ne donnait de conseil.
const laneState=l=>{ const t=l.est?3.5:1.5, d=l.wr-50; return d>=t?1:d<=-t?-1:0; };
function gamePlan(ours,theirs,lanes){
  const early=[], mid=[], late=[], by=(L,r)=>(L.find(p=>p.role===r&&!p.flex)||L.find(p=>p.role===r)||{}).name, nm=L=>L.map(p=>p.name);
  if(ours.length<5||theirs.length<5) return {early,mid,late,duels:[]};
  const U=nm(ours), T=nm(theirs), pu=compProfile(U).p, pt=compProfile(T).p, d=a=>pu[a]-pt[a], RU=planRead(U).main, RT=planRead(T).main;
  const L=r=>lanes.find(l=>l.role===r), st=r=>L(r)?laneState(L(r)):0, uj=by(ours,"J"), tj=by(theirs,"J"), dmg=P=>(P.filter(p=>p.role==="A"||p.role==="M").sort((a,b)=>dmgOf(b.name,b.role).w-dmgOf(a.name,a.role).w)[0]||P[0]).name; // le carry : mid ou ADC
  const at=compoAttr(["T","J","M","A","S"].map(r=>by(ours,r)||U[0])).plan, carry=at.startsWith("Protéger")?by(ours,"A"):dmg(ours), threat=dmg(theirs), tEng=theirs.filter(p=>CHAMPS[p.name].engage>=3).map(p=>p.name), uEng=ours.filter(p=>CHAMPS[p.name].engage>=3).map(p=>p.name), uPeel=ours.filter(p=>p.name!==carry&&CHAMPS[p.name].peel>=2).map(p=>p.name), et=x=>x.slice(0,2).join(" et ");
  // Early : où jouer, quelle lane couvrir, qui est maître du tempo
  if(st("B")>0&&st("T")>0) early.push("Bot et top favorables : jouer les drakes et les larves.");
  else if(st("B")>0) early.push(`Bot favorable : ${uj} joue bas, prendre les premiers drakes.`);
  else if(st("T")>0) early.push(`Top favorable : ${uj} joue haut, prendre les larves${st("B")<0?" et céder le 1er drake":""}.`);
  else if(st("M")>0) early.push(`Mid favorable : ${by(ours,"M")} pousse et bouge en premier avec ${uj}.`);
  if(st("B")<0&&st("T")<=0) early.push("Bot difficile : jouer sous tour, ne pas forcer le 1er drake.");
  if(st("M")<0) early.push(`Mid difficile : ${uj} garde un œil sur ${by(ours,"M")}.`);
  else if(st("T")<0) early.push(`Top difficile : ${by(ours,"T")} joue prudent, chercher l'avantage de l'autre côté.`);
  const je=CHAMPS[uj]&&CHAMPS[tj]?CHAMPS[uj].early-CHAMPS[tj].early:0;
  if(d("early")>=3) early.push("On est plus forts tôt : chercher les combats avant 14 min.");
  else if(d("early")<=-3) early.push("Ils sont plus forts tôt : pas de combat à égalité, échanger de l'autre côté de la carte.");
  else if(st("J")>0||je>=1&&st("J")>=0) early.push(`${uj} domine ${tj} au début : disputer la rivière.`);
  else if(st("J")<0||je<=-1) early.push(`${tj} domine ${uj} au début : warder nos entrées de jungle.`);
  if(!early.length) early.push("Lanes équilibrées : farm propre, le premier gank réussi décide.");
  // Mid : quel combat chercher, comment répondre à leur plan
  if(d("teamfight")>=3) mid.push("Notre 5 contre 5 est meilleur : se grouper sur chaque drake.");
  else if(d("teamfight")<=-3) mid.push("Leur 5 contre 5 est meilleur : attraper une cible avant, ou jouer les side lanes.");
  else if(uEng.length) mid.push(`${et(uEng)} ${uEng.length>1?"lancent":"lance"} le combat, être groupés avant le drake.`);
  const A={E:()=>`${tEng.length?et(tEng):"Ils"} ${tEng.length===1?"veut":"veulent"} engager : rester écartés, garder nos sorts de contrôle.`,P:()=>"Ils attrapent les joueurs isolés : personne seul dans le noir.",D:()=>`Ils plongent ${carry} : rester autour de lui.`,
    K:()=>"Ils usent de loin : engager vite ou contourner, pas de siège.",F:()=>`Ils protègent ${threat} : contourner leur frontline.`,S:()=>`${by(theirs,"T")} pousse seul : un seul de nous répond.`};
  if(A[RT]) mid.push(A[RT]());
  // Late : à qui profite le temps, qui protéger, qui tuer
  late.push(d("scaling")>=3?"Le temps joue pour nous : pas de risque inutile, viser l'âme.":d("scaling")<=-3?"Ils sont plus forts tard : finir avant 30 min, Baron dès un combat gagné.":"Aucun camp n'est avantagé tard : le premier combat gagné donne le Baron.");
  late.push(`Protéger ${carry}${uPeel.length?` avec ${et(uPeel)}`:""}, tuer ${threat} en premier.`);
  // Duels entre rôles différents : qui viser, de qui se méfier
  const duels=[]; ours.forEach(o=>theirs.forEach(t=>{ if(!o.role||!t.role||o.role===t.role||o.flex||t.flex) return; const v=(crossVal(o.name,o.role,t.name,t.role)-crossVal(t.name,t.role,o.name,o.role))/2; if(Math.abs(v)>=1) duels.push({a:o.name,b:t.name,v}); }));
  return {early:early.slice(0,3),mid,late,how:RU,us:["T","J","M","A","S"].map(r=>by(ours,r)),duels:duels.sort((x,y)=>Math.abs(y.v)-Math.abs(x.v))}; }
