// ---------- Onglet Historique (v4.1) et bilan de la préparation après une série ----------
// Toutes nos séries : celles de l'outil, puis l'archive Parthénon (juin → novembre)
const histAll=()=>(history.series||[]).concat(archOnly());
// Archive : la vraie draft (ordre et bans) quand Drafter l'a gardée. Affichage seul, les notes lisent `actions`
const hDraft=g=>g.draft?{...g,actions:g.draft.map((n,k)=>!n?null:STEPS[k][0]==="ban"?{name:n}:g.actions.find(a=>a&&a.name===n)||null)}:g;
// Avant l'outil, scrim ou compétition n'était pas noté : pas de type plutôt qu'un type faux
const hType=s=>s.arch?"":s.type||"Scrim";
const hPicks=(g,us)=>(g.actions||[]).map((a,k)=>({a,k})).filter(x=>x.a&&x.a.name&&STEPS[x.k][0]==="pick"&&(STEPS[x.k][1]===g.side)===us).map(x=>x.a).sort((a,b)=>ROLES.indexOf(a.role)-ROLES.indexOf(b.role));
const hBans=(g,us,ph)=>(hDraft(g).actions||[]).filter((a,k)=>a&&a.name&&STEPS[k][0]==="ban"&&(STEPS[k][1]===g.side)===us&&(!ph||(k<6)===(ph===1))).map(a=>a.name);
// Or à 15 min et premiers objectifs, lus dans la timeline
function hEarly(g){ const T=g.stats&&g.stats.tl; if(!T||!T.g||!T.p) return null; const at=(a,m)=>a.length>m?a[m]:null; let d=0, ok=true;
  T.p.forEach(([sd],i)=>{ const v=at(T.g[i]||[],15); if(v==null) ok=false; else d+=sd===0?v:-v; });
  const F=ty=>{ const e=(T.ev||[]).find(x=>x[1]===ty); return e?e[2]===0:null; }; return {gd15:ok?d:null,K:F("K"),D:F("D"),T:F("T"),B:F("B")}; }

// --- Bilan de la préparation : leurs picks étaient-ils annoncés par leurs profils, nos bans visaient-ils leurs pools ? ---
// Le profil gardé avec la série tient en une chaîne par poste, sans pseudo : le dépôt est public
const packProf=P=>{ const o={}; P.forEach(p=>{ if(p.role) o[p.role]=(p.all||p.list).filter(x=>x.g>=2).slice(0,20).map(x=>`${x.c}:${x.g}:${x.wr==null?"":x.wr}${x.kda==null?"":":"+x.kda}`).join("|"); }); return o; };
// Rang, pic et bilan du joueur, gardés avec la série pour pouvoir le réaffronter à l'entraînement
const packRank=L=>Object.fromEntries((L||[]).filter(p=>p.role&&(p.rank||p.peak||p.w!=null)).map(p=>[p.role,[p.rank||"",p.peak||"",p.w??"",p.l??""].join("|")]));
const readProf=o=>{ const R={}; ROLES.forEach(r=>{ R[r]=String((o||{})[r]||"").split("|").filter(Boolean).map(t=>{ const [c,g,w,k]=t.split(":"); return {c:findChamp(c)||c,g:+g,wr:w===""||w==null?null:+w,kda:k?+k:null}; }); }); return R; };
// Reconnaître un joueur déjà affronté : seule l'empreinte du pseudo est gardée, le dépôt est public. Sans les espaces ni les majuscules, sinon le même joueur donne deux empreintes
const nameId=n=>{ let a=0xdeadbeef, b=0x41c6ce57; for(const ch of "bbj|"+String(n||"").toLowerCase().replace(/\s+/g,"")){ const c=ch.codePointAt(0); a=Math.imul(a^c,2654435761); b=Math.imul(b^c,1597334677); } return ((a>>>0).toString(36)+(b>>>0).toString(36)); };
const packIds=P=>Object.fromEntries(P.filter(p=>p.role&&p.name).map(p=>[p.role,nameId(p.name)]));
function seenBefore(name){ const id=nameId(name); return (history.series||[]).flatMap((s,si)=>{ const r=Object.entries((s.scouting||{}).ids||{}).find(([,v])=>v===id); if(!r) return [];
  return [{si,date:s.date,opp:s.opponent,r:r[0],games:s.games.map((g,i)=>({n:i+1,a:hPicks(g,false).find(a=>a.role===r[0]),win:g.result==="W"})).filter(x=>x.a),pool:readProf(s.scouting.prof)[r[0]].slice(0,5)}]; }); }
const seenHtml=name=>{ const S=seenBefore(name).filter(s=>s.games.length); return S.length?`<div class="fjseen"><span>Déjà affronté</span>${S.map(s=>`<b>${esc(s.date.slice(0,5))}</b>${s.games.map(x=>`<button data-act="seengame" data-s="${s.si}" data-g="${x.n-1}" title="Voir la partie dans l'Historique">${av(x.a.name,"sm")}<u class="${x.win?"good":"bad"}">${x.win?"V":"D"}</u></button>`).join("")}`).join("")}</div>`:""; };
const TOP_POOL=5; // « annoncé » = parmi ses 5 champions les plus joués encore disponibles
function prepReview(s){ const sc=s.scouting||{}; if(!sc.prof) return null; const R=readProf(sc.prof), lk=new Set(), picks=[], bans=[], open=[];
  (s.games||[]).forEach((g,gi)=>{ const all=[...hBans(g,true),...hBans(g,false)], th=hPicks(g,false), us=hPicks(g,true); if(!th.length) return;
    th.forEach(a=>{ const L=R[a.role]||[]; if(!L.length) return; const free=L.filter(x=>!lk.has(x.c)&&(x.c===a.name||!all.includes(x.c))), k=free.findIndex(x=>x.c===a.name), x=free[k]; picks.push({g:gi,c:a.name,r:a.role,k:k<0?null:k+1,n:x?x.g:0,ok:k>=0&&k<TOP_POOL,win:g.result==="W"}); });
    hBans(g,true).forEach(c=>{ let best=null; ROLES.forEach(r=>{ const L=R[r].filter(x=>!lk.has(x.c)||x.c===c), k=L.findIndex(x=>x.c===c); if(k>=0&&(!best||k<best.k-1)) best={r,k:k+1,n:L[k].g}; }); bans.push({g:gi,c,r:best&&best.r,k:best&&best.k,n:best?best.n:0,ok:!!best&&best.k<=TOP_POOL}); });
    // Leur main de chaque poste, laissé ouvert et vraiment pris
    ROLES.forEach(r=>{ const m=R[r].find(x=>!lk.has(x.c)); if(m&&th.some(a=>a.name===m.c)) open.push({g:gi,c:m.c,r,win:g.result==="W"}); });
    [...th,...us].forEach(a=>lk.add(a.name)); });
  if(!picks.length) return null; const n=L=>L.filter(x=>x.ok).length;
  return {picks,bans,open,pk:[n(picks),picks.length],bn:[n(bans),bans.length],plan:sc.bans&&sc.bans.length?[sc.bans.filter(c=>bans.some(b=>b.c===c)).length,sc.bans.length]:null}; }
function prepReviewHtml(s){ const v=prepReview(s); if(!v) return ""; const miss=v.picks.filter(x=>!x.ok), off=v.bans.filter(x=>!x.ok), ch=(x,t)=>`<span class="hbc" title="${esc(t)}">${av(x.c,"sm")}<i>G${x.g+1}</i></span>`, pc=x=>Math.round(100*x[0]/x[1]);
  const num=(x,t,h)=>`<div class="hbn" title="${esc(h)}"><b class="${pc(x)>=70?"good":pc(x)<50?"bad":""}">${x[0]}<small>/${x[1]}</small></b><span>${t}</span></div>`;
  const uniq=L=>L.filter((x,i)=>L.findIndex(y=>y.c===x.c)===i);
  return `<div class="hbil"><h4>Bilan de la prépa${s.scouting.late?` <small class="muted">profils relevés après coup, le ${esc(s.scouting.late)}</small>`:""}</h4><div class="hbs">${num(v.pk,"picks annoncés","Leurs picks qui étaient parmi les 5 champions les plus joués encore disponibles de ce joueur")}${num(v.bn,"bans dans leurs pools","Nos bans qui touchaient un des 5 champions les plus joués d'un de leurs joueurs")}${v.plan?num(v.plan,"bans préparés joués","Bans choisis dans la Préparation et vraiment joués"):""}</div>
    ${miss.length?`<p><span>Pas annoncés</span>${miss.map(x=>ch(x,`${x.c} ${ROLE_NAMES[x.r]}, game ${x.g+1} : ${x.n?`${x.n} games en solo Q, ${x.k}e de son pool`:"absent de son pool"}`)).join("")}</p>`:""}
    ${v.open.length?`<p><span>Leur main laissé ouvert et pris</span>${v.open.map(x=>`<span class="hbc ${x.win?"w":"l"}" title="${esc(`${x.c} ${ROLE_NAMES[x.r]}, game ${x.g+1} ${x.win?"gagnée":"perdue"}`)}">${av(x.c,"sm")}<i>G${x.g+1}</i></span>`).join("")}</p>`:""}
    ${off.length?`<p><span>Bans hors de leurs pools</span>${uniq(off).map(x=>ch(x,`${x.c} : ${x.n?`${x.n} games en solo Q, ${x.k}e de son pool`:"personne ne le joue chez eux"}. Peut rester un bon ban contre notre compo.`)).join("")}</p>`:""}</div>`; }

// --- Chiffres de l'onglet ---
const hKeep=(s,g)=>{ const f=ui.hf||{}; return g.result&&(!f.type||hType(s)===f.type)&&(!f.c||hPicks(g,f.us).some(a=>a.name===f.c&&(!f.r||a.role===f.r))); };
function histStats(f){ return memo("hist"+JSON.stringify([f,(history.series||[]).length,(ARCH||[]).length]),()=>{ const G=[]; histAll().forEach(s=>{ if(s.demo) return; const lk=new Set(); (s.games||[]).forEach((g,i)=>{ if(g.result&&(!f.type||hType(s)===f.type)) G.push({s,g,i,w:g.result==="W",lk:new Set(lk)}); [true,false].forEach(u=>hPicks(g,u).forEach(a=>lk.add(a.name))); }); });
  const wl=L=>({n:L.length,w:L.filter(x=>x.w).length}), role={}, vs={}; ROLES.forEach(r=>role[r]={});
  G.forEach(x=>{ hPicks(x.g,true).forEach(a=>{ if(!a.role) return; const o=role[a.role][a.name]=role[a.role][a.name]||{n:0,w:0}; o.n++; o.w+=x.w; }); hPicks(x.g,false).forEach(a=>{ const o=vs[a.name]=vs[a.name]||{n:0,w:0}; o.n++; o.w+=x.w; }); });
  // Leurs bans par phase ; la part se compte sur les games où le champion n'était pas déjà grillé en fearless
  const BG=G.filter(x=>hBans(x.g,false).length), bans=ph=>{ const o={}; BG.forEach(x=>hBans(x.g,false,ph).forEach(c=>o[c]=(o[c]||0)+1)); return Object.entries(o).map(([c,n])=>({c,n,of:BG.filter(x=>!x.lk.has(c)).length})).sort((a,b)=>b.n-a.n||b.n/b.of-a.n/a.of); };
  const E=G.map(x=>({w:x.w,e:hEarly(x.g)})).filter(x=>x.e), g15=E.filter(x=>x.e.gd15!=null), first=k=>[true,false].map(v=>wl(E.filter(x=>x.e[k]===v)));
  const srt=o=>Object.entries(o).map(([c,x])=>({c,...x}));
  return {all:wl(G),form:G.slice(0,20).reverse(),blue:wl(G.filter(x=>x.g.side==="B")),red:wl(G.filter(x=>x.g.side==="R")),
    ahead:wl(g15.filter(x=>x.e.gd15>=1000)),even:wl(g15.filter(x=>Math.abs(x.e.gd15)<1000)),behind:wl(g15.filter(x=>x.e.gd15<=-1000)),
    first:[["Premier sang","K"],["1er drake","D"],["1re tour","T"],["1er Baron","B"]].map(([t,k])=>[t,...first(k)]),
    role:Object.fromEntries(ROLES.map(r=>[r,srt(role[r]).sort((a,b)=>b.n-a.n||b.w-a.w)])), vs:srt(vs), ban:[bans(1),bans(2)], banG:BG.length}; }); }
const hPc=x=>x.n?Math.round(100*x.w/x.n):null, hCls=p=>p==null?"":p>=55?"good":p<=45?"bad":"";
function viewHistory(){ const S=histAll(), f=ui.hf||{};
  if(ui.hist&&S[ui.hist.s]&&S[ui.hist.s].games[ui.hist.g]) return histGame(S[ui.hist.s],ui.hist.g);
  if(!S.length) return `<section class="pbox pnone">Aucune série enregistrée.</section>`;
  const v=histStats({type:f.type}), seg=[["","Tout"],["Scrim","Scrims"],["Compétition","Compétition"]];
  const bar=(t,x)=>{ const p=hPc(x); return `<div class="hbar" title="${x.w} victoires sur ${x.n} games"><span>${t}</span><u><i style="width:${p||0}%"></i></u><b>${p==null?"–":p+"\u00a0%"}</b><small>${x.n} g</small></div>`; };
  const kpi=`<section class="hkpi"><div class="pbox"><h3>Bilan</h3><div class="hbig"><b>${hPc(v.all)??"–"}\u00a0%</b><span>${v.all.w} victoires, ${v.all.n-v.all.w} défaites</span></div><div class="hform" title="Nos 20 dernières games, la plus récente à droite">${v.form.map(x=>`<i class="${x.w?"w":"l"}" title="${esc(`${x.s.date} vs ${x.s.opponent}, G${x.i+1}`)}"></i>`).join("")}</div></div>
    <div class="pbox"><h3>Selon le side</h3>${bar("Blue",v.blue)}${bar("Red",v.red)}</div>
    <div class="pbox"><h3>Selon l'or à 15 min</h3>${bar("Devant",v.ahead)}${bar("À égalité",v.even)}${bar("Derrière",v.behind)}<small class="muted">Devant ou derrière : 1 000 d'or d'écart ou plus</small></div></section>`;
  const obj=`<section class="pbox hobj"><h3>Pour info : victoires si on le prend, si on le perd</h3>${v.first.map(([t,a,b])=>`<div class="hfst" title="${a.w}/${a.n} quand on l'a, ${b.w}/${b.n} quand ils l'ont"><span>${t}</span><b class="good">${hPc(a)??"–"}\u00a0%</b><b class="bad">${hPc(b)??"–"}\u00a0%</b></div>`).join("")}</section>`;
  const pcc=(x,k,us,r)=>{ const p=hPc(x), on=f.c===x.c&&!!f.us===us&&(!f.r||f.r===r); return `<button class="pcc${k?k<3?" m":" s":" l"}${on?" sel":""}" data-act="hfilter" data-n="${esc(x.c)}" data-u="${us?1:""}" data-r="${r||""}" title="${esc(`${x.c} : ${x.w} victoires sur ${x.n} games. Clique pour voir ces games.`)}">${av(x.c)}<b>${x.n}</b><em class="${x.n>=4?hCls(p):""}">${p} %</em></button>`; };
  const champs=`<section class="pbox"><div class="pbh"><h3>Nos champions</h3><span class="muted">nombre de games et victoires · clique un champion pour voir ses games</span></div><div class="pcols">${ROLES.map(r=>`<div class="pcol"><div class="pch1">${roleIcon(r,20)}<b>${ROLE_NAMES[r]}</b><span>${v.role[r].length} champions</span></div><div class="pcp">${v.role[r].slice(0,9).map((x,k)=>pcc(x,k,true,r)).join("")||'<span class="muted">–</span>'}</div></div>`).join("")}</div></section>`;
  const V=v.vs.filter(x=>x.n>=4), row=L=>L.map(x=>pcc(x,1,false,"")).join("")||'<span class="muted">Pas assez de games</span>', sm=x=>(x.w+2)/(x.n+4);
  const them=`<section class="hthem"><div class="pbox"><h3>Champions adverses qui nous battent <span class="muted">nos victoires contre eux</span></h3><div class="hrow">${row(V.filter(x=>hPc(x)<50).sort((a,b)=>sm(a)-sm(b)).slice(0,8))}</div></div><div class="pbox"><h3>Champions adverses qu'on bat <span class="muted">nos victoires contre eux</span></h3><div class="hrow">${row(V.filter(x=>hPc(x)>50).sort((a,b)=>sm(b)-sm(a)).slice(0,8))}</div></div>${["Leurs 3 premiers bans","Leurs 2 derniers bans, après nos 3 premiers picks"].map((t,i)=>`<div class="pbox"><h3>${t} <span class="muted">sur ${v.banG} games</span></h3><div class="hrow">${v.ban[i].slice(0,10).map(x=>`<span class="pcc m" title="${esc(`${x.c} : banni ${x.n} fois sur les ${x.of} games où il était encore disponible`)}">${av(x.c)}<b>${x.n}</b><em>${Math.round(100*x.n/x.of)} %</em></span>`).join("")||'<span class="muted">Bans inconnus</span>'}</div></div>`).join("")}</section>`;
  const L=S.map((s,si)=>({s,si,G:s.games.map((g,gi)=>({g,gi})).filter(x=>hKeep(s,x.g)||!(f.c||f.type)&&!x.g.result)})).filter(x=>x.G.length), lim=ui.archOpen||f.c?L:L.slice(0,8), ng=L.reduce((t,x)=>t+x.G.length,0), nw=L.reduce((t,x)=>t+x.G.filter(y=>y.g.result==="W").length,0);
  return `<div class="pdash phist"><div class="pbar"><h2>Historique <small>${v.all.n} games</small></h2><span class="sp"></span><div class="seg">${seg.map(([k,t])=>`<button data-act="htypef" data-v="${k}" ${k?`title="Depuis le 17/11 seulement : avant, le type n'était pas noté"`:""} class="${(f.type||"")===k?"on B":""}">${t}</button>`).join("")}</div></div>
    ${kpi}${champs}${them}
    <div class="pbh hsh"><h3>Séries</h3>${f.c?`<button class="btn sm" data-act="hfilter" data-n="">${av(f.c,"xs")} ${f.us?"Notre":"Leur"} ${esc(f.c)}${f.r?" "+ROLE_NAMES[f.r].toLowerCase():""} : ${ng} games, ${nw} victoires ✕</button>`:`<span class="muted">clique une game pour sa draft, sa courbe d'or et ses stats</span>`}</div>
    <div class="hsers${f.c?" f":""}">${lim.map(x=>histSerie(x.s,x.si,x.G)).join("")||'<div class="pbox pnone">Aucune game ne correspond.</div>'}</div>
    ${lim.length<L.length?`<button class="btn" data-act="harch">Voir les ${L.length-lim.length} séries plus anciennes</button>`:ui.archOpen&&!f.c?`<button class="btn" data-act="harch">Replier les anciennes séries</button>`:""}
    ${obj}${toolCheckHtml()}</div>`; }
function histSerie(s,si,G){ const sc=seriesScore(s.games).split("-"), edit=!s.arch, f=ui.hf||{};
  const gm=({g,gi})=>{ const e=hEarly(g), gd=e&&e.gd15, st=g.stats; const P=us=>hPicks(g,us).map(a=>`<span class="${f.c===a.name&&!!f.us===us?"hit":""}">${av(a.name,"md")}</span>`).join("");
    return `<button class="hgm ${g.result==="W"?"w":g.result==="L"?"l":""}" data-act="hview" data-s="${si}" data-g="${gi}"><b>G${gi+1}</b><small>${g.side==="B"?"Blue":"Red"}</small><span class="hp us">${P(true)}</span><i>vs</i><span class="hp">${P(false)}</span><span class="hgi">${st?`<u>${st.min}\u00a0min</u>`:""}${gd!=null?`<u class="${gd>=1000?"good":gd<=-1000?"bad":""}" title="Écart d'or à 15 min">${gd>0?"+":gd<0?"−":""}${(Math.abs(gd)/1000).toFixed(1).replace(".",",")}k à 15</u>`:""}</span></button>`; };
  return `<section class="pbox hser"><div class="hst"><b class="hsc ${+sc[0]>+sc[1]?"w":"l"}">${sc.join(" - ")}</b>${edit?`<input class="hopp" data-act="hopp" data-s="${si}" value="${esc(s.opponent)}" title="Nom de l'adversaire, modifiable">`:`<span class="hopp2">${esc(s.opponent)}</span>`}<span class="muted">${esc(s.date)}</span>${edit?`<button class="btn sm" data-act="htype" data-s="${si}" title="Changer le type">${esc(s.type||"Scrim")}</button>`:""}${s.note?`<span class="muted">${esc(s.note)}</span>`:""}${edit&&!s.games.some(g=>g.stats)?ui.delS===si?`<button class="btn sm l" data-act="hdel" data-s="${si}">Confirmer la suppression</button><button class="btn sm" data-act="hdelno">Non</button>`:`<button class="btn sm" data-act="hdel" data-s="${si}" title="Supprimer cette série (test, erreur). Les séries avec stats importées ne sont pas supprimables.">Supprimer</button>`:""}</div>
    <div class="hgs">${G.map(gm).join("")}</div>${f.c?"":prepReviewHtml(s)}</section>`; }
// Une game ouverte : la draft, puis la courbe d'or, la revue et les stats
function histGame(s,gi){ const g=hDraft(s.games[gi]); ui.histOpp=s.opponent||"";
  const h=`<div class="dtop"><button class="btn sm" data-act="hclose">← Historique</button><div class="gtabs">${s.games.map((x,k)=>`<button class="gtab ${k===gi?"on":""} ${x.result==="W"?"w":x.result==="L"?"l":""}" data-act="hview" data-s="${ui.hist.s}" data-g="${k}">G${k+1}${x.result==="W"?" ✓":x.result==="L"?" ✗":""}</button>`).join("")}</div><b>${esc(s.opponent)}</b><span class="muted">${esc(s.date)}${hType(s)?" · "+esc(hType(s)):""}</span></div>
    <section class="arena">${boardCol("B",g,true)}<div class="center">${finalHtml(g,"hist")}${s.arch&&!g.draft?`<p class="muted sm">Partie d'avant l'outil : l'ordre des picks et les bans ne sont pas connus.</p>`:""}${analysisHtml(s,gi)}${s.arch?"":reviewHtml(s,gi)}${statsHtml(g.stats)}</div>${boardCol("R",g,true)}</section>`; ui.histOpp=null; return h; }
// L'outil voit-il juste ? Replié : utile pour régler l'outil, pas pour lire une série
function toolCheckHtml(){ const S=realSeries(), key=JSON.stringify(S.map(s=>[s.date,s.opponent,s.games.map(g=>g.result+(g.stats?1:0))]))+JSON.stringify(cfg.tiers||{}).length;
  if(!ui.toolChk) return `<button class="btn" data-act="htool">L'outil voit-il juste ?</button>`;
  if(!_revCache||_revCache.key!==key){ let v=null; try{ v=reviewSummary(cfg,S,prepFor,reviewOf); }catch(e){} _revCache={key,v}; }
  const v=_revCache.v; if(!v||!v.games) return ""; const wr=g=>g.n?`${g.w} gagnées sur ${g.n}`:"–";
  const R=S.map(prepReview).filter(Boolean), sum=k=>R.reduce((t,x)=>[t[0]+x[k][0],t[1]+x[k][1]],[0,0]);
  return `<section class="pbox htool"><div class="pbh"><h3>L'outil voit-il juste ?</h3><span class="muted">${v.games} games draftées avec l'outil : une tendance, pas une preuve</span><button class="btn sm" data-act="htool" style="margin-left:auto">Fermer</button></div><div class="hkpi">
    <div><b>Drafts</b><span>Favorables (53 % ou plus) : ${wr(v.fav)}</span><span>Équilibrées : ${wr(v.neu)}</span><span>Défavorables (47 % ou moins) : ${wr(v.unf)}</span></div>
    <div><b>Lanes</b><span>Prévues gagnantes : ${v.laneFav.ok} sur ${v.laneFav.n} devant en or</span><span>Prévues perdantes : ${v.laneUnf.ok} sur ${v.laneUnf.n} derrière en or</span></div>
    <div><b>Conseils suivis</b><span>${v.top3} picks sur ${v.picks} dans les 3 premiers conseils</span><span>Games bien suivies : ${wr(v.followed)}</span><span>Autres games : ${wr(v.notFollowed)}</span></div>
    <div><b>Préparation</b>${R.length?`<span>${sum("pk").join(" picks sur ")} annoncés</span><span>${sum("bn").join(" bans sur ")} dans leurs pools</span>`:"<span>Pas encore de série avec profils</span>"}</div></div></section>`; }
