// ---- Compos types (Bastien, 23/12) : un plan de jeu par game. Une aide à part : rien ici n'entre dans les notes ni les conseils (sinon notre historique compterait deux fois). Nos games et nos habitudes d'abord, puis les synergies solo Q ; les pros en garde-fou. Vérifiées et classées par `node tools/compos.js`.
// picks : titulaire puis remplaçants qui gardent le plan. B / R : rôles pris à chaque tour, en bleu et en rouge. ban : seul ban que la compo change, contre un champion qui détruit son carry ; les autres bans visent l'adversaire (Bastien, 23/12). carry : montré le plus tard possible. test = à travailler en scrim, postes qui testent un champion peu joué mais fort en ce moment : 2 ou 3 au plus, un remplaçant pour ceux qu'on nous bannit souvent, les autres ont déjà gagné ensemble chez nous (Bastien, 23/12). Montrée dans la Préparation seulement (proof et risk : tools/compos.js), jamais en draft ni dans le plan de game.
const COMPOS=[
{n:"Protéger Jinx",g:1,plan:"F",carry:"A",picks:{T:["Darius","K'Sante","Malphite"],J:["Wukong","Skarner","Nunu"],M:["Viktor","Annie","Ryze"],A:["Jinx","Zeri","Corki"],S:["Lulu","Milio","Braum"]},B:["S","JM","AT"],R:["JS","M","A","T"],ban:"Jarvan IV",why:"Lulu, Wukong et Viktor d'abord. Jinx attend : ne pas montrer le carry. Top en dernier, selon le leur.",
 duo:"Wukong + Lulu · Jinx + Lulu · Viktor + Jinx",how:"Wukong et le top tiennent devant. Lulu booste Wukong à l'engage, puis Jinx quand elle nettoie. Viktor contrôle la zone. Combattre de face, ne pas chasser."},
{n:"Engage",g:2,plan:"E",carry:"A",picks:{T:["Trundle","Garen","Darius"],J:["Jarvan IV","Nunu","Skarner"],M:["Anivia","Orianna","Ryze"],A:["Tristana","Corki","Zeri"],S:["Nautilus","Leona"]},B:["J","MS","AT"],R:["JS","A","M","T"],why:"Jarvan IV et Nautilus partent vite, ils sont bannis ou pris. Tristana ne se montre pas en premier. Top en dernier.",
 duo:"Jarvan IV + Nautilus · Jarvan IV + Tristana · Anivia + Nautilus",how:"Jarvan IV ou Nautilus engage, Tristana saute finir, le mur d'Anivia coupe la fuite, Trundle affaiblit leur tank. Prendre l'avance tôt."},
{n:"Teamfight",g:3,plan:"E",carry:"M",picks:{T:["Ornn","Malphite","Sion"],J:["Lee Sin","Skarner","Vi"],M:["Sylas","Annie","Orianna"],A:["Ezreal","Corki"],S:["Leona","Nautilus"]},B:["J","AS","MT"],R:["AS","J","T","M"],why:"Ezreal et Leona ensemble : notre plus gros duo. Sylas en dernier, quand leurs ults sont connus.",
 duo:"Ezreal + Leona · Lee Sin + Leona",how:"Ezreal use de loin, Leona ou l'ult d'Ornn engage, Lee Sin isole un carry, Sylas vole le meilleur ult. Grouper sur les objectifs."},
{n:"Top et jungle",test:"TJ",plan:"E",carry:"A",picks:{T:["Malphite"],J:["Nocturne","Sion"],M:["Annie"],A:["Tristana","Jinx"],S:["Lulu"]},B:["J", "MS", "AT"],R:["JS", "M", "A", "T"],why:"Top en dernier.",
 how:"Malphite engage avec Nocturne ou Sion, Annie suit avec son stun, Lulu protège Tristana qui finit.",proof:["Nocturne + Lulu : 58 % en pro (124 games)", "Nocturne + Annie : 58 % en pro (65 games)"],risk:""},
{n:"Mid et ADC",test:"MA",plan:"E",carry:"A",picks:{T:["Trundle"],J:["Jarvan IV"],M:["Twisted Fate","Swain"],A:["Zeri"],S:["Nautilus"]},B:["J", "MS", "AT"],R:["JS", "M", "A", "T"],why:"Jarvan IV et Nautilus partent vite. Zeri montrée tard, top en dernier.",
 how:"Jarvan IV ou Nautilus engage, Twisted Fate rejoint avec son ult, Zeri finit.",proof:[],risk:"Peu de protection pour Zeri. Pas de duo prouvé en pro."},
{n:"Top, jungle et support",test:"TJS",plan:"D",carry:"A",picks:{T:["Ambessa"],J:["Rammus"],M:["Annie"],A:["Tristana","Jinx"],S:["Seraphine"]},B:["S", "JM", "AT"],R:["JS", "M", "A", "T"],why:"Top en dernier.",
 how:"Rammus ou Ambessa entre, Annie et Seraphine suivent avec leurs ults, Tristana finit.",proof:["Ambessa + Seraphine : 60 % en pro (124 games)", "Annie + Seraphine : 57 % en pro (77 games)"],risk:"3 tests : à jouer après les deux autres. Ambessa + Tristana : 44 % en pro, sur 36 games."}];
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
  const pool=ROLES.map(r=>B.pool[r].filter(c=>!no.has(c)&&((B.one[c+"|"+r]||[0])[0]>=3||COMPOS.some(C=>!C.test&&C.picks[r].includes(c)))));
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
// Plan de jeu de la game (v4.4, affichage seul : jamais dans les notes) : quel côté jouer, qui sont les carries tôt et tard, puis des consignes qui nomment les champions
// Une lane penche à partir de 51,5 %, mesurée ou estimée : même seuil partout
const laneState=l=>l.wr>=51.5?1:l.wr<=48.5?-1:0;
// Montée en puissance d'un champion, de 0,5 à 4 : mesurée (winrate selon la durée), sinon l'échelle remplie à la main
const lateOf=(c,r)=>{ const g=lateGain(c,r); return g==null?CHAMPS[c].scaling:Math.max(0.5,Math.min(4,2+g/3)); };
const earlyOf=(c,r)=>{ const g=lateGain(c,r); return g==null?0.7*CHAMPS[c].early:Math.max(0.3,Math.min(2.4,1.4-g/6)); };
// Split-pusher d'une compo (top ou mid) : le split est son plan principal
const splitOf=L=>[L[0],L[2]].find(c=>{ const p=FAM2[c]&&FAM2[c].plan, s=p&&p.S||0; return s>=3||(s===2&&Object.keys(p).every(k=>k==="S"||p[k]<2)); })||null;
// Qui gagne quand la partie dure : écart moyen des deux compos. Moins de 2,5 points : on ne dit rien (environ 6 games sur 10)
function lateRead(us,th){ const R="TJMAS", f=L=>L.map((c,i)=>[c,lateGain(c,R[i])]).filter(x=>x[1]!=null), a=f(us), b=f(th), m=L=>L.reduce((t,x)=>t+x[1],0)/L.length, up=L=>L.filter(x=>x[1]>=2.5).sort((x,y)=>y[1]-x[1]).map(x=>x[0]), dn=L=>L.filter(x=>x[1]<=-2.5).sort((x,y)=>x[1]-y[1]).map(x=>x[0]);
  if(a.length<4||b.length<4) return null; const d=m(a)-m(b), top=L=>L.slice().sort((x,y)=>y[1]-x[1])[0]; return {d,who:d>0?[up(a),dn(b)]:[up(b),dn(a)],ours:top(a),theirs:top(b),st:Math.abs(d)>=2.5?Math.sign(d):0}; }
// Carry tôt : sa lane d'abord, puis son winrate dans les parties courtes et ses dégâts. Carry tard : sa montée en puissance et ses dégâts. Un support ne compte pas
function carriesOf(P,lanes,us){ const sg=us?1:-1, e=r=>{ const l=lanes.find(x=>x.role===(r==="A"?"B":r)); return l?sg*(l.wr-50)*(l.est?0.6:1):0; }, D=P.filter(p=>p.role&&p.role!=="S"&&CHAMPS[p.name]).map(p=>{ const c=CHAMPS[p.name], w=dmgOf(p.name,p.role).w; return {name:p.name,role:p.role,edge:e(p.role),early:e(p.role)+earlyOf(p.name,p.role)+1.5*w-(p.role==="J"?0.8:0),late:lateOf(p.name,p.role)+3.2*w-(p.role==="J"||p.role==="T"?1.2:0)}; });
  const best=k=>D.slice().sort((a,b)=>b[k]-a[k])[0]; return D.length?{early:best("early"),late:best("late")}:null; }
function gamePlan(ours,theirs,lanes){
  const by=(L,r)=>(L.find(p=>p.role===r&&!p.flex)||L.find(p=>p.role===r)||{}).name, us=["T","J","M","A","S"].map(r=>by(ours,r)), th=["T","J","M","A","S"].map(r=>by(theirs,r));
  if(ours.length<5||theirs.length<5||!us.every(Boolean)||!th.every(Boolean)) return null;
  const pu=compProfile(us).p, pt=compProfile(th).p, d=a=>pu[a]-pt[a], how=planRead(us).main, RT=planRead(th).main, [ut,uj,um,ua,up]=us, [tt,tj,tm,ta]=th, C=carriesOf(ours,lanes,true), K=carriesOf(theirs,lanes,false);
  if(compoAttr(us).plan.startsWith("Protéger")) C.late={name:ua,role:"A"}; // compo faite pour protéger l'ADC : c'est lui le carry de fin de partie
  const edge=r=>{ const l=lanes.find(x=>x.role===r); return l?(l.wr-50)*(l.est?0.6:1):0; }, st=r=>{ const l=lanes.find(x=>x.role===r); return l?laneState(l):0; }, fam=(L,k)=>L.filter(c=>FAM2[c]&&(FAM2[c].plan[k]||0)>=2), et=L=>L.slice(0,2).join(" et "), eng=L=>L.filter(c=>CHAMPS[c].engage>=3), v=(L,a,b)=>L.length>1?b:a;
  const sp=splitOf(us), es=splitOf(th), W1=x=>x.toFixed(1).replace(".",",")+" %";
  // Le côté : celui de notre carry de début de partie ; sinon la meilleure des deux lanes, un split-pusher au top départage. Aucun écart : on le dit
  const gap=edge("T")-edge("B")+(sp===ut?1:0), side=C.early.role==="T"&&edge("T")>=edge("B")-0.5?"T":C.early.role==="A"&&edge("B")>=edge("T")-0.5?"B":Math.abs(gap)<1||(gap>0&&st("T")<0)?null:gap>0?"T":"B", bot=`${ua} et ${up}`;
  const lw=r=>{ const l=lanes.find(x=>x.role===r); return l?String(l.wr).replace(".",",")+" %":""; }, sideWhy=side?st(side)>0?`${side==="T"?`${ut} est favorable`:`${bot} sont favorables`} (${lw(side)})`:side==="T"&&sp===ut?`${ut} prend les tours seul`:side===(C.early.role==="A"?"B":C.early.role)?`${C.early.name} est notre carry du début`:`${side==="T"?ut:bot} : notre meilleure side (${lw(side)})`:st("M")>0?`${um} est favorable (${lw("M")})`:"Top et bot se valent";
  const early=[], mid=[], late=[];
  // Early : pour qui joue le jungler, quel objectif (les larves ne passent d'abord que pour un split-pusher), quelle lane tient seule
  if(side==="B") early.push(`${uj} joue pour ${ua} : ganks bot${sp||es?"":", puis les premiers drakes"}.`); else if(side==="T") early.push(`${uj} joue pour ${ut} : ganks top.`); else if(st("M")>0) early.push(`${um} a le mid : bouger en premier avec ${uj}.`);
  const spLow=sp&&st(sp===ut?"T":"M")<0; if(sp) early.push(spLow?`${sp} tient sa lane sans aide, puis se rattrape sur les tours : larves avant les drakes.`:`Larves avant les drakes : ${sp} s'en sert pour prendre les tours.`); else if(es) early.push(`Ne pas donner les larves : ${es} prend les tours avec.`);
  if(side!=="T"&&st("T")<0&&sp!==ut) early.push(`${ut} tient sa lane seul contre ${tt} : ne pas l'aider à perte.`); else if(side!=="B"&&st("B")<0) early.push(`${bot} jouent sous tour : laisser le premier drake si besoin.`); else if(st("M")<0&&sp!==um) early.push(`${um} subit ${tm} : ${uj} passe au mid avant de partir en side.`);
  // Mid : d'abord notre plan (split, sinon la famille principale), puis la réponse au leur
  const uE=eng(us).filter(c=>c!==C.late.name&&c!==sp), tE=eng(th), soft=[ta,tm].find(c=>NODASH.has(c))||[ta,tm].find(c=>NODASH_SPEED.has(c)), prey=soft||K.late.name, mine=k=>fam(us,k).filter(c=>c!==sp), nd=NODASH.has(prey)?" (pas de dash)":"";
  if(sp){ mid.push(`${sp} pousse la side opposée à l'objectif. ${uE.length?`${et(uE)} ${v(uE,"engage","engagent")} seulement`:"Combattre seulement"} si 2 joueurs partent sur ${sp}.`); }
  else if(how==="D"&&mine("D").length>1) mid.push(`${et(mine("D"))} plongent ensemble sur ${prey}${nd}.`);
  else if(how==="P"&&mine("P").length) mid.push(`Vision d'abord, puis ${et(mine("P"))} ${v(mine("P"),"attrape","attrapent")} ${prey}${nd} avant l'objectif.`);
  else if(how==="K"&&mine("K").length) mid.push(`Arriver tôt sur l'objectif : ${et(mine("K"))} ${v(mine("K"),"use","usent")} avant le combat.`);
  else if(d("teamfight")<=-3) mid.push(`Leur compo est meilleure à 5 contre 5 : attraper ${prey}${nd} avant l'objectif.`);
  else if(uE.length) mid.push(`${et(uE)} ${v(uE,"engage","engagent")} sur ${prey}${nd}, ${C.late.name===uE[0]?ua:C.late.name} suit.`);
  const pl=us.filter(c=>c!==C.late.name&&c!==sp&&CHAMPS[c].peel>=2), dv=fam(th,"D"), pk=fam(th,"P"), po=fam(th,"K"); let prot=false;
  // Leur split-pusher : c'est un joueur avec TP qui répond, le top d'abord, puis le mid
  if(es) mid.push(`${es} poussera ${sp?"aussi":"seul"} : ${ut} répond en TP, sinon ${um} (si TP).${!sp&&uE.length?` Ou ${et(uE)} ${v(uE,"engage","engagent")} à 5 contre 4 quand il est loin.`:""}`);
  if(RT==="D"&&dv.length){ mid.push(`${et(dv)} ${v(dv,"plonge","plongent")} : ${pl.length?et(pl)+" "+v(pl,"reste","restent"):"rester groupés"} sur ${C.late.name}.`); prot=true; } else if(RT==="P"&&pk.length) mid.push(`${et(pk)} ${v(pk,"cherche","cherchent")} un joueur seul : ${sp?`${sp} pousse avec la vision posée`:"bouger à deux"}.`); else if(RT==="K"&&po.length) mid.push(`${et(po)} ${v(po,"use","usent")} de loin : ${uE.length&&!sp?et(uE)+" "+v(uE,"engage","engagent")+" tôt":"les contourner"}, pas de siège.`);
  if(sp&&mid.length<3) mid.unshift(`Le Héraut (15 min) peut aider ${sp} à ouvrir une side.`); // un plus, pas une priorité : il cède la place aux autres consignes
  // Late : notre façon de jouer, puis ce que disent les winrates selon la durée, puis la protection s'ils ont de quoi venir
  if(sp) late.push(`Éviter le 5 contre 5 : ${sp} pousse seul, Baron dès que 2 joueurs partent en side.`);
  const Z=lateRead(us,th), moins=L=>L.length?`${et(L)} ${v(L,"baisse","baissent")}`:"", plus=L=>L.length?`${et(L)} ${v(L,"monte","montent")}`:"";
  if(Z&&Z.st){ const w=[plus(Z.who[0]),moins(Z.who[1])].filter(Boolean).join(", "); late.push(Z.st>0?`La durée est pour nous : ${w}. Pas de combat forcé.`:`La durée est pour eux : ${w}. Baron et fin de game avant 35 min.`); }
  else if(Z&&Z.theirs[1]>=8) late.push(`${Z.theirs[0]} est leur champion de fin de partie (${W1(DUREE[Z.theirs[0]+"|"+"TJMAS"[th.indexOf(Z.theirs[0])]][2])} après 35 min).`); else if(Z&&Z.ours[1]>=8) late.push(`${Z.ours[0]} est notre champion de fin de partie (${W1(DUREE[Z.ours[0]+"|"+"TJMAS"[us.indexOf(Z.ours[0])]][2])} après 35 min).`);
  if(!prot&&tE.length&&pl.length) late.push(`${et(pl)} ${v(pl,"reste","restent")} sur ${C.late.name} quand ${et(tE)} ${v(tE,"engage","engagent")}.`);
  return {early,mid:mid.slice(0,3),late,how,us,split:sp,side:side||(st("M")>0?"M":null),sideWhy,carry:C,threat:K}; }
