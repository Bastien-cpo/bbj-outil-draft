// ===== Interface v4 =====
const $=s=>document.querySelector(s);
const LS="bbj-draft-v3";
const DEF_LINEUP={T:"Romain",J:"Fabien",M:"JH",A:"Bastien",S:"Léo"};
let cfg=defaultConfig();
let prep={opponent:"", link:"", players:[], lineup:{...DEF_LINEUP}, updatedAt:null};
let live={series:{locked:[],games:[]}, draft:{side:"B",actions:Array(20).fill(null)}};
let history={series:[]}; // séries terminées (archivées par « Nouvelle série »)
let ui={tab:"draft", poolPlayer:"Romain", hover:null, synQ:"", ctrQ:"", tierPop:null, manual:false, pending:null, edit:null, viewGame:null, gridQ:"", gridRole:"all"};
let sync={db:null, ok:false, readOnly:false, note:"Local"};

const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
// Petits écrans : rappel compact de la draft (nos picks / leurs picks + bans) au-dessus des suggestions
function mStrip(d){ const us=d.side, row=sd=>{ const P=STEPS.map((x,k)=>({x,k})).filter(o=>o.x[1]===sd), b=P.filter(o=>o.x[0]==="ban").map(o=>d.actions[o.k]), p=P.filter(o=>o.x[0]==="pick").map(o=>d.actions[o.k]);
    return `<div class="msr ${sd===us?"us":"them"}"><b>${sd===us?"BBJ":"Adv."}</b>${p.map(a=>a&&a.name?av(a.name,"sm"):'<i class="msx"></i>').join("")}<span class="msb">${b.map(a=>a&&a.name?av(a.name,"sm"):'<i class="msx"></i>').join("")}</span></div>`; };
  return `<div class="mstrip">${row(us)}${row(us==="B"?"R":"B")}</div>`; }
function av(n,cls=""){ const i=ICON_INDEX[n];
  if(i==null) return `<span class="av ${cls}">${esc(String(n).slice(0,2))}</span>`;
  return `<span class="av ${cls}" title="${esc(n)}" style="--c:${i%14};--r:${Math.floor(i/14)}"></span>`; }
const curStep=()=>live.draft.actions.findIndex(a=>!a);
const playerOpts=sel=>PLAYERS.map(p=>`<option ${p.id===sel?"selected":""}>${p.id}</option>`).join("");

// ---------- Stockage : base partagée (équipe) sinon navigateur ----------
// Sauvegarde locale regroupée (300 ms après le dernier changement) : évite de tout réécrire à chaque clic ou lettre tapée
let _saveT=null; function saveLocal(){ if(window.__bbjYield) return; clearTimeout(_saveT); _saveT=setTimeout(saveNow,300); }
window.addEventListener("pagehide",()=>{ if(_saveT) saveNow(); }); document.addEventListener("visibilitychange",()=>{ if(document.hidden&&_saveT) saveNow(); });
function saveNow(){ clearTimeout(_saveT); _saveT=null; if(window.__bbjYield) return; try{ if(live.draft.actions.some(Boolean)||live.series.games.length) live.ts=Date.now(); localStorage.setItem(LS,JSON.stringify({cfg,prep,live,history,ui:{poolPlayer:ui.poolPlayer}})); }catch(e){} }
// Fayk → Romain, Billy → Fabien (vrais prénoms) : anciennes lineups, historique et préparation
const RENAMED={Fayk:"Romain",Billy:"Fabien"};
function fixLineup(l){ if(l) for(const r in l) if(RENAMED[l[r]]) l[r]=RENAMED[l[r]]; return l; }
function fixNames(){ if(prep) fixLineup(prep.lineup); ((history&&history.series)||[]).forEach(s=>fixLineup(s.lineup)); if(RENAMED[ui.poolPlayer]) ui.poolPlayer=RENAMED[ui.poolPlayer]; }
function migrate(c){ if(!c.wv||c.wv<7){ c.weights={...defaultConfig().weights}; c.wv=7; } if(c.wv<8){ c.roleOrder=["J","A","S","M","T"]; c.wv=8; } if(c.wv<9){ c.weights={affinite:25, force:25, synergie:25, matchup:25}; c.wv=9; }
  const RN={Fayk:"Romain",Billy:"Fabien"}; for(const o in RN) if(c.tiers[o]){ if(!c.tiers[RN[o]]) c.tiers[RN[o]]=c.tiers[o]; delete c.tiers[o]; }
  const d0=defaultConfig().tiers; PLAYERS.forEach(p=>{ if(!c.tiers[p.id]) c.tiers[p.id]=d0[p.id]; }); return c; }
function loadLocal(){ try{ const d=JSON.parse(localStorage.getItem(LS)||"null"); if(d){ cfg=migrate(Object.assign(defaultConfig(),d.cfg||{})); prep=Object.assign(prep,d.prep||{}); if(d.live&&d.live.ts&&Date.now()-d.live.ts<6*3600e3) live=Object.assign(live,d.live); /* une draft de plus de 6 h est terminée : on repart propre */ if(d.history) history=d.history; Object.assign(ui,d.ui||{}); ui.tab="draft"; fixNames(); } }catch(e){} }
const pending={}, writing={}, timers={};
function persist(key){ saveLocal(); if(!sync.db||sync.readOnly) return; clearTimeout(timers[key]); timers[key]=setTimeout(()=>flush(key),450); pending[key]=true; }
async function flush(key){
  if(writing[key]){ timers[key]=setTimeout(()=>flush(key),300); return; }
  writing[key]=true; pending[key]=false;
  const body={config:cfg,prep:prep,live:live,history:history}[key];
  try{ await sync.db.doc("team/"+key).set(JSON.parse(JSON.stringify({v:body,at:Date.now()}))); sync.ok=true; sync.note="Synchronisé avec l'équipe"; }
  catch(e){ if(e&&e.code==="invalid_argument"){ sync.readOnly=true; sync.note="Lecture seule : tu suis la draft en direct"; } else { sync.note="Hors ligne : enregistré sur cet appareil"; } }
  writing[key]=false; renderSync();
}
async function initDb(){
  if(!(window.claude&&window.claude.use)) return;
  let db=null; try{ db=await window.claude.use("db"); }catch(e){}
  if(!db) return;
  sync.db=db; sync.note="Connexion à la base de l'équipe…"; renderSync();
  const t=setTimeout(()=>{ sync.note="Base d'équipe injoignable : enregistré sur cet appareil"; renderSync(); },10000);
  const apply={config:v=>{cfg=migrate(Object.assign(defaultConfig(),v));}, prep:v=>{prep=Object.assign({opponent:"",link:"",players:[],lineup:{...DEF_LINEUP}},v); fixNames();}, live:v=>{live=v;}, history:v=>{history=Object.assign({series:[]},v); fixNames();}};
  ["config","prep","live","history"].forEach(key=>{
    db.doc("team/"+key).onSnapshot(snap=>{
      if(!snap.metadata.fromCache){ clearTimeout(t); sync.ok=true; if(!sync.readOnly) sync.note="Synchronisé avec l'équipe"; }
      if(snap.exists&&!pending[key]&&!snap.metadata.hasPendingWrites){ const d=snap.data(); if(d&&d.v){
        if(key==="history"){ sync.histAt=d.at||0; if(adoptSnapHistory()) return; }
        if(key==="prep") sync.prepAt=d.at||0;
        apply[key](JSON.parse(JSON.stringify(d.v))); saveLocal(); render(); if(key==="prep") adoptSnapPrep(); return; } }
      if(key==="history"&&!snap.exists){ sync.histAt=0; if(adoptSnapHistory()) return; }
      renderSync();
    }, ()=>{ sync.note="Synchro interrompue : enregistré sur cet appareil"; renderSync(); });
  });
}
function renderSync(){ const el=$("#sync"); if(el){ el.textContent=sync.note; el.className=sync.ok?(sync.readOnly?"ro":"ok"):""; } }

function render(){ try{ resolveFlex(); }catch(e){}
  document.querySelectorAll(".tabs button").forEach(b=>b.classList.toggle("on",b.dataset.tab===(ui.tab==="pools"?"prep":ui.tab)));
  const v={draft:viewDraft,prep:viewPrep,pools:viewPools,hist:viewHistory,settings:viewSettings}[ui.tab]||viewDraft;
  const ae=document.activeElement, keep=ae&&ae.id==="gq"?[ae.selectionStart,ae.selectionEnd]:null;
  $("#view").innerHTML=v()+(ui.tuto?tutoModal():"")+(ui.bld?buildModal():""); if(ui.sim) setTimeout(simTick,0); if(keep){ const g=$("#gq"); if(g){ g.focus({preventScroll:true}); try{ g.setSelectionRange(keep[0],keep[1]); }catch(e){} } } const tp=$("#tip"); if(tp) tp.classList.remove("on"); document.body.classList.toggle("drafting",ui.tab==="draft"); renderSync(); saveLocal(); fitRows();
}
// Rafraîchissement ciblé de l'écran de draft (grille, barre de confirmation, cases, sélection) sans recalculer les suggestions
function patchDraft(o){ const ar=ui.tab==="draft"&&ui.viewGame==null&&!ui.scout&&!ui.tuto&&!ui.bld?$("#view .arena"):null; if(!ar) return render();
  const t=document.createElement("div");
  if(o.board){ t.innerHTML=boardCol("B",live.draft)+boardCol("R",live.draft); const [b,r]=t.children; if(!b||!r) return render(); ar.firstElementChild.replaceWith(b); ar.lastElementChild.replaceWith(r); }
  if(o.grid){ const gb=ar.querySelector(".gridbox"); if(!gb) return render(); t.innerHTML=grid(); const n=t.firstElementChild;
    gb.querySelector(".cgrid").replaceWith(n.querySelector(".cgrid")); gb.querySelector(".cbar").replaceWith(n.querySelector(".cbar"));
    gb.querySelectorAll(".rf").forEach(x=>x.classList.toggle("on",x.dataset.v===ui.gridRole)); }
  if(o.cbar){ const gb=ar.querySelector(".gridbox"); if(!gb) return render(); t.innerHTML=grid(); gb.querySelector(".cbar").replaceWith(t.querySelector(".cbar")); }
  if(o.sel) ar.querySelectorAll(".bub,.gc").forEach(x=>x.classList.toggle("sel",!!ui.pending&&x.dataset.n===ui.pending.name));
}
// Cache du moteur : tant que draft, série, préparation et réglages sont identiques, les suggestions ne sont pas recalculées
let _mk="", _mm=new Map();
function memo(name,f){ const k=JSON.stringify([live.draft.side,live.draft.actions,live.series,cfg,prep]); if(k!==_mk){ _mk=k; _mm.clear(); } if(!_mm.has(name)) _mm.set(name,f()); return _mm.get(name); }
// Chaque ligne de suggestions montre autant de bulles entières que la largeur le permet
function fitRows(){ document.querySelectorAll(".fit1").forEach(b=>{ const k=[...b.children]; k.forEach(c=>c.style.display=""); const W=b.clientWidth; k.forEach(c=>{ if(c.offsetLeft+c.offsetWidth>W+1) c.style.display="none"; }); });
  document.querySelectorAll(".bubs.fill").forEach(b=>{ const k=[...b.children]; k.forEach(c=>c.style.visibility="");
  const t=k.length?k[0].offsetTop:0; k.forEach(c=>{ if(c.offsetTop>t+4) c.style.visibility="hidden"; }); }); }
let _fitT=null; window.addEventListener("resize",()=>{ clearTimeout(_fitT); _fitT=setTimeout(fitRows,80); });

// ---------- Drafter en direct ----------
// Le relais tourne sur la page Drafter (favori) : il lit picks et bans affichés et les envoie ici toutes les 0,5 s.
const RELAY_CODE="(()=>{const U='https://bastien-cpo.github.io/bbj-outil-draft/';let w=window.__bbjW;if(!w||w.closed)w=window.__bbjW=open(U,'bbj_outil','popup,width=900,height=1000');if(w)w.focus();if(!window.__bbjRelay2){const s=document.createElement('script');s.src=U+'relay/overlay.js?'+Date.now();document.body.appendChild(s)}})()"; // le favori charge relay/overlay.js depuis GitHub Pages : il se met à jour tout seul
const RIOT_KEY={}; RIOT_KEYS_RAW.split("|").forEach(t=>{ const [k,n]=t.split(":"); RIOT_KEY[k]=findChamp(n)||n; });
const DRAFTER_ALIAS={monkeyking:"Wukong",nunu:"Nunu"};
let drafterLast=0, drafterState=null;
function drafterChamp(x){ if(x==null) return null; x=String(x); if(/^\d+$/.test(x)) return RIOT_KEY[x]||null; return DRAFTER_ALIAS[x.toLowerCase()]||findChamp(x); }
// Diagnostic (tests) : renvoie l'état de l'outil à la fenêtre qui le demande
window.addEventListener("message",e=>{ const m=e.data; if(!m||m.type!=="bbj-ping"||!e.source) return; let sug=[]; try{ sug=[...document.querySelectorAll(".center [data-n]")].slice(0,6).map(x=>x.dataset.n); }catch(err){}
  e.source.postMessage({type:"bbj-state", s:{side:live.draft.side, sideHow:live.sideHow, sideOk:sideOk(), game:curGameNo(), acts:live.draft.actions.map(a=>a?(a.miss?"∅":a.name+(a.role?"/"+a.role:"")):null), games:live.series.games.length, locked:live.series.locked, opp:prep.opponent, hist:(history.series||[]).length, sug, prompt:!!document.querySelector(".sidepick")}},"*"); });
window.addEventListener("message",e=>{ const m=e.data; if(!m||m.type!=="bbj-drafter"||!m.state||window.__bbjYield) return; if(!drafterLast) flash("Drafter connecté ✓"); drafterLast=Date.now(); drafterState=m.state; applyDrafter(m.state); announceActive(); });
// Plusieurs fenêtres de l'outil (ex. favori recliqué sur la game 2 quand Drafter l'ouvre sans lien avec la game 1) :
// la fenêtre qui suit la game la plus récente (puis la plus récente ouverte) garde la synchro, les autres se ferment
const WIN_ID=Math.random().toString(36).slice(2), WIN_START=Date.now(); let _annT=0;
function drafterLinked(){ return !!drafterLast&&Date.now()-drafterLast<90000; }
function announceActive(){ if(Date.now()-_annT<1000||typeof bbjBC==="undefined"||!bbjBC) return; _annT=Date.now(); bbjBC.postMessage({type:"bbj-active",id:WIN_ID,start:WIN_START,game:live.drafterGame||0}); }
function yieldWindow(){ if(window.__bbjYield) return; window.__bbjYield=true; try{ window.close(); }catch(e){}
  document.body.innerHTML='<div style="position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#0b0f16;color:#e6e9ef;font:600 18px system-ui;text-align:center;padding:30px;line-height:1.5">Cette fenêtre n\'est plus reliée à Drafter.<br>La draft continue dans la nouvelle fenêtre de l\'outil : tu peux fermer celle-ci.</div>'; }
// rôle d'un pick : rôle libre que le champion joue, en privilégiant (chez nous) le joueur qui l'a dans son pool
function guessRole(c,side,taken){ const roles=CHAMPS[c]?CHAMPS[c].roles:ROLES; const open=roles.filter(r=>!taken.includes(r));
  if(side===live.draft.side){ const best=open.map(r=>({r,t:TIER_VAL[tierFor(cfg,prep.lineup[r],r,c)]||0})).sort((a,b)=>b.t-a.t)[0]; if(best&&best.t>0) return best.r; }
  return open[0]||roles[0]; }
function applyDrafter(st){
  const empty=![...(st.bb||[]),...(st.rb||[]),...(st.bp||[]),...(st.rp||[])].some(x=>x!=null);
  // Nouvelle room Drafter = nouvelle série : on repart de zéro (l'ancienne série reste archivable via « Nouvelle série »)
  const room=((st.url||"").match(/draft\/([^?#/]+)/)||[])[1]||null;
  if(room&&live.drafterRoom&&room!==live.drafterRoom){ archiveSeries(true); live={series:{locked:[],games:[]},draft:{side:live.draft.side,actions:Array(20).fill(null)}}; }
  if(room) live.drafterRoom=room;
  // Deux fenêtres Drafter ouvertes (ancienne game + nouvelle) : on ne revient jamais à une game précédente de la même room
  if(st.game&&live.drafterGame&&st.game<live.drafterGame&&room===live.drafterRoom) return;
  // Room vide alors que l'outil a une draft : on attend ~2 s (page Drafter en chargement) puis Drafter fait foi
  if(empty&&(!live.drafterGame||st.game===live.drafterGame)&&live.draft.actions.some(Boolean)){ ui.emptyScans=(ui.emptyScans||0)+1; if(ui.emptyScans<4) return; }
  if(!empty) ui.emptyScans=0;
  const me=(ourName()||"BBJ").toLowerCase().trim(), bl=(st.blue||"").toLowerCase(), rd=(st.red||"").toLowerCase();
  // côté : 1) choix manuel (boutons Blue/Red) pour cette game, 2) nom d'équipe sur Drafter, 3) les picks qui collent le plus à nos pools
  let side=live.draft.side;
  const prevHow=live.sideHow;
  const isUs=n=>!!n&&(/\bbbj\b|blocked\s*by\s*(the\s*)?jungle/i.test(n)||(me&&n.includes(me)));
  if(isUs(bl)&&!isUs(rd)){ side="B"; live.sideHow="nom"; } else if(isUs(rd)&&!isUs(bl)){ side="R"; live.sideHow="nom"; }
  else live.sideHow=live.sideManual===curGameNo()?"manuel":"?";
  // nouvelle game sur Drafter : la game précédente part dans la série (fearless) et on repart d'une draft vide
  if(live.drafterGame&&st.game&&st.game!==live.drafterGame){
    if(st.game>live.drafterGame&&live.series.games.length>=4) return false; // 5 games maximum : pas de game 6 depuis Drafter
    const same=(g)=>g&&JSON.stringify((g.actions||[]).map(a=>a&&a.name))===JSON.stringify(live.draft.actions.map(a=>a&&a.name));
    if(st.game>live.drafterGame&&live.draft.actions.some(Boolean)&&live.series.games.length<st.game-1&&!same(live.series.games[live.series.games.length-1])){ const names=live.draft.actions.filter((a,i)=>a&&a.name&&STEPS[i][0]==="pick").map(a=>a.name);
      live.series.locked.push(...names); live.series.games.push({side:live.draft.side,actions:live.draft.actions,result:live.draft.result||null}); }
    live.draft={side,actions:Array(20).fill(null)}; }
  // Drafter fait foi sur le numéro de game : en game N, la série contient exactement N-1 games terminées (fenêtre rouverte, doublon…)
  if(st.game){ const want=st.game-1, G=live.series.games;
    for(let i=G.length-1;i>0;i--){ if(JSON.stringify(G[i].actions.map(a=>a&&a.name))===JSON.stringify(G[i-1].actions.map(a=>a&&a.name))) G.splice(i,1); }
    if(G.length>want){ const gone=G.splice(want); const rm=gone.flatMap(g=>g.actions.filter((a,i)=>a&&a.name&&STEPS[i][0]==="pick").map(a=>a.name)); live.series.locked=live.series.locked.filter(c=>!rm.includes(c)); } }
  live.drafterGame=st.game||1; if(opponentFromDrafter(st,side)) {}
  const src={ban:{B:st.bb||[],R:st.rb||[]},pick:{B:st.bp||[],R:st.rp||[]}}, cnt={ban:{B:0,R:0},pick:{B:0,R:0}};
  const old=live.draft.actions, acts=Array(20).fill(null), taken={B:[],R:[]};
  // Rôles confirmés sur Drafter : les cases sont rangées par lane → on garde l'ordre de pick connu et on prend les rôles exacts
  const laneOf={B:{},R:{}};
  // Bug G3 du 19/11 : dès la game 2-3, Drafter affiche déjà les icônes de lane des cases pendant la draft → on ne s'en sert
  // qu'une fois les 10 picks faits (phase « Confirmer les rôles »), sinon chaque champion héritait de la lane de sa case
  const allPicked=[...(st.bp||[]),...(st.rp||[])].filter(x=>x!=null).length>=10;
  ["B","R"].forEach(sd=>{ const L=sd==="B"?st.bpr:st.rpr, P=src.pick[sd]; if(!L||!allPicked) return;
    const names=P.map(x=>x==="none"?"none":drafterChamp(x)), known=STEPS.map((x,i)=>x[0]==="pick"&&x[1]===sd?i:-1).filter(i=>i>=0).map(i=>old[i]?(old[i].miss?"none":old[i].name):null);
    // 26/11 (EQX G1) : sans échange de rôles sur Drafter, les icônes de lane suivent juste l'ordre des cases (Top, Jungle, Mid…)
    // → on n'accepte une lane que si elle est plausible pour ce champion (rôle habituel, ou présent dans le pool du joueur à ce rôle)
    const plaus=(n,r)=>{ const C=CHAMPS[n]; if(C&&C.roles.includes(r)) return true;
      if(sd===side){ const pid=(prep.lineup||{})[r]; return !!(pid&&cfg.tiers&&cfg.tiers[pid]&&cfg.tiers[pid][n]); }
      try{ return prepPlayers(prep).some(p=>p.role===r&&(p.all||p.list||[]).some(x=>x.c===n&&x.g>=5)); }catch(e){ return false; } };
    names.forEach((n,j)=>{ if(n&&n!=="none"&&L[j]&&plaus(n,L[j])) laneOf[sd][n]=L[j]; });
    const same=names.filter(n=>n&&n!=="none").sort().join("|")===known.filter(n=>n&&n!=="none").sort().join("|")&&known.every(Boolean);
    if(same) src.pick[sd]=known.map(n=>n==="none"?"none":n); });
  const slots=st.v>=3, raws=STEPS.map(([t,s])=>src[t][s][cnt[t][s]++]);
  const lastFilled=raws.reduce((m,r,i)=>r!=null&&(r==="none"||drafterChamp(r))?i:m,-1);
  STEPS.forEach(([t,s],i)=>{ const raw=raws[i]; const c=drafterChamp(raw);
    if(!c){ if(raw==="none"||(slots&&t==="ban"&&i<lastFilled)) acts[i]=t==="pick"?{name:"",miss:true,role:null}:{name:"",miss:true}; return; } // étape passée sans choix (temps écoulé) : remplacée dès que Drafter reçoit l'échange
    if(t==="ban"){ acts[i]={name:c}; return; }
    const o=old[i]&&old[i].name===c?old[i]:null; let role=o&&o.role&&!taken[s].includes(o.role)?o.role:guessRole(c,s,taken[s]); let flex=o?!!o.flex:false, fx=o?o.fx:undefined, fxr=o?o.fxr:undefined;
    if(!o&&s!==side){ const r=enemyRole(c,taken[s],true); if(r){ role=r.r; if(r.fx){ flex=true; fx=r.fx.txt; fxr=r.fx.roles; } } }
    if(laneOf[s][c]){ role=laneOf[s][c]; flex=false; fx=undefined; fxr=undefined; }
    taken[s].push(role); acts[i]=fx?{name:c,role,flex,fx,fxr}:{name:c,role,flex}; });
  // Corrections manuelles (champion raté, erreur) : elles priment sur ce que renvoie Drafter
  const man=live.draft.manual||{}; Object.keys(man).forEach(k=>{ if(man[k]) acts[+k]=man[k]; });
  // Champion survolé sur Drafter (pas encore validé) : affiché en transparence dans sa case, jamais compté dans la draft ni dans les calculs
  let hv=null; if(st.hov&&st.hov.length===4){ const [hk,hs,hj]=st.hov; let n=0; const k=STEPS.findIndex(([t,s])=>t===hk&&s===hs&&++n===hj); const c=drafterChamp(st.hov[3]); if(k>=0&&c&&!acts[k]) hv={k,name:c}; }
  const hovCh=JSON.stringify(hv)!==JSON.stringify(ui.hover||null); ui.hover=hv;
  const changed=JSON.stringify(acts)!==JSON.stringify(old)||side!==live.draft.side||prevHow!==live.sideHow;
  live.draft.side=side; live.draft.actions=acts;
  if(changed){ ui.pending=null; ui.edit=null; ui.viewGame=null; persist("live"); render(); } else if(hovCh){ if(ui.tab==="draft"&&ui.viewGame==null&&!ui.scout) patchDraft({board:1}); } else renderSync();
}
// Nom de l'adversaire pris sur Drafter seulement si la préparation n'en a pas et que notre côté est confirmé
function opponentFromDrafter(st,side){ const n=(side==="B"?st.red:st.blue)||""; if(prep.opponent||!sideOk()) return false; if(n&&!/^(adversaires?|blue|red|bleu|rouge|team ?\d|équipe ?\d)$/i.test(n.trim())&&prep.opponent!==n){ prep.opponent=n; persist("prep"); return true; } return false; }
function bookmarkCard(){
  return `<section class="card"><h3>Favori Drafter</h3><p class="muted">À installer une fois par personne : glisse ce bouton dans la barre de favoris → <a class="btn sm bm" href="javascript:${encodeURIComponent(RELAY_CODE)}">BBJ ➜ Drafter</a>. Sur une page drafter.lol, clique-le : l'outil s'ouvre dans une fenêtre à part et se remplit tout seul.</p>
   <textarea class="relaycode" readonly>javascript:${esc(encodeURIComponent(RELAY_CODE))}</textarea></section>`;
}
setInterval(()=>{ const h=document.getElementById("drsync"); if(h){ const age=drafterLast?Math.round((Date.now()-drafterLast)/1000):null;
    if(age!=null&&age<5){ h.className="on"; h.textContent="Drafter connecté · draft remplie automatiquement"; }
    else if(age!=null){ h.className="off"; h.textContent="Drafter déconnecté (il y a "+age+" s) · saisie manuelle"; }
    // Bandeau bien visible : Drafter recharge sa page à chaque nouvelle game, il faut recliquer le favori
    let bn=document.getElementById("drlost"); const lost=age!=null&&age>=5&&age<3600;
    if(lost&&!bn){ bn=document.createElement("div"); bn.id="drlost"; document.body.appendChild(bn); }
    if(bn){ bn.style.display=lost?"block":"none"; if(lost) bn.innerHTML="⚠ Drafter n'envoie plus rien depuis "+age+" s (nouvelle game ou page rechargée) : <b>reclique le favori « BBJ ➜ Drafter » sur la page Drafter</b>"; }
    else { h.className=""; h.textContent=""; } }
  const el=document.querySelector(".drstat"); if(el){ const age=drafterLast?Math.round((Date.now()-drafterLast)/1000):null; el.className="drstat "+(age!=null&&age<5?"on":age!=null?"off":""); el.textContent=age!=null&&age<5?"Drafter ✓":"Drafter"; } },1000);

// ---------- Historique des séries ----------
function seriesScore(gs){ const w=gs.filter(g=>g.result==="W").length, l=gs.filter(g=>g.result==="L").length; return w+"-"+l; }
function archiveSeries(keepPrep){
  const games=live.series.games.slice(); if(live.draft.actions.every(Boolean)) games.push({side:live.draft.side,actions:live.draft.actions,result:live.draft.result||null});
  for(let i=games.length-1;i>0;i--) if(JSON.stringify(games[i].actions)===JSON.stringify(games[i-1].actions)) games.splice(i,1); // « Partie suivante » en trop : copie retirée
  if(!games.length) return;
  const opp=prep.opponent||(prep.players||[]).map(p=>String(p.name||"").split("#")[0]).filter(Boolean).slice(0,3).join(", ")||"Adversaire";
  history.series.unshift({date:new Date().toLocaleDateString("fr-FR"), opponent:opp, type:"Scrim", lineup:{...prep.lineup}, games,
    scouting:{link:prep.link||"", players:prep.players||[]}}); // op.gg de l'adversaire gardé pour les futurs profils
  persist("history"); if(keepPrep){ flash("Série précédente enregistrée dans l'historique"); return; } clearPrep(); flash("Série enregistrée dans l'historique, préparation remise à zéro");
}
// Série terminée : la préparation de l'adversaire (op.gg, bans) est vidée, on garde notre nom et notre line-up
function clearPrep(){ prep.opponent=""; prep.link=""; prep.ids=[]; prep.players=[]; prep.request=null; prep.updatedAt=""; persist("prep"); }
// Stats de la game importées du client LoL (script d'export) : par rôle, nous contre eux
// Stats en miroir : rôle et champions au centre, puis de chaque côté la même stat (or, CS, KDA, dégâts) ; la meilleure valeur de chaque paire ressort
function statsHtml(st){ if(!st||!st.us) return "";
  const kda=x=>`${x.k}/${x.d}/${x.a}`, gk=v=>(v/1000).toFixed(1)+"k", ch=x=>{ const n=RIOT_KEY[String(x.c)]; return n?av(n,"sm"):""; };
  const kr=x=>(x.k+x.a)/Math.max(1,x.d), tot=(t,f)=>ROLES.reduce((a,r)=>a+(t[r]?t[r][f]||0:0),0);
  const cmp=(a,b,big)=>{ const d=a-b, t=big||0; return [d>t?"w":d<-t?"l":"", d<-t?"w":d>t?"l":""]; };
  const cols=[["Or",x=>x.gold,x=>gk(x.gold),500],["CS",x=>x.cs,x=>x.cs,10],["KDA",kr,kda,0.3],["Dégâts",x=>x.dmg,x=>gk(x.dmg),1500,"dm"]];
  const L=cols.slice().reverse();
  const head=`<tr>${L.map(c=>`<th class="${c[4]||""}">${c[0]}</th>`).join("")}<th class="mid">Nous · Eux</th>${cols.map(c=>`<th class="${c[4]||""}">${c[0]}</th>`).join("")}</tr>`;
  const row=r=>{ const u=st.us[r], t=st.them[r]; if(!u||!t) return "";
    const cl=cols.map(c=>cmp(c[1](u),c[1](t),c[3]));
    return `<tr>${L.map(c=>{ const i=cols.indexOf(c); return `<td class="${cl[i][0]} ${c[4]||""}">${c[2](u)}</td>`; }).join("")}<td class="mid">${ch(u)}<span class="rl2">${ROLE_NAMES[r]}</span>${ch(t)}</td>${cols.map((c,i)=>`<td class="${cl[i][1]} ${c[4]||""}">${c[2](t)}</td>`).join("")}</tr>`; };
  const TU={k:tot(st.us,"k"),d:tot(st.us,"d"),a:tot(st.us,"a"),gold:tot(st.us,"gold"),cs:tot(st.us,"cs"),dmg:tot(st.us,"dmg")}, TT={k:tot(st.them,"k"),d:tot(st.them,"d"),a:tot(st.them,"a"),gold:tot(st.them,"gold"),cs:tot(st.them,"cs"),dmg:tot(st.them,"dmg")};
  const ct=cols.map(c=>cmp(c[1](TU),c[1](TT),c[3]*5));
  const totRow=`<tr class="tot">${L.map(c=>{ const i=cols.indexOf(c); return `<td class="${ct[i][0]} ${c[4]||""}">${c[2](TU)}</td>`; }).join("")}<td class="mid"><span class="rl2">Total</span></td>${cols.map((c,i)=>`<td class="${ct[i][1]} ${c[4]||""}">${c[2](TT)}</td>`).join("")}</tr>`;
  const OB=[["Tours","towers"],["Drakes","drakes"],["Barons","barons"],["Héraut","herald"],["Larves","grubs"]];
  const obj=st.objUs&&st.objThem?`<table class="mirror obj">${OB.map(([n,f])=>{ const a=st.objUs[f]||0, b=st.objThem[f]||0; return `<tr><td class="${a>b?"w":a<b?"l":""}">${a}</td><td class="mid"><span class="rl2">${n}</span></td><td class="${b>a?"w":b<a?"l":""}">${b}</td></tr>`; }).join("")}</table>`:"";
  return `<div class="gstats"><h4>Stats de la game · ${st.min} min</h4><table class="mirror">${head}${ROLES.map(row).join("")}${totRow}</table>${obj}</div>`; }

// ---------- Revue de draft ----------
const prepFor=s=>(prep.opponent&&s.opponent&&prep.opponent.toLowerCase()===String(s.opponent).toLowerCase())?prep:{players:[],lineup:s.lineup};
const RVN=r=>r==="B"?"Botlane":ROLE_NAMES[r];
// Revues de draft en cache (mémoire + stockage local), calculées en tâche de fond après le chargement : l'Historique s'ouvre sans attendre
const RV_LS=LS+"-rv", RV_V="1.20"; let _rv=null, _rvT=null;
function hashStr(t){ let h=2166136261; for(let i=0;i<t.length;i++){ h^=t.charCodeAt(i); h=Math.imul(h,16777619); } return (h>>>0).toString(36)+t.length.toString(36); }
function rvStore(){ if(!_rv){ try{ _rv=JSON.parse(localStorage.getItem(RV_LS)||"null"); }catch(e){} if(!_rv||_rv.v!==RV_V||!_rv.m) _rv={v:RV_V,m:{}}; } return _rv; }
function rvKey(s,gi){ const p=prepFor(s); return hashStr(JSON.stringify([s.lineup,s.games.slice(0,gi+1).map(g=>[g.side,g.actions,g.result]),s.games[gi].stats||0,cfg.tiers,cfg.weights,cfg.roleOrder,cfg.excludeD,p===prep?[p.opponent,p.players]:0])); }
function rvSave(){ clearTimeout(_rvT); _rvT=setTimeout(()=>{ try{ localStorage.setItem(RV_LS,JSON.stringify(_rv)); }catch(e){} },800); }
function reviewOf(s,gi){ const st=rvStore(), k=rvKey(s,gi); if(k in st.m) return st.m[k]; let r=null; try{ r=draftReview(cfg,s,gi,prepFor(s)); }catch(e){} st.m[k]=r; rvSave(); return r; }
function rvWarm(){ const todo=[], live_=new Set(), S0=history.series; (S0||[]).forEach(s=>(s.games||[]).forEach((g,gi)=>{ if(g.result&&(g.actions||[]).some(Boolean)) todo.push([s,gi]); }));
  const idle=window.requestIdleCallback||(f=>setTimeout(()=>f({timeRemaining:()=>10}),60));
  const step=dl=>{ while(todo.length&&dl.timeRemaining()>3){ const [s,gi]=todo.shift(); live_.add(rvKey(s,gi)); reviewOf(s,gi); }
    if(todo.length) idle(step); else if(history.series===S0){ const st=rvStore(); for(const k in st.m) if(!live_.has(k)) delete st.m[k]; rvSave(); } };
  idle(step); }
function reviewHtml(s,gi){ const r=reviewOf(s,gi); if(!r||!r.picks.length) return "";
  const rk=p=>p.rank===1?`<b class="w">1er conseil</b>`:p.rank&&p.rank<=3?`<b>${p.rank}e conseil</b>`:p.rank?`<span class="l">${p.rank}e conseil</span>`:`<span class="l">hors des conseils</span>`;
  const pk=p=>`<tr><td>${av(p.name,"sm")} <b>${esc(p.name)}</b> <span class="muted">${ROLE_NAMES[p.role]}</span></td><td>${rk(p)}${p.score!=null?` <span class="muted">(${p.score})</span>`:""}</td><td class="muted">${p.top&&p.top.name!==p.name?`conseil n°1 : ${esc(p.top.name)} (${p.top.score})`:""}${p.best&&p.best.role!==p.role&&p.best.score>=(p.score||0)+8?`<br>meilleur pick toutes lignes : ${esc(p.best.name)} ${ROLE_NAMES[p.best.role]} (${p.best.score})`:""}</td></tr>`;
  const ln=l=>{ const pr=l.wr>=52?"w":l.wr<=48?"l":"", ok=l.gd==null?"":(l.wr>=52&&l.gd>0)||(l.wr<=48&&l.gd<0)?"✓":(l.wr>=52&&l.gd<0)||(l.wr<=48&&l.gd>0)?"✗":"";
    return `<tr><td><b>${RVN(l.role)}</b> ${esc(l.ours)}${l.ours2?" + "+esc(l.ours2):""} <span class="muted">vs</span> ${esc(l.theirs)}${l.theirs2?" + "+esc(l.theirs2):""}</td><td class="${pr}">${l.wr} %${l.counterpicked?" · contrée":""}</td><td class="${l.gd>0?"w":l.gd<0?"l":""}">${l.gd==null?"–":Math.abs(l.gd)<150?"≈ 0":(l.gd>0?"+":"")+(l.gd/1000).toFixed(1)+"k"}</td><td>${ok}</td></tr>`; };
  return `<div class="review"><h4>Revue de draft</h4>
    <p>Draft estimée à <b>${r.win} %</b> par l'outil · résultat : <b class="${r.result==="W"?"w":"l"}">${r.result==="W"?"victoire":"défaite"}</b></p>
    ${r.notes.length?`<div class="rvnotes">${r.notes.map(n=>`<div>⚠ ${esc(n)}</div>`).join("")}</div>`:""}
    <table class="rvt"><tr><th>Nos picks</th><th>Place dans les conseils</th><th></th></tr>${r.picks.map(pk).join("")}</table>
    <table class="rvt"><tr><th>Lanes</th><th>Prévu</th><th>${r.lanes.some(l=>l.at15)?"Or à 15 min":"Or fin de game"}</th><th></th></tr>${r.lanes.map(ln).join("")}</table>
    <p class="muted">Conseils recalculés avec vos pools et tier lists actuels. L'or (à 15 min si la timeline est disponible, sinon en fin de game) n'est qu'un indice du résultat des lanes.</p></div>`; }

// ---------- Analyse de la game (timeline) ----------
function gdSvg(a){ const W=600,H=110,n=a.gdc.length, mx=Math.max(1500,...a.gdc.map(Math.abs)), x=m=>8+m*(W-16)/Math.max(1,n-1), y=v=>H/2-v*(H/2-10)/mx;
  const pts=a.gdc.map((v,m)=>`${x(m).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const band=(m0,m1,c)=>m0<n?`<rect x="${x(m0)}" y="0" width="${Math.max(0,x(Math.min(m1,n-1))-x(m0))}" height="${H}" fill="${c}"/>`:"";
  const IC={D:"🐉",H:"👁",B:"👑",V:"🪲",A:"☠"};
  const marks=a.obj.map(o=>`<text x="${x(o.t/60).toFixed(1)}" y="${o.sd===0?12:H-3}" font-size="10" text-anchor="middle">${IC[o.ty]||"•"}</text>`).join("");
  return `<svg class="gdsvg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${band(0,15,"rgba(255,255,255,.03)")}${band(25,999,"rgba(255,255,255,.03)")}
    <line x1="0" x2="${W}" y1="${H/2}" y2="${H/2}" stroke="#3a4352" stroke-dasharray="3 3"/>${[10,15,20,25,30,35].filter(m=>m<n).map(m=>`<text x="${x(m)}" y="${H/2+11}" font-size="9" fill="#6b7587" text-anchor="middle">${m}'</text>`).join("")}
    <polyline points="${pts}" fill="none" stroke="#4da3ff" stroke-width="2"/>${marks}</svg>`; }
function analysisHtml(s,gi){ let a; try{ a=gameAnalysis(cfg,s,gi,prepFor(s)); }catch(e){ return ""; } if(!a) return "";
  const k=v=>v==null?"–":Math.abs(v)<150?"≈ 0":(v>0?"+":"")+(v/1000).toFixed(1)+"k", c=v=>v==null?"":v>=150?"w":v<=-150?"l":"", n0=v=>v==null?"–":(v>0?"+":"")+v;
  const mm=t=>`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`, ON={D:"Drake",H:"Héraut",B:"Baron",V:"Larves",A:"Atakhan"};
  const lanes=a.lanes.filter(l=>l.role!=="A"&&l.role!=="S").concat(a.lanes.filter(l=>l.role==="A"||l.role==="S"));
  return `<div class="review gan"><h4>Analyse de la game</h4>
    ${a.verdict?`<p><b>${esc(a.verdict)}</b> <span class="muted">(draft estimée à ${a.draftWin} %)</span></p>`:""}
    <div class="gdh"><span>Écart d'or (nous − eux)</span><span class="muted">10' <b class="${c(a.gd10)}">${k(a.gd10)}</b> · 15' <b class="${c(a.gd15)}">${k(a.gd15)}</b> · 20' <b class="${c(a.gd20)}">${k(a.gd20)}</b> · fin <b class="${c(a.gdEnd)}">${k(a.gdEnd)}</b></span></div>
    ${gdSvg(a)}<p class="muted sm">Icônes en haut : objectifs pris par nous · en bas : par eux (🐉 drake, 🪲 larves, 👁 héraut, 👑 baron).</p>
    <table class="rvt"><tr><th>Phase</th><th>Or gagné</th><th>Kills</th><th>Objectifs</th></tr>${a.phases.map(p=>`<tr><td><b>${p.name}</b> <span class="muted">${p.label}'</span></td><td class="${c(p.delta)}">${k(p.delta)}</td><td>${p.kills[0]} – ${p.kills[1]}</td><td>${p.obj[0]} – ${p.obj[1]}</td></tr>`).join("")}</table>
    <table class="rvt"><tr><th>Lanes</th><th>Or 10'</th><th>Or 15'</th><th>CS 15'</th><th>XP 15'</th></tr>${lanes.map(l=>`<tr><td><b>${RVN(l.role)}</b> <span class="muted">${esc(l.ours)} vs ${esc(l.theirs)}</span></td><td class="${c(l.gd10)}">${k(l.gd10)}</td><td class="${c(l.gd15)}">${k(l.gd15)}</td><td class="${l.cs15>=8?"w":l.cs15<=-8?"l":""}">${n0(l.cs15)}</td><td class="${l.xp15>=300?"w":l.xp15<=-300?"l":""}">${n0(l.xp15)}</td></tr>`).join("")}</table>
    <p class="sm">${a.fb?`First blood : <b class="${a.fb.sd===0?"w":"l"}">${a.fb.sd===0?"nous":"eux"}</b> (${mm(a.fb.t)})`:""}${a.ft?` · Première tour : <b class="${a.ft.sd===0?"w":"l"}">${a.ft.sd===0?"nous":"eux"}</b> (${mm(a.ft.t)})`:""}</p>
    ${a.obj.length?`<div class="objl">${a.obj.reduce((L,o)=>{ const p=L[L.length-1]; if(p&&p.ty===o.ty&&p.sd===o.sd&&o.ty==="V"&&o.t-p.t<=120){ p.n=(p.n||1)+1; return L; } L.push({...o}); return L; },[]).map(o=>`<span class="${o.sd===0?"w":"l"}">${mm(o.t)} ${ON[o.ty]||o.ty}${o.n>1?" ×"+o.n:""}${o.ty==="D"&&o.x?" "+esc(o.x.toLowerCase()):""}</span>`).join("")}</div>`:""}
    ${a.notes.length?`<div class="rvnotes">${a.notes.map(x=>`<div>• ${esc(x)}</div>`).join("")}</div>`:""}
    <p class="muted sm">Lecture automatique à partir des chiffres : elle ne voit ni la communication ni les décisions, à confronter avec la VOD.</p></div>`; }
// Ce qui fait gagner l'équipe (export Parthénon, 74 games) : carte fixe, aucun calcul
function teamEarlyHtml(){ if(typeof TEAM_EARLY==="undefined") return ""; const E=TEAM_EARLY, f=x=>`${x[1]}/${x[0]} (${Math.round(100*x[1]/x[0])} %)`;
  return `<section class="card rvsum"><h3>Ce qui fait gagner BBJ <span class="muted">Parthénon, ${TEAM_SUMMARY.games} games (juin → 26/11)</span></h3>
    <div class="rvgrid">
      <div><b>Or d'équipe à 15 min</b><span>Devant (+1 000) : ${f(E.gd15.ahead)}</span><span>Égal : ${f(E.gd15.even)}</span><span>Derrière (−1 000) : ${f(E.gd15.behind)}</span><span class="muted">À 10 min, devant : ${f(E.gd10.ahead)} · derrière : ${f(E.gd10.behind)}</span></div>
      <div><b>Premiers objectifs (pris / perdus)</b><span>First blood : ${f(E.first.blood[0])} / ${f(E.first.blood[1])}</span><span>1er drake : ${f(E.first.drake[0])} / ${f(E.first.drake[1])}</span><span>1re tour : ${f(E.first.tower[0])} / ${f(E.first.tower[1])}</span><span>1er Baron : ${f(E.first.baron[0])} / ${f(E.first.baron[1])}</span></div>
      <div><b>À retenir en draft</b><span>On convertit presque toujours une avance, on revient rarement : viser des compos qui gagnent l'early.</span><span>Côté rouge ${TEAM_SUMMARY.red[1]}/${TEAM_SUMMARY.red[0]} · bleu ${TEAM_SUMMARY.blue[1]}/${TEAM_SUMMARY.blue[0]} · 3e game de série ${f(E.game3)}</span></div>
    </div></section>`; }
let _revCache=null;
// Séries de démonstration (s.demo) : visibles dans l'historique, exclues du bilan, des stats et de l'export
const realSeries=()=>(history.series||[]).filter(s=>!s.demo);
function reviewSummaryHtml(){ const S=realSeries(); const key=JSON.stringify(S.map(s=>[s.date,s.opponent,s.games.map(g=>g.result+(g.stats?1:0))]))+JSON.stringify(cfg.tiers||{}).length;
  if(!_revCache||_revCache.key!==key){ let v=null; try{ v=reviewSummary(cfg,S,prepFor,reviewOf); }catch(e){} _revCache={key,v}; }
  const v=_revCache.v; if(!v||!v.games) return "";
  const pc=(a,b)=>b?Math.round(100*a/b)+" %":"–", wr=g=>g.n?`${g.w}/${g.n} (${pc(g.w,g.n)})`:"–";
  return `<section class="card rvsum"><h3>Bilan des drafts <span class="muted">${v.games} games</span></h3>
    <div class="rvgrid">
      <div><b>L'outil voit juste ?</b><span>Draft favorable (≥ 53 %) : ${wr(v.fav)} gagnées</span><span>Équilibrée : ${wr(v.neu)}</span><span>Défavorable (≤ 47 %) : ${wr(v.unf)}</span>
        <span>Lanes prévues gagnantes : ${v.laneFav.ok}/${v.laneFav.n} finies avec plus d'or</span><span>Lanes prévues perdantes : ${v.laneUnf.ok}/${v.laneUnf.n} finies avec moins d'or</span></div>
      <div><b>Suivons-nous les conseils ?</b><span>Picks dans le top 3 de l'outil : ${v.top3}/${v.picks} (${pc(v.top3,v.picks)})</span>
        <span>Games où ≥ 60 % des picks étaient dans le top 3 : ${wr(v.followed)}</span><span>Autres games : ${wr(v.notFollowed)}</span></div>
      <div><b>Par série</b>${v.series.map(s=>`<span>${esc(s.date)} vs ${esc(s.opp||"?")} : ${s.w}/${s.n} · draft ${s.win} % · top 3 ${s.t3} %</span>`).join("")}</div>
    </div><p class="muted">Ouvre une game pour sa revue détaillée. Peu de games pour l'instant : à lire comme une tendance, pas comme une vérité.</p></section>`; }
// Archive Parthénon (db/archive-parthenon.json) : 72 games de juin au 17/11, chargées seulement à l'ouverture de l'Historique,
// en lecture seule, jamais enregistrées dans le navigateur ni dans team.json, et exclues du bilan des drafts (picks sans ordre ni bans)
let ARCH=null, _archLoading=false;
// Nos premiers picks de confiance : main S d'un joueur qui gagne chez nous (games Parthénon + séries), ou champion S presque toujours banni contre nous
function refreshTeamFP(){ for(const k in TEAM_FP) delete TEAM_FP[k]; for(const k in TEAM_VS) delete TEAM_VS[k];
  (history.series||[]).concat(ARCH||[]).forEach(se=>(se.games||[]).forEach(g=>{ const us=[], th=[]; (g.actions||[]).forEach((a,k)=>{ if(!a||!a.name||STEPS[k][0]!=="pick") return; const r=a.role||(CHAMPS[a.name]?CHAMPS[a.name].roles[0]:null); (STEPS[k][1]===g.side?us:th).push([a.name,r]); });
    us.forEach(([c,r])=>{ const o=th.find(x=>x[1]===r); if(!o||!r) return; const k=c+"|"+r+"|"+o[0], x=TEAM_VS[k]=TEAM_VS[k]||{g:0,w:0}; x.g++; if(g.result==="W") x.w++; }); })); const ban={}, play={}, open={}, took={};
  // par game : champion laissé ouvert (ni banni ni pris en face) → l'avons-nous pris ?
  (history.series||[]).concat(ARCH||[]).forEach(se=>(se.games||[]).forEach(g=>{ const A=(g.actions||[]).filter(Boolean), banned=new Set(), ours=new Set(), theirs=new Set();
    (g.actions||[]).forEach((a,k)=>{ if(!a||!a.name) return; if(STEPS[k][0]==="ban") banned.add(a.name); else (STEPS[k][1]===g.side?ours:theirs).add(a.name); });
    if(!A.length) return; CHAMP_NAMES.forEach(c=>{ if(banned.has(c)||theirs.has(c)) return; open[c]=(open[c]||0)+1; if(ours.has(c)) took[c]=(took[c]||0)+1; }); }));
  (history.series||[]).concat(ARCH||[]).forEach(se=>(se.games||[]).forEach(g=>(g.actions||[]).forEach((a,k)=>{ if(!a||!a.name) return;
    if(STEPS[k][0]==="ban"&&STEPS[k][1]!==g.side) ban[a.name]=(ban[a.name]||0)+1;
    else if(STEPS[k][0]==="pick"&&STEPS[k][1]===g.side&&a.role&&!se.arch){ const x=play[a.name+"|"+a.role]=play[a.name+"|"+a.role]||{g:0,w:0}; x.g++; if(g.result==="W") x.w++; } })));
  ROLES.forEach(r=>{ const pid=prep.lineup[r]; CHAMP_NAMES.forEach(c=>{ const tr=tierFor(cfg,pid,r,c); if(!CHAMPS[c].roles.includes(r)||(tr!=="S"&&tr!=="A")) return;
    const tp=((TEAM_P[pid]||{})[r]||{})[c]||{g:0,w:0}, h=play[c+"|"+r]||{g:0,w:0}, g=tp.g+h.g, w=tp.w+h.w, b=ban[c]||0; let v=0, why=null;
    if(g>=6&&w/g>=0.55){ v=Math.min(1,0.5+(w/g-0.55)*3); why=`Main qui gagne chez nous : ${w} V / ${g} games`; }
    // Souvent banni contre nous : ne compte que si on le prend vraiment quand il est ouvert (≥ 30 % des games) et qu'il ne perd pas (≥ 50 % sur 3 games ou plus)
    const op=open[c]||0, tk=took[c]||0, rate=op?tk/op:0, wrOk=g<3||w/g>=0.5;
    if(b>=4&&op>=3&&rate>=0.3&&wrOk){ v=Math.max(v,0.5+0.3*Math.min(1,rate/0.6)); why=why||`Souvent banni contre nous (${b}×), pris ${tk}/${op} fois quand ouvert${g>=3?`, ${Math.round(w/g*100)} % de victoires`:""}`; }
    if(why) TEAM_FP[c]={v,why,roles:[r]}; }); }); }
function loadArchive(){ if(ARCH||_archLoading) return; _archLoading=true;
  fetch("db/archive-parthenon.json").then(r=>r.ok?r.json():null).then(d=>{ ARCH=(d&&d.series||[]).map(x=>Object.assign(x,{arch:true})); try{ refreshTeamFP(); }catch(e){} if(ui.tab==="hist") render(); }).catch(()=>{ ARCH=[]; }); }
const histAll=()=>(history.series||[]).concat(ui.archOpen&&ARCH?ARCH:[]);
function viewHistory(){
  loadArchive(); const S=histAll(), nLive=(history.series||[]).length;
  if(ui.hist&&S[ui.hist.s]&&S[ui.hist.s].games[ui.hist.g]){ const s=S[ui.hist.s], g=s.games[ui.hist.g];
    return `<div class="dtop"><button class="btn sm" data-act="hclose">← Historique</button><b>${esc(s.date)} · ${esc(s.type||"Scrim")} vs ${esc(s.opponent)} · Game ${ui.hist.g+1} ${g.result==="W"?"(victoire)":g.result==="L"?"(défaite)":""}</b></div>
      ${(()=>{ ui.histOpp=s.opponent||""; const h=`<section class="arena">${boardCol("B",g,true)}<div class="center">${finalHtml(g,"hist")}${s.arch?`<p class="muted sm">Archive Parthénon : picks sans ordre ni bans (non enregistrés), rôles déduits automatiquement.</p>`:""}${analysisHtml(s,ui.hist.g)}${s.arch?"":reviewHtml(s,ui.hist.g)}${statsHtml(g.stats)}</div>${boardCol("R",g,true)}</section>`; ui.histOpp=null; return h; })()}`; }
  if(!S.length) return teamEarlyHtml()+`<section class="card"><h3>Historique</h3><p class="muted">Aucune série enregistrée.</p></section>`+archHead();
  return teamEarlyHtml()+reviewSummaryHtml()+S.map((s,si)=>(si===nLive?archHead():"")+`<section class="card hs"><h3>${esc(s.date)} · vs ${s.arch?`<span class="muted">${esc(s.opponent)}</span>`:`<input class="hopp" data-act="hopp" data-s="${si}" value="${esc(s.opponent)}">`} <span class="tag ${seriesScore(s.games).split("-")[0]>seriesScore(s.games).split("-")[1]?"ok":"ko"}">${seriesScore(s.games)}</span>
    ${s.arch?`<span class="tag">Parthénon · ${s.games.length} games</span>`:`<button class="btn sm" data-act="htype" data-s="${si}" title="Changer le type">${esc(s.type||"Scrim")}${(s.type||"Scrim")==="Scrim"?` · ${s.games.length} games`:""}</button>`}${s.note?` <span class="muted">${esc(s.note)}</span>`:""}${!s.arch&&si<nLive&&!s.games.some(g=>g.stats)?(ui.delS===si?` <button class="btn sm l" data-act="hdel" data-s="${si}">Confirmer la suppression</button><button class="btn sm" data-act="hdelno">Non</button>`:` <button class="btn sm" data-act="hdel" data-s="${si}" title="Supprimer cette série (test, erreur). Les séries avec stats importées ne sont pas supprimables.">Supprimer</button>`):""}</h3>
    ${s.games.map((g,gi)=>{ const us=g.side, them=us==="B"?"R":"B", P=t=>g.actions.filter((a,i)=>a&&a.name&&STEPS[i][0]==="pick"&&STEPS[i][1]===t);
      return `<div class="hg" data-act="hview" data-s="${si}" data-g="${gi}"><b class="${g.result==="W"?"w":g.result==="L"?"l":""}">G${gi+1} ${g.result==="W"?"✓":g.result==="L"?"✗":"·"}</b><span class="muted">${us==="B"?"Blue":"Red"}</span>
        <span class="hp">${P(us).map(a=>av(a.name,"sm")).join("")}</span><span class="muted">vs</span><span class="hp">${P(them).map(a=>av(a.name,"sm")).join("")}</span>${g.note?`<span class="muted">${esc(g.note)}</span>`:""}</div>`; }).join("")}</section>`).join("")+(ui.archOpen&&ARCH&&ARCH.length?"":archHead());
}
function archHead(){ const n=ARCH?ARCH.reduce((t,s)=>t+s.games.length,0):0;
  return `<section class="card"><h3>Archive Parthénon <span class="muted">${ARCH?`${n} games, ${ARCH.length} soirées (juin → 17/11)`:"chargement…"}</span></h3><p class="muted">Toutes nos parties enregistrées avant l'outil : compos, stats, courbe d'or et objectifs. Pas d'ordre de draft ni de bans (le Parthénon ne les garde pas).</p>${ARCH&&ARCH.length?`<button class="btn sm" data-act="harch">${ui.archOpen?"Masquer l'archive":"Afficher l'archive"}</button>`:""}</section>`; }

// ---------- Draft ----------
function targetIndex(){ return ui.edit!=null? ui.edit : curStep(); }
const ourName=()=>prep.team||"BBJ", theirName=()=>(ui.histOpp!=null?ui.histOpp:prep.opponent)||"Adversaire";
// côté de BBJ : choisi d'un clic au début de chaque game, sauf si Drafter affiche BBJ / Blocked by Jungle
const curGameNo=()=>live.series.games.length+1;
const sideOk=()=>live.sideHow==="nom"||live.sideManual===curGameNo();
function sidePrompt(){ return `<div class="sidepick"><h2>Game ${curGameNo()} : de quel côté joue ${esc(ourName())} ?</h2>
  <div class="sidebtns"><button class="sbB" data-act="side" data-v="B">Blue</button><button class="sbR" data-act="side" data-v="R">Red</button></div></div>`; }
function viewDraft(){
  const d=live.draft, gameNo=live.series.games.length+1;
  const top=`<div class="dtop">
    <div class="gtabs">${live.series.games.map((g,k)=>`<button class="gtab ${ui.viewGame===k?"on":""} ${g.result==="W"?"w":g.result==="L"?"l":""}" data-act="viewgame" data-k="${k}">G${k+1}${g.result?(g.result==="W"?" ✓":" ✗"):""}</button>`).join("")}<button class="gtab ${ui.viewGame==null?"on":""}" data-act="viewgame" data-k="-1">Game ${gameNo}</button></div>
    ${ui.viewGame==null?`<div class="seg">${["B","R"].map(s=>`<button data-act="side" data-v="${s}" class="${d.side===s&&sideOk()?"on "+s:""}">${s==="B"?"Blue":"Red"}</button>`).join("")}</div>`:""}
    <div class="sl2">${ROLES.map(r=>`<span class="lu"><em>${ROLE_NAMES[r]}</em>${esc(prep.lineup[r])}</span>`).join("")}<button class="lnk" data-act="goprep">modifier</button></div>
    ${drafterLinked()?"":`<span class="simgrp"><button class="btn sm${ui.sim?" pri":""}" data-act="sim" title="Joue les bans et picks adverses (pool préparé, sinon méta). ↶ Retour = pause.">${ui.sim?(ui.simPause?"Adversaire auto ⏸":"Adversaire auto ✓"):"Adversaire auto"}${(()=>{ const sc=simCfg(); return ` · ${SIM_LVL[sc.lvl].t}${sc.fam&&FAMS[sc.plan]?" · "+FAMS[sc.plan].s:""}`; })()}</button><button class="btn sm${ui.simMenu?" pri":""}" data-act="simmenu" title="Réglages de l'adversaire auto">▾</button>${ui.simMenu?simMenuHtml():""}</span>`}${ui.confirmNew?`<span class="muted">Archiver la série en cours et repartir de zéro ?</span><button class="btn sm pri" data-act="newseries">Oui</button><button class="btn sm" data-act="cancelnew">Non</button>`:`<button class="btn sm" data-act="newseries" title="Archive la série en cours (la préparation adverse est gardée)">Nouvelle série</button>`}</div>`;
  if(ui.viewGame!=null){ const g=live.series.games[ui.viewGame];
    return top+`<section class="arena">${boardCol("B",g,true)}<div class="center">${finalHtml(g,true)}</div>${boardCol("R",g,true)}</section>`; }
  return top+`<section class="arena">${boardCol("B",d)}<div class="center${drafterLinked()?" linked":""}">${sideOk()?mStrip(d)+viewCenter():sidePrompt()}</div>${boardCol("R",d)}</section>`+(ui.scout?scoutModal():"");
}
function viewCenter(){
  const d=live.draft, i=targetIndex();
  const locked=false&&live.series.locked.length?`<div class="locked"><span>Fearless</span>${live.series.locked.map(n=>`<span class="lk" title="${esc(n)}">${av(n,"sm")}</span>`).join("")}</div>`:"";
  if(i===-1) return locked+finalHtml(d,false);
  const [t,s]=STEPS[i], ours=s===d.side, editing=ui.edit!=null;
  const who=editing?"CORRECTION":(ours?ourName():theirName());
  let h=`<div class="turn ${s}${ours?" ours":""}${editing?" edit":""}">${ours?'<img class="tlogo" src="data:image/webp;base64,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" alt="">':""}<span class="tw">${esc(who)}</span><span class="ta">${editing?(t==="ban"?"ban":"pick"):(t==="ban"?"BAN":"PICK")}</span></div>`+locked;

  if(ours&&!editing) h+=`<div class="sugg">${t==="ban"?banBubbles():duoRow()+pickBubbles()}</div>`;
  return h+grid();
}
let lastRecs={};
function bubble(x,role,dim){
  const hk=x.name+"|"+(role||""); lastRecs[hk]=x; const sel=ui.pending&&ui.pending.name===x.name;
  const ring=x.ring?` ring-${x.ring}`:"";
  return `<button class="bub${dim?" dim":""}${x.prep?" prep":""}${sel?" sel":""}${ring}" data-act="choose" data-n="${esc(x.name)}" ${role?`data-r="${role}"`:""} data-h="${esc(hk)}">
    ${av(x.name,"lg")}${x.rank?`<span class="sc rank${x.rank<=3?" hi":""}">${x.rank}</span>`:`<span class="sc ${x.top1?"top1":x.score>=85?"hi":x.score>=72?"md":""}" ${x.top1?'title="Meilleure suggestion de l\'outil à ce moment de la draft"':""}>${x.score}</span>`}${x.duo?'<span class="duom" title="Duo avéré avec un de vos picks">duo</span>':""}${x.offpool?'<span class="duom off" title="Hors de son pool, mais comble notre faiblesse">hors pool</span>':""}${x.ourFlex&&!x.duo&&!x.offpool&&teamPicksNames(live.draft,live.draft.side).length<3?`<span class="duom ofx" title="${esc("Flex chez nous : aussi joué "+x.ourFlex.map(r=>"en "+ROLE_NAMES[r]+" par "+((prep.lineup||{})[r]||ROLE_NAMES[r])).join(" et ")+". Pické tôt, il cache notre rôle.")}">flex</span>`:""}${(()=>{ const k=keyOf(x); return k?`<span class="kw ${k.neg?"neg":""}">${k.w}</span>`:""; })()}</button>`;
}
// Picks adverses au rôle incertain (flex) : alerte visible pendant nos picks ET nos bans
// Un flex adverse se résout dès que ses autres rôles possibles sont pris par d'autres picks (ex. Akali mid/top, puis Olaf top → Akali mid)
function resolveFlex(){ const d=live.draft; if(!d||!d.side) return; const them=d.side==="B"?"R":"B";
  d.actions.forEach((a,k)=>{ if(!a||!a.flex||!a.fxr||STEPS[k][0]!=="pick"||STEPS[k][1]!==them) return;
    const taken=d.actions.filter((b,j)=>b&&b!==a&&b.name&&!b.flex&&STEPS[j][0]==="pick"&&STEPS[j][1]===them).map(b=>b.role);
    const left=a.fxr.filter(r=>!taken.includes(r)); if(left.length<=1){ if(left[0]) a.role=left[0]; a.flex=false; delete a.fx; delete a.fxr; } });
  // Plusieurs flex qui se partagent les mêmes rôles (Akali + Yone, mid/top) : chacun va au joueur qui le joue le plus
  const F=d.actions.filter((a,k)=>a&&a.flex&&a.fxr&&STEPS[k][0]==="pick"&&STEPS[k][1]===them); if(F.length<2) return;
  const roles=[...new Set(F.flatMap(a=>a.fxr))], taken=d.actions.filter((b,j)=>b&&b.name&&!b.flex&&STEPS[j][0]==="pick"&&STEPS[j][1]===them).map(b=>b.role), open=roles.filter(r=>!taken.includes(r));
  if(open.length!==F.length) return; let P=[]; try{ P=prepPlayers(prep); }catch(e){ return; }
  const g=(c,r)=>{ const p=P.find(q=>q.role===r); const x=p&&p.list.find(y=>y.c===c); return x?x.g:0; };
  let best=null; permutations(open).forEach(perm=>{ if(!F.every((a,i)=>a.fxr.includes(perm[i]))) return; const t=F.reduce((s,a,i)=>s+g(a.name,perm[i]),0); if(!best||t>best.t) best={t,perm}; });
  if(!best||best.t<=0) return;
  // probabilité de l'attribution : poids en games de l'attribution retenue face à l'échange (écrasant = certain, plus d'échange)
  const alt=permutations(open).filter(pm=>pm.join()!==best.perm.join()&&F.every((a,i)=>a.fxr.includes(pm[i]))).map(pm=>F.reduce((s,a,i)=>s+g(a.name,pm[i]),0)), t2=Math.max(0,...alt);
  const pMain=best.t/(best.t+t2||1), stats=F.map(a=>({c:a.name, by:a.fxr.map(r=>{ const pl=P.find(q=>q.role===r), x=pl&&pl.list.find(y=>y.c===a.name); return {r, who:pl?String(pl.name).split("#")[0]:ROLE_NAMES[r], g:x?x.g:0, wr:x?x.wr:null}; })}));
  F.forEach((a,i)=>{ a.role=best.perm[i]; a.flex=false; delete a.fx; const sw=a.fxr.slice(); delete a.fxr; if(pMain<0.8){ a.swap=sw; a.swapP=pMain; a.swapStats=stats; } else { delete a.swap; } }); }
function swapBanner(){ const them=live.draft.side==="B"?"R":"B", S=teamPicks(live.draft,them).filter(p=>p.swap&&p.swapStats); if(S.length<2) return "";
  const st=S[0].swapStats, line=x=>`<b>${esc(x.c)}</b> : ${x.by.map(b=>`${ROLE_NAMES[b.r].toLowerCase()} ${b.g} games`).join(", ")}`;
  return `<div class="flexw"><b>⚠ Rôles probables : ${S.map(p=>`${esc(p.name)} ${ROLE_NAMES[p.role].toLowerCase()}`).join(", ")} — ${Math.round(100*S[0].swapP)} % de chances (d'après leurs games), échange possible</b><span>${st.map(line).join(" · ")}</span></div>`; }
function flexBanner(){ resolveFlex(); const fxs=teamPicks(live.draft,live.draft.side==="B"?"R":"B").filter(p=>p.flex&&p.fx);
  return swapBanner()+fxs.map(p=>`<div class="flexw"><b>⚠ ${esc(p.name)} : flex possible ${(p.fxr||[]).map(r=>ROLE_NAMES[r]).join(" / ")}</b><span>${esc(p.fx)}. Ne le counterpickez pas dans un rôle précis tant que son rôle n'est pas confirmé.</span></div>`).join(""); }
function pickBubbles(){ try{ refreshTeamFP(); }catch(e){}
  const r=memo("picks",()=>recommendPicks(cfg,live.series,live.draft,prep.lineup,24)); lastRecs={};
  // Mot-clé sous chaque suggestion : l'argument qui la distingue (un argument partagé par plus de la moitié de la ligne ne dit rien)
  Object.values(r).forEach(R=>{ const L=R.list.slice(0,14), f={}; L.forEach(x=>(x.args||[]).forEach(a=>{ const k=PICK_KW.find(([re])=>re.test(a)); if(k) f[k[1]]=(f[k[1]]||0)+1; }));
    L.forEach(x=>{ const ks=noMeta(x.args).map(a=>{ const k=PICK_KW.find(([re])=>re.test(a)); return k?k[1]:null; }).filter(Boolean);
      x.kwPick=ks.find(k=>f[k]<=L.length/2||k==="Génie"||k==="Counter")||null; }); });
  // Anneau vert : parmi les meilleurs de la ligne, ce pick punit la compo adverse (seulement les 3 premiers concernés, pour ne pas surcharger)
  Object.values(r).forEach(R=>R.list.filter(x=>x.exploit).slice(0,3).forEach(x=>{ if(x.score>=(R.list[0]?R.list[0].score:0)-12) x.ring="exploit"; }));
  // Picks 4-5 : bandeau + anneau bleu sur ce qui comble les faiblesses de notre compo (prioritaire sur le vert)
  const mine=teamPicksNames(live.draft,live.draft.side), gaps=mine.length>=3?familyGaps(mine):[];
  if(gaps.length) Object.values(r).forEach(R=>{ R.list.filter(x=>x.fill&&!x.offpool).slice(0,4).forEach(x=>x.ring="strat"); R.list.filter(x=>x.offpool).forEach(x=>x.ring="strat"); });
  const fxb=flexBanner();
  { let bx=null; Object.values(r).forEach(R=>R.list.forEach(x=>{ if(!x.offpool&&(!bx||x.score>bx.score)) bx=x; })); if(bx) bx.top1=true; }
  const nStrat=Object.values(r).reduce((t,R)=>t+R.list.filter(x=>x.ring==="strat").length,0);
  const banner=fxb+(gaps.length&&nStrat?`<div class="stratl deny"><i></i>Il manque à notre ${FAMS[planRead(mine).main].s} : ${gaps.map(g=>FAMS[g].s).join(" + ")} → en bleu (hors pool compris)</div>`:"");
  return banner+Object.keys(r).map(role=>`<div class="rrow"><div class="rl"><b>${ROLE_NAMES[role]}</b></div>
    <div class="bubs fill">${r[role].list.map(x=>bubble(x,role,false)).join("")||'<span class="muted">Pool vide</span>'}</div></div>`).join("");
}
function duoRow(){
  // Duo seulement quand on peut prendre les deux à la suite (R1-R2, B2-B3, B4-B5), et avec nos champions de confiance (S/A)
  const i=targetIndex(), us=live.draft.side; if(i<0||STEPS[i][0]!=="pick"||STEPS[i][1]!==us) return "";
  let j=i+1; while(STEPS[j]&&STEPS[j][0]==="pick"&&STEPS[j][1]!==us) j++; if(!STEPS[j]||STEPS[j][0]!=="pick") return ""; // encore un pick à nous avant la prochaine phase de bans
  const ok=(c,r)=>["S","A","B"].includes(tierFor(cfg,prep.lineup[r],r,c));
  const D=memo("duos",()=>recommendDuos(cfg,live.series,live.draft,prep.lineup,20)).filter(x=>ok(x.a.name,x.roles[0])&&ok(x.b.name,x.roles[1])); if(!D.length) return "";
  return `<div class="rrow duo"><div class="rl"><b>Duos</b></div><div class="bubs fill duos">${D.map(x=>`<button class="duob${x.team?" team":""}" data-act="duo" data-a="${esc(x.a.name)}" data-ra="${x.roles[0]}" data-b="${esc(x.b.name)}" data-rb="${x.roles[1]}" title="${esc(x.a.name)} + ${esc(x.b.name)}${x.pro?` · ${x.pro.n} games ensemble en pro (${x.pro.wr} % de victoires)`:""}${x.team?" · déjà joués en équipe":""}${x.answer?" · répond à leurs picks":""}${x.edge&&x.edge.why.length?` · botlane estimée ${x.edge.v>0?"+":""}${x.edge.v} pts (${esc(x.edge.why.join(", "))})`:""}">
     ${av(x.a.name,"md")}${av(x.b.name,"md")}</button>`).join("")}</div></div>`;
}
function banBubbles(){
  const r=memo("bans",()=>recommendBans(cfg,live.series,live.draft,prep,prep.lineup,24)); lastRecs={};
  r.forEach((x,k)=>{ x.rank=k+1; lastRecs[x.name]=x; });
  const phase2=live.draft.actions.filter((a,i)=>a&&STEPS[i][0]==="pick").length>=6;
  // Bans 4-5 : la stratégie (les priver de ce qui manque / casser leur synergie) et un anneau bleu sur les bans qui la servent
  const strat=phase2?memo("bstrat",()=>banStrategy(cfg,live.series,live.draft,prep.lineup,prep)):null;
  let nRing=0; if(strat) r.forEach(x=>{ if(x.fam===strat.mode){ x.ring="strat"; nRing++; } }); // tous les bans affichés qui servent la stratégie
  // Bans 1-3 : rappel de nos 3 premiers bans de la game précédente (souvent les mêmes), à part des autres suggestions
  let prevRow=""; const G=live.series.games, ti=targetIndex();
  if(!phase2&&G.length&&ti>=0&&ti<6&&STEPS[ti][1]===live.draft.side){ const g=G[G.length-1], un=unavailable(live.series,live.draft);
    const pb=STEPS.map((s,k)=>({s,k})).filter(x=>x.k<6&&x.s[0]==="ban"&&x.s[1]===g.side).map(x=>g.actions[x.k]).filter(a=>a&&a.name&&!a.miss).map(a=>a.name);
    const items=pb.filter(n=>!un.has(n)).map(n=>{ const x=r.find(y=>y.name===n); return {...(x||{name:n,why:[]}),rank:x?x.rank:null,score:"–",ring:null,why:[`Banni par nous en game ${G.length}`,...((x&&x.why)||[])]}; });
    if(pb.length) prevRow=`<div class="rrow prevb"><div class="rl"><b>Game ${G.length}</b><span>nos bans 1-3</span></div><div class="bubs">${items.length?items.map(x=>bubble(x,null,false)).join(""):'<span class="muted">déjà bannis ou joués</span>'}</div></div>`; }
  return `${flexBanner()}${strat&&nRing?`<div class="stratl ${strat.mode}"><i></i>${esc(strat.label)}</div>`:""}${prevRow}<div class="rrow"><div class="rl"><b class="rlban">Bans</b>${phase2?"<span>picks 4-5</span>":""}</div>
    <div class="bubs fill">${r.map(x=>bubble(x,null,false)).join("")}</div></div>`;
}
function grid(){
  const un=unavailable(live.series,live.draft); const q=normName(ui.gridQ); const p=ui.pending;
  let list=CHAMP_NAMES.filter(n=>ui.gridRole==="all"||CHAMPS[n].roles.includes(ui.gridRole));
  // Notre tour de pick : étoile sur nos champions S à B (tier du joueur du rôle filtré, sinon meilleur tier parmi nos rôles encore libres)
  const ti=targetIndex(), ourPick=ti>=0&&STEPS[ti][0]==="pick"&&STEPS[ti][1]===live.draft.side, TR={S:3,A:2,B:1};
  const freeR=ROLES.filter(r=>!teamPicks(live.draft,live.draft.side).some(a=>a.role===r&&!a.flex));
  const ourT=n=>{ if(!ourPick) return null; const rs=ui.gridRole==="all"?freeR.filter(r=>CHAMPS[n].roles.includes(r)):[ui.gridRole];
    let best=null; rs.forEach(r=>{ const t=tierFor(cfg,prep.lineup[r],r,n); if(TR[t]&&(!best||TR[t]>TR[best.t])) best={t,r}; }); return best; };
  const T={}; list.forEach(n=>T[n]=ourT(n));
  if(ourPick&&ui.gridRole!=="all") list=list.slice().sort((a,b)=>(un.has(a)-un.has(b))||((T[b]?TR[T[b].t]:0)-(T[a]?TR[T[a].t]:0))||a.localeCompare(b));
  return `<div class="gridbox"><div class="gtools"><input id="gq" data-act="gq" value="${esc(ui.gridQ)}" placeholder="Rechercher un champion…" autocomplete="off">
    ${[["all","Tous"],...ROLES.map(r=>[r,ROLE_NAMES[r]])].map(([k,l])=>`<button class="rf ${ui.gridRole===k?"on":""}" data-act="grole" data-v="${k}">${l}</button>`).join("")}</div>
    <div class="cgrid">${list.map(n=>{ const off=un.has(n)&&!(ui.edit!=null&&live.draft.actions[ui.edit]&&live.draft.actions[ui.edit].name===n);
      const nq=normName(n); return `<button class="gc${off?" off":""}${p&&p.name===n?" sel":""}" ${off?"disabled":""}${q&&!nq.includes(q)?" hidden":""} data-q="${esc(nq)}" data-act="choose" data-n="${esc(n)}" ${ourPick?"":`title="${esc(n)}"`}>${av(n,"md")}${T[n]?`<i class="star t${T[n].t}">★</i>`:""}<span>${esc(n)}</span></button>`; }).join("")}</div>
    <div class="cbar">${p?`${av(p.name,"md")}<b>${esc(p.name)}</b>`:`<span class="muted">Clique un champion puis confirme (double-clic = direct)</span>`}<span class="sp"></span>
      ${ui.edit!=null?`<button class="btn" data-act="clearslot">Vider</button><button class="btn" data-act="canceledit">Annuler</button>`:(curStep()!==0?`<button class="btn" data-act="undo" title="Annuler la dernière étape">↶ Retour</button>`:"")}
      <button class="btn pri confirm" data-act="confirm" ${p?"":"disabled"}>Confirmer</button></div></div>`;
}
// Arguments d'un ban (synthèse) : les 3 raisons les plus fortes, sans les généralités
const BAN_PRIO=[[/^Enferme en/,"Enferme"],[/Pick préparé/,"Préparé"],[/^Compléterait leur compo/,"Complète"],[/^Renforcerait/,"Synergie"],[/^Counter de votre/,"Counter"],[/^Nous a souvent battus/,"Nous bat"],[/^One-trick/,"POOL"],[/^Son champion le plus joué/,"POOL"],[/^Ils ont banni/,"Préparé"],[/^Banni par eux/,"Préparé"],[/^Punit|^Poke dangereux|^Fort en early/,"Punit"],[/^Confort n°/,"POOL"],[/^Synergie avec leur/,"Synergie"],[/^Contre nos/,"Counter"],[/^Blindable/,"Blind"],[/^Joué par/,"POOL"],[/^Fearless/,null],[/^Très banni|^Présent dans/,"Méta"],[/^Fort en solo Q/,"Méta"],[/^Beaucoup joué mais/,null]];
// Place du champion dans le pool du joueur adverse : OTP (≥ 30 % de ses games et ≥ 60 games), Main (≥ 12 % ou ≥ 40 games), sinon Confort
function poolTag(name,role){ const pl=(prep.players||[]).find(q=>q.role===role); if(!pl) return null; const e=(pl.champs||[]).find(c=>findChamp(c[0])===name); if(!e) return null;
  const tot=(pl.w&&pl.l?pl.w+pl.l:0)||(pl.champs||[]).reduce((t,c)=>t+(+c[1]||0),0)||1, g=+e[1], sh=g/tot;
  return {t:sh>=0.3&&g>=60?"OTP":sh>=0.12||g>=40?"Main":"Confort", g, wr:e[2], sh:Math.round(sh*100), who:pl.name.split("#")[0]}; }
// Arguments raccourcis : droit au but, sans phrases
const SHORT=[[/^Sûr en blind : pas de gros counter$/,"Blind : aucun gros counter"],[/^Risqué en blind : craint /,"Craint en blind : "],[/^Risqué en blind$/,"Craint en blind"],[/^Punit leur compo : leur compo /,"Punit leur "],[/^Punit leur compo : leur manque d'/,"Punit : pas d'"],[/^Punit leur compo : leur /,"Punit : "],[/^Synergie avec /,"Synergie "],[/^Duo avéré avec /,"Duo "],[/^Duo avéré possible avec (.+) au pick suivant$/,"Duo possible : $1"],[/^Très fort en ce moment \((\d+) drafts pro\)$/,"Méta : $1 drafts pro"],[/^Très fort en ce moment$/,"Fort en méta"],[/^Perd contre /,"Perd vs "],[/^Faible dans la méta actuelle$/,"Faible en méta"],[/^Rarement pické aussi tôt$/,"Rare si tôt"],[/^Contre leur compo (A[PD]) \((\d+) % de dégâts (magiques|physiques)\)$/,"Anti-$1 : $2 % $3 en face"],[/^Dernier pick : counter de /,"Counter "],
  [/^Compléterait leur compo : (.+) qui leur manque$/,"Leur apporterait : $1"],[/^Pick préparé : ils ont banni ses counters$/,"Préparé : ses counters bannis"],[/^Counter de votre /,"Counter de notre "],[/^Renforcerait leur (.+) \(déjà (\d+) champions\) : synergie à casser$/,"Renforcerait leur $1 ($2)"],[/^Sûr en blind pour eux$/,"Blind pour eux"],[/^Nous a souvent battus en scrim /,"Nous bat en scrim "]];
const shorten=t=>SHORT.reduce((s,[re,r])=>s.replace(re,r),String(t)).replace(/^Contre nos (.+)$/,(m,a)=>"Contre nos "+a.replace(/ \([\d.]+ % pour nous\)/g,"")).replace(/^Présent dans (\d+) drafts pro.*$/,"Pro : $1 drafts").replace(/^Fort en solo Q Master\+ \(([\d.]+) %\)$/,"Solo Q : $1 %");
function banArgs(x){ if(x.args) return x; const w=(x.why||[]).map(t=>t.replace(/^⚠\s*/,"")), out=[]; let kw=null, who=null;
  w.forEach(t=>{ const m=t.match(/^Préparation n°\d+ · (.+)$/); if(m) who=m[1]; });
  if(!who&&x.role){ const pl=(prep.players||[]).find(q=>q.role===x.role); if(pl){ const e=(pl.champs||[]).find(c=>findChamp(c[0])===x.name); who=`${pl.name.split("#")[0]} (${ROLE_NAMES[x.role]})${e?` · ${e[1]} games dessus, ${e[2]} %`:" · hors de son pool habituel"}`; } }
  const pt=x.role?poolTag(x.name,x.role):null; if(pt) who=`${pt.who} · ${pt.t} : ${pt.g} games (${pt.sh} % de ses parties), ${pt.wr} %${simRealistic(x.name,x.role)?"":` · pick atypique en ${ROLE_NAMES[x.role].toLowerCase()}`}`;
  BAN_PRIO.forEach(([re,k])=>{ if(!k) return; w.forEach(t=>{ if(re.test(t)&&!out.includes(t)&&out.length<3){ if(k==="POOL"){ if(!kw) kw=pt?pt.t:"Confort"; return; } out.push(t.replace(/^Pick préparé par leurs bans$/,"Pick préparé : ils ont banni ses counters").replace(/^((?:Confort n°\d+|Son champion le plus joué|One-trick)[^·]*·[^·]*?)\s*·.*$/,"$1").replace(/…$/,"").replace(/^Blindable$/,"Sûr en blind pour eux")); if(!kw) kw=k; } }); });
  if(!kw&&pt) kw=pt.t; if(pt&&pt.t==="OTP"&&kw!=="Enferme"&&kw!=="Préparé") kw="OTP";
  // pas deux fois le même argument (« One-trick » et « One-trick (240 games, 56 %) ») : on garde la version la plus précise
  const A=out.map(shorten), key=t=>t.toLowerCase().replace(/\(.*$/,"").replace(/[^a-zà-ÿ' ]/g," ").trim().split(/\s+/).slice(0,2).join(" ");
  const ded=[]; A.forEach(t=>{ const k=key(t), j=ded.findIndex(u=>key(u)===k||key(u).startsWith(k)||k.startsWith(key(u))); if(j<0) ded.push(t); else if(t.length>ded[j].length) ded[j]=t; });
  return {...x, args:ded, kw, who:x.prep?null:who}; }
const PICK_KW=[[/^Bat les deux/,"Counter ×2"],[/^Notre réponse à/,"Habitude"],[/^Équilibre les dégâts/,"Dégâts"],[/^Pick de génie/,"Génie"],[/^Contre leur compo AP/,"Anti-AP"],[/^Contre leur compo AD/,"Anti-AD"],[/^Counter |^Dernier pick : counter/,"Counter"],[/^Bat leur/,"Bat leur plan"],[/^Comble|^Apporte : /,"Comble"],[/^Duo avéré/,"Duo"],[/^Synergie/,"Synergie"],[/^Sûr en blind/,"Blind"],[/^1er pick prouvé|^First pick/,"1er pick"],[/^Notre first pick|^Main qui gagne|^Banni \d+ fois|^Souvent banni/,"Confiance"] ];
function keyOf(x){ if(x.args&&x.verdict){ if("kwPick" in x) return x.kwPick?{w:x.kwPick}:(x.alert&&!x.args.length?{w:"⚠",neg:true}:null); const a=x.args[0]; if(!a) return x.alert?{w:"⚠",neg:true}:null; const k=PICK_KW.find(([re])=>re.test(a)); return k?{w:k[1]}:null; }
  const b=banArgs(x); return b.kw?{w:b.kw}:null; }
const noMeta=A=>(A||[]).filter(a=>!/^Très fort en ce moment/.test(a));
function tipHtml(x){
  if(x.args&&x.verdict) return `<b>${esc(x.name)}</b> <span class="sc">${x.score} · ${x.verdict}</span>${(x.botl||[]).length?`<div class="kwho">${x.botl.map(esc).join("<br>")}</div>`:""}${noMeta(x.args).length?`<ul class="kargs">${noMeta(x.args).map(a=>`<li>${esc(shorten(a))}</li>`).join("")}</ul>`:""}${x.alert?`<div class="kwarn">⚠ ${esc(shorten(x.alert))}</div>`:""}`;
  if(!x.score||x.rank||x.prep!=null){ const b=banArgs(x); if(b.args.length) return `${x.prep&&x.rank&&x.role?`<b class="kban">Ban n°${x.rank} : ${esc(ROLE_NAMES[x.role])}</b>`:`<b>${esc(x.name)}</b> <span class="sc">${x.rank?"ban n°"+x.rank:""}</span>`}${b.who?`<div class="kwho">${esc(b.who)}</div>`:""}<ul class="kargs">${b.args.map(a=>`<li>${esc(a)}</li>`).join("")}</ul>`; }
  const parts=(x.parts||[]).filter(p=>!p[3]);
  return `${x.prep&&x.rank&&x.role?`<b class="kban">Ban n°${x.rank} : ${esc(ROLE_NAMES[x.role])}</b>`:`<b>${esc(x.name)}</b> <span class="sc">${x.rank?"ban n°"+x.rank:x.score+"/100"}</span>`}${parts.length?`<div class="bars b${parts.length}">${parts.map(p=>`<span><i style="width:${Math.round(p[1]*100)}%"></i><em>${p[0]}</em></span>`).join("")}</div>`:""}<div class="why">${x.why.map(esc).join("<br>")}</div>`;
}
function finalHtml(d,ro){
  const A=analyzeFinal(cfg,d,prep,prep.lineup); const us=d.side;
  const card=(lbl,T)=>`<div class="acard"><em>${esc(lbl)}</em><div>${T.tags.strong.map(x=>`<span class="tag ok">${esc(x)}</span>`).join("")||'<span class="muted">—</span>'}</div>
    ${T.tags.weak.length?`<div>${T.tags.weak.map(x=>`<span class="tag ko">${esc(x)}</span>`).join("")}</div>`:""}
    ${(()=>{ const p=T.synList.filter(x=>!/\(-/.test(x)), n=T.synList.filter(x=>/\(-/.test(x)); return (p.length?`<div class="muted">Synergies : ${p.map(esc).join(" · ")}</div>`:"")+(n.length?`<div class="muted">Anti-synergies : ${n.map(esc).join(" · ")}</div>`:""); })()}</div>`;
  return `<div class="final"><div class="winbox"><div class="wl">${esc(us==="R"?theirName():ourName())}</div><div class="wbar${us==="R"?" rev":""}"><i style="width:${A.win}%"></i><b>${A.win} %</b></div><div class="wl r">${esc(us==="R"?ourName():theirName())}</div></div>
    ${A.plan.key&&A.plan.key.length?`<div class="row c">${A.plan.key.map(k=>`<span class="tag ok">${esc(k)}</span>`).join("")}</div>`:""}
    <div class="acards">${us==="R"?card(theirName(),A.them)+card(ourName(),A.us):card(ourName(),A.us)+card(theirName(),A.them)}</div>
    ${A.lanes.length?`<div class="lanes">${A.lanes.map(l=>`<span class="lane ${l.wr>=53?"w":l.wr<=47?"l":""}" ${l.detail?`title="${esc(l.detail)}"`:""}>${l.role==="B"?"Botlane":ROLE_NAMES[l.role]} : ${(()=>{ const o=av(l.ours,"xs")+(l.ours2?av(l.ours2,"xs"):""), t=av(l.theirs,"xs")+(l.theirs2?av(l.theirs2,"xs"):""); return us==="R"?t+" vs "+o:o+" vs "+t; })()} <b title="${l.est?"Estimation (pas de duel mesuré)":"Notre winrate"}">${l.est?"≈":""}${l.wr}%</b></span>`).join("")}</div>`:""}
    ${[["Early (0-14 min)",A.plan.early],["Mid game (14-25 min)",A.plan.mid],["Late game",A.plan.late]].filter(x=>x[1]&&x[1].length).map(x=>`<div class="ph"><em>${x[0]}</em><ul class="plan">${x[1].map(p=>`<li>${esc(p)}</li>`).join("")}</ul></div>`).join("")}
    ${buildsHtml(d,ro==="hist"?((histAll()[(ui.hist||{}).s]||{}).lineup||null):prep.lineup)}
    ${d===live.draft||live.series.games.includes(d)?`<div class="row c res"><span class="muted">Résultat :</span><button class="btn sm ${d.result==="W"?"on w":""}" data-act="result" data-v="W">Victoire</button><button class="btn sm ${d.result==="L"?"on l":""}" data-act="result" data-v="L">Défaite</button></div>`:""}
    ${ro==="hist"?"":ro?`<div class="row c"><button class="btn" data-act="viewgame" data-k="-1">Retour à la draft en cours</button></div>`:`<div class="row c"><button class="btn big" data-act="undo" title="Revenir à l'étape précédente pour modifier la draft">↶ Retour</button>${live.series.games.length+2<=5?`<button class="btn pri big" data-act="nextgame">Partie suivante → game ${live.series.games.length+2}</button>`:""}<button class="btn big" data-act="endseries" title="Archive la série et lance l'export des stats depuis le client LoL">Fin de série</button><span class="muted">Clique un champion adverse pour le corriger (les nôtres : bouton « Corriger ce pick » dans leur build)</span></div>`}</div>`;
}
// Builds adaptés (fin de draft) : un clic sur un de nos champions ouvre son build (icônes), items adaptés surlignés et expliqués
const ITEM_NAMES_LONG=Object.keys(ITEM_META).sort((a,b)=>b.length-a.length);
const itFr=n=>(ITEM_META[n]||[])[2]||n;
const frItems=t=>ITEM_NAMES_LONG.reduce((s,n)=>s.indexOf(n)<0?s:s.split(n).join(itFr(n)),t);
function itIco(n,cls=""){ const m=ITEM_META[n]; if(!m) return `<span class="it none ${cls}" title="${esc(n)}">?</span>`; return `<span class="it ${cls}" style="--c:${m[0]%12};--r:${Math.floor(m[0]/12)}" title="${esc(m[2]+" · "+n)}"></span>`; }
function draftComplete(d){ return d&&["B","R"].every(t=>teamPicks(d,t).filter(a=>a.role&&!a.miss).length>=5); }
function buildsOf(d){ if(!draftComplete(d)) return null; const us=d.side, them=us==="B"?"R":"B", P=t=>teamPicks(d,t).filter(a=>a.role&&!a.miss).map(a=>({name:a.name,role:a.role}));
  try{ return draftBuilds(P(us),P(them)); }catch(e){ return null; } }
function buildsHtml(d,lineup){ const r=buildsOf(d); if(!r) return "";
  const B=r.builds.slice().sort((a,b)=>ROLES.indexOf(a.role)-ROLES.indexOf(b.role)), n=B.filter(b=>b.changed.length||b.bootsChanged).length;
  const kOf=name=>d.actions.findIndex((a,i)=>a&&a.name===name&&STEPS[i][0]==="pick"&&STEPS[i][1]===d.side);
  return `<div class="bldhint"><b>Builds adaptés à la draft</b><span class="muted">clique sur un de nos champions${n?` · ${n} adapté${n>1?"s":""} à cette draft`:""}</span>
    <div class="bldav">${B.map(b=>`<button class="bldc${b.changed.length||b.bootsChanged?" chg":""}" data-act="bld" data-k="${kOf(b.name)}" title="Build de ${esc(b.name)}">${av(b.name,"md")}${b.changed.length||b.bootsChanged?"<i>!</i>":""}</button>`).join("")}</div></div>`; }
function bldCtx(){ const B=ui.bld; if(!B) return null;
  if(B.src==="hist"){ const s=histAll()[(ui.hist||{}).s]; const g=s&&s.games[(ui.hist||{}).g]; return g?{d:g,lineup:s.lineup||null,edit:false}:null; }
  if(B.src==="vg"){ const g=live.series.games[ui.viewGame]; return g?{d:g,lineup:prep.lineup,edit:false}:null; }
  return {d:live.draft,lineup:prep.lineup,edit:true}; }
function buildModal(){ const c=bldCtx(); if(!c) return ""; const a=c.d.actions[ui.bld.k]; const r=a&&buildsOf(c.d); const b=r&&r.builds.find(x=>x.name===a.name); if(!b) return "";
  const pl=c.lineup&&c.lineup[b.role], adapted=b.changed.length||b.bootsChanged;
  const box=(it,txt)=>`<div class="bwhy">${itIco(it,"sm")}<div><b>${esc(itFr(it))}</b><span>${esc(frItems(txt))}</span></div></div>`;
  return `<div class="scmodal" data-act="bldclose"><div class="scbox bldbox" data-act="none">
    <div class="bmh">${av(b.name,"xl")}<div class="bmt"><b>${esc(b.name)}</b><span class="muted">${ROLE_NAMES[b.role]}${pl?" · "+esc(pl):""}</span></div><button class="btn sm" data-act="bldclose" title="Fermer">✕</button></div>
    <div class="bldsum"><span class="muted">En face :</span>${enemyBuildSummary(r.enemy).map(t=>`<span class="tag">${esc(t)}</span>`).join("")}</div>
    <div class="bitems">${b.items.map((it,k)=>`<div class="bi${b.changed.includes(it)?" chg":""}">${itIco(it,"lg")}<i class="n">${k+1}</i></div>`).join("")}${b.boots?`<div class="bi boots${b.bootsChanged?" chg":""}">${itIco(b.boots,"lg")}<i class="n">bottes</i></div>`:""}</div>
    ${b.base?"":'<p class="muted sm">Pas de build de base enregistré pour ce champion : seuls les items adaptés à la draft sont indiqués.</p>'}
    ${b.comps.length?`<div class="bcomp">À acheter tôt : ${b.comps.map(x=>`${itIco(x,"sm")} ${esc(itFr(x))}`).join(" · ")}</div>`:""}
    ${b.changed.slice().sort((x,y)=>b.items.indexOf(x)-b.items.indexOf(y)).map(it=>b.reasons[it]?box(it,b.reasons[it]):"").join("")}${b.bootsChanged?box(b.boots,b.bootsWhy):""}
    ${b.late.length?`<div class="bcomp">Si la partie dure : ${b.late.map(x=>`${itIco(x,"sm")} ${esc(itFr(x))}`).join(" · ")}</div>${b.late.map(it=>b.reasons[it]?box(it,b.reasons[it]):"").join("")}`:""}
    ${b.notes.map(t=>`<p class="muted sm">${esc(frItems(t))}</p>`).join("")}
    ${adapted||b.late.length?"":'<p class="muted">Build habituel : rien dans leur draft ne demande de l\'adapter.</p>'}
    <div class="bmf"><span class="muted sm">Base : build le plus joué sur OP.GG ${BUILD_PATCH} (Émeraude+). Items surlignés : adaptés à cette draft.</span>${c.edit?`<button class="btn sm" data-act="editslot" data-k="${ui.bld.k}">Corriger ce pick</button>`:""}</div>
  </div></div>`; }
function boardCol(team,d,ro){
  const i=ro?-1:targetIndex(); const active=!ro&&i>=0&&STEPS[i][1]===team;
  const slots=STEPS.map((s,k)=>({s,k})).filter(x=>x.s[1]===team);
  const bans=slots.filter(x=>x.s[0]==="ban"), picks=slots.filter(x=>x.s[0]==="pick");
  const hv=k=>!ro&&!(k===i&&ui.pending)&&ui.hover&&ui.hover.k===k&&!d.actions[k]&&d===live.draft;
  const pv=k=>!ro&&k===i&&ui.pending?ui.pending.name:hv(k)?ui.hover.name:null;
  const ban=x=>{const a=d.actions[x.k], p=pv(x.k); return `<button class="ban ${x.k===i?"cur":""} ${p?"pv":""}${hv(x.k)?" hov":""}" ${hv(x.k)?`title="${esc(p)} survolé sur Drafter (pas encore validé)"`:""} ${ro?"disabled":""} data-act="editslot" data-k="${x.k}">${p?av(p,"md"):a&&a.miss?`<span class="miss" title="Ban raté">∅</span>`:a?av(a.name,"md"):""}</button>`;};
  // Pool restant de l'adversaire : pour chaque rôle encore libre, ses champions les plus joués encore disponibles
  let pools=null, pi=0;
  if(!ro&&team!==d.side){ try{ pools=(prep.players||[]).length?predictEnemy(cfg,live.series,{...d,actions:d.actions.map(a=>a&&a.flex?{...a,flex:false}:a)},prep,prep.lineup,5).map(q=>({...q,list:q.list.map(c=>({name:c.name,why:c.why,danger:c.danger}))})):null; }catch(e){ pools=null; } }
  // Nos idées de picks pendant les bans 1 : bulles dans nos premières cases (bleu : first pick ; rouge : paires R1-R2)
  let ideas=null; const pk0=d.actions.findIndex(a=>!a);
  if(!ro&&team===d.side&&pk0>=0&&pk0<6&&sideOk()){ try{ ideas=pickIdeas(cfg,live.series,d,prep.lineup,14); }catch(e){ ideas=null; } }
  let ii=0; const full=draftComplete(d)&&(ro||i===-1);
  const pick=x=>{const a=d.actions[x.k], p=pv(x.k);
    if(ideas&&ideas.kind==="R"&&ii===1&&!a&&!p){ ii++; return ""; } // rouge : la case R2 est fusionnée avec R1
    if(!a&&!p&&ideas&&ideas.list.length&&ii<1){ ii++;
      return `<div class="pk empty pred ideas${ideas.kind==="R"?" tall":""}"><div class="prl">${ideas.kind==="B"?"Idées de first pick":"Idées de paires R1-R2"}</div><div class="prb fit1">${ideas.kind==="B"
        ?ideas.list.slice(0,5).map(c=>`<span class="prc" title="${esc(c.name+" · "+ROLE_NAMES[c.role]+" · score "+c.score+" · "+c.why.slice(0,3).join(" · "))}">${av(c.name,"md")}<em>${c.score}</em></span>`).join("")
        :ideas.list.slice(0,5).map(c=>`<span class="pair v" title="${esc(c.a.name+" + "+c.b.name+" · score "+c.score+" · "+c.why.join(" · "))}">${av(c.a.name,"sm")}${av(c.b.name,"sm")}<em>${c.score}</em></span>`).join("")}</div></div>`; }
    // un champion présélectionné (pas encore confirmé) occupe la case : il « consomme » la ligne de son rôle pour ne pas décaler les suivantes
    if(!a&&p&&pools&&pools.length>pi){ const rs=CHAMPS[p]?CHAMPS[p].roles:[]; let j=pools.findIndex((q,k)=>k>=pi&&rs[0]===q.role); if(j<0) j=pools.findIndex((q,k)=>k>=pi&&rs.includes(q.role)); if(j<0) j=pi; pools.splice(pi,0,pools.splice(j,1)[0]); pi++; }
    if(!a&&!p&&pools&&pools[pi]){ const q=pools[pi++];
      return `<div class="pk empty pred ${x.k===i?"cur":""}"><div class="prl">${ROLE_NAMES[q.role]}${q.player?` · ${esc(q.player)}`:""}</div><div class="prb">${q.list.length?q.list.map(c=>`<span class="prc${c.danger?" dgr":""}" title="${esc((c.danger?"⚠ Très dangereux pour votre compo · ":"")+c.name+" · "+(c.why||[]).slice(0,3).join(" · "))}">${av(c.name,"md")}</span>`).join(""):'<span class="muted">pool épuisé</span>'}</div></div>`; }
    if(!a&&!p) return `<div class="pk empty ${x.k===i?"cur":""}"></div>`;
    if(a&&a.miss&&!p) return `<div class="pk miss ${x.k===i?"cur":""}" ${ro?"":`data-act="editslot" data-k="${x.k}" title="Clique pour indiquer le champion"`}><span class="miss">∅</span><div class="pki"><span class="muted">Pick raté : clique pour corriger</span></div></div>`;
    if(p) return `<div class="pk cur pv${hv(x.k)?" hov":""}">${av(p,"xl")}<div class="pki"><span class="nm">${esc(p)}</span><span class="muted">${hv(x.k)?"survolé sur Drafter":"à confirmer"}</span></div></div>`;
    const roles=CHAMPS[a.name]?CHAMPS[a.name].roles:ROLES;
    const bk=full&&team===d.side;
    return `<div class="pk ${x.k===i?"cur":""}${bk?" bk":""}"><button class="pkb" ${ro&&!bk?"disabled":""} data-act="${bk?"bld":"editslot"}" data-k="${x.k}" title="${bk?"Voir le build adapté à la draft":"Corriger"}">${av(a.name,"xl")}${bk?'<i class="bkb">build</i>':""}</button><div class="pki"><span class="nm">${esc(a.name)}${a.fx&&a.flex?` <b class="fxq" title="${esc("Flex possible : "+a.fx)}">Flex ?</b>`:a.flex?" <b class='fx'>*</b>":""}</span>
      <div class="pkrow">${ro?`<span class="muted">${ROLE_NAMES[a.role]||""}</span>`:`<select data-act="role" data-k="${x.k}">${ROLES.map(r=>`<option value="${r}" ${a.role===r?"selected":""}>${ROLE_NAMES[r]}${roles.includes(r)?"":" ?"}</option>`).join("")}</select>`}${famIcons(a.name)}</div>${a.fx&&a.flex?`<div class="fxl">${(a.fxr||[]).map(r=>ROLE_NAMES[r]).join(" ou ")} ?</div>`:""}</div>
      ${ro?"":`<button class="flex ${a.flex?"on":""}" data-act="flex" data-k="${x.k}" title="Flex pick : rôle incertain">*</button>`}</div>`;};
  const name=d.side===team?ourName():theirName();
  return `<div class="colw"><div class="tname ${team}">${esc(name)}</div><div class="col ${team}${d.side===team?" us":""}${active?" active":""}">
    <div class="bans">${bans.slice(0,3).map(ban).join("")}<i></i>${bans.slice(3).map(ban).join("")}</div>${scoutRow(team,d)}${picks.map(pick).join("")}${famSummary(teamPicksNames(d,team),team===d.side)}</div></div>`;
}
// Familles de jeu : icônes à côté de chaque pick + bilan de la compo (présent / manquant)
function famIcons(c){ const f=familiesOf(c); return f.length?`<span class="fams">${f.map(k=>`<i class="fam f-${k}" title="${esc(FAMS[k].fr)}">${FAMS[k].ic}</i>`).join("")}</span>`:""; }
function teamPicksNames(d,team){ return d.actions.map((a,k)=>a&&a.name&&STEPS[k][0]==="pick"&&STEPS[k][1]===team?a.name:null).filter(Boolean); }
function famSummary(names,us){ if(!names.length) return ""; const n=familyCount(names), gaps=familyGaps(names), tp=compTempo(names);
  const tl=tp?`<div class="tempo ${tp}">${tp==="early"?(us?"⚡ Notre compo mise sur l'early sans scaling : il faut prendre l'avantage tôt et finir vite":"⚡ Leur compo mise tout sur l'early, sans scaling : même menés, chaque minute joue pour nous"):(us?"⏳ Notre compo est faite pour scaler : jouer safe et tenir l'early":"⏳ Leur compo mise sur le scaling, sans early : c'est à nous de les punir tôt")}</div>`:"";
  // Bilan en texte (plus lisible que les icônes) : forces, manques, répartition des dégâts
  const T=compTags(names), cp=compProfile(names), tot=cp.ad+cp.ap, apS=tot?Math.round(100*cp.ap/tot):50;
  // Plan de jeu (familles v2) : affiché seulement si le plan se dessine nettement (confiance ≥ 0,45, dès 2 picks)
  const R=planRead(names), pl=R.conf>=0.45?`${FAMS[R.main].ic} ${FAMS[R.main].s}${R.second?" + "+FAMS[R.second].s:""}${us?"":` · ${Math.round(R.conf*100)} %`}`:"";
  const miss=names.length>=3&&pl?gaps.map(g=>`Manque ${FAMS[g].s}`):[];
  const weak=[...new Set([...T.weak,...miss])];
  let dmg=""; if(names.length>=3&&tot>=1.5){ dmg=apS>=70?`Dégâts surtout magiques (${apS} %)${us?"":" : la résistance magique les punit"}`:apS<=30?`Dégâts surtout physiques (${100-apS} %)${us?"":" : l'armure les punit"}`:""; }
  return `<div class="famtxt">${pl?`<div class="ft"><b>${us?"Notre plan":"Leur plan"}</b> ${esc(pl)}</div>`:""}${T.strong.length?`<div class="ft ok"><b>Forces</b> ${T.strong.map(esc).join(" · ")}</div>`:""}${weak.length?`<div class="ft ko"><b>${us?"Il nous manque":"Leurs manques"}</b> ${weak.map(esc).join(" · ")}</div>`:""}${dmg?`<div class="ft ${/surtout/.test(dmg)?"ko":""}"><b>Dégâts</b> ${esc(dmg.replace(/^Dégâts /,""))}</div>`:""}</div>${tl}`; }

// ---------- Fiches des joueurs adverses (icônes sous les bans adverses) ----------
const ROLE_SVG={
 T:'<path d="M3 3h13l-4 4H7v5l-4 4z" fill="currentColor"/><path d="M10 10h4v4h-4z M21 7v14H7l3-3h8V10z" fill="currentColor" opacity=".45"/>',
 J:'<path d="M3 21c1-5 0-9-2-13 3 2 5 6 5 13zM8.5 21c0-8 1.5-13 4.5-18-.5 6-1.5 12-1.5 18zM13.5 21c0-6 2-10.5 6.5-13.5-2.5 4-3.5 8.5-3.5 13.5zM18.5 21c.5-3 2-5.5 4.5-6.5-1.5 2-2 4-2 6.5z" fill="currentColor"/>',
 M:'<path d="M3 17l14-14h4v4L7 21H3z" fill="currentColor"/><path d="M3 3h8L3 11zM21 21h-8l8-8z" fill="currentColor" opacity=".45"/>',
 A:'<path d="M21 21H8l4-4h5v-5l4-4z" fill="currentColor"/><path d="M10 10h4v4h-4z M3 17V3h14l-3 3H6v8z" fill="currentColor" opacity=".45"/>',
 S:'<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill="currentColor"/><path d="M12 5.2l5 1.9V11c0 3.4-2.2 6.2-5 7.7z" fill="#11141b" opacity=".35"/>'};
const roleIcon=(r,s=18)=>`<svg class="ricon" viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${ROLE_SVG[r]}</svg>`;
function scoutRow(team,d){
  if(team===d.side) return ""; let P=[]; try{ P=prepPlayers(prep); }catch(e){} if(!P.length) return "";
  return `<div class="scout">${ROLES.map(r=>{ const p=P.find(x=>x.role===r); return p?`<button class="scb" data-act="scout" data-r="${r}" title="${ROLE_NAMES[r]} : ${esc(p.name.split("#")[0])} — voir sa fiche">${roleIcon(r,22)}</button>`:""; }).join("")}</div>`;
}
function scoutProfile(p,P){
  const L=p.list, tot=L.reduce((s,x)=>s+x.g,0)||1, w=x=>x.g/tot;
  const ax={}; AXES.forEach(a=>ax[a]=L.reduce((s,x)=>s+w(x)*((CHAMPS[x.c]||{})[a]||0),0));
  const top=AXES.slice().sort((a,b)=>ax[b]-ax[a]).filter(a=>ax[a]>=1.6).slice(0,3);
  const dm={}; L.forEach(x=>{ const k=(CHAMPS[x.c]||{}).dmg||"?"; dm[k]=(dm[k]||0)+w(x); }); const dmg=Object.keys(dm).sort((a,b)=>dm[b]-dm[a])[0];
  const s1=w(L[0]||{g:0}), s3=L.slice(0,3).reduce((s,x)=>s+w(x),0);
  // Forme du pool : seulement quand elle aide la draft (one-trick ou pool réduit) ; en fearless sur 3 games, 3-5 champions suffisent, un pool large n'apprend rien
  const deep=L.filter(x=>x.g>=10);
  const shape=s1>=0.45?`One-trick ${L[0].c} : ${Math.round(s1*100)} % de ses games`:deep.length<=4&&deep.length?`Pool réduit : ${deep.map(x=>x.c).join(", ")} (les seuls à 10 games ou plus)`:s3>=0.7?`Pool resserré : ${L.slice(0,3).map(x=>x.c).join(", ")} font ${Math.round(s3*100)} % de ses games`:"";
  // À laisser : seulement une vraie sous-performance (gros volume, winrate très bas ET mauvaises stats)
  const trap=L.filter(x=>x.wr!=null&&x.g>=25&&x.wr<=43&&(x.kda==null||x.kda<2.2)).sort((a,b)=>a.wr-b.wr)[0];
  // Flex = champion présent dans le pool de deux de leurs joueurs (chacun à son rôle, ≥ 5 games)
  const shown=q=>q.list.slice(0,15).filter(y=>y.g>=5);
  const fx=shown(p).map(x=>({c:x.c, o:(P||[]).filter(q=>q.name!==p.name&&shown(q).some(y=>y.c===x.c))})).filter(x=>x.o.length).slice(0,4);
  const lines=[shape,
    "",
    trap?`${trap.c} : stats solo Q faibles (${trap.g} games, ${trap.wr} %), mais il le sort quand même : à garder en tête`:""];
  return lines.filter(Boolean);
}
// Champions absents de son op.gg mais crédibles à son rôle : très présents en pro ou très joués en solo Q, proches de son style
function offPool(p,k=3){
  const has=new Set(p.list.filter(x=>x.g>=5).map(x=>x.c)), L=p.list, tot=L.reduce((s,x)=>s+x.g,0)||1;
  const st={}; AXES.forEach(a=>st[a]=L.reduce((s,x)=>s+x.g/tot*((CHAMPS[x.c]||{})[a]||0),0));
  const nst=Math.sqrt(AXES.reduce((s,a)=>s+st[a]*st[a],0))||1; let un=new Set(); try{ un=unavailable(live.series,live.draft); }catch(e){}
  return CHAMP_NAMES.filter(c=>CHAMPS[c].roles.includes(p.role)&&!has.has(c)&&!un.has(c)).map(c=>{ const m=metaInfo(c,p.role); if(m.off) return null;
    const pr=PRO[c], pro=pr?clamp01((pr.p+pr.b)/400):0, sq=clamp01((m.pres||0)/25), pop=Math.max(pro,sq);
    const C=CHAMPS[c], nc=Math.sqrt(AXES.reduce((s,a)=>s+C[a]*C[a],0))||1, sim=AXES.reduce((s,a)=>s+C[a]*st[a],0)/(nc*nst);
    return {c, s:0.65*pop+0.35*sim, why:pro>=sq?`très présent en pro, ${pr.p+pr.b} drafts`:`très joué en solo Q, ${m.pres} %`};
  }).filter(x=>x&&x.s>=0.5).sort((a,b)=>b.s-a.s).slice(0,k);
}
// Tuto intégré : s'ouvre avec le bouton Tuto (icône livre) en haut
function tutoModal(){ const R=(a,b)=>`<tr><td><b>${a}</b></td><td>${b}</td></tr>`;
  return `<div class="scmodal" data-act="tutoclose"><div class="scbox tutobox" data-act="none">
  <div class="row" style="justify-content:space-between"><h2>Bienvenue dans l'outil draft de BBJ</h2><button class="btn" data-act="tutoclose">✕</button></div>
  <h3>Installation (une fois)</h3><ol><li>Afficher la barre des favoris (Ctrl + Maj + B).</li><li>Glisser le bouton « Favori Drafter » (en bas de ce tuto) dans la barre.</li><li>Autoriser les pop-ups pour drafter.lol.</li></ol>
  <p>Pendant la draft : dans la room Drafter, cliquer le favori. L'outil s'ouvre dans sa fenêtre et le badge <b>● BBJ synchro</b> apparaît. Les games suivantes suivent toutes seules ; recliquer seulement après un F5 sur Drafter.</p>
  <h3>Une draft</h3><ol><li><b>Côté</b> : détecté si une équipe s'appelle BBJ sur Drafter, sinon un clic Blue / Red.</li><li><b>Bans phase 1</b> : bans conseillés au centre ; nos premières cases montrent les meilleurs first picks (bleu) ou paires R1-R2 (rouge).</li><li><b>Picks</b> : par rôle libre, nos champions classés (détail au survol) ; étoile = nos tiers S/A/B. En face, leurs picks probables, <b>cercle rouge</b> = dangereux pour nous.</li><li><b>Bans phase 2</b> : contre notre compo ou ce qu'ils préparent.</li><li><b>Analyse finale</b>, puis <b>Partie suivante</b> (fearless appliqué) ou <b>Fin de série</b> (série et stats publiées pour l'équipe).</li></ol>
  <p>Quand Drafter est lié, l'outil ne sert qu'au conseil : c'est Drafter qui fait foi pour les picks et les bans.</p>
  <h3>Le score d'un pick (sur 100)</h3><table>${R("Affinité 25","Notre tier list + nos games en équipe et en solo Q")}${R("Méta 25","60 % pro, 40 % solo Q Master+, buffs / nerfs du patch")}${R("Synergie 25","Avec nos champions déjà pris ; bonus si duo gagnant, malus s'il perd")}${R("Matchup ou blind 25","Laner adverse connu → counter à 100 % ; pas encore connu → blindabilité à 100 %. Top +35 %")}</table>
  <p>Jusqu'à 92 = normal ; 93-98 = gros counter + synergie + joueur en confiance ; 98-100 = en plus, casse la compo adverse.</p>
  <h3>Plans de jeu (familles)</h3><p>Chaque champion a un profil sur 6 plans : ${PLAN_KEYS.map(k=>FAMS[k].ic+" "+FAMS[k].fr).join(", ")}. L'outil lit le plan d'une compo à partir de 2 picks (pas sur le first pick seul).</p>
  <table>${R("Plan","Bonus si le pick apporte un plan absent ou l'outil qui manque au plan ; malus si la compo devient mono-plan. Dive et poke peuvent s'assumer : pas de malus s'ils ont leurs outils, bonus « Renforce »")}${R("Réponse","Dès leur 2e pick : bonus si notre pick répond à leur plan (relations mesurées en pro : engage > poke, pick > F2B, engage > F2B)")}${R("Fin de draft","Facteur « Plans de jeu » ±6 : plan contre plan, compo plus mixte ou plus mono-plan, outils manquants")}</table>
  <p class="muted">Calibré sur 2 678 games pro 2026 : les compos qui mélangent les plans gagnent plus (53 % contre 47 %). Non mesuré : l'exécution, le niveau des joueurs sur le champion, la communication.</p>
  <h3>Adversaire auto (simulation sans Drafter)</h3><p>Bouton <b>Adversaire auto</b> : l'outil joue les bans et picks adverses à leur tour, avec le même moteur que nos conseils (matchups contre nos picks, synergies, familles, blind, ordre de pick pro). Avec un adversaire préparé, il drafte dans le pool de ses joueurs ; sinon, méta solo Q Diamant+ et pro. ↶ Retour met la simulation en pause.</p>
  <table>${R("▾ Famille assumée","Seulement des champions du plan réellement joués à ce rôle, le meilleur selon le moteur. Split : le top seulement. Sans famille : les meilleurs picks. Chaque tirage a ses goûts : drafts variées")}${R("▾ Niveau","Réaliste : hésite entre choix proches · Fort : hésite moins, ses bans 4-5 lisent notre plan · Extrême : toujours son meilleur choix (dans le pool de ses joueurs)")}${R("▾ Rejouer / Nouveau tirage","Rejouer vide la game et garde le tirage : mêmes choix de notre côté = même adversaire, pour comparer deux drafts")}</table>
  <h3>Les onglets</h3><table>${R("Préparation","Avant-match : plan de bans expliqué et profils de leurs joueurs")}${R("Nos pools (bouton dans Préparation)","Ta tier list (S à D) : à tenir à jour, c'est la base des suggestions")}${R("Historique","Séries, résultats et stats des games")}</table>
  <h3>Sources des stats</h3><ul class="muted"><li>Matchups, synergies, duos botlane, méta : lolalytics Diamant+ (patch courant, écarts « Δ2 » corrigés du niveau des joueurs).</li><li>Profils de dégâts (physique / magique / brut) : dégâts moyens mesurés par champion et rôle, lolalytics Diamant+.</li><li>Pro : drafts et duos pro 2025-2026 (ordre des picks, présence, winrate).</li><li>Nous : nos scrims et compétitions (Historique) + la tier list de l'onglet Pools.</li><li>Adversaires : leurs op.gg (champions joués, matchups), relevés avant chaque match.</li></ul>
  ${bookmarkCard()}
  <p class="muted">Ce tuto se rouvre avec le bouton <b>Tuto</b> en haut.</p></div></div>`; }
function scoutModal(){
  const r=ui.scout; let P=[]; try{ P=prepPlayers(prep); }catch(e){} const p=P.find(x=>x.role===r); if(!p) return "";
  const un=unavailable(live.series,live.draft), I=ctrIndex(cfg), our=prep.lineup[r];
  const RK=rankPlayers(P), me=RK.find(x=>x.p===p), S=me.s;
  // Fiche vivante : on suit la draft. Notre pick à ce rôle déjà locké → c'est lui seul qu'on compare ; un champion indisponible (pick, ban, fearless) disparaît de la fiche
  const usSide=live.draft.side, myPick=live.draft.actions.find((a,k)=>a&&a.name&&STEPS[k][0]==="pick"&&STEPS[k][1]===usSide&&a.role===r&&!a.flex);
  const theirPick=live.draft.actions.find((a,k)=>a&&a.name&&STEPS[k][0]==="pick"&&STEPS[k][1]!==usSide&&a.role===r&&!a.flex);
  const ours=myPick?[myPick.name]:CHAMP_NAMES.filter(c=>{ const t=tierFor(cfg,our,r,c); if(!((t==="S"||t==="A")&&CHAMPS[c].roles.includes(r))) return false;
    if(un.has(c)) return false; const a=affinity(cfg,our,r,c); return a.games>=3||metaInfo(c,r).v>=0.75; }); // joué en scrim/compétition ou très méta, encore disponible
  const theirs=theirPick?[]:p.list.filter(x=>x.g>=5&&!un.has(x.c)).slice(0,12);
  const habits=myPick?vsAgainst(p,myPick.name).filter(x=>!un.has(x.c)&&x.g>=2).slice(0,6):[];
  const threats=[], answers=[];
  // Nos réponses : tout champion déjà joué chez nous (scrim / compétition) à ce rôle, nos S/A, ou très joué en solo Q (mêmes critères que « Contrable par nous »)
  const ansPool=myPick?[myPick.name]:CHAMP_NAMES.filter(c=>CHAMPS[c].roles.includes(r)&&!un.has(c)&&(affinity(cfg,our,r,c).games>=1||["S","A"].includes(tierFor(cfg,our,r,c))||(((OUR_SQ[our]||{})[c]||{}).g>=30)));
  const ourG=c=>affinity(cfg,our,r,c).games||0;
  // Lecture rapide : on suit son pool dans l'ordre de popularité, 1 à 3 matchups par champion adverse
  const oursS=ours.filter(o=>myPick||tierFor(cfg,our,r,o)==="S"), oursA=ours.filter(o=>!oursS.includes(o));
  const take=(L,n)=>L.sort((a,b)=>(b.wr-50)*Math.log(2+b.gw)-(a.wr-50)*Math.log(2+a.gw)).slice(0,n);
  for(const pass of [oursS,oursA]){ theirs.forEach(x=>{ if(threats.length>=10) return; const L=[]; pass.forEach(o=>{ const g=ctrGet(I,x.c,o,r); if(g&&g[2]>=51.5&&!threats.some(t=>t.c===x.c&&t.o===o)) L.push({c:x.c,o,wr:g[2],g:x.g,gw:ourG(o)+1}); }); threats.push(...take(L,Math.min(3,10-threats.length))); }); if(threats.length>=6) break; }
  theirs.forEach(x=>{ if(answers.length>=10) return; const L=[]; ansPool.forEach(o=>{ const h=ctrGet(I,o,x.c,r); if(h&&h[2]>=51.5) L.push({c:o,vs:x.c,wr:h[2],g:x.g,gw:ourG(o)+(["S","A"].includes(tierFor(cfg,our,r,o))?5:0)}); }); answers.push(...take(L,Math.min(3,10-answers.length))); });
  // ordre : le champion qu'il joue le plus / qu'on joue le plus d'abord, puis l'écart de winrate
  const rank=a=>a.sort((x,y)=>(y.wr-50)*Math.log(2+y.g)-(x.wr-50)*Math.log(2+x.g));
  const st=c=>un.has(c)?(live.series.locked.includes(c)?"fearless":"pris/banni"):"";
  const chip=(c,extra="")=>`<span class="scc ${st(c)?"off":""} ${st(c)==="fearless"?"fl":""}" title="${esc(c+(st(c)?" · "+st(c):""))}">${av(c,"md")}${extra}</span>`;
  const duel=(o,t,wr,mine)=>mine
    ?`<div class="scduel mine" title="${esc(o)} contre ${esc(t)}"><span class="us">${av(o,"sm")}</span><i>vs</i><span class="${st(t)?"off":""}">${av(t,"sm")}</span><em title="Winrate de notre ${esc(o)}">${Math.round(wr*10)/10} %</em></div>`
    :`<div class="scduel" title="${esc(t)} contre ${esc(o)}"><span class="${st(t)?"off":""}">${av(t,"sm")}</span><i>vs</i><span class="us">${av(o,"sm")}</span><em title="Winrate de notre ${esc(o)}">${Math.round((100-wr)*10)/10} %</em></div>`;
  return `<div class="scmodal" data-act="scoutclose"><div class="scbox" data-act="none">
   <div class="schead"><span class="scno r${me.rank}" title="Place dans leur cinq (LP et pic, puis rendement, puis pool méta)">#${me.rank}</span>${roleIcon(r,26)}<div><b>${esc(p.name.split("#")[0])}</b><span class="muted"> · ${ROLE_NAMES[r]}</span></div><button class="btn sm" data-act="scoutclose">✕</button></div>
   <div class="scstats">${p.rank?`<span><em>Rang</em>${esc(p.rank)}</span>`:""}${p.peak?`<span><em>Pic</em>${esc(p.peak)}</span>`:""}${S.games?`<span><em>Games</em>${S.games}</span>`:""}${S.wr!=null?`<span><em>WR</em>${S.wr} %</span>`:""}</div>

   <h4>Profil</h4><ul>${p.note?`<li class="flx">${esc(p.note)}</li>`:""}${(()=>{ const F=p.list.filter(x=>x.g>=10).map(x=>{ const o=P.filter(q=>q!==p&&q.list.some(y=>y.c===x.c&&y.g>=10)).map(q=>ROLE_NAMES[q.role].toLowerCase()); return o.length?`${x.c} (${o.join(", ")})`:null; }).filter(Boolean).slice(0,4); return F.length?`<li>Flex : ${esc(F.join(" · "))}</li>`:""; })()}${scoutProfile({...p,list:p.list.filter(x=>!un.has(x.c))},P.map(q=>({...q,list:q.list.filter(x=>!un.has(x.c))}))).map(l=>`<li>${esc(l)}</li>`).join("")}${(()=>{ if(!live.series.locked.length) return "";
      const top=p.list.slice(0,6), used=top.filter(x=>live.series.locked.includes(x.c)), left=top.filter(x=>!un.has(x.c)).slice(0,4);
      return `<li class="flx">Fearless : ${used.length?`déjà joués ${used.map(x=>x.c).join(", ")}`:"aucun de ses conforts joué"}${left.length?` · il lui reste ${left.map(x=>x.c).join(", ")}`:" · plus aucun confort disponible"}</li>`; })()}</ul>
   <h4>Champion pool${myPick?` <span class="muted" style="text-transform:none;font-weight:400">· 2e ligne : winrate de notre ${esc(myPick.name)} contre chacun</span>`:""}</h4>
   ${theirPick?`<p class="flx">A pické <b>${esc(theirPick.name)}</b>.</p>`:""}<div class="scpool grid" style="--n:${(n=>n<=8?n:Math.ceil(n/2))(Math.min(12,(p.all||p.list).filter(x=>!un.has(x.c)).length))}">${(p.all||p.list).filter(x=>!un.has(x.c)).map(x=>{ const m=myPick&&ctrGet(I,x.c,myPick.name,r); const v=m?Math.round((100-m[2])*10)/10:null; return (x.g<5?'<span class="few" title="Moins de 5 games cette saison : sortie rare">':"")+chip(x.c,`<em>${x.g} g${x.wr!=null?` · ${x.wr} %`:""}</em>${myPick?`<em class="${v==null?"":v>=51?"vsg":v<=49?"vsb":""}" title="Winrate de notre ${esc(myPick.name)} contre ${esc(x.c)} (Diamant+)">${v==null?"≈ 50 %":v+" %"}</em>`:""}`)+(x.g<5?"</span>":""); }).join("")}</div>
   ${myPick?`<h4>Ce qu'il joue d'habitude contre ${esc(myPick.name)} (solo Q)</h4>${habits.length?`<div class="scpool grid" style="--n:${habits.length}">${habits.map(x=>chip(x.c,`<em>${x.g} g · ${x.wr} %</em>`)).join("")}</div>`:`<p class="muted">Pas d'habitude repérée contre ${esc(myPick.name)}.</p>`}`:""}
   ${theirPick?"":`<h4>${myPick?`Ses champions qui contrent notre ${esc(myPick.name)}`:`Ses champions qui contrent nos meilleurs (${esc(our||"?")})`}</h4>`}
   ${theirPick?"":threats.length?`<div class="scduels">${threats.map(t=>duel(t.o,t.c,t.wr,false)).join("")}</div>`:`<p class="muted">Aucun counter net dans les données de matchups.</p>`}
   ${myPick||theirPick?"":`<h4>Nos réponses à ses champions</h4>
   ${answers.length?`<div class="scduels">${answers.map(t=>duel(t.c,t.vs,t.wr,true)).join("")}</div>`:`<p class="muted">Pas de réponse nette dans nos tiers S/A.</p>`}`}
  </div></div>`;
}

// ---------- Préparation ----------
function viewPrep(){
  const plan=banPlan(cfg,prep,prep.lineup), P=prepPlayers(prep);
  const pg=(p,c)=>(p&&(p.all||p.list||[]).find(y=>y.c===c))||null;
  const wrc=w=>w==null?"":w>=55?"good":w<=47?"bad":"";
  const banRows=plan.slice(0,7).map((x,k)=>{ const pl=P.find(q=>q.name===x.player), g=pg(pl,x.name);
    return `<tr><td class="rk">${k+1}</td><td class="bc">${av(x.name,"md")}<b>${esc(x.name)}</b></td>
     <td>${roleIcon(x.role,16)} ${esc(String(x.player).split("#")[0])}</td>
     <td class="num">${g?`${g.g} g`:"—"}${g&&g.wr!=null?` <span class="${wrc(g.wr)}">${g.wr} %</span>`:""}</td>
     <td><div class="btags">${x.tags.map(t=>`<span class="tag ${t==="Meilleur joueur"?"star":"ok"}" ${t.startsWith("Contrable par nous")&&x.counters.length?`title="${esc(x.counters.slice(0,3).map(o=>`${o.champ} (${o.player}, ${o.wr} %)`).join(", "))}"`:""}>${esc(t)}</span>`).join("")}</div>
     <div class="muted bwhy1">${esc(x.why.join(" · "))}</div></td></tr>`; }).join("");
  const card=p=>{ const L=(p.list||[]).filter(x=>x.g>=5).slice(0,12), mx=Math.max(1,...L.map(x=>x.g));
    return `<div class="pcard"><div class="phead">${roleIcon(p.role,22)}<b>${esc(String(p.name).split("#")[0])}</b><span class="muted">${esc(p.rank||"")}${p.peak?` · pic ${esc(p.peak)}`:""}</span>
      <select data-act="prole" data-k="${P.indexOf(p)}">${ROLES.map(r=>`<option value="${r}" ${p.role===r?"selected":""}>${ROLE_NAMES[r]}</option>`).join("")}</select></div>
     ${p.note?`<p class="pnote">${esc(p.note)}</p>`:""}
     <div class="pchamps">${L.map(x=>`<div class="pch" title="${esc(`${x.c} : ${x.g} games${x.wr!=null?`, ${x.wr} %`:""}`)}">${av(x.c,"md")}<span class="pg">${x.g}</span><i class="bar"><s style="width:${Math.round(100*x.g/mx)}%"></s></i><em class="${wrc(x.wr)}">${x.wr!=null?x.wr+" %":""}</em></div>`).join("")||'<span class="muted">Moins de 5 games sur chaque champion.</span>'}</div></div>`; };
  return `<section class="card prephero"><div class="row" style="justify-content:space-between"><h3>Avant-match${prep.opponent?` : BBJ contre ${esc(prep.opponent)}`:""}</h3><button class="btn sm" data-act="gopools" title="Tier lists et stats de nos joueurs (scrims, solo Q)">Nos pools</button></div>
     <div class="row"><input data-act="popp" value="${esc(prep.opponent)}" placeholder="Nom de l'équipe adverse"><input data-act="pteam2" value="${esc(prep.team||"BBJ")}" placeholder="Notre équipe" style="max-width:120px">${prep.link?`<a class="btn sm" href="${esc(prep.link)}" target="_blank" rel="noopener">Leurs op.gg ↗</a>`:""}</div>
     <div class="lineup">${ROLES.map(r=>`<label><em>${ROLE_NAMES[r]}</em><select data-act="lineup" data-r="${r}">${playerOpts(prep.lineup[r])}</select></label>`).join("")}</div>
     ${dupWarn()}${prep.updatedAt?`<p class="muted">Profils adverses du ${esc(prep.updatedAt)}.</p>`:""}</section>
   <section class="card"><h3>Plan de bans</h3>
     ${plan.length?`<p class="muted">Classés par priorité. À discuter ensemble avant la série : en fearless, chaque ban écarté peut être pické contre nous.</p>
     <table class="bantab"><thead><tr><th>#</th><th>Champion</th><th>Joueur</th><th>Son pool</th><th>Pourquoi</th></tr></thead><tbody>${banRows}</tbody></table>`
     :`<div class="muted">Pas encore de profils adverses.</div>`}</section>
   ${P.length?`<section class="card"><h3>Leurs joueurs</h3><div class="pcards">${ROLES.map(r=>P.find(p=>p.role===r)).filter(Boolean).concat(P.filter(p=>!p.role)).map(card).join("")}</div></section>`:""}
   <details class="card" ${ui.manual?"open":""}><summary><h3>Saisie manuelle des profils</h3></summary>
     <p class="muted">Une ligne par joueur : <b>Pseudo : Champion games WR, …</b> (ex. <i>Adv : Ornn 182 53, Garen 60 59</i>).</p>
     <textarea id="manual" rows="5">${esc(P.map(p=>p.name+" : "+p.list.map(x=>`${x.c} ${x.g} ${x.wr??""}`.trim()).join(", ")).join("\n"))}</textarea>
     <div class="row"><button class="btn" data-act="applymanual">Appliquer</button><button class="btn" data-act="clearprep">Effacer l'adversaire</button></div></details>`;
}
// Lien multi-op.gg -> Riot IDs (le rôle de chaque adversaire est déduit de ses champions)
function idsFromLink(url){
  try{ const u=new URL(url.trim()); const q=u.searchParams.get("summoners")||u.searchParams.get("summonerName")||"";
    return q.split(",").map(x=>x.trim()).filter(Boolean).map(x=>x.includes("#")?x:x.replace(/-([^-]+)$/,"#$1")).slice(0,5); }catch(e){ return []; }
}
function nextRun(){ const n=new Date(), h=n.getHours()+n.getMinutes()/60; return h<17.78?"aujourd'hui vers 17 h 47":"demain vers 17 h 47"; }
function multiLink(){ const ids=(prep.ids||[]).filter(x=>x&&x.includes("#")); return ids.length?"https://op.gg/fr/lol/multisearch/euw?summoners="+encodeURIComponent(ids.join(",")):""; }
function reqStatus(){ const q=prep.request; if(!q) return "";
  return q.status==="done"?"Analyse terminée.":q.status==="error"?"L'analyse a échoué : "+esc(q.note||"")+".":`Analyse demandée le ${esc(q.at)} : elle sera faite automatiquement ${nextRun()}. Si c'est urgent, envoie le lien à Claude dans la conversation.`; }
function dupWarn(){ const v=ROLES.map(r=>prep.lineup[r]); const d=v.filter((p,k)=>v.indexOf(p)!==k); return d.length?`<div class="warn">⚠ ${esc(d.join(", "))} est placé sur deux rôles.</div>`:""; }

// ---------- Pools ----------
// Mini fiche d'un champion : uniquement nos parties en scrim/compétition (Parthenon)
function champSheet(pid,role,c){
  const T=teamStats(history), R=(T[pid]||{}), x=(R[role]||{})[c], other=Object.keys(R).filter(r=>r!==role&&R[r][c]);
  let h=`<div class="sheet">${av(c,"lg")}<div><b>${esc(c)}</b><div class="muted">${esc(pid)} · ${ROLE_NAMES[role]} · scrims et compétition</div>`;
  if(!x) return h+`<div class="muted">Aucune partie en scrim ou compétition sur ce champion.</div></div></div>`;
  const [g,w,K,D,A,sh,gd,gn]=x, f=v=>Math.round(v/g*10)/10, k=f(K), dd=f(D), a=f(A), kda=D?((K+A)/D).toFixed(1):"∞", wr=Math.round(100*w/g), pf=champPerf(T,pid,role,c), sp=Math.round(100*sh/g), gm=gn?Math.round(gd/gn):null;
  const col=v=>v>=65?"good":v>=45?"mid":"bad";
  h+=`<div class="sst"><span><em>Games</em><b>${g}</b> <i>${w}V-${g-w}D</i></span><span><em>Winrate</em><b class="${col(wr)}">${wr} %</b></span>
   <span><em>KDA</em><b>${kda}</b> <i>${k}/${dd}/${a}</i></span><span><em>Dégâts</em><b>${sp} %</b> <i>de l'équipe</i></span>
   <span><em>Or à 15 min</em>${gm==null?"<b>—</b>":`<b class="${gm>=0?"good":"bad"}">${gm>=0?"+":""}${gm}</b>`}</span><span><em>Performance</em><b class="${col(pf)}" title="50 = son niveau habituel à ce rôle">${pf}/100</b></span></div>`;
  if(g<4) h+=`<div class="muted">Peu de games : note ramenée vers 50.</div>`;
  if(other.length) h+=`<div class="muted">Aussi joué en ${other.map(r=>ROLE_NAMES[r]+` (${R[r][c][0]} g.)`).join(", ")}.</div>`;
  return h+`</div></div>`;
}
function viewPools(){
  const p=PLAYERS.find(x=>x.id===ui.poolPlayer)||PLAYERS[0], role=p.main;
  const names=poolOf(cfg,p.id,role); const rows={S:[],A:[],B:[],C:[],D:[],"?":[]};
  names.forEach(c=>{ const t=(cfg.tiers[p.id]||{})[c]; rows[t||"?"].push({c,a:affinity(cfg,p.id,role,c)}); });
  for(const k in rows) rows[k].sort((x,y)=>y.a.v-x.a.v);
  const TS=teamStats(history), mine=(TS[p.id]||{})[role]||{};
  const cell=x=>{ const t=mine[x.c], sq=(OUR_SQ[p.id]||{})[x.c];
    return `<button class="pc" data-act="tierpop" data-c="${esc(x.c)}">${av(x.c,"lg")}<span class="pn">${esc(x.c)}</span>
     <span class="pm2"><span class="tm${t?"":" none"}" title="Scrims + compétition"><b>${t?t[0]:0}</b><em>équipe</em></span><span class="sq" title="Solo Q (op.gg)"><b>${sq?sq.g:0}</b><em>SQ</em></span></span></button>`; };
  return `<div class="row"><button class="btn sm" data-act="goprep">← Préparation</button></div><nav class="ptabs">${PLAYERS.map(x=>`<button data-act="pplayer" data-p="${esc(x.id)}" class="${x.id===p.id?"on":""}">${esc(x.id)}<em>${ROLE_NAMES[x.main]}</em></button>`).join("")}</nav>
  <section class="card">
   ${["S","A","B","C","D","?"].map(t=>rows[t].length||t!=="?"?`<div class="trow"><div class="tl t${t==="?"?"Q":t}">${t==="?"?"Hors tier":t}</div><div class="tcs">${rows[t].map(cell).join("")||'<span class="muted">—</span>'}</div></div>`:"").join("")}
   ${ui.tierPop?`<div class="pop">${champSheet(p.id,role,ui.tierPop)}<div class="poprow"><span class="muted">Tier :</span>${["S","A","B","C","D"].map(t=>`<button data-act="settier" data-t="${t}" class="${(cfg.tiers[p.id]||{})[ui.tierPop]===t?"on":""}">${t}</button>`).join("")}<button data-act="settier" data-t="-">Retirer</button><button data-act="settier" data-t="x">×</button></div></div>`:""}
   <div class="row"><input list="champs" id="addpool" placeholder="Ajouter un champion au pool de ${esc(p.id)}…"><button class="btn" data-act="addpool">Ajouter</button></div></section>`;
}

// ---------- Réglages ----------
function viewSettings(){
  const W=cfg.weights; for(const k of Object.keys(W)) if(!(k in {affinite:1,force:1,synergie:1,matchup:1})) delete W[k]; const lab={affinite:"Affinité : games en scrim/compétition + solo Q",force:"Méta : games pro récentes + solo Q du patch",synergie:"Synergie avec vos picks + cohérence de la compo (comble-t-il une faiblesse ?)",matchup:"Matchup contre leurs picks (ou capacité à être blind pick) ; compte 35 % de plus en top"};
  return `<section class="card"><h3>Poids du score sur 100</h3>${Object.keys(W).map(k=>`<label class="sl">${lab[k]} <b>${W[k]}</b><input type="range" min="0" max="50" value="${W[k]}" data-act="w" data-k="${k}"></label>`).join("")}
   <label class="chk"><input type="checkbox" data-act="exd" ${cfg.excludeD?"checked":""}> Ne jamais proposer un champion en tier D</label></section>
   <section class="card"><h3>Ordre des rôles en draft</h3><p class="muted">Du rôle pické le plus tôt au plus tard. Il ordonne les lignes de suggestions et pénalise, en début de draft seulement, un rôle pické trop tôt (critère Timing). Le support remonte dès que l'ADC est pris.</p>
   <div class="row">${roleOrderOf(cfg).map((r,k)=>`<span class="tag">${k+1}. ${ROLE_NAMES[r]}${k?` <button class="btn sm" data-act="rup" data-r="${r}" title="Monter">↑</button>`:""}</span>`).join("")}</div></section>
   <section class="card"><h3>Sources</h3><p class="muted">Méta : lolalytics Diamant+ patch 26.24 (relevé du 15/12), combinée à 35 % avec le pro (65 %), lui-même corrigé par l'évolution réelle du winrate solo Q (lolalytics Diamant+) entre le patch des Worlds (26.20) et le 26.24${PATCH_NEXT.buff||PATCH_NEXT.nerf?`, ajustée avec le patch ${PATCH_NEXT.v} (▲ ${esc(PATCH_NEXT.buff.split(",").join(", "))} ▼ ${esc(PATCH_NEXT.nerf.split(",").join(", "))})`:""}. Pro : gol.gg (ordre de pick, position de pick). Duos pro : 12 746 games pro 2025-2026, récentes pondérées plus fort, reworks exclus. Matchups (Δ2) et synergies : lolalytics Diamant+, 30 derniers jours (dont le 26.24). Nos games : Parthénon (72 scrims jusqu'au 17/11) puis les séries exportées avec « Fin de série ». Solo Q : op.gg, tous les comptes de chaque joueur.</p></section>
   ${synEditor()}${ctrEditor()}${bookmarkCard()}
   <section class="card"><button class="btn" data-act="reset">Réinitialiser les réglages</button></section>`;
}
function synEditor(){
  const q=ui.synQ, n=findChamp(q);
  const list=synPairs(cfg).filter(x=>!q||(n&&(x[0]===n||x[2]===n))).sort((a,b)=>b[4]-a[4]);
  const rl=r=>r?` <span class="muted">${ROLE_NAMES[r]}</span>`:"";
  return `<details class="card" ${q?"open":""}><summary><h3>Synergies <span class="muted">(${synPairs(cfg).length})</span></h3></summary>
   <div class="row"><input list="champs" data-act="synq" value="${esc(q)}" placeholder="Filtrer par champion…"></div>
   <p class="muted">Écart de winrate du duo par rapport à ce qu'on attendrait des deux champions seuls. Support-ADC, support-jungle, jungle-mid et jungle-top : metabot.gg Émeraude+ 26.22 ; botlane aussi lolstats.gg Maître+.</p>
   <div class="plist">${list.slice(0,q?80:25).map(x=>`<div>${av(x[0],"xs")} ${esc(x[0])}${rl(x[1])} + ${av(x[2],"xs")} ${esc(x[2])}${rl(x[3])} <b class="${x[4]>=0?"up":"dn"}">${x[4]>0?"+":""}${x[4]} %</b> <span class="muted">${esc(x[5])}</span></div>`).join("")}</div>
   <div class="row"><input list="champs" id="syn-a" placeholder="Champion A"><input list="champs" id="syn-b" placeholder="Champion B"><input id="syn-v" type="number" value="3" style="width:64px"><button class="btn" data-act="addsyn">+</button></div></details>`;
}
function ctrEditor(){
  const q=ui.ctrQ, n=findChamp(q);
  let body=`<div class="muted">Choisis un champion pour voir ses matchups.</div>`;
  if(n){ const L=ctrList(cfg);
    const beats=L.filter(x=>x[0]===n).sort((a,b)=>b[2]-a[2]), loses=L.filter(x=>x[1]===n).sort((a,b)=>b[2]-a[2]);
    const line=(x,me)=>`<div>${av(me?x[1]:x[0],"xs")} ${esc(me?x[1]:x[0])} <b class="${me?"up":"dn"}">${me?x[2]:(100-x[2]).toFixed(1)} %</b> <span class="muted">${x[4]?ROLE_NAMES[x[4]]+" · ":""}${x[3]?x[3]+" g.":"manuel"}</span> <button class="x" data-act="ctroff" data-a="${esc(x[0])}" data-b="${esc(x[1])}" data-r="${x[4]||""}">×</button></div>`;
    body=`<div class="two"><div><div class="rh">${esc(n)} bat</div>${beats.slice(0,15).map(x=>line(x,true)).join("")||"<div class='muted'>—</div>"}</div>
      <div><div class="rh">${esc(n)} perd contre</div>${loses.slice(0,15).map(x=>line(x,false)).join("")||"<div class='muted'>—</div>"}</div></div>`; }
  return `<details class="card" ${q?"open":""}><summary><h3>Counters <span class="muted">(${ctrList(cfg).length})</span></h3></summary>
   <div class="row"><input list="champs" data-act="ctrq" value="${esc(q)}" placeholder="Champion…"></div>${body}
   <div class="row"><input list="champs" id="ctr-a" placeholder="Fort"><span class="muted">bat</span><input list="champs" id="ctr-b" placeholder="Faible"><input id="ctr-v" type="number" value="55" style="width:64px"><button class="btn" data-act="addctr">+</button></div>
   ${cfg.ctrOff.length?`<div class="row"><button class="btn" data-act="ctrrestore">Restaurer ${cfg.ctrOff.length} matchup(s) retiré(s)</button></div>`:""}</details>`;
}

// ---------- Actions ----------
function flash(msg){ const t=$("#toast"); t.textContent=msg; t.classList.add("on"); clearTimeout(flash.t); flash.t=setTimeout(()=>t.classList.remove("on"),2200); }
// Pick adverse : quel joueur de leur cinq le joue ? Plusieurs rôles possibles (ou rôle inhabituel) => « Flex ? »
// Pick adverse : rôle le plus probable du champion, départagé par le joueur adverse qui le joue le plus à son rôle
// Rôle d'un pick adverse : rôles du champion + joueurs adverses qui l'ont dans leur pool (même hors de son rôle habituel, ex. Viktor ADC).
// Si au moins deux joueurs le jouent vraiment, c'est un flex possible : rôle incertain tant que Drafter ne l'a pas confirmé.
function enemyRole(c,taken,full){ const C=CHAMPS[c]; if(!C) return null; let P=[]; try{ P=prepPlayers(prep); }catch(e){}
  // présence réelle du champion à chaque rôle (Diamant+, « off » = pas joué à ce rôle) ; Xerath : mid 9,8 > support 7,9
  const rp=r=>{ const m=metaInfo(c,r); return m.off?0:(m.pres||0); }, real=r=>rp(r)>=3||((PRO_SLOT[c+"|"+r]||{}).n||0)>=5;
  const us=live.draft.side, ours=teamPicks(live.draft,us).map(p=>p.role), cand={};
  ROLES.forEach(r=>{ if(taken.includes(r)||!real(r)) return; cand[r]={r,s:rp(r)/30+(ours.includes(r)?0.15:0),g:0}; }); // notre laner déjà pické à ce rôle : souvent une réponse
  P.forEach(p=>{ if(!p.role||!cand[p.role]) return; const x=(p.all||p.list||[]).find(y=>y.c===c); if(!x||!x.g) return;
    const k=cand[p.role]; k.g=x.g; k.pl=String(p.name||"").split("#")[0]; k.small=((p.w||0)+(p.l||0)||(p.list||[]).reduce((t,y)=>t+y.g,0))<300; k.s+=Math.min(1.2,x.g/40); });
  const L=Object.values(cand).sort((a,b)=>b.s-a.s), best=L[0]; if(!best) return null;
  // flex seulement si au moins deux joueurs le jouent vraiment, à un rôle où le champion est réellement joué
  const pl=L.filter(k=>k.g>=(k.small?5:10)); let fx=null;
  if(pl.length>=2&&pl[1].g>=0.5*pl[0].g) fx={roles:pl.map(k=>k.r), txt:pl.map(k=>`${k.pl} (${ROLE_NAMES[k.r]}, ${k.g} games)`).join(" ou ")};
  return full?{r:best.r,fx}:best.r; }

// ===== Simulation de l'adversaire (tests de draft) : bans et picks joués automatiquement à leur tour =====
// Bans phase 1 : nos conforts (tiers S/A, forts en méta, déjà bannis contre nous) ; bans 4-5 : ce qu'on s'apprête le plus à picker ;
// picks : prédiction adverse (pool scouté s'il y en a un, sinon méta solo Q + pro), avec un peu de hasard parmi les 3 meilleurs pour varier les tests.
// Ce que l'adversaire peut savoir de nous : seulement nos comptes solo Q (pas les scrims, ni le Parthénon, ni nos tiers internes)
function ourUsage(){ const U={}; ROLES.forEach(r=>{ const pid=prep.lineup[r], sq=OUR_SQ[pid]||{}, mx=Math.max(1,...Object.values(sq).map(x=>x.g||0));
  for(const c in sq) if(CHAMPS[c]&&CHAMPS[c].roles.includes(r)&&sq[c].g>=5) U[c+"|"+r]=Math.log(1+sq[c].g)/Math.log(1+mx); }); return U; }
// Réglages de l'adversaire auto (v2.8), gardés dans le navigateur : famille assumée, niveau, tirage (graine)
const SIM_LS="bbj-sim", SIM_LVL={n:{t:"Réaliste",pk:6,bn:0.25,nz:7},f:{t:"Fort",pk:3,bn:0.12,nz:4},x:{t:"Extrême",pk:0,bn:0,nz:3}};
function simCfg(){ if(!ui.simCfg){ let s=null; try{ s=JSON.parse(localStorage.getItem(SIM_LS)||"null"); }catch(e){} ui.simCfg=Object.assign({fam:false,plan:"D",lvl:"n",seed:1+Math.floor(Math.random()*1e6)},s||{}); if(!SIM_LVL[ui.simCfg.lvl]) ui.simCfg.lvl="n"; } return ui.simCfg; }
function simSave(){ try{ localStorage.setItem(SIM_LS,JSON.stringify(ui.simCfg)); }catch(e){} }
// Tirage reproductible : même graine + mêmes actions avant ce tour → même choix (« Rejouer la game » rejoue le même adversaire si on refait les mêmes choix)
function simRand(){ const d=live.draft, key=simCfg().seed+"|"+d.side+"|"+(live.series.games.length)+"|"+d.actions.map(a=>a?a.name:"-").join(","); let h=2166136261;
  for(let k=0;k<key.length;k++){ h^=key.charCodeAt(k); h=Math.imul(h,16777619); } h+=0x6D2B79F5; let t=h; t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)/4294967296; }
// Variation humaine réaliste : le hasard ne joue qu'entre des choix proches du meilleur (écart max selon le niveau ; Extrême = toujours le meilleur)
// v3.5 : chaque tirage a ses goûts (±nz points par champion, fixes pendant toute la game) → pas toujours les mêmes drafts, ni toujours Ezreal-Karma
function simTaste(c){ let h=simCfg().seed*2654435761>>>0; for(const ch of c) h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0; return ((h%2001)/1000-1)*SIM_LVL[simCfg().lvl].nz; }
function pickW(L,ban,wide){ const lv=SIM_LVL[simCfg().lvl], gap=(ban?lv.bn:lv.pk)*(wide||1); if(!L.length) return null; if(!gap) return L[0];
  const T=L.slice(0,4).filter(x=>x.s>=L[0].s-gap), W=T.map(x=>Math.exp(-(L[0].s-x.s)/(gap/1.4)));
  let r=simRand()*W.reduce((a,b)=>a+b,0); for(let k=0;k<T.length;k++){ r-=W[k]; if(r<=0) return T[k]; } return T[0]; }
// Famille assumée : l'adversaire construit autour d'un plan, mais comme une vraie compo : 2-3 champions du plan (dont ses carries), le reste comble les manques
// Plan probable tiré des pools (v2.9) : adversaire préparé, sans famille imposée → ses joueurs penchent vers les plans de leurs champions habituels.
// Profil de chaque pool (8 champions max par joueur, pondérés par les games) comparé à la moyenne des champions réalistes du rôle ; plan retenu si ≥ 1,15 × la moyenne.
let _simBase=null;
function simBase(){ if(_simBase) return _simBase; const B={}; ROLES.forEach(r=>{ const o={}; PLAN_KEYS.forEach(k=>o[k]=0); let n=0;
  CHAMP_NAMES.forEach(c=>{ if(!simRealistic(c,r)) return; n++; PLAN_KEYS.forEach(k=>{ const w=famW(c,k); if(w>=2) o[k]+=w; }); }); PLAN_KEYS.forEach(k=>o[k]/=Math.max(1,n)); B[r]=o; }); return _simBase=B; }
function simPoolPlan(){ const P=prepPlayers(prep); if(!P.length) return null; const B=simBase(), S={}, R={}; PLAN_KEYS.forEach(k=>{ S[k]=0; R[k]=0; }); let np=0;
  P.forEach(pl=>{ if(!pl.role||!B[pl.role]) return; const L=pl.list.filter(x=>x.g>=5&&CHAMPS[x.c]&&CHAMPS[x.c].roles.includes(pl.role)).slice(0,8), tot=L.reduce((a,x)=>a+x.g,0); if(!tot) return; np++;
    PLAN_KEYS.forEach(k=>{ L.forEach(x=>{ const w=famW(x.c,k); if(w>=2) S[k]+=w*x.g/tot; }); R[k]+=B[pl.role][k]; }); });
  if(np<3) return null; const lift=PLAN_KEYS.map(k=>[k,R[k]>0?S[k]/R[k]:0]).sort((a,b)=>b[1]-a[1]);
  return lift[0][1]>=1.15?{plan:lift[0][0],lift:Math.round(lift[0][1]*100)/100}:null; }
// Plan de l'adversaire (v3.0) : famille cochée (imposée) > penchant des pools préparés > plan lu sur ses 2 premiers picks (confiance ≥ 0,45)
function simPlan(theirN){ const sc=simCfg(); if(sc.fam&&FAMS[sc.plan]) return {k:sc.plan,f:1};
  if(theirN.length>=2){ const R=planRead(theirN); if(R.main&&R.conf>=0.45) return {k:R.main,f:0.6}; }
  const pp=ui.simPP; return pp?{k:pp.plan,f:0.4}:null; }
const simCarry=c=>dmgOf(c,null).w>=0.9; // carry = gros dégâts (Shen, tank : non)
// Bonus de plan : il s'engage vraiment (2-3 champions du plan dont un carry), au 1er pick en blue seulement avec un pick fort en blind
// Split = un top qui split (carry) ; un 2e side-laner mid compte à moitié ; jungle, support, ADC : non
const simFW=(c,k,role)=>{ const w=famW(c,k); if(k!=="S"||!role) return w; return role==="T"?w:role==="M"?w*0.6:0; }; // jungle : pas un split (Bel'Veth seulement après le Nashor)
// Bonus de plan (v3.1) : simple coup de pouce, le moteur reste le régulateur (max ≈ +9 points sur une note sur 100)
function simStyleBonus(c,role,mine,plan,blueFirst){ if(!plan||plan.f>=1) return 0; /* famille cochée (f=1) : choix restreint à la famille, pas de bonus */ const w=simFW(c,plan.k,role), names=mine.map(x=>x.name);
  const P=mine.filter(x=>simFW(x.name,plan.k,x.role)>=2), n=P.length, need=plan.k==="S"?1:plan.f>=1?3:2;
  if(w<1){ if(!names.length) return 0; const R2=planRead(names.concat([c])); return R2.main&&R2.main!==plan.k&&n<need?-3*plan.f:0; }
  if(n>=need) return 0; // plan déjà assumé : le moteur choisit librement
  let b=w*(n===0?2:1.5); if(w>=2&&simCarry(c)&&!P.some(x=>simCarry(x.name))) b+=3;
  if(blueFirst){ const bi=blindInfo(cfg,c,role); b*=bi.badge==="B"?1:bi.badge==="C"?0.2:0.5; }
  return b*plan.f; }
// Duel de lane contre notre pick : mesuré, sinon estimé par l'écart de winrate solo Q (comme l'analyse de fin de draft)
function simDuel(c,o,role){ const w=laneWR(ctrIndex(cfg),c,o,role); if(w!=null) return {w,est:false}; const x=metaInfo(c,role).wr, y=metaInfo(o,role).wr; return {w:x&&y?50+(x-y)/2:50,est:true}; }
// Règle de choix (v3.0, demande de Bastien) : chaque pick est soit un COUNTER (gagnant contre notre pick de la lane),
// soit un pick du PLAN assumé (au moins 50-50). Un pick ni l'un ni l'autre (« à moitié ») est écarté, un pick perdant encore plus.
// Famille cochée : à chaque rôle concerné (split = top seulement), on ne garde que les champions du plan (note ≥ 2), tant qu'il y en a
// assez (≥ 3) ; sinon le rôle reste libre. Ils restent jugés par le moteur (counters, synergies, blind, compo) : le meilleur DU PLAN gagne.
// « Joué » à ce rôle : vu en pro à ce rôle (≥ 20 games) ou rôle principal du champion (≥ 60 % de sa présence solo Q) : Irelia mid, Yasuo ADC ne comptent pas
function simPlayed(c,role){ const ps=PRO_SLOT[c+"|"+role]; if(ps&&ps.n>=20) return true; let t=0; ROLES.forEach(x=>{ const m=metaInfo(c,x); if(!m.off&&m.pres) t+=m.pres; }); const m=metaInfo(c,role); return !m.off&&t>0&&m.pres/t>=0.6; }
function simFamSet(role,cands,un){ const sc=simCfg(); if(!sc.fam||!FAMS[sc.plan]) return null; if(sc.plan==="S"&&role!=="T") return null;
  const all=new Set(cands); CHAMP_NAMES.forEach(c=>{ if(simRealistic(c,role)) all.add(c); });
  const F=[...all].filter(c=>!un.has(c)&&CHAMPS[c]&&CHAMPS[c].roles.includes(role)&&simFW(c,sc.plan,role)>=2&&simPlayed(c,role)); const F3=F.filter(c=>simFW(c,sc.plan,role)>=3); return F3.length>=3?new Set(F3):F.length>=3?new Set(F):null; } // d'abord les champions typiques du plan (note 3), sinon les plus légers (note 2)
function simRule(c,role,opp,plan){ const onPlan=plan&&simFW(c,plan.k,role)>=2; if(!opp) return {s:0,t:onPlan?"plan":"blind"};
  const {w,est}=simDuel(c,opp,role), win=est?51.5:51;
  if(w>=win) return {s:Math.min(6,1.5*(w-50)),t:"counter",w};
  if(w>=49) return onPlan?{s:0,t:"plan",w}:{s:-4,t:"moyen",w};
  return {s:-Math.min(15,6+1.5*(49-w)),t:"perdant",w}; }
function simEnemyChoice(){ SIMW=true; try{ return simEnemyChoice0(); } finally{ SIMW=false; } }
function simEnemyChoice0(){ const d=live.draft, i=targetIndex(); if(i<0||STEPS[i][1]===d.side) return null; const un=unavailable(live.series,d);
  if(STEPS[i][0]==="ban"){
    // Ce que l'adversaire voit de nous : nos picks récents en scrim/compétition (historique + Parthénon), puis nos conforts et notre solo Q
    const use=ourUsage();
    if(i<12){ const L=[]; ROLES.forEach(r=>CHAMP_NAMES.forEach(c=>{ if(un.has(c)||!CHAMPS[c].roles.includes(r)) return; const u=use[c+"|"+r]||0, m=metaInfo(c,r), pr=PRO[c], pp=pr?Math.min(1,(pr.p+pr.b)/400):0;
        if(!u&&pp<0.5) return; L.push({name:c, s:1.2*u+0.35*(m.v||0.5)+0.6*pp}); }));
      const best={}; L.forEach(x=>{ if(!best[x.name]||best[x.name].s<x.s) best[x.name]=x; }); const S=Object.values(best).sort((a,b)=>b.s-a.s); return S.length?{name:pickW(S,1).name}:null; }
    // bans 4-5 : nos picks probables dans nos rôles encore ouverts, vus de l'extérieur : solo Q, force méta, présence pro, counter de leurs picks
    { const I=ctrIndex(cfg), us=d.side, theirs=teamPicks(d,us==="B"?"R":"B"), open=openRoles(teamPicks(d,us)); const L=[];
      // Niveau Fort / Extrême : l'adversaire lit notre plan (dès 2 picks) et bannit l'outil qui nous manque ou le champion qui renforce notre plan principal
      const ourN=teamPicks(d,us).map(p=>p.name), fr=simCfg().lvl!=="n"&&ourN.length>=2?planRead(ourN):null, fg=fr?familyGaps(ourN):[];
      open.forEach(r=>CHAMP_NAMES.forEach(c=>{ if(un.has(c)||!CHAMPS[c].roles.includes(r)) return; const u=use[c+"|"+r]||0, m=metaInfo(c,r), pr=PRO[c], pp=pr?Math.min(1,(pr.p+pr.b)/400):0; if(!u&&pp<0.4) return;
        const lan=theirs.find(t=>t.role===r), w=lan?laneWR(I,c,lan.name,r):null; const fb=fr?(gapFill(c,fg)?0.6:0)+(fr.conf>=0.45&&famW(c,fr.main)>=2?0.15*famW(c,fr.main):0):0;
        L.push({name:c, s:1.1*u+0.35*(m.v||0.5)+0.5*pp+(w!=null?Math.max(0,(w-50)/6):0)+fb}); }));
      L.sort((a,b)=>b.s-a.s); return L.length?{name:pickW(L,1).name}:null; }
  }
  // Picks : on fait drafter l'adversaire avec le même moteur que nous (matchups contre nos picks, synergies, compo, blind, méta, ordre pro),
  // sur leur pool scouté s'il existe, sinon sur les champions vraiment joués (méta Diamant+ ou présence pro). Pas d'affinité interne.
  const them=d.side==="B"?"R":"B", d2={...d,side:them}, lu={T:"",J:"",M:"",A:"",S:""}, ctx=pickContext(d2,lu,live.series); ctx.cfg=cfg; { const sc=simCfg(); if(sc.fam&&FAMS[sc.plan]) ctx.commitPlan=sc.plan; } // famille imposée : le moteur ne pénalise plus la compo mono-plan
  const P=prepPlayers(prep), prio=rolePriority(ctx.pickNo,ctx.alliesRoles,cfg,(ctx.enemies||[]).filter(x=>x.roles.length===1).map(x=>x.roles[0]));
  const use=ourUsage(), theirN=teamPicks(d,them).map(p=>p.name); ui.simPP=simPoolPlan(); const L=[], plan=simPlan(theirN), blueFirst=them==="B"&&!theirN.length;
  const theirP=teamPicks(d,them), ourLane={}; teamPicks(d,d.side).forEach(o=>{ if(o.role&&!o.flex) ourLane[o.role]=o.name; }); ctx.open.forEach(role=>{ const pl=P.find(q=>q.role===role), pool={}; if(pl){ // son vrai pool à ce rôle : ses 8 champions les plus joués au rôle, pondérés par le volume (part de ses games) et son winrate dessus
      const R=pl.list.filter(x=>x.g>=5&&CHAMPS[x.c]&&CHAMPS[x.c].roles.includes(role)).slice(0,8), mx=Math.max(1,...R.map(x=>x.g));
      R.forEach(x=>{ const vol=Math.log(1+x.g)/Math.log(1+mx), wr=x.wr==null?0.5:((x.wr/100)*x.g+0.5*15)/(x.g+15); pool[x.c]=Math.pow(vol,1.5)*(0.6+2*(wr-0.5)+0.4); }); }
    // Sans pool scouté : seulement des picks réalistes à ce rôle = vraiment joués en solo Q Diamant+ à ce rôle ET déjà vus en pro à ce rôle
    // (Wukong top, Zac top… exclus). Avec un pool scouté, ses picks atypiques restent possibles : c'est un vrai signal.
    const cands=new Set(Object.keys(pool)); if(!pl) CHAMP_NAMES.forEach(c=>{ if(simRealistic(c,role)) cands.add(c); });
    const famOnly=simFamSet(role,cands,un);  // famille cochée : seulement les champions du plan à ce rôle (si le rôle s'y prête)
    const run=set=>{ const T=[]; set.forEach(c=>{ if(un.has(c)||!CHAMPS[c]||!CHAMPS[c].roles.includes(role)) return; let x; try{ x=scorePick(cfg,c,role,ctx); }catch(e){ return; }
      const pr=PRO[c], pp=pr?Math.min(1,pr.p/250):0, opp=ourLane[role], ru=simRule(c,role,opp,plan); let s0=x.score+(pool[c]!=null?30*pool[c]:6*pp)+3*(prio[role]||0)+simStyleBonus(c,role,theirP,plan,blueFirst)+ru.s; s0+=simTaste(c);
      // Pas encore leur dernier pick : un pick exposé au counter se garde pour plus tard (top surtout, pické en 4-5 en pro)
      if(ctx.after>0&&!opp){ const bi=blindInfo(cfg,c,role); /* notre pick de la lane déjà connu : plus d'exposition au counter */ s0-=bi.badge==="C"?14:bi.badge==="B"?0:6; if(role==="T") s0-=bi.badge==="B"?5:10; // en pro, le top se garde pour la fin
        const ps=PRO_SLOT[c+"|"+role]; if(ps&&ps.n>=5) s0-=4*Math.max(0,ps.s-(ctx.pickGrp||ctx.pickNo||1)-0.5);
        // notre rôle encore ouvert : nos picks visibles (solo Q / matchs) qui le contrent
        if(!teamPicks(d,d.side).some(o=>o.role===role)){ const I=ctrIndex(cfg); let worst=0, by=null; Object.entries(use).forEach(([k,u])=>{ const [oc,or]=k.split("|"); if(or!==role||u<0.3||un.has(oc)) return; const w=laneWR(I,oc,c,role); if(w!=null&&w-50>worst){ worst=w-50; by=oc; } }); if(worst>=2) s0-=worst*2.5; } }
      T.push({name:c, role, s:s0, why:ru.t+(ru.w!=null?" "+ru.w.toFixed(1):"")}); }); return T; };
    let T=run(famOnly||cands); if(famOnly&&(!T.length||T.slice().sort((x,y)=>y.s-x.s)[0].why.startsWith("perdant"))) T=run(cands); /* le meilleur du plan perd sa lane : rôle libre */
    L.push(...T); });
  L.sort((a,b)=>b.s-a.s); return L.length?pickW(L,0,theirN.length<=1?1.8:1):null; } // 1er pick : on hésite plus (pas toujours le même ouvreur)
function simMenuHtml(){ const sc=simCfg(), pp=sc.fam?null:simPoolPlan();
  return `<div class="simset"><b>Adversaire auto</b>
  <label class="simrow"><input type="checkbox" data-act="simfam"${sc.fam?" checked":""}> Famille assumée <select data-act="simplan"${sc.fam?"":" disabled"}>${PLAN_KEYS.map(k=>`<option value="${k}"${sc.plan===k?" selected":""}>${FAMS[k].ic} ${FAMS[k].fr}</option>`).join("")}</select></label>
  <p class="muted sm">${sc.fam?(sc.plan==="S"?"Top : seulement des splitters.":"Seulement des champions du plan."):pp?`Leurs pools : ${FAMS[pp.plan].ic} ${FAMS[pp.plan].s} (×${String(pp.lift).replace(".",",")}).`:"Pas de plan imposé."} Sans famille : les meilleurs picks.</p>
  <div class="simrow">Niveau <span class="seg">${Object.entries(SIM_LVL).map(([k,v])=>`<button data-act="simlvl" data-v="${k}" class="${sc.lvl===k?"on":""}">${v.t}</button>`).join("")}</span></div>
  <p class="muted sm">${sc.lvl==="n"?"Hésite entre choix proches.":sc.lvl==="f"?"Hésite peu · bans 4-5 contre notre plan.":"Toujours le meilleur choix."}</p>
  <div class="simrow"><button class="btn sm" data-act="simreplay" title="Même tirage : mêmes choix de notre côté = même adversaire">↺ Rejouer</button><button class="btn sm" data-act="simseed" title="Change le tirage de l'adversaire">🎲 Nouveau tirage</button><span class="muted sm">n° ${sc.seed}</span></div></div>`; }
function simRealistic(c,role){ if(!CHAMPS[c]||!CHAMPS[c].roles.includes(role)) return false; const m=metaInfo(c,role), pres=m.pres||0, ps=PRO_SLOT[c+"|"+role];
  return !m.off&&pres>=3&&((ps&&ps.n>=1)||pres>=8); }
let _simT=null;
function simTick(){ clearTimeout(_simT); if(!ui.sim||ui.simPause||!sideOk()||ui.tab!=="draft"||ui.viewGame!=null) return; const i=targetIndex(); if(i<0||STEPS[i][1]===live.draft.side) return;
  _simT=setTimeout(()=>{ if(!ui.sim||ui.simPause) return; const c=simEnemyChoice(); if(c) addChamp(c.name,c.role||null); /* rôle pour lequel il a été choisi : un flex évalué jungle reste jungle */ },350); }
function addChamp(name,role){
  if(ui.sim&&STEPS[targetIndex()]&&STEPS[targetIndex()][1]===live.draft.side) ui.simPause=false;
  const i=targetIndex(); if(i<0) return false; const n=findChamp(name); if(!n){ flash("Champion inconnu"); return false; }
  const old=live.draft.actions[i];
  const un=unavailable(live.series,live.draft); if(un.has(n)&&!(old&&old.name===n)){ flash(n+" n'est plus disponible"); return false; }
  const [t,s]=STEPS[i]; const a={name:n};
  if(t==="pick"){ const taken=teamPicks(live.draft,s).filter(p=>!p.flex&&p!==old).map(p=>p.role);
    a.role=role||(old&&old.role&&CHAMPS[n].roles.includes(old.role)?old.role:null)||CHAMPS[n].roles.find(r=>!taken.includes(r))||CHAMPS[n].roles[0]; a.flex=old?!!old.flex:false;
    if(s!==live.draft.side&&!role&&!old){ const r=enemyRole(n,teamPicks(live.draft,s).filter(p=>!p.flex).map(p=>p.role),true); if(r){ a.role=r.r; if(r.fx){ a.flex=true; a.fx=r.fx.txt; a.fxr=r.fx.roles; } } } }
  live.draft.actions[i]=a; if(ui.edit!=null||(old&&old.miss)){ (live.draft.manual=live.draft.manual||{})[i]=a; } ui.hover=null; ui.pending=null; ui.edit=null; ui.gridQ=""; persist("live"); render(); return true;
}
function parseManual(txt){
  return txt.split("\n").map(l=>l.trim()).filter(Boolean).map(l=>{ const k=l.indexOf(":"); const name=k>0?l.slice(0,k).trim():""; const rest=k>0?l.slice(k+1):l;
    const champs=rest.split(",").map(s=>s.trim()).filter(Boolean).map(s=>{ const m=s.match(/^(.+?)\s+(\d+)(?:\s+(\d+(?:[.,]\d+)?))?\s*%?$/); const c=findChamp(m?m[1]:s); return c?[c,m?+m[2]:0,m&&m[3]?parseFloat(m[3].replace(",",".")):null]:null; }).filter(Boolean);
    return {name, champs}; }).filter(p=>p.champs.length);
}
document.addEventListener("click",e=>{
  const sc=e.target.closest("[data-act]"); if(sc&&sc.dataset.act==="none") return;
  if(sc&&sc.dataset.act==="scout"){ ui.scout=sc.dataset.r; render(); return; }
  if(sc&&sc.dataset.act==="scoutclose"){ ui.scout=null; render(); return; }
  if(sc&&sc.dataset.act==="bld"){ ui.bld={k:+sc.dataset.k,src:ui.tab==="hist"?"hist":ui.viewGame!=null?"vg":"live"}; render(); return; }
  if(sc&&sc.dataset.act==="bldclose"){ ui.bld=null; render(); return; }
  if(sc&&sc.dataset.act==="editslot"&&ui.bld){ ui.bld=null; }
  if(sc&&sc.dataset.act==="tuto"){ ui.tuto=true; render(); return; }
  if(sc&&sc.dataset.act==="tutoclose"){ ui.tuto=false; render(); return; }
  const b=e.target.closest("[data-act]"); if(!b||["SELECT","INPUT","TEXTAREA"].includes(b.tagName)) return; const act=b.dataset.act;
  // Drafter lié : la page sert de conseil, Drafter fait foi → pas de sélection de champions, pas d'adversaire auto
  if(drafterLinked()&&["choose","confirm","sim","simreplay","undo","clearslot","editslot","duo","side"].includes(act)){ flash("Draft pilotée par Drafter : faites vos choix dans Drafter"); return; }
  if(act==="side"){ live.draft.side=b.dataset.v; live.sideManual=curGameNo(); live.sideHow="manuel"; persist("live"); render(); }
  else if(act==="choose"){ const n=b.dataset.n, now=Date.now();
    // double-clic : le premier clic redessine la grille, donc on le détecte nous-mêmes (même champion cliqué deux fois en moins de 450 ms)
    if(ui._lastChoose&&ui._lastChoose.n===n&&now-ui._lastChoose.t<450){ ui._lastChoose=null; ui.duoNext=null; addChamp(n,b.dataset.r||null); return; }
    ui._lastChoose={n,t:now}; ui.pending={name:n,role:b.dataset.r||null}; ui.duoNext=null; patchDraft({board:1,cbar:1,sel:1}); }
  else if(act==="rup"){ const o=roleOrderOf(cfg).slice(), k=o.indexOf(b.dataset.r); if(k>0){ [o[k-1],o[k]]=[o[k],o[k-1]]; cfg.roleOrder=o; persist("config"); render(); } }
  else if(act==="duo"){ ui.pending={name:b.dataset.a,role:b.dataset.ra}; ui.duoNext={name:b.dataset.b,role:b.dataset.rb}; patchDraft({board:1,cbar:1,sel:1}); }
  else if(act==="confirm"){ if(ui.pending){ const dn=ui.duoNext&&ui.duoNext.name!==ui.pending.name?ui.duoNext:null; ui.duoNext=null;
      if(addChamp(ui.pending.name,ui.pending.role)&&dn){ const i=live.draft.actions.findIndex(a=>!a);
        if(i>=0&&STEPS[i][0]==="pick"&&STEPS[i][1]===live.draft.side&&!unavailable(live.series,live.draft).has(dn.name)){ ui.pending=dn; render(); } } } }
  else if(act==="editslot"){ const k=+b.dataset.k; if(!live.draft.actions[k]) return; ui.edit=k; ui.pending=null; render(); }
  else if(act==="canceledit"){ ui.edit=null; ui.pending=null; render(); }
  else if(act==="clearslot"){ live.draft.actions[ui.edit]=null; if(live.draft.manual) delete live.draft.manual[ui.edit]; ui.edit=null; ui.pending=null; persist("live"); render(); }
  else if(act==="grole"){ ui.gridRole=b.dataset.v; patchDraft({grid:1}); }
  else if(act==="viewgame"){ const k=+b.dataset.k; ui.viewGame=k<0?null:k; render(); }
  else if(act==="sim"){ ui.sim=!ui.sim; ui.simPause=false; render(); }
  else if(act==="simmenu"){ ui.simMenu=!ui.simMenu; render(); }
  else if(act==="simlvl"){ simCfg().lvl=b.dataset.v; simSave(); render(); }
  else if(act==="simseed"){ simCfg().seed=1+Math.floor(Math.random()*1e6); simSave(); render(); }
  else if(act==="simreplay"){ live.draft.actions=live.draft.actions.map(()=>null); delete live.draft.manual; ui.pending=null; ui.edit=null; ui.simPause=false; persist("live"); render(); }
  else if(act==="undo"){ ui.simPause=!!ui.sim; let i=curStep(); i=i<0?19:i-1; if(i>=0){ live.draft.actions[i]=null; if(live.draft.manual) delete live.draft.manual[i]; } ui.pending=null; persist("live"); render(); }
  else if(act==="flex"){ const a=live.draft.actions[+b.dataset.k]; a.flex=!a.flex; if(!a.flex){ delete a.fx; delete a.fxr; } persist("live"); render(); }
  else if(act==="nextgame"&&draftComplete(live.draft)&&!live.draft.result){ flash("Indique d'abord Victoire ou Défaite"); const r=$("#view .res, [data-act=result]"); if(r) r.scrollIntoView({block:"center"}); return; }
  else if(act==="nextgame"){ if(live.series.games.length+2>5) return; /* une série LoL : 5 games maximum */ const names=live.draft.actions.filter((a,i)=>a&&a.name&&STEPS[i][0]==="pick").map(a=>a.name);
    live.series.locked.push(...names); live.series.games.push({side:live.draft.side,actions:live.draft.actions,result:live.draft.result||null});
    live.draft={side:live.draft.side,actions:Array(20).fill(null)}; ui.edit=null; ui.pending=null; ui.viewGame=null; persist("live"); flash(names.length+" champions verrouillés"); render(); }
  else if(act==="endseries"){ const n=live.series.games.length+(live.draft.actions.every(Boolean)?1:0); archiveSeries(true);
    const S0=history.series[0]; if(S0){ S0.id=S0.id||Date.now(); S0.pendingExport={n, at:Date.now()}; }
    // La série voyage avec le lien : le script du PC l'ajoute (avec les stats) à team.json sur GitHub pour toute l'équipe
    let sp=""; try{ const c=JSON.parse(JSON.stringify(S0||{})); delete c.pendingExport; if(c.scouting) c.scouting={link:c.scouting.link||""};
      sp="&s="+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(c)))).replace(/=+$/,"").replace(/\+/g,"-").replace(/\//g,"_"); }catch(e){}
    ui.viewGame=null; ui.edit=null; ui.pending=null; live={series:{locked:[],games:[]},draft:{side:live.draft.side,actions:Array(20).fill(null)}}; persist("live"); persist("history");
    // Fichier « bbj-serie-<id>.json » dans Téléchargements : « Importer les series.bat » (bbj-importer.ps1, lancé à la main) le récupère, retrouve dans l'historique LoL
    // les parties dont les 10 champions correspondent à chaque draft (les autres parties perso sont ignorées) et publie sur GitHub
    try{ const c=JSON.parse(JSON.stringify(S0)); delete c.pendingExport; if(c.scouting) c.scouting={link:c.scouting.link||""};
      const KEY={}; Object.keys(RIOT_KEY).forEach(k=>KEY[RIOT_KEY[k]]=+k);
      c.games=c.games.filter((g,i,A)=>g.actions.some(Boolean)&&!A.slice(0,i).some(h=>JSON.stringify(h.actions)===JSON.stringify(g.actions))); c.cids=c.games.map(g=>g.actions.filter((x,i)=>x&&x.name&&STEPS[i][0]==="pick").map(x=>KEY[x.name]||0));
      const bl=new Blob([JSON.stringify({v:1,serie:c})],{type:"application/json"}), a=document.createElement("a");
      a.href=URL.createObjectURL(bl); a.download="bbj-serie-"+c.id+".json"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),5000);
      flash("Série enregistrée dans Téléchargements : lance « Importer les series » (dossier BBJ) pour importer les parties"); }
    catch(e){ const a=document.createElement("a"); a.href="bbj-export://run?n="+n+sp; document.body.appendChild(a); a.click(); a.remove(); }
    clearPrep(); flash("Série enregistrée dans Téléchargements · profils adverses retirés"); ui.tab="hist"; render(); }
  else if(act==="hdelno"){ ui.delS=null; render(); }
  else if(act==="hdel"){ const si=+b.dataset.s, se=(history.series||[])[si]; if(!se||se.games.some(g=>g.stats)) return; if(ui.delS!==si){ ui.delS=si; render(); return; } ui.delS=null; history.series.splice(si,1); persist("history"); flash("Série supprimée de l'historique"); render(); }
  else if(act==="cancelnew"){ ui.confirmNew=false; render(); }
  else if(act==="newseries"){ const has=live.series.games.length||live.draft.actions.some(Boolean); if(has&&!ui.confirmNew){ ui.confirmNew=true; render(); return; } ui.confirmNew=false; archiveSeries(true); ui.viewGame=null; ui.edit=null; ui.pending=null; live={series:{locked:[],games:[]},draft:{side:live.draft.side,actions:Array(20).fill(null)}}; persist("live"); render(); }
  else if(act==="clearprep"){ clearPrep(); flash("Préparation remise à zéro"); render(); }
  else if(act==="result"){ const g=ui.viewGame!=null?live.series.games[ui.viewGame]:live.draft; g.result=g.result===b.dataset.v?null:b.dataset.v; persist("live"); render(); }
  else if(act==="hview"){ ui.hist={s:+b.dataset.s,g:+b.dataset.g}; render(); }
  else if(act==="hclose"){ ui.hist=null; ui.bld=null; render(); }
  else if(act==="harch"){ ui.archOpen=!ui.archOpen; ui.hist=null; render(); }
  else if(act==="htype"){ const s=history.series[+b.dataset.s]; const T=["Scrim","Compétition"]; s.type=T[(T.indexOf(s.type||"Scrim")+1)%T.length]; persist("history"); render(); }
  else if(act==="goprep"){ ui.tab="prep"; render(); }
  else if(act==="pplayer"){ ui.poolPlayer=b.dataset.p; ui.tierPop=null; render(); }
  else if(act==="tierpop"){ ui.tierPop=b.dataset.c; render(); }
  else if(act==="settier"){ const t=b.dataset.t, c=ui.tierPop, T=cfg.tiers[ui.poolPlayer]=cfg.tiers[ui.poolPlayer]||{};
    if(t==="-") delete T[c]; else if(t!=="x") T[c]=t; ui.tierPop=null; if(t!=="x") persist("config"); render(); }
  else if(act==="addpool"){ const n=findChamp($("#addpool").value); if(!n) return flash("Champion inconnu"); (cfg.tiers[ui.poolPlayer]=cfg.tiers[ui.poolPlayer]||{})[n]="B"; persist("config"); render(); }
  else if(act==="askprep"){ const ids=(prep.ids||[]).map(x=>(x||"").trim()).filter(Boolean); if(!ids.length) return flash("Entre au moins un pseudo");
    if(ids.some(x=>!x.includes("#"))) return flash("Ajoute le #TAG à chaque pseudo"); prep.request={ids:(prep.ids||[]).map(x=>(x||"").trim()), link:prep.link||multiLink(), at:new Date().toLocaleString("fr-FR",{dateStyle:"short",timeStyle:"short"}), status:"pending"}; persist("prep"); render(); flash("Analyse demandée"); }
  else if(act==="applymanual"){ const pl=parseManual($("#manual").value); prep.players=pl.map(p=>({name:p.name,champs:p.champs})); prep.updatedAt=new Date().toLocaleString("fr-FR"); ui.manual=false; persist("prep"); render(); }
  else if(act==="clearprep"){ prep={...prep,opponent:"",link:"",players:[],updatedAt:null}; persist("prep"); render(); }
  else if(act==="addsyn"){ const x=findChamp($("#syn-a").value), y=findChamp($("#syn-b").value); if(!x||!y) return flash("Champion inconnu"); cfg.synManual.push([x,y,+$("#syn-v").value||3]); persist("config"); render(); }
  else if(act==="addctr"){ const x=findChamp($("#ctr-a").value), y=findChamp($("#ctr-b").value); if(!x||!y) return flash("Champion inconnu"); cfg.ctrManual.push([x,y,+$("#ctr-v").value||55,0]); persist("config"); render(); }
  else if(act==="ctroff"){ const k=b.dataset.a+">"+b.dataset.b+"|"+(b.dataset.r||"*"); cfg.ctrManual=cfg.ctrManual.filter(x=>x[0]+">"+x[1]+"|*"!==k); if(CTR_ALL.some(x=>ctrKey(x)===k)) cfg.ctrOff.push(k); persist("config"); render(); }
  else if(act==="ctrrestore"){ cfg.ctrOff=[]; persist("config"); render(); }
  else if(act==="gopools"){ ui.tab="pools"; render(); }
  else if(act==="goprep"){ ui.tab="prep"; render(); }
  else if(act==="reset"){ cfg=defaultConfig(); persist("config"); flash("Réglages réinitialisés"); render(); }
});
document.addEventListener("change",e=>{
  const b=e.target; const act=b.dataset&&b.dataset.act; if(!act) return;
  if(act==="simfam"){ simCfg().fam=b.checked; simSave(); render(); return; }
  if(act==="simplan"){ simCfg().plan=b.value; simSave(); render(); return; }
  if(act==="lineup"){ prep.lineup[b.dataset.r]=b.value; persist("prep"); render(); }
  else if(act==="hopp"){ history.series[+b.dataset.s].opponent=b.value.trim()||"Adversaire"; persist("history"); render(); }
  else if(act==="role"){ live.draft.actions[+b.dataset.k].role=b.value; persist("live"); render(); }
  else if(act==="prole"){ const p=prep.players[+b.dataset.k]; if(p){ p.role=b.value; persist("prep"); render(); } }
  else if(act==="w"){ cfg.weights[b.dataset.k]=+b.value; persist("config"); render(); }
  else if(act==="exd"){ cfg.excludeD=b.checked; persist("config"); render(); }
  else if(act==="pteam2"){ prep.team=b.value.trim(); persist("prep"); }
  else if(act==="popp"){ prep.opponent=b.value; persist("prep"); }
  else if(act==="plink"){ prep.link=b.value.trim(); const ids=idsFromLink(prep.link); if(ids.length){ prep.ids=ROLES.map((r,k)=>ids[k]||""); flash(ids.length+" joueur(s) récupéré(s) du lien"); } else if(prep.link) flash("Lien multi-op.gg non reconnu"); persist("prep"); render(); }
  else if(act==="pid"){ prep.ids=prep.ids||["","","","",""]; prep.ids[+b.dataset.k]=b.value.trim(); persist("prep"); render(); }
  else if(act==="synq"){ ui.synQ=b.value; render(); }
  else if(act==="ctrq"){ ui.ctrQ=b.value; render(); }
});
// Grille, à notre pick : survol d'un champion = « pourquoi (pas) ? » — son score, son rang parmi les suggestions du rôle, ses arguments et l'alerte qui le freine
function whyNotHtml(n){ const ti=targetIndex(); if(ti<0||STEPS[ti][0]!=="pick"||STEPS[ti][1]!==live.draft.side) return null;
  const R=memo("picks",()=>recommendPicks(cfg,live.series,live.draft,prep.lineup,24)), open=Object.keys(R); if(!open.length||!CHAMPS[n]) return null;
  const roles=(ui.gridRole!=="all"?[ui.gridRole]:CHAMPS[n].roles).filter(r=>open.includes(r)); if(!roles.length) return `<b>${esc(n)}</b><div class="kwho">Aucun rôle encore libre pour lui</div>`;
  const ctx=pickContext(live.draft,prep.lineup,live.series); ctx.cfg=cfg;
  const best=roles.map(r=>{ try{ return scorePick(cfg,n,r,ctx); }catch(e){ return null; } }).filter(Boolean).sort((a,b)=>b.score-a.score)[0]; if(!best) return null;
  const L=R[best.role].list, rank=L.filter(y=>y.score>best.score).length+1, inPool=poolOf(cfg,prep.lineup[best.role],best.role).includes(n);
  return `<b>${esc(n)}</b> <span class="sc">${best.score} · ${best.verdict}</span><div class="kwho">${ROLE_NAMES[best.role]} · ${rank<=L.length?`n°${rank} des suggestions`:`derrière les ${L.length} suggestions`}${inPool?"":" · hors de son pool"}</div>${best.args.length?`<ul class="kargs">${best.args.map(a=>`<li>${esc(shorten(a))}</li>`).join("")}</ul>`:""}${best.alert?`<div class="kwarn">⚠ ${esc(shorten(best.alert))}</div>`:""}`; }
// Survol d'un pick adverse : bon pick ou pas ? (son matchup contre notre laner, sa meilleure synergie chez eux, blind)
function enemyPickHtml(k){ const d=live.draft, a=d.actions[k]; if(!a||!a.name||STEPS[k][0]!=="pick"||STEPS[k][1]===d.side) return null;
  const I=ctrIndex(cfg), them=STEPS[k][1], role=a.role||(CHAMPS[a.name]?CHAMPS[a.name].roles[0]:null), ours=teamPicks(d,d.side), theirs=teamPicks(d,them).filter(t=>t.name!==a.name), L=[];
  const lan=ours.find(o=>o.role===role); if(lan){ const w=laneWR(I,a.name,lan.name,role); if(w!=null) L.push(`vs ${lan.name} : ${String(Math.round(w*10)/10).replace(".",",")} % pour ${a.name}`+(w>=52?" (bon pick)":w<=48?" (mauvais pick)":"")); else L.push(`vs ${lan.name} : ≈ 50 %, matchup équilibré`); }
  else { const bi=blindInfo(cfg,a.name,role); L.push(bi.badge==="B"?"Pické avant notre laner : sûr en blind":bi.badge==="C"?"Pické avant notre laner : risqué en blind"+(bi.hard.length?` (craint ${bi.hard.slice(0,2).map(h=>String(h).replace(/ [\d.]+%$/,"")).join(", ")})`:""):"Pické avant notre laner"); }
  return `<b>${esc(a.name)}</b>${role?` <span class="sc">${ROLE_NAMES[role]}</span>`:""}<ul class="kargs">${L.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`; }
document.addEventListener("mouseover",e=>{ const b=e.target.closest(".pkb"); if(!b||!b.dataset.k) return; const h=enemyPickHtml(+b.dataset.k); if(!h) return; const tip=$("#tip"); tip.innerHTML=h; const r=b.getBoundingClientRect(); tip.classList.add("on"); const w=tip.offsetWidth; tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right+8))+"px"; tip.style.top=(r.top+scrollY)+"px"; });
let _gcT=null;
document.addEventListener("mouseover",e=>{ const g=e.target.closest(".gc"); if(g&&!g.disabled){ clearTimeout(_gcT); _gcT=setTimeout(()=>{ const h=whyNotHtml(g.dataset.n), tip=$("#tip"); if(!h||!g.isConnected) return; tip.innerHTML=h; const r=g.getBoundingClientRect(); tip.classList.add("on"); const w=tip.offsetWidth; tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+"px"; tip.style.top=(r.bottom+6+scrollY)+"px"; },180); return; } clearTimeout(_gcT); });
document.addEventListener("mouseover",e=>{ const b=e.target.closest(".bub"); const tip=$("#tip"); if(!b){ if(e.target.closest(".gc")||e.target.closest(".pkb")) return; if(!e.target.closest("#tip")) tip.classList.remove("on"); return; }
  const x=lastRecs[b.dataset.h]; if(!x) return; tip.innerHTML=tipHtml(x); const r=b.getBoundingClientRect();
  tip.classList.add("on"); const w=tip.offsetWidth; tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+"px"; tip.style.top=(r.bottom+6+scrollY)+"px"; });
// Recherche : on masque/affiche les champions déjà présents dans la grille (aucun recalcul, instantané)
document.addEventListener("input",e=>{ if(e.target.id==="gq"){ ui.gridQ=e.target.value; const cg=$("#view .cgrid"); if(!cg) return patchDraft({grid:1}); const q=normName(ui.gridQ);
  for(const b of cg.children){ const h=!!q&&!(b.dataset.q||"").includes(q); if(b.hidden!==h) b.hidden=h; } } });
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&ui.scout){ ui.scout=null; render(); return; }
  if(e.key==="Escape"&&ui.bld){ ui.bld=null; render(); return; }
  if(ui.tab!=="draft") return;
  if(e.key==="Enter"){ if(ui.pending){ addChamp(ui.pending.name,ui.pending.role); e.preventDefault(); }
    else if(e.target.id==="gq"){ const n=CHAMP_NAMES.filter(x=>(ui.gridRole==="all"||CHAMPS[x].roles.includes(ui.gridRole))&&normName(x).includes(normName(ui.gridQ)))[0]; if(n){ ui.pending={name:n,role:null}; patchDraft({board:1,cbar:1,sel:1}); } } }
  if(e.key==="Escape"){ ui.pending=null; ui.edit=null; render(); } });
document.querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>{ ui.tab=b.dataset.tab; ui.tierPop=null; ui.bld=null; render(); });
$("#champs").innerHTML=CHAMP_NAMES.map(n=>`<option value="${esc(n)}">`).join("");
// Hors de Claude (GitHub Pages) : pas de base d'équipe, on charge la copie team.json publiée avec le site
// Artefact Claude : l'historique publié (team.json, mis à jour par « Fin de série ») remplace celui de la base quand il est plus récent
let _snapArt=null;
function adoptSnapHistory(){ if(!_snapArt||!_snapArt.history||sync.histAt==null||_snapArt.at<=sync.histAt) return false;
  history=Object.assign({series:[]},JSON.parse(JSON.stringify(_snapArt.history))); fixNames(); sync.histAt=_snapArt.at; saveLocal(); render(); setTimeout(rvWarm,800);
  if(sync.db&&!sync.readOnly){ pending.history=true; clearTimeout(timers.history); flush("history"); } flash("Historique de l'équipe mis à jour"); return true; }
// Artefact : profils adverses vidés (série remise à zéro…) alors qu'une préparation plus récente est publiée dans team.json → on la recharge
function adoptSnapPrep(){ const sp=_snapArt&&_snapArt.prep; if(!sp||prepDone(sp,_snapArt.history)||(prep.players||[]).length||sync.prepAt==null||_snapArt.at<=sync.prepAt) return false;
  prep=Object.assign({opponent:"",link:"",players:[],lineup:{...DEF_LINEUP}},prep,{opponent:sp.opponent||prep.opponent,link:sp.link||"",ids:sp.ids||[],players:JSON.parse(JSON.stringify(sp.players)),updatedAt:sp.updatedAt||""}); fixNames(); sync.prepAt=_snapArt.at; saveLocal(); render();
  if(sync.db&&!sync.readOnly){ pending.prep=true; clearTimeout(timers.prep); flush("prep"); } flash("Profils adverses rechargés"); return true; }
// Préparation d'une série déjà jouée (sa série, avec le même op.gg, est dans l'historique avec les stats) : on ne la recharge plus
function prepDone(sp,hist){ if(!sp||!(sp.players||[]).length) return true; const L=String(sp.link||""), O=String(sp.opponent||"");
  return ((hist&&hist.series)||[]).some(se=>(se.games||[]).some(g=>g.stats)&&((L&&se.scouting&&se.scouting.link===L)||(O&&se.opponent===O))); }
async function initSnapshot(){
  if(window.claude&&window.claude.use){ try{ const r=await fetch("team.json",{cache:"no-store"}); if(r.ok){ const s=await r.json(); if(s&&s.at){ _snapArt=s; adoptSnapHistory(); adoptSnapPrep(); } } }catch(e){} return; }
  try{ const r=await fetch("team.json",{cache:"no-store"}); if(!r.ok) return; const s=await r.json(); if(!s||!s.at) return;
    let seen=0; try{ seen=+localStorage.getItem(LS+"-snap")||0; }catch(e){}
    // Profils adverses perdus en local (série remise à zéro, nouveau navigateur…) : on recharge la préparation publiée, sans toucher au reste
    if(s.at<=seen){ if(!(prep.players||[]).length&&s.prep&&!prepDone(s.prep,s.history)){ prep=Object.assign({opponent:"",link:"",players:[],lineup:{...DEF_LINEUP}},prep,{opponent:s.prep.opponent||prep.opponent,link:s.prep.link||"",ids:s.prep.ids||[],players:s.prep.players,updatedAt:s.prep.updatedAt||""}); fixNames(); saveLocal(); render(); flash("Profils adverses rechargés"); } return; }
    if(s.config) cfg=migrate(Object.assign(defaultConfig(),s.config)); if(s.prep) prep=Object.assign({opponent:"",link:"",players:[],lineup:{...DEF_LINEUP}},prepDone(s.prep,s.history)?{lineup:s.prep.lineup||prep.lineup}:s.prep); if(s.history) history=Object.assign({series:[]},s.history); fixNames();
    try{ localStorage.setItem(LS+"-snap",String(s.at)); }catch(e){}
    sync.note="Données de l'équipe du "+new Date(s.at).toLocaleDateString("fr-FR"); saveLocal(); render(); renderSync();
  }catch(e){}
}
if(new URLSearchParams(location.search).get("embed")) document.body.classList.add("embed");
// Stats envoyées par le script « Fin de série » du PC (lien #import=...) : rattachées à la série archivée qui les attend
const bbjBC=("BroadcastChannel" in window)?new BroadcastChannel("bbj-outil"):null;
if(bbjBC) bbjBC.onmessage=e=>{ const m=e.data; if(m==="reload"){ loadLocal(); render(); flash("Stats de la série importées"); return; }
  if(m&&m.type==="bbj-active"&&m.id!==WIN_ID&&drafterLast){ const mine=live.drafterGame||0; if(m.game>mine||(m.game===mine&&m.start>WIN_START)) yieldWindow(); } };
function importFromHash(){ const m=location.hash.match(/^#import=([\w-]+)/); if(!m) return;
  window.history.replaceState(null,"",location.pathname+location.search);
  let data; try{ const b=m[1].replace(/-/g,"+").replace(/_/g,"/"), bin=atob(b+"===".slice((b.length+3)%4)); data=JSON.parse(new TextDecoder().decode(Uint8Array.from(bin,c=>c.charCodeAt(0)))); }catch(e){ flash("Import illisible"); return; }
  const G=(data.games||[]).slice().sort((a,b)=>a.at-b.at); if(!G.length) return;
  const S=realSeries(); let s=S.find(x=>x.pendingExport)||S.find(x=>x.games.length===G.length&&!x.games.some(g=>g.stats))||S[0]; if(!s) return;
  const games=s.games, off=Math.max(0,G.length-games.length), list=G.slice(off);
  games.forEach((g,i)=>{ const x=list[i]; if(!x) return; g.stats={gameId:x.gameId,min:x.min,us:x.us,them:x.them,objUs:x.objUs,objThem:x.objThem}; if(!g.result&&x.win!=null) g.result=x.win?"W":"L"; });
  delete s.pendingExport; persist("history"); saveNow(); if(bbjBC) bbjBC.postMessage("reload");
  ui.tab="hist"; flash(`Stats de ${Math.min(list.length,games.length)} games ajoutées à la série vs ${s.opponent}`); render(); }
loadLocal(); ui.tuto=false; render(); initDb(); initSnapshot(); setTimeout(importFromHash,300); setTimeout(rvWarm,2500);
