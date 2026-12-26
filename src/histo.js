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

// --- Chiffres de l'onglet (v4.54) ---
function histStats(){ return memo("hist"+JSON.stringify([(history.series||[]).map(s=>s.games.map(g=>g.result+(g.stats?1:0)).join("")),(ARCH||[]).length]),()=>{ const G=[]; let sn=0;
  histAll().forEach(s=>{ if(s.demo) return; const lk=new Set(); (s.games||[]).forEach(g=>{ if(g.result) G.push({g,w:g.result==="W",lk:new Set(lk),e:hEarly(g)}); [true,false].forEach(u=>hPicks(g,u).forEach(a=>lk.add(a.name))); }); });
  const wl=L=>({n:L.length,w:L.filter(x=>x.w).length}), gd=G.filter(x=>x.e&&x.e.gd15!=null);
  // Or à 15 min de chaque rôle face à son vis-à-vis (les rôles d'une partie importée sont ceux du client LoL)
  const lane=(g,r)=>{ const st=g.stats, T=st&&st.tl; if(!T||!st.us[r]||!st.them[r]) return null; const f=(sd,c)=>{ const i=T.p.findIndex(p=>p[0]===sd&&p[1]===c); return i<0?null:(T.g[i]||[])[15]; }, u=f(0,st.us[r].c), t=f(1,st.them[r].c); return u==null||t==null?null:u-t; };
  const lanes=ROLES.map(r=>{ const L=G.map(x=>({w:x.w,d:lane(x.g,r)})).filter(x=>x.d!=null); return {r,n:L.length,up:wl(L.filter(x=>x.d>0)),dn:wl(L.filter(x=>x.d<0))}; });
  const champs={}, vs={}; ROLES.forEach(r=>champs[r]={});
  G.forEach(x=>{ hPicks(x.g,true).forEach(a=>{ if(!a.role) return; const o=champs[a.role][a.name]=champs[a.role][a.name]||{n:0,w:0}; o.n++; o.w+=x.w; }); hPicks(x.g,false).forEach(a=>{ const o=vs[a.name]=vs[a.name]||{n:0,w:0}; o.n++; o.w+=x.w; }); });
  // Leurs bans : la part se compte sur les games où le champion n'était pas déjà grillé en fearless
  const BG=G.filter(x=>hBans(x.g,false).length), bans=pick=>{ const o={}; BG.forEach(x=>pick(x.g).forEach(c=>o[c]=(o[c]||0)+1)); return Object.entries(o).map(([c,n])=>({c,n,of:BG.filter(x=>!x.lk.has(c)).length})); };
  const list=o=>Object.entries(o).map(([c,x])=>({c,...x}));
  return {all:wl(G),blue:wl(G.filter(x=>x.g.side==="B")),red:wl(G.filter(x=>x.g.side==="R")),gd:gd.length?Math.round(gd.reduce((t,x)=>t+x.e.gd15,0)/gd.length):null,
    ahead:wl(gd.filter(x=>x.e.gd15>=1000)),even:wl(gd.filter(x=>Math.abs(x.e.gd15)<1000)),behind:wl(gd.filter(x=>x.e.gd15<=-1000)),lanes,
    champs:Object.fromEntries(ROLES.map(r=>[r,list(champs[r]).sort((a,b)=>b.n-a.n||b.w-a.w)])),
    vs:list(vs).filter(x=>x.n>=4&&x.w/x.n<.5).sort((a,b)=>(a.w+2)/(a.n+4)-(b.w+2)/(b.n+4)),
    ban:bans(g=>hBans(g,false,1)).sort((a,b)=>b.n/b.of-a.n/a.of||b.n-a.n), first:bans(g=>hBans(g,false,1).slice(0,1)).sort((a,b)=>b.n/b.of-a.n/a.of||b.n-a.n), banG:BG.length}; }); }
const hPc=x=>x.n?Math.round(100*x.w/x.n):null, hCls=p=>p==null?"":p>=55?"good":p<=45?"bad":"", hPct=x=>(hPc(x)??"–")+"\u00a0%";
const H_COIN='<svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><ellipse cx="8" cy="11" rx="6" ry="3" fill="#a8822f"/><ellipse cx="8" cy="8.5" rx="6" ry="3" fill="#d4ad52"/><ellipse cx="8" cy="6" rx="6" ry="3" fill="#f1d079"/></svg>';
const H_MOIS=["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];
const hGold=d=>`${Math.abs(d)<50?"":d>0?"+":"−"}${(Math.abs(d)/1000).toFixed(1).replace(".",",")}k`;
const hIco=(c,cls)=>`<span class="hv ${cls}">${av(c)}</span>`;
function viewHistory(){ const S=histAll();
  if(ui.hist&&S[ui.hist.s]&&S[ui.hist.s].games[ui.hist.g]) return histGame(S[ui.hist.s],ui.hist.g);
  if(!S.length) return `<section class="pbox pnone">Aucune série enregistrée.</section>`;
  const v=histStats();
  const kp=(t,b,u,c="")=>`<div class="hk ${c}"><span>${t}</span><b>${b}</b><em>${u}</em></div>`;
  const kpis=`<section class="hks"><div class="hk main"><span>Winrate de l'équipe</span><b>${hPct(v.all)}</b><u class="hwl"><i style="width:${hPc(v.all)||0}%"></i></u><em><i class="good">${v.all.w} victoires</i><i class="bad">${v.all.n-v.all.w} défaites</i></em></div>
    ${kp("Blue side",hPct(v.blue),`${v.blue.w} sur ${v.blue.n} games`)}${kp("Red side",hPct(v.red),`${v.red.w} sur ${v.red.n} games`)}${kp(H_COIN+" Écart à 15 min",v.gd==null?"–":(v.gd>=0?"+":"−")+Math.abs(v.gd).toLocaleString("fr-FR"),"d'or par game, en moyenne",v.gd>0?"up":v.gd<0?"dn":"")}</section>`;
  const gold=`<div class="hbx"><h3>Après 15 minutes</h3><div class="htri">${[["Équipe devant de 1 000 d'or ou plus",v.ahead,"up"],["Moins de 1 000 d'or d'écart",v.even,""],["Équipe derrière de 1 000 d'or ou plus",v.behind,"dn"]].map(([t,x,c])=>`<div class="${c}"><span>${H_COIN} ${t}</span><b>${hPc(x)??"–"}<small> % de victoires</small></b><em>${x.w} victoires sur ${x.n} games</em></div>`).join("")}</div></div>`;
  const lanes=`<div class="hbx"><h3>Les rôles à 15 minutes</h3><p class="hsub">${H_COIN} En or, face à son vis-à-vis</p><div class="hln hlh"><span></span><span>Devant</span><span>Victoires quand devant</span><span>Victoires quand derrière</span></div>${v.lanes.map(l=>`<div class="hln"><span class="hlr">${roleIcon(l.r,18)}${ROLE_NAMES[l.r]}</span><span class="hdv"><u><i style="width:${l.n?100*l.up.n/l.n:0}%"></i></u><b>${l.up.n} fois <small>sur ${l.n}</small></b></span><span class="hwr"><b>${hPct(l.up)}</b><small>${l.up.w} sur ${l.up.n}</small></span><span class="hwr"><b>${hPct(l.dn)}</b><small>${l.dn.w} sur ${l.dn.n}</small></span></div>`).join("")}</div>`;
  const tile=(c,cls,big,small,bc="")=>`<span class="htc" title="${esc(c)}">${hIco(c,cls)}<b class="${bc}">${big}</b><em>${small}</em></span>`;
  const champs=`<div class="hbx hbig5"><h3>Nos champions</h3><p class="hsub">5 plus joués par poste</p>${ROLES.map(r=>`<div class="hcr">${roleIcon(r,18)}${v.champs[r].slice(0,5).map(x=>tile(x.c,"us",hPct(x),`${x.n} game${x.n>1?"s":""}`,hCls(hPc(x)))).join("")}</div>`).join("")}</div>`;
  const sec=(t,n,L)=>`<div class="hfl"><h4>${t}</h4><small>${n}</small><div class="hchg">${L.join("")||'<span class="muted">Pas assez de games</span>'}</div></div>`;
  const bt=x=>tile(x.c,"th",Math.round(100*x.n/x.of)+"\u00a0%",`${x.n} sur ${x.of}`);
  const face=`<div class="hbx hbig5 hface"><h3>Face à nous</h3>${sec("Souvent bannis contre nous","en phase 1, quand le champion est libre",v.ban.filter(x=>x.n>=5).slice(0,5).map(bt))}${sec("Leur premier ban","quand le champion est libre",v.first.filter(x=>x.n>=5).slice(0,5).map(bt))}${sec("Ils nous battent","notre % de victoires, 4 games ou plus",v.vs.slice(0,10).map(x=>tile(x.c,"th",hPct(x),x.n+" games","bad")))}</div>`;
  // Liste : les 3 plus récentes ouvertes, puis une ligne par série, rangées par mois
  const day=s=>+String(s.date).split("/").reverse().join("")||0, A=S.map((s,si)=>({s,si})).sort((a,b)=>day(b.s)-day(a.s)||b.si-a.si), N=8, lim=ui.archOpen?A:A.slice(0,N);
  let mois=""; const list=lim.map((x,k)=>{ if(k<3) return histSerie(x.s,x.si); const [,m,y]=String(x.s.date).split("/"), t=`${H_MOIS[+m-1]||""} ${y||""}`, head=t===mois?"":`<div class="hmois">${t}</div>`; mois=t; return head+((ui.hopen||{})[x.si]?histSerie(x.s,x.si,true):histRow(x.s,x.si)); }).join("");
  const more=A.length>N?`<button class="hmore" data-act="harch">${ui.archOpen?"Replier les anciennes séries":`Voir les ${A.length-N} séries plus anciennes`}</button>`:"";
  return `<div class="phist">${kpis}<div class="hcols hsubh"><div class="hleg"><span><i class="up"></i>Rôle devant de 300 d'or ou plus à 15 min</span><span><i class="dn"></i>Derrière de 300 ou plus</span><span><i></i>Moins de 300 d'écart</span></div><h2>Ce que disent nos games</h2></div>
    <div class="hcols"><div class="hlist">${list}${more}</div><div class="hside">${gold}${lanes}<div class="htwo">${champs}${face}</div></div></div>${toolCheckHtml()}</div>`; }
const hScore=s=>{ const [w,l]=seriesScore(s.games).split("-"); return `<b class="hsc ${+w>+l?"w":+w<+l?"l":"d"}">${w} – ${l}</b>`; };
// Bouton d'entraînement : seulement avec les 5 fiches
const hSim=s=>trainable(s)?`<button class="hbt sim" data-act="hsim" data-v="${esc(trainKey(s))}" title="S'entraîner à drafter contre cette équipe">▶ Simulation</button>`:"";
function histRow(s,si){ return `<div class="hmini ${hType(s)==="Compétition"?"comp":""}" data-act="hopen" data-s="${si}">${hScore(s)}<button class="hname" data-act="hopen" data-s="${si}">${esc(s.opponent)}</button><span class="hdt">${esc(String(s.date).slice(0,5))}</span><span class="hchips">${s.games.map(g=>{ const e=hEarly(g), d=e&&e.gd15; return `<i class="${g.result||""}" title="${d==null?"":"Or à 15 min"}">${g.result==="W"?"V":g.result==="L"?"D":"?"}${d==null?"":`<small>${hGold(d)}</small>`}</i>`; }).join("")}</span><span class="sp"></span>${hSim(s)}<span class="hchev">▾</span></div>`; }
function histSerie(s,si,folds){ const edit=!s.arch, comp=hType(s)==="Compétition", bil=(ui.hbil||{})[si], more=ui.hmore===si;
  const lane=(g,r,a)=>{ const st=g.stats, T=st&&st.tl; if(!a||!T||!st.us[r]||!st.them[r]) return "<i></i>"; const f=(sd,c)=>{ const i=T.p.findIndex(p=>p[0]===sd&&p[1]===c); return i<0?null:(T.g[i]||[])[15]; }, u=f(0,st.us[r].c), t=f(1,st.them[r].c), d=u==null||t==null?null:u-t; return `<i class="${d==null?"":d>=300?"up":d<=-300?"dn":""}"></i>`; };
  const team=(g,us)=>{ const P=hPicks(g,us); return `<span class="h5">${ROLES.map((r,k)=>{ const a=P.find(x=>x.role===r)||(P.some(x=>x.role)?null:P[k]); return `<span class="hmc">${a?hIco(a.name,us?"us":"th"):'<span class="hv"></span>'}${us?lane(g,r,a):""}</span>`; }).join("")}</span>`; };
  const icons=`<span class="h5">${ROLES.map(r=>`<span class="hri">${roleIcon(r,16)}</span>`).join("")}</span>`;
  const gm=(g,gi)=>{ const e=hEarly(g), gd=e&&e.gd15, st=g.stats; return `<button class="hrw ${g.result==="W"?"w":g.result==="L"?"l":""}" data-act="hview" data-s="${si}" data-g="${gi}" title="Voir la draft et les stats de cette game"><span class="hgl"><b>G${gi+1}</b><em>${g.result==="W"?"Victoire":g.result==="L"?"Défaite":"–"}</em><small>${g.side==="B"?"Blue":"Red"}${st&&st.min?` · ${st.min} min`:""}</small></span>${team(g,true)}<span class="hgd ${gd>=1000?"up":gd<=-1000?"dn":""}">${gd==null?"–":hGold(gd)}<small>à 15 min</small></span>${team(g,false)}</button>`; };
  const del=!edit||s.games.some(g=>g.stats)?"":ui.delS===si?`<button class="hbt dng" data-act="hdel" data-s="${si}">Confirmer la suppression</button><button class="hbt" data-act="hdelno">Non</button>`:`<button class="hbt" data-act="hdel" data-s="${si}" title="Supprimer cette série (test, erreur). Les séries avec stats importées ne sont pas supprimables.">Supprimer</button>`;
  return `<section class="hser ${comp?"comp":""}"><div class="hst">${hScore(s)}<strong>${esc(s.opponent)}</strong><span class="hdt">${esc(String(s.date).slice(0,5))}</span>${hType(s)?`<span class="htag">${esc(hType(s))}</span>`:""}<span class="sp"></span>${prepReview(s)?`<button class="hbt ${bil?"on":""}" data-act="hbil" data-s="${si}">Bilan prépa</button>`:""}${hSim(s)}${edit?`<button class="hbt ${more?"on":""}" data-act="hmore" data-s="${si}" title="Nom, type, suppression" aria-label="Modifier la série">⋯</button>`:""}${folds?`<button class="hbt" data-act="hopen" data-s="${si}" title="Replier" aria-label="Replier">▴</button>`:""}</div>
    ${more&&edit?`<div class="hedit"><input class="hopp" data-act="hopp" data-s="${si}" value="${esc(s.opponent)}" aria-label="Nom de l'adversaire"><button class="hbt" data-act="htype" data-s="${si}" title="Changer le type">${esc(s.type||"Scrim")} ⇄</button>${del}</div>`:""}${s.note?`<p class="muted sm">${esc(s.note)}</p>`:""}
    <div class="hrw hhead"><span></span>${icons}<span></span>${icons}</div>${s.games.map(gm).join("")}${bil?prepReviewHtml(s):""}</section>`; }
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
