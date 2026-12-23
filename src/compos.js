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
// Ce que vaut une compo contre leurs champions habituels : duel de lane + counters entre rôles, en points de winrate, pondéré par leurs games
function compoVs(cfg,C,P){ const I=ctrIndex(cfg); let tot=0; P.filter(p=>p.role).forEach(p=>{ const L=p.list.filter(x=>x.g>=5).slice(0,10), S=L.reduce((t,x)=>t+x.g,0)||1;
    L.forEach(x=>{ const v=ROLES.reduce((t,r)=>{ const c=C.picks[r][0]; if(r!==p.role) return t+crossVal(c,r,x.c,p.role); const w=laneWR(I,c,x.c,r); return t+(w==null?0:0.8*(w-50)); },0); tot+=v*x.g/S; }); });
  return tot; }
// Compo nettement mieux placée contre eux (1 point de winrate d'écart ou plus avec la suivante), sinon null
function compoBest(cfg,P){ if(!P.length) return null; const L=COMPOS.filter(C=>!C.test).map(C=>({C,t:compoVs(cfg,C,P)})).sort((a,b)=>b.t-a.t); return L[0].t-L[1].t>=1?L[0].C:null; }
// Picks surprise : peu ou pas joués en équipe, mais forts contre les champions habituels de leur laner. Un par rôle au plus
function surprisePicks(cfg,P,lineup){ const I=ctrIndex(cfg); return P.filter(p=>p.role).map(p=>{ const r=p.role, L=p.list.filter(x=>x.g>=5).slice(0,6), S=L.reduce((t,x)=>t+x.g,0); if(!S) return null;
    return CHAMP_NAMES.filter(c=>CHAMPS[c].roles.includes(r)&&!L.some(x=>x.c===c)).map(c=>{ const m=metaInfo(c,r), af=affinity(cfg,lineup[r],r,c); if((af.games||0)>1||tierFor(cfg,lineup[r],r,c)==="D"||(m.pres||0)<3||(m.wr||0)<49.5) return null;
      let v=0,k=0; const b=[]; L.forEach(x=>{ const w=laneWR(I,c,x.c,r); if(w==null) return; k+=x.g; v+=x.g*(w-50); if(w>=51.5) b.push(x.c); }); return k>=0.5*S&&b.length?{c,r,v:v/S,beats:b.slice(0,3),vs:p.name,games:af.games||0}:null; }).filter(Boolean).sort((a,b)=>b.v-a.v)[0]; }).filter(x=>x&&x.v>=1).sort((a,b)=>b.v-a.v).slice(0,3); }
// Usure fearless : part du champion principal et ce qui reste derrière
function poolWear(p){ const L=(p.list||[]).slice().sort((a,b)=>b.g-a.g), S=L.reduce((t,x)=>t+x.g,0); return S>=40&&L.length>1?{main:L[0],next:L[1],share:L[0].g/S}:null; }
// Le ban de la compo prend la place du moins utile des 3 premiers bans prévus contre eux ; null s'il y est déjà
function compoSwap(C,plan){ if(!C.ban) return null; const T=(plan||[]).slice(0,3).map(x=>x.name); return T.includes(C.ban)?null:{ban:C.ban,out:T.length===3?T[2]:null}; }
// Identité de la compo (plan lu dans les familles des 5 champions) et ses 2 forces les plus au-dessus de la moyenne, sans répéter le plan (affichage seulement)
const FORCE_FR={early:"Early",scaling:"Late",teamfight:"Teamfight",engage:"Engage",peel:"Protection",poke:"Poke"};
function compoAttr(L){ const R=planRead(L), a=FAM2[L[3]], s=FAM2[L[4]], prot=s&&(s.tool.r||0)>=2&&(R.main==="F"||(a&&(a.plan.F||0)>=2)), p=compProfile(L).p, no=prot?"peel":{E:"engage",K:"poke"}[R.main];
  return {plan:prot?"Protéger "+L[3]:FAMS[R.main].fr.replace(" / teamfight","").replace(" / siège",""), forces:AXES.filter(x=>x!==no).map(x=>[x,p[x]/(AXIS_AVG[x]*5)]).filter(x=>x[1]>=1.1).sort((x,y)=>y[1]-x[1]).slice(0,2).map(x=>FORCE_FR[x[0]])}; }
