// ===== Interface v4 =====
const $=s=>document.querySelector(s);
const LS="bbj-draft-v3";
const DEF_LINEUP={T:"Romain",J:"Fabien",M:"JH",A:"Bastien",S:"Léo"};
let cfg=defaultConfig();
let prep={opponent:"", link:"", players:[], lineup:{...DEF_LINEUP}, updatedAt:null};
let live={series:{locked:[],games:[]}, draft:{side:"B",actions:Array(20).fill(null)}};
let history={series:[]}; // séries terminées (archivées par « Nouvelle série »)
let ui={tab:"draft", poolPlayer:"Romain", hover:null, tierPop:null, manual:false, pending:null, edit:null, viewGame:null, gridQ:"", gridRole:"all"};
let syncNote="Local", PUB=null; // PUB : préparation publiée dans team.json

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

// ---------- Stockage dans le navigateur ----------
// Sauvegarde locale regroupée (300 ms après le dernier changement) : évite de tout réécrire à chaque clic ou lettre tapée
let _saveT=null; function saveLocal(){ if(window.__bbjYield) return; clearTimeout(_saveT); _saveT=setTimeout(saveNow,300); }
window.addEventListener("pagehide",()=>{ if(_saveT) saveNow(); }); document.addEventListener("visibilitychange",()=>{ if(document.hidden&&_saveT) saveNow(); });
function saveNow(){ clearTimeout(_saveT); _saveT=null; if(window.__bbjYield) return; try{ if(live.draft.actions.some(Boolean)||live.series.games.length) live.ts=Date.now(); localStorage.setItem(LS,JSON.stringify({cfg,prep,live,history,ui:{poolPlayer:ui.poolPlayer}})); }catch(e){ syncNote="⚠ Sauvegarde impossible dans ce navigateur"; renderSync(); } }
// Fayk → Romain, Billy → Fabien (vrais prénoms) : anciennes lineups, historique et préparation
const RENAMED={Fayk:"Romain",Billy:"Fabien"};
function fixLineup(l){ if(l) for(const r in l) if(RENAMED[l[r]]) l[r]=RENAMED[l[r]]; return l; }
// v3.11 : rôles d'une game importée = ceux du client LoL (Drafter peut garder un rôle deviné, ex. Ezreal jungle le 03/12).
// Garde-fou : les 5 champions correspondent et le support a le moins de CS, sinon on ne touche à rien.
function fixRoles(g){ const st=g.stats; if(!st) return; [["us",g.side],["them",g.side==="B"?"R":"B"]].forEach(([k,sd])=>{ const T=st[k], P=(g.actions||[]).filter((a,i)=>a&&a.name&&STEPS[i][0]==="pick"&&STEPS[i][1]===sd);
  if(!T||P.length!==5||!ROLES.every(r=>T[r]&&P.some(a=>a.name===RIOT_KEY[String(T[r].c)]))||ROLES.some(r=>r!=="S"&&T[r].cs<=T.S.cs)) return;
  P.forEach(a=>{ a.role=ROLES.find(r=>RIOT_KEY[String(T[r].c)]===a.name); a.flex=false; ["fx","fxr","p","lock","fm"].forEach(k=>delete a[k]); }); }); }
function fixNames(){ if(prep) fixLineup(prep.lineup); ((history&&history.series)||[]).forEach(s=>{ fixLineup(s.lineup); (s.games||[]).forEach(fixRoles); }); if(RENAMED[ui.poolPlayer]) ui.poolPlayer=RENAMED[ui.poolPlayer]; }
function migrate(c){ if(!c.wv||c.wv<7){ c.weights={...defaultConfig().weights}; c.wv=7; } if(c.wv<8){ c.roleOrder=["J","A","S","M","T"]; c.wv=8; } if(c.wv<9){ c.weights={affinite:25, force:25, synergie:25, matchup:25}; c.wv=9; }
  for(const o in RENAMED) if(c.tiers[o]){ if(!c.tiers[RENAMED[o]]) c.tiers[RENAMED[o]]=c.tiers[o]; delete c.tiers[o]; }
  const d0=defaultConfig().tiers; PLAYERS.forEach(p=>{ if(!c.tiers[p.id]) c.tiers[p.id]=d0[p.id]; }); return c; }
function loadLocal(){ try{ const d=JSON.parse(localStorage.getItem(LS)||"null"); if(d){ cfg=migrate(Object.assign(defaultConfig(),d.cfg||{})); prep=Object.assign(prep,d.prep||{}); if(!prep.lineup||typeof prep.lineup!=="object") prep.lineup={...DEF_LINEUP}; const L=d.live; if(L&&L.ts&&Date.now()-L.ts<6*3600e3&&L.draft&&Array.isArray(L.draft.actions)&&L.draft.actions.length===20&&L.series&&Array.isArray(L.series.games)&&Array.isArray(L.series.locked)) live=Object.assign(live,d.live); /* une draft de plus de 6 h est terminée : on repart propre */ if(d.history) history=d.history; Object.assign(ui,d.ui||{}); ui.tab="draft"; fixNames(); } }catch(e){} }
const LOGO="data:image/webp;base64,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"; { const l=$("#hlogo"); if(l) l.src=LOGO; }
function renderSync(){ const el=$("#sync"); if(el) el.textContent=syncNote; }

function render(){ if(window.__bbjYield) return; if(prep.train&&drafterLinked()){ leaveTrain(); if(live.series.sim) live={series:{locked:[],games:[]},draft:{side:live.draft.side,actions:Array(20).fill(null)}}; saveLocal(); flash("Room Drafter connectée : retour à la vraie préparation"); } // jamais les fiches d'entraînement en match
  try{ resolveFlex(); refreshTeamFP(); }catch(e){} // avant tout calcul de note : les bonus d'équipe ne dépendent pas de l'écran ouvert
  document.querySelectorAll(".tabs button").forEach(b=>b.classList.toggle("on",b.dataset.tab===(ui.tab==="pools"?"prep":ui.tab)));
  const v={draft:viewDraft,prep:viewPrep,pools:viewPools,hist:viewHistory}[ui.tab]||viewDraft;
  const ae=document.activeElement, keep=ae&&(ae.id==="gq"||ae.id==="misslk")?[ae.selectionStart,ae.selectionEnd]:null;
  $("#view").innerHTML=v()+(ui.tuto?tutoModal():"")+(ui.bld?buildModal():""); if(ui.sim) setTimeout(simTick,0); if(keep){ const g=$("#"+ae.id); if(g){ if(ae.id==="misslk") g.value=ae.value; g.focus({preventScroll:true}); try{ g.setSelectionRange(keep[0],keep[1]); }catch(e){} } } const tp=$("#tip"); if(tp) tp.classList.remove("on"); document.body.classList.toggle("drafting",ui.tab==="draft"); document.body.classList.toggle("prepping",ui.tab==="prep"||ui.tab==="hist"); renderSync(); saveLocal(); fitRows();
}
// Rafraîchissement ciblé de l'écran de draft (grille, barre de confirmation, cases, sélection) sans recalculer les suggestions
function patchDraft(o){ const ar=ui.tab==="draft"&&ui.viewGame==null&&!ui.scout&&!ui.tuto&&!ui.bld?$("#view .arena"):null; if(!ar) return render();
  const t=document.createElement("div");
  if(o.board){ t.innerHTML=boardCol("B",live.draft)+boardCol("R",live.draft); const [b,r]=t.children; if(!b||!r) return render(); ar.firstElementChild.replaceWith(b); ar.lastElementChild.replaceWith(r); }
  if(o.grid){ const gb=ar.querySelector(".gridbox"); if(!gb) return render(); t.innerHTML=grid(); const n=t.firstElementChild;
    gb.querySelector(".cgrid").replaceWith(n.querySelector(".cgrid"));
    gb.querySelectorAll(".rf").forEach(x=>x.classList.toggle("on",gridOpen()&&x.dataset.v===ui.gridRole)); gb.classList.toggle("open",gridOpen()); fitRows(); }
  if(o.cbar){ const cb=ar.querySelector(".cbar"); if(!cb) return render(); t.innerHTML=confirmBar(); cb.replaceWith(t.firstElementChild); }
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
let drafterLast=0, drafterOk=true, drafterOkAt=Date.now();
// v4.40 : temps restant lu sur Drafter (relay/overlay.js). Mis à jour sans redessiner l'écran ; caché si plus rien n'arrive depuis 3 s
let clk=null, clkAt=0;
const clockHtml=()=>clk!=null&&Date.now()-clkAt<3000?`<b>${clk}</b>`:"", clockCls=()=>"tclk"+(clk!=null&&clk<=10?" low":"");
function drafterClock(t){ clk=typeof t==="number"&&isFinite(t)?t:null; clkAt=Date.now(); paintClock(); }
function paintClock(){ const e=document.querySelector(".tclk"); if(!e) return; const h=clockHtml(), c=clockCls(); if(e.innerHTML!==h) e.innerHTML=h; if(e.className!==c) e.className=c; }
setInterval(()=>{ if(clk!=null&&Date.now()-clkAt>=3000){ clk=null; paintClock(); } },1000);
function drafterChamp(x){ if(x==null) return null; x=String(x); if(/^\d+$/.test(x)) return RIOT_KEY[x]||null; return DRAFTER_ALIAS[x.toLowerCase()]||findChamp(x); }
// Diagnostic (tests) : renvoie l'état de l'outil à la fenêtre qui le demande
window.addEventListener("message",e=>{ const m=e.data; if(!m||m.type!=="bbj-ping"||!e.source) return; let sug=[]; try{ sug=[...document.querySelectorAll(".center [data-n]")].slice(0,6).map(x=>x.dataset.n); }catch(err){}
  e.source.postMessage({type:"bbj-state", s:{side:live.draft.side, sideHow:live.sideHow, sideOk:sideOk(), game:curGameNo(), acts:live.draft.actions.map(a=>a?(a.miss?"∅":a.name+(a.role?"/"+a.role:"")):null), games:live.series.games.length, locked:live.series.locked, opp:prep.opponent, hist:(history.series||[]).length, sug, prompt:!!document.querySelector(".sidepick")}},"*"); });
window.addEventListener("message",e=>{ const m=e.data; if(!m||m.type!=="bbj-drafter"||!m.state||window.__bbjYield) return; if(!drafterLast) flash("Drafter connecté ✓"); drafterLast=Date.now(); drafterOk=m.state.ok!==false; if(drafterOk) drafterOkAt=drafterLast; if(!live.byHand){ drafterClock(m.state.t); applyDrafter(m.state); } announceActive(); });
// Plusieurs fenêtres de l'outil (ex. favori recliqué sur la game 2 quand Drafter l'ouvre sans lien avec la game 1) :
// la fenêtre qui suit la game la plus récente (puis la plus récente ouverte) garde la synchro, les autres se ferment
const WIN_ID=Math.random().toString(36).slice(2), WIN_START=Date.now(); let _annT=0;
function drafterLinked(){ return !live.byHand&&!!drafterLast&&Date.now()-drafterLast<90000; } // live.byHand : « Passer en manuel », Drafter n'écrit plus rien jusqu'à « Reprendre Drafter »
function announceActive(){ if(Date.now()-_annT<1000||typeof bbjBC==="undefined"||!bbjBC) return; _annT=Date.now(); bbjBC.postMessage({type:"bbj-active",id:WIN_ID,start:WIN_START,game:live.drafterGame||0}); }
// Une fenêtre plus récente a pris la main (Bastien, 26/12) : celle-ci prévient et n'enregistre plus, sinon elle effacerait la draft de l'autre
function retireWindow(linked){ if(window.__bbjYield) return; window.__bbjYield=true; clearTimeout(_saveT); _saveT=null;
  document.body.insertAdjacentHTML("beforeend",`<div class="retired"><p>L'outil est ouvert dans une autre fenêtre${linked?", reliée à Drafter":""}.<br>Celle-ci n'enregistre plus rien, pour ne pas effacer ta draft : tu peux la fermer.</p>${linked?"":'<button class="btn pri" onclick="location.reload()">Reprendre ici</button>'}</div>`); }
function yieldWindow(){ if(window.__bbjYield) return; window.__bbjYield=true; try{ window.close(); }catch(e){}
  document.body.innerHTML='<div style="position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#0b0f16;color:#e6e9ef;font:600 18px system-ui;text-align:center;padding:30px;line-height:1.5">Cette fenêtre n\'est plus reliée à Drafter.<br>La draft continue dans la nouvelle fenêtre de l\'outil : tu peux fermer celle-ci.</div>'; }
// Notre côté sur Drafter (Bastien, 26/12) : aucune règle sur le nom. Un clic Blue / Red retient les deux noms affichés et suit leurs changements de côté ; sinon BBJ reconnu ; sinon on demande
let drNames=["",""]; // [bleu, rouge], vide si le nom ne désigne pas une équipe (« Blue », « Team 1 »)
const NO_TEAM=/^(blue|red|bleue?|rouge|team ?\d|équipe ?\d|(blue|red) (team|side)|(équipe|côté) (bleue?|rouge))$/;
function rememberSide(side){ const [b,r]=drNames; if(b!==r) live.sideNames=side==="B"?[b,r]:[r,b]; } // [nous, eux]
function sideFromDrafter(st){ const raw=[st.blue,st.red].map(n=>(n||"").toLowerCase().trim()), [b,r]=drNames=raw.map(n=>NO_TEAM.test(n)?"":n), [us,th]=live.sideNames||["",""], me=(ourName()||"BBJ").toLowerCase().trim();
  const pick=(x,y)=>x===y?null:x?"B":"R", isUs=n=>/\bbbj\b|blocked\s*by\s*(the\s*)?jungle/i.test(n)||(!!me&&n.includes(me));
  const by=(b===r?null:pick((us&&b===us)||(th&&r===th)||false,(us&&r===us)||(th&&b===th)||false))||pick(isUs(raw[0]),isUs(raw[1])), hand=live.sideManual===curGameNo();
  live.sideHow=by?"nom":hand?"manuel":"?"; const side=by||live.draft.side; if(live.sideNames||(hand&&!by)) if(sideOk()) rememberSide(side); return side; }
// rôle d'un pick : rôle libre que le champion joue, en privilégiant (chez nous) le joueur qui l'a dans son pool
function applyDrafter(st){
  const empty=![...(st.bb||[]),...(st.rb||[]),...(st.bp||[]),...(st.rp||[])].some(x=>x!=null);
  // Nouvelle room Drafter = nouvelle série : on repart de zéro (l'ancienne série reste archivable via « Nouvelle série »)
  const room=((st.url||"").match(/draft\/([^?#/]+)/)||[])[1]||null;
  if(room&&live.drafterRoom&&room!==live.drafterRoom){ archiveSeries(true); live={series:{locked:[],games:[]},draft:{side:live.draft.side,actions:Array(20).fill(null)}}; }
  if(room) live.drafterRoom=room;
  // Deux fenêtres Drafter ouvertes (ancienne game + nouvelle) : on ne revient jamais à une game précédente de la même room
  if(st.game&&live.drafterGame&&st.game<live.drafterGame&&room===live.drafterRoom) return;
  // Room vide alors que l'outil a une draft : on attend ~2 s (page Drafter en chargement) puis Drafter fait foi
  if(st.game>5) return; // une série LoL : 5 games maximum
  if(empty&&(!live.drafterGame||st.game===live.drafterGame)&&live.draft.actions.some(Boolean)){ if(st.ok===false) return; /* cases introuvables : page en chargement ou modifiée, on garde la draft */ ui.emptyScans=(ui.emptyScans||0)+1; if(ui.emptyScans<4) return; }
  if(!empty) ui.emptyScans=0;
    // nouvelle game sur Drafter : la game précédente part dans la série (fearless) et on repart d'une draft vide
  if(live.drafterGame&&st.game&&st.game!==live.drafterGame){
    if(st.game>live.drafterGame&&live.series.games.length>=4) return false; // 5 games maximum : pas de game 6 depuis Drafter
    const same=(g)=>g&&JSON.stringify((g.actions||[]).map(a=>a&&a.name))===JSON.stringify(live.draft.actions.map(a=>a&&a.name));
    if(st.game>live.drafterGame&&live.draft.actions.some(Boolean)&&live.series.games.length<st.game-1&&!same(live.series.games[live.series.games.length-1])){ const names=live.draft.actions.filter((a,i)=>a&&a.name&&STEPS[i][0]==="pick").map(a=>a.name);
      live.series.locked.push(...names); live.series.games.push({side:live.draft.side,actions:live.draft.actions,result:live.draft.result||null,log:live.draft.log}); }
    live.draft={side:live.draft.side,actions:Array(20).fill(null)}; }
  // Drafter fait foi sur le numéro de game : en game N, la série contient exactement N-1 games terminées (fenêtre rouverte, doublon…)
  if(st.game){ const want=st.game-1, G=live.series.games;
    for(let i=G.length-1;i>0;i--){ if(JSON.stringify(G[i].actions.map(a=>a&&a.name))===JSON.stringify(G[i-1].actions.map(a=>a&&a.name))) G.splice(i,1); }
    if(G.length>want){ const gone=G.splice(want); const rm=gone.flatMap(g=>g.actions.filter((a,i)=>a&&a.name&&STEPS[i][0]==="pick").map(a=>a.name)); live.series.locked=live.series.locked.filter(c=>!rm.includes(c)); } }
  live.drafterGame=st.game||1;
  const prevHow=live.sideHow, side=sideFromDrafter(st); opponentFromDrafter(st,side);
  const src={ban:{B:st.bb||[],R:st.rb||[]},pick:{B:st.bp||[],R:st.rp||[]}}, cnt={ban:{B:0,R:0},pick:{B:0,R:0}};
  const old=live.draft.actions, acts=Array(20).fill(null);
  const bak=live.draft.bak||[], prevOf=(i,c)=>[old[i],bak[i]].find(x=>x&&x.name===c)||null; // rôles et flex retrouvés si la lecture se coupe puis revient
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
    // v3.31 : icônes dans l'ordre par défaut et cases dans l'ordre des picks → personne n'a échangé, elles ne disent rien : on garde notre calcul
    const brut=L.join("")==="TJMAS"&&names.join("|")===known.join("|");
    if(!brut) names.forEach((n,j)=>{ if(n&&n!=="none"&&L[j]&&plaus(n,L[j])) laneOf[sd][n]=L[j]; });
    const same=names.filter(n=>n&&n!=="none").sort().join("|")===known.filter(n=>n&&n!=="none").sort().join("|")&&known.every(Boolean);
    if(same) src.pick[sd]=known.map(n=>n==="none"?"none":n); });
  const slots=st.v>=3, raws=STEPS.map(([t,s])=>src[t][s][cnt[t][s]++]);
  const lastFilled=raws.reduce((m,r,i)=>r!=null?i:m,-1);
  STEPS.forEach(([t,s],i)=>{ const raw=raws[i]; const c=drafterChamp(raw);
    if(!c&&raw!=null&&raw!=="none"){ acts[i]={name:"",miss:true,role:null,unk:String(raw).slice(0,24)}; return; } // champion que l'outil ne connaît pas (sorti après le dernier patch chargé) : la case est passée, sinon toute la draft reste bloquée dessus
    if(!c){ if(raw==="none"||(slots&&t==="ban"&&i<lastFilled)) acts[i]=t==="pick"?{name:"",miss:true,role:null}:{name:"",miss:true}; return; } // étape passée sans choix (temps écoulé) : remplacée dès que Drafter reçoit l'échange
    if(t==="ban"){ acts[i]={name:c}; return; }
    const o=prevOf(i,c), a=acts[i]=o?{...o}:{name:c,role:null,flex:false}; if(laneOf[s][c]){ a.role=laneOf[s][c]; a.lock=true; } }); // les autres rôles : resolveFlex, au prochain affichage
  // Un rôle confirmé par Drafter prime sur un verrou plus ancien au même poste
  acts.forEach((a,i)=>{ if(a&&a.lock){ const L=laneOf[STEPS[i][1]]; if(!L[a.name]&&Object.values(L).includes(a.role)) delete a.lock; } });
  // Corrections manuelles (champion raté, erreur) : elles priment sur ce que renvoie Drafter
  const man=live.draft.manual||{}; Object.keys(man).forEach(k=>{ if(man[k]) acts[+k]=man[k]; });
  // Champion survolé sur Drafter (pas encore validé) : affiché en transparence dans sa case, jamais compté dans la draft ni dans les calculs
  let hv=null; if(st.hov&&st.hov.length===4){ const [hk,hs,hj]=st.hov; let n=0; const k=STEPS.findIndex(([t,s])=>t===hk&&s===hs&&++n===hj); const c=drafterChamp(st.hov[3]); if(k>=0&&c&&!acts[k]) hv={k,name:c}; }
  const hovCh=JSON.stringify(hv)!==JSON.stringify(ui.hover||null); ui.hover=hv;
  const changed=JSON.stringify(acts)!==JSON.stringify(old)||side!==live.draft.side||prevHow!==live.sideHow;
  const nb=A=>A.filter(Boolean).length; if(nb(acts)<nb(old)) live.draft.bak=old;
  live.draft.side=side; live.draft.actions=acts;
  if(changed){ ui.pending=null; ui.edit=null; ui.viewGame=null; saveLocal(); render(); } else if(hovCh){ if(ui.tab==="draft"&&ui.viewGame==null&&!ui.scout) patchDraft({board:1}); } else renderSync();
}
// Nom de l'adversaire pris sur Drafter seulement si la préparation n'en a pas et que notre côté est confirmé
function opponentFromDrafter(st,side){ const n=(side==="B"?st.red:st.blue)||""; if(prep.opponent||!sideOk()) return; if(n&&!/^(adversaires?|blue|red|bleu|rouge|team ?\d|équipe ?\d)$/i.test(n.trim())&&prep.opponent!==n){ prep.opponent=n; saveLocal(); } }
const drafterAge=()=>drafterLast?Math.round((Date.now()-drafterLast)/1000):null;
// Bandeau du haut : liaison perdue, draft illisible, ou saisie à la main pendant que Drafter répond encore. Rien pendant l'attribution des rôles, où Drafter cache nos picks 40 s
function drafterBanner(){ const age=drafterAge(); if(age==null||age>=3600) return ""; const hand='<button class="btn sm" data-act="byhand">Passer en manuel</button>';
  if(live.byHand) return age<5?'Saisie à la main : Drafter ne remplit plus rien. <button class="btn sm" data-act="bydrafter">Reprendre Drafter</button>':"";
  if(age>=5) return `⚠ Drafter n'envoie plus rien depuis <i></i> s : <b>reclique le favori « BBJ ➜ Drafter » sur la page Drafter</b> ${hand}`;
  return !drafterOk&&Date.now()-drafterOkAt>8000&&curStep()>=0?`⚠ Drafter répond, mais sa draft est illisible. ${hand}`:""; }
function paintDrafter(){ if(window.__bbjYield) return; const h=document.getElementById("drsync"), age=drafterAge(); if(h){
    if(age==null){ h.className=""; h.textContent=""; }
    else if(live.byHand){ h.className=""; h.textContent="Saisie à la main"; }
    else if(age<5){ h.className=drafterOk?"on":"off"; h.textContent=drafterOk?"Drafter connecté · draft remplie automatiquement":"Drafter connecté, mais draft illisible : vérifie les picks"; }
    else { h.className="off"; h.textContent="Drafter déconnecté (il y a "+age+" s)"; } }
  let bn=document.getElementById("drlost"); const t=drafterBanner(); if(t&&!bn){ bn=document.createElement("div"); bn.id="drlost"; document.body.appendChild(bn); }
  if(bn){ bn.style.display=t?"block":"none"; if(bn._t!==t){ bn._t=t; bn.innerHTML=t; bn.className=live.byHand?"calm":""; } const i=bn.querySelector("i"); if(i) i.textContent=age; } // seules les secondes changent : un clic sur le bouton n'est jamais perdu
  const el=document.querySelector(".drstat"); if(el){ el.className="drstat "+(age!=null&&age<5?"on":age!=null?"off":""); el.textContent=age!=null&&age<5?"Drafter ✓":"Drafter"; } }
setInterval(paintDrafter,1000);
// ---------- Historique des séries ----------
function seriesScore(gs){ const w=gs.filter(g=>g.result==="W").length, l=gs.filter(g=>g.result==="L").length; return w+"-"+l; }
function archiveSeries(keepPrep,force){
  if(live.series.sim||(prep.train&&!force)) return; // entraînement : hors historique, sauf « Fin de série » confirmée // série jouée contre l'adversaire auto : hors historique, sinon elle change TEAM_VS / TEAM_FP / TEAM_H
  const games=live.series.games.slice(); if(live.draft.actions.every(Boolean)) games.push({side:live.draft.side,actions:live.draft.actions,result:live.draft.result||null,log:live.draft.log});
  for(let i=games.length-1;i>0;i--) if(JSON.stringify(games[i].actions)===JSON.stringify(games[i-1].actions)) games.splice(i,1); // « Partie suivante » en trop : copie retirée
  if(!games.length) return;
  const opp=prep.opponent||(prep.players||[]).map(p=>String(p.name||"").split("#")[0]).filter(Boolean).slice(0,3).join(", ")||"Adversaire";
  history.series.unshift({date:new Date().toLocaleDateString("fr-FR"), opponent:opp, type:"Scrim", lineup:{...prep.lineup}, games,
    scouting:{link:prep.link||"", players:prep.players||[], rk:packRank(prep.players), ...((prep.players||[]).length?{prof:packProf(prepPlayers(prep)),ids:packIds(prepPlayers(prep)),bans:prep.myb&&prep.myb.k===banKey()?prep.myb.L.slice():[]}:{})}}); // op.gg de l'adversaire gardé pour les futurs profils
  saveLocal(); if(keepPrep){ flash("Série précédente enregistrée dans l'historique"); return; } clearPrep(); flash("Série enregistrée dans l'historique, préparation remise à zéro");
}
// Série terminée : la préparation de l'adversaire (op.gg, bans) est vidée, on garde notre nom et notre line-up
function clearPrep(){ prep.opponent=""; prep.link=""; prep.players=[]; prep.updatedAt=""; saveLocal(); }
// ---------- Entraînement : jouer contre un adversaire déjà affronté ----------
// La vraie préparation est mise de côté dans prep.real et revient telle quelle. Seules les équipes aux 5 fiches sont proposées
const trainable=s=>{ const p=s.scouting&&s.scouting.prof; if(!p) return false; const R=readProf(p); return ROLES.every(r=>R[r].length); };
function trainList(){ const seen=new Set([(prep.train?prep.real:prep).link].filter(Boolean)); return (history.series||[]).filter(s=>{ if(!trainable(s)) return false; const k=s.scouting.link||s.opponent;
  if(seen.has(k)) return false; seen.add(k); return true; }); }
const trainKey=s=>s.date+"|"+s.opponent;
// Fiches d'une ancienne série : complètes si on les a (série locale, ou préparation encore publiée), sinon reconstruites avec champions, games et winrates
function trainPlayers(s){ const sc=s.scouting, full=(sc.players||[]).length?sc.players:PUB&&PUB.link===sc.link?PUB.players:null; if(full&&full.length) return full;
  const R=readProf(sc.prof), names=decodeURIComponent((String(sc.link||"").split("summoners=")[1]||"").replace(/\+/g," ")).split(",").map(x=>x.trim());
  return ROLES.map(r=>{ const [rank,peak,w,l]=String((sc.rk||{})[r]||"").split("|"); return {role:r, name:names.find(n=>nameId(n)===(sc.ids||{})[r])||ROLE_NAMES[r], rank:rank||"", peak:peak||"", w:w?+w:undefined, l:l?+l:undefined, champs:R[r].map(x=>[x.c,x.g,x.wr,x.kda]), vs:{}}; }); }
function leaveTrain(){ if(!prep.train) return; prep=Object.assign(prep.real,{lineup:prep.lineup}); }
const oppName=()=>(prep.players||[]).length?prep.opponent||"Prochain match":"Bot pro / solo Q";
function pickOpp(key){ const s=(history.series||[]).find(x=>trainKey(x)===key&&trainable(x)), real=prep.train?prep.real:prep; if(key!=="real"&&key!=="none"&&!s) return;
  const dirty=live.series.games.length||live.draft.actions.some(Boolean); if(dirty&&ui.oppAsk!==key){ ui.oppAsk=key; render(); return; }
  if(dirty) archiveSeries(true); leaveTrain(); const lineup=prep.lineup, empty={opponent:"",link:"",players:[],lineup,updatedAt:""};
  if(s) prep={...empty, opponent:s.opponent, link:s.scouting.link||"", players:trainPlayers(s), updatedAt:s.date, train:key, real};
  else if(key==="none"&&(real.players||[]).length) prep={...empty, train:key, real};
  live={series:{locked:[],games:[]},draft:{side:live.draft.side,actions:Array(20).fill(null)}};
  ui.oppMenu=false; ui.oppAsk=null; ui.viewGame=null; ui.edit=null; ui.pending=null; ui.planK=0; ui.banEdit=false; ui.scout=null; saveLocal(); render(); }
function oppHtml(){ const cur=prep.train||((prep.players||[]).length?"real":"none"), real=prep.train?prep.real:prep;
  const item=(k,t,sub,faces,attr="")=>`<button data-act="opp" data-v="${esc(k)}" class="${cur===k?"on":""}"${attr}><b>${esc(t)}</b><span>${ui.oppAsk===k?"<em>Reclique : la draft sera vidée</em>":esc(sub)}</span><i>${faces||""}</i></button>`;
  const faces=P=>ROLES.map(r=>{ const p=P.find(q=>q.role===r), c=p&&(p.champs||[])[0]; return c?av(findChamp(c[0])||c[0],"sm"):""; }).join("");
  // Liste longue : les 4 dernières équipes affichées, les autres se trouvent par la recherche (nom d'équipe ou pseudo)
  const T=!ui.oppMenu?[]:trainList(), teams=T.map((s,k)=>{ const P=trainPlayers(s); return item(trainKey(s),s.opponent,s.date,faces(P),` data-q="${esc([s.opponent,s.date,...P.map(p=>p.name)].join(" ").toLowerCase())}"${k<4||cur===trainKey(s)?"":" hidden"}`); }).join("");
  const menu=!ui.oppMenu?"":`<div class="simset oppset">${(real.players||[]).length?item("real",real.opponent||"Prochain match","Prochain match",faces(prepPlayers(real).map(p=>({role:p.role,champs:p.list.map(x=>[x.c])})))):""}${item("none","Bot pro / solo Q","Sans fiches adverses")}<h4>Entraînement</h4><input class="oppq" type="search" placeholder="Chercher une équipe ou un pseudo" aria-label="Chercher une équipe ou un pseudo"><div class="opplist">${teams}</div>${T.length>4?`<p class="oppmore">${T.length-4} plus ancienne${T.length>5?"s":""} : tape un nom</p>`:""}</div>`;
  return `<span class="oppgrp"><button class="btn sm${prep.train?" train":""}" data-act="oppmenu" title="Choisir l'adversaire : ses fiches et la Préparation se chargent">Contre : <b>${esc(oppName())}</b> ▾</button>${menu}</span>`; }
// Recherche dans la liste des adversaires : filtre sur place, sans redessiner (le champ garde le curseur)
document.addEventListener("input",e=>{ if(!e.target.matches(".oppq")) return; const q=e.target.value.trim().toLowerCase(); document.querySelectorAll(".opplist button").forEach((b,k)=>{ b.hidden=q?!b.dataset.q.includes(q):k>=4&&!b.classList.contains("on"); }); });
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
const RV_LS=LS+"-rv", RV_V=($("header small")||{}).textContent; let _rv=null, _rvT=null;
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
    <polyline points="${pts}" fill="none" stroke="#ddae6c" stroke-width="2"/>${marks}</svg>`; }
function analysisHtml(s,gi){ let a; try{ a=gameAnalysis(cfg,s,gi,prepFor(s)); }catch(e){ return ""; } if(!a) return "";
  const k=v=>v==null?"–":Math.abs(v)<150?"≈ 0":(v>0?"+":"")+(v/1000).toFixed(1)+"k", c=v=>v==null?"":v>=150?"w":v<=-150?"l":"", n0=v=>v==null?"–":(v>0?"+":"")+v;
  const mm=t=>`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`, ON={D:"Drake",H:"Héraut",B:"Baron",V:"Larves",A:"Atakhan"};
  const lanes=a.lanes.filter(l=>l.role!=="A"&&l.role!=="S").concat(a.lanes.filter(l=>l.role==="A"||l.role==="S"));
  return `<div class="review gan"><h4>Analyse de la game</h4>
    ${a.verdict?`<p><b>${esc(a.verdict)}</b> <span class="muted">(avantage de draft : ${a.draftWin} %)</span></p>`:""}
    <div class="gdh"><span>Écart d'or (nous − eux)</span><span class="muted">10' <b class="${c(a.gd10)}">${k(a.gd10)}</b> · 15' <b class="${c(a.gd15)}">${k(a.gd15)}</b> · 20' <b class="${c(a.gd20)}">${k(a.gd20)}</b> · fin <b class="${c(a.gdEnd)}">${k(a.gdEnd)}</b></span></div>
    ${gdSvg(a)}<p class="muted sm">Icônes en haut : objectifs pris par nous · en bas : par eux (🐉 drake, 🪲 larves, 👁 héraut, 👑 baron).</p>
    <table class="rvt"><tr><th>Phase</th><th>Or gagné</th><th>Kills</th><th>Objectifs</th></tr>${a.phases.map(p=>`<tr><td><b>${p.name}</b> <span class="muted">${p.label}'</span></td><td class="${c(p.delta)}">${k(p.delta)}</td><td>${p.kills[0]} – ${p.kills[1]}</td><td>${p.obj[0]} – ${p.obj[1]}</td></tr>`).join("")}</table>
    <table class="rvt"><tr><th>Lanes</th><th>Or 10'</th><th>Or 15'</th><th>CS 15'</th><th>XP 15'</th></tr>${lanes.map(l=>`<tr><td><b>${RVN(l.role)}</b> <span class="muted">${esc(l.ours)} vs ${esc(l.theirs)}</span></td><td class="${c(l.gd10)}">${k(l.gd10)}</td><td class="${c(l.gd15)}">${k(l.gd15)}</td><td class="${l.cs15>=8?"w":l.cs15<=-8?"l":""}">${n0(l.cs15)}</td><td class="${l.xp15>=300?"w":l.xp15<=-300?"l":""}">${n0(l.xp15)}</td></tr>`).join("")}</table>
    <p class="sm">${a.fb?`First blood : <b class="${a.fb.sd===0?"w":"l"}">${a.fb.sd===0?"nous":"eux"}</b> (${mm(a.fb.t)})`:""}${a.ft?` · Première tour : <b class="${a.ft.sd===0?"w":"l"}">${a.ft.sd===0?"nous":"eux"}</b> (${mm(a.ft.t)})`:""}</p>
    ${a.obj.length?`<div class="objl">${a.obj.reduce((L,o)=>{ const p=L[L.length-1]; if(p&&p.ty===o.ty&&p.sd===o.sd&&o.ty==="V"&&o.t-p.t<=120){ p.n=(p.n||1)+1; return L; } L.push({...o}); return L; },[]).map(o=>`<span class="${o.sd===0?"w":"l"}">${mm(o.t)} ${ON[o.ty]||o.ty}${o.n>1?" ×"+o.n:""}${o.ty==="D"&&o.x?" "+esc(({water:"océan",fire:"infernal",earth:"montagne",air:"nuages",hextech:"hextech",chemtech:"techno-chimique",elder:"ancestral"})[o.x.toLowerCase()]||o.x.toLowerCase()):""}</span>`).join("")}</div>`:""}
    ${a.notes.length?`<div class="rvnotes">${a.notes.map(x=>`<div>• ${esc(x)}</div>`).join("")}</div>`:""}
    <p class="muted sm">Lecture automatique à partir des chiffres : elle ne voit ni la communication ni les décisions, à confronter avec la VOD.</p></div>`; }
let _revCache=null;
// Séries de démonstration (s.demo) : visibles dans l'historique, exclues du bilan, des stats et de l'export
const realSeries=()=>(history.series||[]).filter(s=>!s.demo);
// Archive Parthénon (db/archive-parthenon.json) : 72 games de juin au 17/11, chargées juste après l'affichage,
// en lecture seule, jamais enregistrées dans le navigateur ni dans team.json, et exclues du bilan des drafts (picks sans ordre ni bans)
let ARCH=null;
// Le 17/11 est à la fois dans l'archive et dans l'historique : une partie (mêmes 10 picks) ne s'affiche qu'une fois
const pickKey=g=>(g.actions||[]).filter((a,k)=>a&&a.name&&STEPS[k][0]==="pick").map(a=>a.name).sort().join(), keysOf=L=>new Set(L.flatMap(s=>(s.games||[]).map(pickKey)));
const archOnly=()=>{ const K=keysOf(history.series||[]); return (ARCH||[]).filter(s=>!s.games.every(g=>K.has(pickKey(g)))); };
// Nos premiers picks de confiance : main S ou A d'un joueur qui gagne chez nous (games Parthénon + séries). Être souvent pris ou banni ne compte pas : le score juge des résultats, pas des habitudes
// Poids d'un de nos anciens résultats selon ce que les patchs ont changé depuis : une victoire compte moins si le champion a été nerfé, une défaite moins s'il a été buffé
// (moitié pour 3 points de changement net) ; une refonte divise les deux par 2. Ancienneté seule : très légère, moitié en un an, comptée depuis notre dernière série.
const dayOf=s=>{ const [d,m,y]=String(s.date||"").split("/"); return Date.UTC(+y,m-1,+d)/864e5; };
const patchNet=(c,r,day)=>(PATCH_IDX[c]||[]).filter(x=>x.day>day&&(!x.r||x.r===r)).reduce((t,x)=>({s:t.s+x.s,re:t.re||x.re}),{s:0,re:false});
const resW=(win,c,r,day,last,foe)=>{ if(!Number.isFinite(day)) return 1; const a=patchNet(c,r,day), b=foe?patchNet(foe,r,day):{s:0,re:false}, net=a.s-b.s; return 0.5**((last-day)/365)*(a.re||b.re?0.5:1)*2**(Math.min(0,win?net:-net)/3); };
// Une game compte moins pour juger un champion quand les coéquipiers testaient des picks hors de leurs tiers S et A (0 à 1 test : 35 V / 49, 2 et plus : 16 V / 36)
const testW=(se,g,role)=>{ const L=(g.actions||[]).filter((a,k)=>a&&a.name&&a.role&&a.role!==role&&STEPS[k][0]==="pick"&&STEPS[k][1]===g.side); return L.length?0.25+0.75*L.filter(a=>["S","A"].includes(tierFor(cfg,(se.lineup||DEF_LINEUP)[a.role],a.role,a.name))).length/L.length:1; };
// Ce que le joueur a fait lui-même avec ce champion, victoire ou défaite : or à 15 min contre son vis-à-vis (double), participation, morts, part des dégâts, comparés à sa moyenne au poste. Ramené vers 0 quand il y a peu de games
function champInd(ALL){ const by={}, out={}, seen=new Set(); ALL.forEach(se=>(se.games||[]).forEach(g=>{ const st=g.stats, T=st&&st.tl; if(!st||!st.us||!st.them||!T||!T.p||!T.g) return; const id=String(st.gameId).replace(/\D/g,""); if(seen.has(id)) return; seen.add(id);
    const U=ROLES.map(r=>st.us[r]).filter(Boolean), sum=k=>U.reduce((t,u)=>t+(u[k]||0),0)||1, K=sum("k"), D=sum("d"), M=sum("dmg"), or=(s,c)=>{ const i=T.p.findIndex(p=>p[0]===s&&String(p[1])===String(c)); return i<0||!T.g[i]?null:T.g[i][Math.min(15,T.g[i].length-1)]; };
    (g.actions||[]).forEach((a,k)=>{ if(!a||!a.name||!a.role||STEPS[k][0]!=="pick"||STEPS[k][1]!==g.side) return; const u=st.us[a.role], t=st.them[a.role], x=u&&or(0,u.c), y=t&&or(1,t.c); if(x==null||y==null) return;
      const p=(se.lineup||DEF_LINEUP)[a.role]+"|"+a.role; (by[p]=by[p]||[]).push({c:a.name,v:[x-y,(u.k+u.a)/K,-u.d/D,u.dmg/M]}); }); }));
  for(const p in by){ const L=by[p], n=L.length, m=[0,1,2,3].map(i=>L.reduce((t,x)=>t+x.v[i],0)/n), s=m.map((a,i)=>Math.sqrt(L.reduce((t,x)=>t+(x.v[i]-a)**2,0)/n)||1), q={};
    L.forEach(x=>{ const z=q[x.c]=q[x.c]||[0,0]; z[0]++; z[1]+=[2,1,1,1].reduce((t,w,i)=>t+w*(x.v[i]-m[i])/s[i],0)/5; }); for(const c in q) out[p+"|"+c]=q[c][1]/(q[c][0]+4); }
  return out; }
function refreshTeamFP(){ for(const k in TEAM_FP) delete TEAM_FP[k]; for(const k in TEAM_VS) delete TEAM_VS[k];
  const inP=keysOf(ARCH||[]); // déjà comptées dans TEAM_P
  for(const k in TEAM_H) delete TEAM_H[k]; (history.series||[]).forEach(se=>(se.games||[]).forEach(g=>{ if(inP.has(pickKey(g))) return; (g.actions||[]).forEach((a,k)=>{ if(!a||!a.name||!a.role||STEPS[k][0]!=="pick"||STEPS[k][1]!==g.side) return; const pid=(se.lineup||DEF_LINEUP)[a.role]; if(!pid) return; const x=TEAM_H[pid+"|"+a.role+"|"+a.name]=TEAM_H[pid+"|"+a.role+"|"+a.name]||{g:0,w:0}; x.g++; if(g.result==="W") x.w++; }); }));
  const ALL=(history.series||[]).concat(archOnly()), last=Math.max(...ALL.map(dayOf).filter(Number.isFinite));
  const ind=champInd(ALL); for(const k in TEAM_R) delete TEAM_R[k]; ALL.forEach(se=>(se.games||[]).forEach(g=>(g.actions||[]).forEach((a,k)=>{ if(!a||!a.name||!a.role||STEPS[k][0]!=="pick"||STEPS[k][1]!==g.side) return; const key=(se.lineup||DEF_LINEUP)[a.role]+"|"+a.role+"|"+a.name, x=TEAM_R[key]=TEAM_R[key]||{g:0,w:0}, win=g.result==="W", w=resW(win,a.name,a.role,dayOf(se),last)*testW(se,g,a.role); x.g+=w; if(win) x.w+=w; })));
  const avant=JSON.stringify(OUR_ROLE); for(const k in OUR_ROLE) delete OUR_ROLE[k]; const addR=(c,r,n)=>{ const o=OUR_ROLE[c]=OUR_ROLE[c]||{}; o[r]=(o[r]||0)+n; };
  for(const p in TEAM_P) for(const r in TEAM_P[p]) for(const c in TEAM_P[p][r]) addR(c,r,TEAM_P[p][r][c].g); for(const k in TEAM_H){ const [,r,c]=k.split("|"); addR(c,r,TEAM_H[k].g); }
  if(JSON.stringify(OUR_ROLE)!==avant){ _blAvg=null; for(const k in _lrRef) delete _lrRef[k]; } // moyennes de référence calculées avec force()
  ALL.forEach(se=>(se.games||[]).forEach(g=>{ const us=[], th=[]; (g.actions||[]).forEach((a,k)=>{ if(!a||!a.name||STEPS[k][0]!=="pick") return; const r=a.role||(CHAMPS[a.name]?CHAMPS[a.name].roles[0]:null); (STEPS[k][1]===g.side?us:th).push([a.name,r]); });
    us.forEach(([c,r])=>{ const o=th.find(x=>x[1]===r); if(!o||!r) return; const k=c+"|"+r+"|"+o[0], x=TEAM_VS[k]=TEAM_VS[k]||{g:0,w:0,gr:0,wr:0,sg:0,sw:0,sr:0,gd:0}, win=g.result==="W", pw=resW(win,c,r,dayOf(se),last,o[0]); x.g++; x.gr+=pw; if(win){ x.w++; x.wr+=pw; }
      if((se.lineup||DEF_LINEUP)[r]!==prep.lineup[r]) return; const T=g.stats&&g.stats.tl, or=(sd,n)=>{ const i=T&&T.p&&T.g?T.p.findIndex(p=>p[0]===sd&&(_RK[String(p[1])]||String(p[1]))===n):-1; return i<0?null:T.g[i][15]; }, u=or(0,c), t=or(1,o[0]); if(u==null||t==null) return;
      x.sg++; x.sr+=pw; if(win) x.sw++; x.gd+=u-t; }); })); const play={};
  (history.series||[]).concat(archOnly()).forEach(se=>(se.games||[]).forEach(g=>(g.actions||[]).forEach((a,k)=>{ if(!a||!a.name) return;
    if(STEPS[k][0]==="pick"&&STEPS[k][1]===g.side&&a.role&&!se.arch&&!inP.has(pickKey(g))){ const x=play[a.name+"|"+a.role]=play[a.name+"|"+a.role]||{g:0,w:0}; x.g++; if(g.result==="W") x.w++; } })));
  ROLES.forEach(r=>{ const pid=prep.lineup[r]; CHAMP_NAMES.forEach(c=>{ const tr=tierFor(cfg,pid,r,c); if(!CHAMPS[c].roles.includes(r)||(tr!=="S"&&tr!=="A")) return;
    const tp=((TEAM_P[pid]||{})[r]||{})[c]||{g:0,w:0}, h=play[c+"|"+r]||{g:0,w:0}, g=tp.g+h.g, w=tp.w+h.w; let v=0, why=null;
    const rec=TEAM_R[pid+"|"+r+"|"+c]||{g,w}, ws=(rec.w+3)/(rec.g+6); /* winrate lissé : le bonus monte peu à peu, sans saut à 55 % */ if(g>=4&&w>g/2&&ws>=0.54){ v=clamp01((ws-0.5)*5)*Math.min(1,rec.g/8)*clamp01(0.5+1.5*(ind[pid+"|"+r+"|"+c]||0)); why=`Main qui gagne chez nous : ${w} V / ${g} games`; }
    if(why&&v>=0.1) TEAM_FP[c]={v,why,roles:[r]}; }); }); }
// Chargée au démarrage (v3.10) : elle compte dans les notes (1er pick de confiance, réponse habituelle), qui changeaient selon que l'Historique avait été ouvert ou non
function loadArchive(){
  return fetch("db/archive-parthenon.json").then(r=>r.ok?r.json():null).then(d=>{ ARCH=(d&&d.series||[]).map(x=>Object.assign(x,{arch:true})); _mk=""; render(); }).catch(()=>{ ARCH=[]; }); }
// ---------- Draft ----------
function targetIndex(){ return ui.edit!=null? ui.edit : curStep(); }
const ourName=()=>prep.team||"BBJ", theirName=()=>(ui.histOpp!=null?ui.histOpp:prep.opponent)||"Adversaire";
// côté de BBJ : choisi d'un clic au début de chaque game, sauf si Drafter affiche BBJ / Blocked by Jungle
const curGameNo=()=>Math.max(live.drafterGame||1,live.series.games.length+1);
const sideOk=()=>live.sideHow==="nom"||live.sideManual===curGameNo();
function sidePrompt(){ return `<div class="sidepick"><h2>Game ${curGameNo()} : de quel côté joue ${esc(ourName())} ?</h2>
  <div class="sidebtns"><button class="sbB" data-act="side" data-v="B">Blue</button><button class="sbR" data-act="side" data-v="R">Red</button></div></div>`; }
// v4.40 : champions déjà joués dans la série (fearless), par poste
function burnt(){ if(ui.viewGame!=null) return ""; const S={}, seen=new Set(), add=(n,r)=>{ if(!n||seen.has(n)||!CHAMPS[n]) return; seen.add(n); r=ROLES.includes(r)?r:CHAMPS[n].roles[0]; (S[r]=S[r]||[]).push(n); };
  live.series.games.forEach(g=>(g.actions||[]).forEach((a,k)=>{ if(a&&STEPS[k][0]==="pick") add(a.name,a.role); })); live.series.locked.forEach(n=>add(n)); if(!seen.size) return "";
  return `<div class="ser${seen.size>10?" two":""}"><b>Grillés</b>${ROLES.filter(r=>S[r]).map(r=>`<span>${roleIcon(r,15)}${S[r].map(n=>`<i title="${esc(n)}">${av(n,"sm")}</i>`).join("")}</span>`).join("")}</div>`; }
// Champion qui vient d'être validé : animation d'une demi-seconde. Rien au chargement ni quand plusieurs arrivent d'un coup
let _lk={}, _lkN=null;
function lockAnim(d){ if(d!==live.draft) return; const now={}, neu=[]; d.actions.forEach((a,k)=>{ if(a&&a.name){ now[k]=a.name; if(!_lkN||_lkN[k]!==a.name) neu.push(k); } }); if(_lkN&&neu.length===1) _lk={[neu[0]]:Date.now()}; _lkN=now; }
const lockCls=(k,ro)=>!ro&&_lk[k]&&Date.now()-_lk[k]<600?" lockin":"", lockSt=(k,ro)=>lockCls(k,ro)?` style="--ld:-${Date.now()-_lk[k]}ms"`:"";
function viewDraft(){ lockAnim(live.draft);
  const d=live.draft, gameNo=curGameNo();
  const top=`<div class="dtop"><div class="dleft">
    <div class="gtabs">${live.series.games.map((g,k)=>`<button class="gtab ${ui.viewGame===k?"on":""} ${g.result==="W"?"w":g.result==="L"?"l":""}" data-act="viewgame" data-k="${k}">G${k+1}${g.result?(g.result==="W"?" ✓":" ✗"):""}</button>`).join("")}<button class="gtab ${ui.viewGame==null?"on":""}" data-act="viewgame" data-k="-1">Game ${gameNo}</button></div>
    ${ui.viewGame==null?`<div class="seg">${["B","R"].map(s=>`<button data-act="side" data-v="${s}" class="${d.side===s&&sideOk()?"on "+s:""}">${s==="B"?"Blue":"Red"}</button>`).join("")}</div>`:""}
    </div><div class="dmid">${drafterLinked()?"":oppHtml()+`<span class="simgrp"><button class="btn sm${ui.sim?" pri":""}" data-act="sim" title="L'outil joue les bans et picks adverses. ↶ Retour le met en pause.">Adversaire auto${ui.sim?(ui.simPause?" · en pause":" · actif"):""}</button><button class="btn sm gear${ui.simMenu?" on":""}" data-act="simmenu" aria-label="Options de l'adversaire auto" title="Options de l'adversaire auto"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="6.2"/><circle cx="12" cy="12" r="2.2"/><path d="M12 2.5v3.3M12 18.2v3.3M2.5 12h3.3M18.2 12h3.3M5.3 5.3l2.3 2.3M16.4 16.4l2.3 2.3M5.3 18.7l2.3-2.3M16.4 7.6l2.3-2.3"/></svg></button>${ui.simMenu?simMenuHtml():""}</span>`}${ui.confirmNew?`<span class="muted">${live.series.sim||prep.train?"Effacer la simulation et repartir de zéro ?":"Archiver la série et repartir de zéro ?"}</span><button class="btn sm pri" data-act="newseries">Oui</button><button class="btn sm" data-act="cancelnew">Non</button>`:`<button class="btn sm" data-act="newseries" title="Archive la série en cours (la préparation adverse est gardée)">Nouvelle série</button>`}</div>
    <div class="dright">${burnt()}<div class="subp">${ROLES.filter(r=>prep.lineup[r]!==DEF_LINEUP[r]).map(r=>`<button data-act="goprep" title="Remplaçant : se change dans Préparation">${roleIcon(r,14)}${esc(prep.lineup[r])}</button>`).join("")}</div></div></div>`;
  if(ui.viewGame!=null){ const g=live.series.games[ui.viewGame];
    return top+`<section class="arena">${boardCol("B",g,true)}<div class="center">${finalHtml(g,true)}</div>${boardCol("R",g,true)}</section>`; }
  return top+`<section class="arena">${boardCol("B",d)}<div class="center${drafterLinked()?" linked":""}">${sideOk()?mStrip(d)+viewCenter():sidePrompt()}</div>${boardCol("R",d)}</section>`+(ui.scout?scoutModal():"");
}
// Outil ouvert en cours de série (autre joueur, autre navigateur) : les champions des games précédentes manquent, donc le fearless est faux
function missingGames(){ return Math.max(0,(live.drafterGame||1)-1-live.series.games.length-(live.missOk||0)); }
function missBanner(){ const n=missingGames(), U=live.draft.actions.filter(a=>a&&a.unk).map(a=>a.unk); if(!n) return U.length?`<div class="flexw"><b>⚠ Champion inconnu de l'outil : ${U.map(esc).join(", ")}</b><span>Il n'est pas compté dans les notes</span></div>`:""; const L=live.series.locked;
  return `<div class="flexw"><b>⚠ Fearless incomplet : il manque ${n} game${n>1?"s":""}</b><span>Ajoute les champions déjà joués (séparés par des virgules). Verrouillés : ${L.length?L.map(esc).join(", "):"aucun"}</span>
    <div class="row"><input id="misslk" list="champs" placeholder="Ahri, Vi, Ornn…"><button class="btn sm" data-act="missadd">Ajouter</button><button class="btn sm" data-act="missok">C'est complet</button></div></div>`; }
function viewCenter(){
  const d=live.draft, i=targetIndex();
  if(i===-1) return safe(finalHtml,d,false);
  const [t,s]=STEPS[i], ours=s===d.side, editing=ui.edit!=null;
  const who=editing?"CORRECTION":(ours?ourName():theirName());
  let h=`<div class="turn ${s}${ours?" ours":""}${editing?" edit":""}" style="--dl:-${Date.now()%5000}ms">${ours?`<img class="tlogo" src="${LOGO}" alt="">`:""}<span class="tw">${esc(who)}</span><span class="ta">${editing?(t==="ban"?"ban":"pick"):(t==="ban"?"BAN":"PICK")}</span><span class="${clockCls()}" title="Temps restant sur Drafter">${clockHtml()}</span></div>`;

  h+=`<div class="lig">${editing?"":safe(compoRow)}${confirmBar()}</div>`; // v4.38 : compos et Confirmer sur une ligne, au même endroit toute la draft
  // v3.30 : nos scores restent affichés toute la draft (leurs tours et les bans compris), pour en parler pendant qu'ils choisissent
  const wait=!ours||t==="ban"; lastRecs={};
  if(!editing&&!weDone()) h+=`<div class="sugg${wait?" wait":""}${openRoles(teamPicks(d,d.side)).length<=2?" big":""}">${ours&&t==="ban"?safe(banBubbles):safe(flexRow)}${safe(pickBubbles,wait)}${safe(lanesNow,d)}</div>`;
  return missBanner()+h+grid();
}
let lastRecs={};
// Une erreur de calcul ne doit jamais figer l'écran en pleine draft : le bloc fautif disparaît, le reste (cases, fearless, grille) continue
function safe(f,...a){ try{ return f(...a); }catch(e){ console.error(e); return `<div class="muted sm">⚠ Ce bloc a eu une erreur, le reste de la draft continue</div>`; } }
// Pick peu joué : le dire sous le champion, les raisons restent au survol (Bastien, 26/12)
function fewGames(c,r){ const a=affinity(cfg,prep.lineup[r],r,c); return a.games<=1&&(a.sq?a.sq.g:0)<60?{w:`${a.games} game<i> <em>en </em>équipe</i>`,lv:1,t:`${a.games} game en équipe avec ${prep.lineup[r]}, ${a.sq?a.sq.g:0} en solo Q`}:null; }
function bubble(x,role,dim,wait){ // wait : pas notre tour, cliquer note ce champion pour eux (ou le bannit), sans imposer notre rôle
  const hk=x.name+"|"+(role||""); const few=x.verdict&&role&&fewGames(x.name,role)||null; lastRecs[hk]=few?{...x,few:few.t}:x; const sel=ui.pending&&ui.pending.name===x.name;
  const ring=x.ring?` ring-${x.ring}`:"";
  return `<button class="bub${dim?" dim":""}${x.prep?" prep":""}${sel?" sel":""}${ring}" data-act="choose" data-n="${esc(x.name)}" ${role&&!wait?`data-r="${role}"`:""} data-h="${esc(hk)}" aria-label="${esc(x.name)}"${vig(x.name)}>
    ${av(x.name,"lg")}${x.rank?`<span class="sc rank${x.rank<=(x.head!=null?2:3)?" hi":""}">${x.rank}</span>`:`<span class="sc ${x.top1?"top1":x.score>=85?"hi":x.score>=72?"md":""}" ${x.top1?'title="Meilleure suggestion de l\'outil à ce moment de la draft"':""}>${x.score}</span>`}${x.pg?`<span class="duom pg" title="Banni par nous en game ${x.pg}">G${x.pg}</span>`:""}${x.duo?'<span class="duom" title="Duo avéré avec un de vos picks">duo</span>':""}${x.offpool?'<span class="duom off" title="Hors de son pool, mais comble notre faiblesse">hors pool</span>':""}${x.ourFlex&&!x.duo&&!x.offpool&&teamPicksNames(live.draft,live.draft.side).length<3?`<span class="duom ofx" title="${esc("Flex chez nous : aussi joué "+x.ourFlex.map(r=>"en "+ROLE_NAMES[r]+" par "+((prep.lineup||{})[r]||ROLE_NAMES[r])).join(" et ")+". Pické tôt, il cache notre rôle.")}">flex</span>`:""}${(()=>{ const k=x.leave?{w:x.leave,lv:1}:few||keyOf(x); return k?`<span class="kw ${k.neg?"neg":k.lv?"kwl":""}${few?" kwf":k.w.replace(/<.*/,"").length>11?" lg":""}">${k.w}</span>`:""; })()}</button>`;
}
// Rôles des 10 picks, recalculés à chaque étape (v3.31). Un rôle choisi à la main, par un conseil cliqué ou confirmé par Drafter est verrouillé (lock).
// Adversaire : « flex » avec ses pourcentages tant qu'on n'est pas sûr, puis on tranche toujours au 5e pick. Nous : jamais de flex, sauf bouton *.
function resolveFlex(){ const d=live.draft; if(!d||!d.side) return; let pl=[]; try{ pl=prepPlayers(prep); }catch(e){}
  ["B","R"].forEach(sd=>{ const A=teamPicks(d,sd), us=sd===d.side, full=STEPS.every((x,k)=>x[0]!=="pick"||x[1]!==sd||d.actions[k]); if(!A.length) return;
    const w=us?(c,r)=>roleWeight(c,r)+4*(TIER_VAL[tierFor(cfg,prep.lineup[r],r,c)]||0):(c,r)=>roleWeight(c,r,pl), R=solveRoles(A,w);
    A.forEach((a,i)=>{ const P=R.p[i], r=R.roles[i], L=ROLES.filter(x=>P[x]>=0.1).sort((x,y)=>P[y]-P[x]); a.role=r; ["fx","fxr","p","swap","swapP","swapStats"].forEach(k=>delete a[k]);
      a.flex=!full&&!a.lock&&(!!a.fm||(!us&&P[r]<FLEX_SURE&&L.length>1)); if(a.lock||us) { if(!a.flex) return; }
      a.p=P; if(a.flex) a.fxr=L.length>1?L:ROLES.filter(x=>x===r||(CHAMPS[a.name]&&CHAMPS[a.name].roles.includes(x))); }); }); }
// À l'écran, un rôle à 75 % ou plus est tranché : aucune mention (le calcul des notes garde la vraie probabilité)
const FLEX_SHOW=0.75, showFlex=a=>a.flex&&!!a.p&&(!!a.fm||(a.p[a.role]||0)<FLEX_SHOW);
const pct=x=>Math.round(100*x)+"\u00a0%";
// Qui le joue chez eux : seulement si au moins deux de leurs joueurs le jouent vraiment
function flexWho(a){ let P=[]; try{ P=prepPlayers(prep); }catch(e){} const L=(a.fxr||[]).map(r=>{ const p=P.find(q=>q.role===r), x=p&&(p.all||p.list).find(y=>y.c===a.name); return x&&x.g>=5?`${String(p.name).split("#")[0]} ${x.g} games`:null; }).filter(Boolean); return L.length>1?L.join(" · "):""; }
const flexTxt=a=>(a.fxr||[]).slice(0,3).map(r=>`${ROLE_NAMES[r]} ${a.p?pct(a.p[r]):""}`.trim()).join(" · ");
function flexBanner(){ return teamPicks(live.draft,live.draft.side==="B"?"R":"B").filter(a=>showFlex(a)&&flexWho(a)).map(a=>`<div class="flexw"><b>⚠ ${esc(a.name)} flex : ${flexTxt(a)}</b> <span>${esc(flexWho(a))}</span></div>`).join(""); }
// Picks 4-5 : les duels déjà connus, poste par poste. Botlane connue des deux côtés : ADC et support réunis dans une carte, 2 contre 2 en tête, les deux duels dessous (v4.27)
// Barre d'un duel (v4.28, Bastien) : part du milieu vers le gagnant, pleine à 5 points de 50 %. Puissance 0,65 : 0,2 point se voit à peine (12 %), 0,6 clairement (25 %)
const duelBar=(wr,right)=>{ if(wr==null) return '<div class="dbar"></div>'; const g=Math.round(100*Math.pow(Math.min(1,Math.abs(wr-50)/5),0.65))/2, us=wr>50; return `<div class="dbar">${g?`<i class="${us?"us":"th"}" style="${us===right?"left":"right"}:50%;width:${g}%"></i>`:""}</div>`; };
function lanesNow(d,all){ const A=teamPicks(d,d.side), T=teamPicks(d,d.side==="B"?"R":"B"); if(A.length<3||T.length<3||(A.length>=5&&!all)) return ""; // all : fin de draft, mêmes cartes
  const I=ctrIndex(cfg), L=analyzeDraft(cfg,d).lanes, W=x=>String(Math.round(x*10)/10).replace(".",",")+"\u00a0%", un=(P,r)=>P.find(p=>p.role===r&&!p.flex), bot=["A","S"].every(r=>un(A,r)&&un(T,r));
  const st=(known,wr)=>`<strong>${!known?"À venir":wr==null?"Pas de donnée":wr>50?"Gagnant":wr<50?"Perdant":"50\u00a0%"}</strong>`, cl=wr=>wr==null?"":wr>50?"us":wr<50?"th":"";
  const cell=k=>{ const o=un(A,k), t=un(T,k), known=!!(o&&t), l=L.find(x=>x.role===k), wr=!known?null:k==="A"||k==="S"?laneWR(I,o.name,t.name,k):l?l.wr:null, est=!!(l&&l.est);
    const side=(p,c,v)=>`<div class="fls ${c}${cl(wr)===c?" w":""}${p?"":" no"}"${p?vig(p.name):""}><span>${p?av(p.name,"md"):'<i class="lnq">?</i>'}</span><b>${v==null?"–":(est?"≈ ":"")+W(v)}</b></div>`, us=side(o,"us",wr), th=side(t,"th",wr==null?null:100-wr);
    const duo=bot&&(k==="A"||k==="S"), mid=duo?`<i class="lnr">${roleIcon(k,16)}${ROLE_NAMES[k]}</i>`:"", v=`<div class="flv">${d.side==="R"?th+mid+us:us+mid+th}</div>${duelBar(wr,d.side==="R")}`;
    return duo?`<div>${v}</div>`:`<div class="flane ${cl(wr)}"><em>${roleIcon(k,16)}${ROLE_NAMES[k]}${st(known,wr)}</em>${v}</div>`; };
  const two=()=>{ const l=L.find(x=>x.role==="B"), wr=l?l.wr:null, P=[["us",wr],["th",wr==null?null:100-wr]].map(([c,v])=>v==null?"":`<b class="${c}${cl(wr)===c?" w":""}">${l.est?"≈ ":""}${W(v)}</b>`); if(d.side==="R") P.reverse();
    return `<div class="flane flbot ${cl(wr)}"><em>Botlane<span class="botw">${P.join("")}</span>${st(true,wr)}</em><div class="twd">${cell("A")}${cell("S")}</div></div>`; };
  return `<div class="flanes now">${["T","J","M"].map(cell).join("")}${bot?two():cell("A")+cell("S")}</div>`; }
// Côté rouge, au 4e pick seulement : quel poste garder pour répondre en dernier, avec les chiffres
function lastPickInfo(){ const i=targetIndex(); if(ui.edit!=null||i<0||i<12||STEPS[i][0]!=="pick"||STEPS[i][1]!=="R"||live.draft.side!=="R") return null; return memo("last",()=>lastPick(cfg,live.series,live.draft,prep,prep.lineup)); }
// v4.35 (Bastien) : plus de phrase ; l'ordre des lignes et une étiquette disent quel poste prendre maintenant. Le détail chiffré reste dans l'infobulle de l'étiquette
function lastPickTip(L){

  const f=x=>(Math.round(x*10)/10).toString().replace(".",",")+" %", K=L.keep, N=L.now, k=ROLE_NAMES[K.r], n=ROLE_NAMES[N.r], near=!N.known&&K.gain-N.gain<0.2;
  const why=[N.known?`leur ${n.toLowerCase()} est déjà là (${esc(N.known)}) : ils ne peuvent plus répondre au nôtre`:N.show?`${n} perd moins à se montrer : ${f(N.show.w)} avec ${esc(N.show.b)}, ${f(N.rep)} en répondant`:"",
    K.show?`${k} : ${f(K.show.w)} de moyenne si on montre ${esc(K.show.b)}, ${f(K.rep)} si on répond ; pire cas ${esc(K.show.bad.f)}, ${f(K.show.bad.w)}`:""].filter(Boolean);
  return {near, tip:why.map(t=>t[0].toUpperCase()+t.slice(1)).join(". ")+"."}; }
function pickBubbles(wait){
  const r=memo("picks",()=>recommendPicks(cfg,live.series,live.draft,prep.lineup,24));
  // Conseils affichés à ce pick, gardés avec la game : la revue compare à ce que l'équipe a vu, pas à un recalcul fait plus tard
  if(!wait){ const o={}; for(const k in r) o[k]=r[k].list.filter(x=>!x.offpool).slice(0,5).map(x=>[x.name,x.score]); (live.draft.log=live.draft.log||{})[targetIndex()]=o; }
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
  const LP=lastPickInfo(), LT=LP?lastPickTip(LP):null, ord=Object.keys(r); if(LP&&!LT.near){ ord.sort((a,b)=>(a===LP.now.r?-1:a===LP.keep.r?1:0)-(b===LP.now.r?-1:b===LP.keep.r?1:0)); }
  const tag=role=>!LP||LT.near?"":role===LP.now.r?`<i class="rtag now" title="${esc(LT.tip)}">À prendre</i>`:role===LP.keep.r?`<i class="rtag keep" title="${esc(LT.tip)}">À garder</i>`:"";
  // v4.39 : une seule ligne au-dessus des picks, avec le sens de chaque cadre de couleur affiché
  const nExp=Object.values(r).some(R=>R.list.some(x=>x.ring==="exploit")), their=nExp?planRead(teamPicksNames(live.draft,live.draft.side==="B"?"R":"B")):null;
  const leg=(their?`<span class="gapc ex" title="Cadre vert : ce champion bat leur plan de jeu"><i></i>Bat leur ${their.main==="F"?"front-to-back":esc(FAMS[their.main].s)}</span>`:"")+(gaps.length&&nStrat?gaps.map(g=>`<span class="gapc" title="Cadre bleu : comble ce manque (hors pool compris)"><i></i>Manque ${FAMS[g].s}</span>`).join(""):"");
  const banner=fxb+(wait||leg?`<div class="stratl deny pleg">${wait?'<b class="waitl">Nos prochains picks</b>':""}${leg}</div>`:"");
  return banner+ord.map(role=>`<div class="rrow rl-${role}"><div class="rl"><b>${roleIcon(role,18)}${ROLE_NAMES[role]}</b>${tag(role)}</div>
    <div class="bubs fill">${r[role].list.map(x=>bubble(x,role,false,wait)).join("")||'<span class="muted">Pool vide</span>'}</div></div>`).join("");
}
// Flex surprise : clic = le champion déjà pris change de rôle, le nouveau pick est prêt à confirmer
// Bandeau de compos : ‹ › pour défiler, clic sur un champion = 3 remplaçants et leur score. Images seules (Bastien, 23/12), noms au survol. Une aide à part, sans effet sur les notes
function compoRow(){ if(teamPicks(live.draft,live.draft.side).length>=3) return ""; /* dès notre 3e pick : les picks 4-5 dépendent des bans et de l'adversaire, « Les duels » prennent la place (Bastien, 24/12) */ const B=compoBase(prep.lineup), I=memo("compos",()=>compoIdeas(live.series,live.draft,prep.lineup)); if(!I.length) return "";
  let k=I.findIndex(x=>x.id===ui.compoId); if(k<0) k=Math.min(ui.compoK||0,I.length-1); ui.compoK=k; const x=I[k], un=unavailable(live.series,live.draft), L=x.L.slice();
  if(ui.compoOv&&ui.compoOv.id===x.id) ROLES.forEach((r,i)=>{ const c=ui.compoOv[r]; if(c&&!x.fix[i]&&!un.has(c)&&!L.some((y,j)=>y===c&&j!==i)) L[i]=c; });
  const sel=ROLES.indexOf(ui.compoSel), alt=sel>=0&&!x.fix[sel]?compoOpts(B,L,sel,un).slice(0,3):[], jinx=L[3]==="Jinx"&&targetIndex()<6&&!un.has("Jarvan IV");
  const at=compoAttr(L), menu=alt.length?`<span class="cpm">${alt.map(o=>{ const s=compoScore(B,o.v); return `<button class="cpc alt" data-act="composet" data-r="${ROLES[sel]}" data-n="${esc(o.c)}" aria-label="${esc(o.c)}, synergie ${s}">${av(o.c)}<i class="${s>=85?"hi":s>=72?"md":"lo"}">${s}</i></button>`; }).join("")}</span>`:"";
  return `<div class="rrow cpb"><div class="rl"><b>Compos <em>${k+1}/${I.length}</em></b><span>${(n=>`Gagnée ${n?"":"le "}${x.date.slice(0,5)}${n?` · ${n} modif`:""}`)(L.filter((c,i)=>c!==x.from[i]).length)}</span>${x.fix.some(Boolean)?'<span class="cpg"><i></i>Déjà pris</span>':""}</div>
    <button class="cpa" data-act="compogo" data-k="-1" aria-label="Compo précédente">‹</button>
    <div class="cpat"><b>${esc(at.plan)}${jinx?`<span class="cpban" title="Avec Jinx : bannir Jarvan IV à la place du moins utile de vos 3 bans">${av("Jarvan IV")}</span>`:""}</b><span>${at.forces.map(f=>`<i>${f}</i>`).join("")}</span></div>
    <div class="cph">${L.map((c,i)=>`<span class="cpw"><button class="cpc${x.fix[i]?" got":i===sel?" now":""}" ${x.fix[i]?"":`data-act="composel" data-r="${ROLES[i]}" aria-expanded="${i===sel}"`} aria-label="${esc(c)}">${av(c)}</button>${i===sel?menu:""}</span>`).join("")}</div>
    <button class="cpa" data-act="compogo" data-k="1" aria-label="Compo suivante">›</button></div>`; }
function flexRow(){ const i=targetIndex(), us=live.draft.side; if(i<0||STEPS[i][0]!=="pick"||STEPS[i][1]!==us) return "";
  const F=memo("flexi",()=>flexIdeas(cfg,live.series,live.draft,prep.lineup)); if(!F.length) return "";
  return `<div class="rrow duo"><div class="rl"><b>Flex</b></div><div class="bubs">${F.map(x=>`<button class="duob flexb" data-act="flexi" data-k="${x.k}" data-to="${x.to}" data-a="${esc(x.pick)}" data-ra="${x.from}" title="${esc(`${x.move} passe ${ROLE_NAMES[x.to].toLowerCase()}, ${x.pick} ${ROLE_NAMES[x.from].toLowerCase()} : +${x.gain} par rapport à ${x.instead} ${ROLE_NAMES[x.to].toLowerCase()}${x.fooled?`. ${x.fooled} n'affronte plus ${x.move}`:""}${x.few?". Rôle peu joué par notre joueur":""}`)}">
     ${av(x.pick,"md")}<b>${ROLE_NAMES[x.from]}</b><span>+</span>${av(x.move,"md")}<b>${ROLE_NAMES[x.to]}</b></button>`).join("")}</div></div>`; }
function banBubbles(){
  const r=memo("bans",()=>recommendBans(cfg,live.series,live.draft,prep,prep.lineup,24));
  r.forEach((x,k)=>{ x.rank=k+1; lastRecs[x.name]=x; });
  const phase2=live.draft.actions.filter((a,i)=>a&&STEPS[i][0]==="pick").length>=6;
  // Bans 4-5 : la stratégie (les priver de ce qui manque / casser leur synergie) et un anneau bleu sur les bans qui la servent
  const strat=phase2?memo("bstrat",()=>banStrategy(cfg,live.series,live.draft,prep.lineup,prep)):null;
  let nRing=0; if(strat) r.forEach(x=>{ if(x.fam===strat.mode){ x.ring="strat"; nRing++; } }); // tous les bans affichés qui servent la stratégie
  // Bans 1-3 : nos 3 premiers bans de la game précédente (souvent les mêmes) portent une étiquette dans la liste ; mal classés, ils remontent en 9e place pour rester visibles, avec leur vrai rang
  const G=live.series.games, g=G[G.length-1], pgN=!phase2&&g&&targetIndex()<6?STEPS.map((x,k)=>k<6&&x[0]==="ban"&&x[1]===g.side&&g.actions[k]&&!g.actions[k].miss?g.actions[k].name:null).filter(Boolean):[];
  r.forEach(x=>{ x.pg=pgN.includes(x.name)?G.length:null; }); const far=r.filter((x,k)=>x.pg&&k>8), list=far.length?[...r.slice(0,9-far.length),...far,...r.slice(9-far.length).filter(x=>!far.includes(x))]:r, pgOn=r.some(x=>x.pg);
  return `${flexBanner()}${strat&&nRing?`<div class="stratl ${strat.mode}"><i></i>${esc(strat.label)}</div>`:""}<div class="rrow banr"><div class="rl"><b class="rlban">Bans</b>${pgOn?`<span class="pgl"><i>G${G.length}</i>déjà banni</span>`:""}</div>
    ${phase2&&r.some(x=>x.head)?`<div class="brs">${ROLES.filter(q=>r.some(x=>x.head&&x.role===q)).map(q=>`<span title="${ROLE_NAMES[q]}">${roleIcon(q,20)}</span>`).join("")}</div><div class="bangs">${r.filter(x=>x.head).map(x=>`<span class="brl" title="${ROLE_NAMES[x.role]}">${roleIcon(x.role,14)}${bubble(x,null,false)}</span>`).join("")}</div>`
      :`<div class="bubs fill">${list.map(x=>bubble(x,null,false)).join("")}</div>`}</div>`;
}
const weDone=()=>teamPicks(live.draft,live.draft.side).length>=5; // nos 5 picks sont faits : plus de score à montrer
const gridOpen=()=>!!(ui.gridOpen||ui.gridQ||ui.edit!=null||(weDone()&&!drafterLinked())); // liste complète : seulement si on la demande (recherche, rôle, correction)
// Confirmer et Retour : entre les bans et nos prochains picks, toujours au même endroit, séparés de la liste des champions
function confirmBar(){ const p=ui.pending; return `<div class="cbar">${ui.edit!=null?`<button class="btn" data-act="clearslot">Vider</button><button class="btn" data-act="canceledit">Annuler</button>`:`<button class="btn" data-act="undo" title="Annuler la dernière étape" ${curStep()===0?"disabled":""}>↶ Retour</button>`}${!p&&ui.edit==null&&!drafterLinked()&&(STEPS[curStep()]||[])[0]==="ban"?'<button class="btn" data-act="noban" title="Ban passé, comme sur Drafter">Aucun ban</button>':""}<span class="cslot${p?" on":""}">${p?`${av(p.name,"md")}<b>${esc(p.name)}</b>`:"Double-clic = confirmer"}</span><button class="btn pri confirm" data-act="confirm" ${p?"":"disabled"}>Confirmer</button></div>`; }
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
  return `<div class="gridbox${gridOpen()?" open":""}"><div class="gtools"><input id="gq" data-act="gq" value="${esc(ui.gridQ)}" placeholder="Rechercher un champion…" autocomplete="off">
    ${[["all","Tous"],...ROLES.map(r=>[r,ROLE_NAMES[r]])].map(([k,l])=>`<button class="rf ${gridOpen()&&ui.gridRole===k?"on":""}" data-act="grole" data-v="${k}">${l}</button>`).join("")}</div>
    <div class="cgrid">${list.map(n=>{ const off=un.has(n)&&!(ui.edit!=null&&live.draft.actions[ui.edit]&&live.draft.actions[ui.edit].name===n);
      const nq=normName(n); return `<button class="gc${off?" off":""}${p&&p.name===n?" sel":""}" ${off?"disabled":""}${q&&!nq.includes(q)?" hidden":""} data-q="${esc(nq)}" data-act="choose" data-n="${esc(n)}" ${ourPick?"":`title="${esc(n)}"`}>${av(n,"md")}${T[n]?`<i class="star t${T[n].t}">★</i>`:""}<span>${esc(n)}</span></button>`; }).join("")}</div></div>`;
}
// Arguments d'un ban (synthèse) : les 3 raisons les plus fortes, sans les généralités
const BAN_PRIO=[[/^Bat notre/,"Counter"],[/^\d+ games.*(3[5-9]|[4-9]\d) % de ses parties$/,"OTP"],[/^\d+ games/,"POOL"],[/^Flex :/,"Flex"],[/^Très méta/,"Méta"],[/^Fort en ce moment/,"Méta"],[/^Rare en solo Q/,"Rare"],[/^Notre meilleure réponse/,"Sans réponse"],[/^Enferme en/,"Enferme"],[/Pick préparé/,"Préparé"],[/^Compléterait leur compo/,"Complète"],[/^Renforcerait/,"Synergie"],[/^Counter de votre|^Son pick probable contre votre .* le contre \((5[1-9]|[6-9]\d)/,"Counter"],[/^Nous a souvent battus/,"Nous bat"],[/^One-trick/,"POOL"],[/^Son champion le plus joué/,"POOL"],[/^Ils ont banni/,"Préparé"],[/^Banni par eux/,"Préparé"],[/^Peu de réponses/,"Sans réponse"],[/^Plus gênant que leur suivant|^Un de leurs picks probables/,"Cible"],[/^Punit|^Poke dangereux|^Fort en early/,"Punit"],[/^Confort n°/,"POOL"],[/^Synergie avec leur/,"Synergie"],[/^Contre nos/,"Counter"],[/^Blindable/,"Blind"],[/^Joué par/,"POOL"],[/^Fearless/,null],[/^Son pick probable contre votre/,"Probable"],[/^Gêne notre/,"Gêne"],[/^Très banni|^Présent dans/,"Méta"],[/^Fort en solo Q/,"Méta"],[/^Beaucoup joué mais/,null]];
// Place du champion dans le pool du joueur adverse : OTP (≥ 30 % de ses games et ≥ 60 games), Main (≥ 12 % ou ≥ 40 games), sinon Confort
function poolTag(name,role){ const pl=(prep.players||[]).find(q=>q.role===role); if(!pl) return null; const e=(pl.champs||[]).find(c=>findChamp(c[0])===name); if(!e) return null;
  const all=(prepPlayers(prep).find(q=>q.role===role)||{}).all||[], tot=all.reduce((t,y)=>t+y.g,0)||1, g=+e[1], sh=g/tot; // même calcul que banValue et la Préparation : un seul pourcentage par ban
  return {t:sh>=0.3&&g>=60?"OTP":sh>=0.12||g>=40?"Main":"Confort", g, wr:e[2], sh:Math.round(sh*100), who:pl.name.split("#")[0]}; }
// Arguments raccourcis : droit au but, sans phrases
const SHORT=[[/^Sûr en blind : pas de gros counter$/,"Blind : aucun gros counter"],[/^Risqué en blind : craint /,"Craint en blind : "],[/^Risqué en blind$/,"Craint en blind"],[/^Punit leur compo : leur compo /,"Punit leur "],[/^Punit leur compo : leur manque d'/,"Punit : pas d'"],[/^Punit leur compo : leur /,"Punit : "],[/^Synergie avec /,"Synergie "],[/^Duo avéré avec /,"Duo "],[/^Duo avéré possible avec (.+) au pick suivant$/,"Duo possible : $1"],[/^Très fort en ce moment \((\d+) drafts pro\)$/,"Méta : $1 drafts pro"],[/^Très fort en ce moment$/,"Fort en méta"],[/^Perd contre /,"Perd vs "],[/^Faible dans la méta actuelle$/,"Faible en méta"],[/^Rarement pické aussi tôt$/,"Rare si tôt"],[/^Contre leur compo (A[PD]) \((\d+) % de dégâts (magiques|physiques)\)$/,"Anti-$1 : $2 % $3 en face"],[/^Dernier pick : counter de /,"Counter "],
  [/^Son pick probable contre votre (.+) : dans son pool et le contre \(([\d.]+) %\)$/,"Pick probable, $2 % contre notre $1"],[/^Compléterait leur compo : (.+) qui leur manque$/,"Leur apporterait : $1"],[/^Pick préparé : ils ont banni ses counters$/,"Préparé : ses counters bannis"],[/^Counter de votre /,"Counter de notre "],[/^Renforcerait leur (.+) \(déjà (\d+) champions\) : synergie à casser$/,"Renforcerait leur $1 ($2)"],[/^Sûr en blind pour eux$/,"Blind pour eux"],[/^Nous a souvent battus en scrim /,"Nous bat en scrim "]];
const shorten=t=>SHORT.reduce((s,[re,r])=>s.replace(re,r),String(t)).replace(/^Contre nos (.+)$/,(m,a)=>"Contre nos "+a.replace(/ \([\d.]+ % pour nous\)/g,"")).replace(/^Présent dans (\d+) drafts pro.*$/,"Pro : $1 drafts").replace(/^Fort en solo Q Master\+ \(([\d.]+) %\)$/,"Solo Q : $1 %");
function banArgs(x){ if(x.args) return x; const w=(x.why||[]).map(t=>t.replace(/^⚠\s*/,"")), out=[]; let kw=null, who=null;
  w.forEach(t=>{ const m=t.match(/^Préparation n°\d+ · (.+)$/); if(m) who=m[1]; });
  if(!who&&x.role){ const pl=(prep.players||[]).find(q=>q.role===x.role); if(pl){ const e=(pl.champs||[]).find(c=>findChamp(c[0])===x.name); who=`${pl.name.split("#")[0]} (${ROLE_NAMES[x.role]})${e?` · ${e[1]} games dessus, ${e[2]} %`:" · hors de son pool habituel"}`; } }
  const pt=x.role?poolTag(x.name,x.role):null; if(pt) who=`${pt.who} · ${pt.t} : ${pt.g} games (${pt.sh} % de ses parties), ${pt.wr} %${simRealistic(x.name,x.role)?"":` · pick atypique en ${ROLE_NAMES[x.role].toLowerCase()}`}`;
  BAN_PRIO.forEach(([re,k])=>{ if(!k) return; w.forEach(t=>{ if(re.test(t)&&!out.includes(t)&&out.length<3){ if(k==="POOL"){ if(!kw) kw=pt?pt.t:"Confort"; return; } out.push(t.replace(/^Pick préparé par leurs bans$/,"Pick préparé : ils ont banni ses counters").replace(/^((?:Confort n°\d+|Son champion le plus joué|One-trick)[^·]*·[^·]*?)\s*·.*$/,"$1").replace(/…$/,"").replace(/^Blindable$/,"Sûr en blind pour eux")); if(!kw) kw=k; } }); });
  if((!kw||kw==="Cible")&&pt) kw=pt.t; if(pt&&pt.t==="OTP"&&kw!=="Enferme"&&kw!=="Préparé") kw="OTP";
  // pas deux fois le même argument (« One-trick » et « One-trick (240 games, 56 %) ») : on garde la version la plus précise
  const A=out.map(shorten), key=t=>t.toLowerCase().replace(/\(.*$/,"").replace(/[^a-zà-ÿ' ]/g," ").trim().split(/\s+/).slice(0,2).join(" ");
  const ded=[]; A.forEach(t=>{ const k=key(t), j=ded.findIndex(u=>key(u)===k||key(u).startsWith(k)||k.startsWith(key(u))); if(j<0) ded.push(t); else if(t.length>ded[j].length) ded[j]=t; });
  return {...x, args:ded, kw, who:x.prep?null:who}; }
const PICK_KW=[[/^★ Exceptionnel/,"Exceptionnel"],[/^Bon contre/,"Bon contre"],[/^Bloque leurs/,"Anti-dash"],[/^Bat les deux/,"Counter ×2"],[/^Notre réponse à/,"Habitude"],[/^Équilibre les dégâts/,"Dégâts"],[/^Pick de génie/,"Génie"],[/^Contre leur compo AP/,"Anti-AP"],[/^Contre leur compo AD/,"Anti-AD"],[/^Counter |^Dernier pick : counter/,"Counter"],[/^Bat leur/,"Bat leur plan"],[/^Comble|^Apporte : /,"Comble"],[/^Duo avéré(?! possible)/,"Duo"],[/^Synergie/,"Synergie"],[/^Sûr en blind/,"Blind"],[/^1er pick prouvé|^First pick/,"1er pick"],[/^Notre first pick|^Main qui gagne|^Banni \d+ fois|^Souvent banni/,"Confiance"] ];
// v4.38 : la raison de l'alerte en deux mots, à la place d'un ⚠ qui couvrait tout ; « Peu joué » n'est pas un danger, donc en gris
const ALERT_KW=[[/^Perd contre |^Déjà perdu/,"Lane perdue"],[/^Top en blind : ([^,]+?)(?:,| encore)/,"Craint $"],[/^Risqué en blind : craint ([^,]+)/,"Craint $"],[/^Risqué en blind|^Rarement pické/,"Trop tôt"],[/^Anti-synergie/,"Mauvais duo"],[/^Dégâts/,"Dégâts"],[/^Mono-plan/,"Mono-plan"],[/^Faible dans la méta/,"Hors méta"],[/^Top : à garder|^Lane exposée/,"À garder"],[/^Compo : peu d.engage/i,"Peu d'engage"],[/^Compo : teamfight/i,"Teamfight bas"],[/^Compo/,"Compo"]];
// « Craint Bard » sur un top (autre poste) reste au survol seulement (Bastien, 25/12) : on passe au défaut suivant, s'il y en a un
function alertKw(t){ const a=t.split(" · ").find(y=>!/^Craint /.test(y)); if(!a) return null; if(/^Peu joué/.test(a)) return {w:"Peu joué",lv:1}; for(const [re,w] of ALERT_KW){ const m=re.exec(a); if(m) return {w:w.replace(" $",m[1]&&m[1].length<8?` <i>${esc(m[1])}</i>`:""),neg:true}; } return {w:"Attention",neg:true}; }
function keyOf(x){ if(x.args&&x.verdict){ if("kwPick" in x) return x.kwPick?{w:x.kwPick}:(x.alert&&!x.args.length?alertKw(x.alert):null); const a=x.args[0]; if(!a) return x.alert?alertKw(x.alert):null; const k=PICK_KW.find(([re])=>re.test(a)); return k?{w:k[1]}:null; }
  const b=banArgs(x); return b.kw?{w:b.kw}:null; }
// Le duel est déjà en tête de l'infobulle : ne pas le répéter dans les arguments ni dans l'alerte
const noDuel=(x,L)=>x.foe?L.filter(a=>!["Counter ","Perd contre ","Dernier pick : counter de "].some(p=>a.startsWith(p+x.foe+" ("))):L;
const pickTip=x=>{ const A=noDuel(x,noMeta(x.args)), W=noDuel(x,x.alert?x.alert.split(" · "):[]); return `${x.few?`<div class="kwho">${esc(x.few)}</div>`:""}${(x.botl||[]).length?`<div class="kwho">${x.botl.map(esc).join("<br>")}</div>`:""}${A.length?`<ul class="kargs">${A.map(a=>`<li>${esc(shorten(a))}</li>`).join("")}</ul>`:""}${W.length?`<div class="kwarn">⚠ ${esc(shorten(W.join(" · ")))}</div>`:""}`; };
const noMeta=A=>(A||[]).filter(a=>!/^Très fort en ce moment/.test(a));
function tipHtml(x){
  if(x.args&&x.verdict) return `<b>${esc(x.name)}</b> <span class="sc">${x.score} · ${x.verdict}</span>${pickTip(x)}`;
  if(!x.score||x.rank||x.prep!=null){ const b=banArgs(x); if(b.args.length) return `${x.prep&&x.rank&&x.role?`<b class="kban">Ban n°${x.rank} : ${esc(ROLE_NAMES[x.role])}</b>`:`<b>${esc(x.name)}</b> <span class="sc">${x.rank?"ban n°"+x.rank:""}</span>`}${b.who?`<div class="kwho">${esc(b.who)}</div>`:""}<ul class="kargs">${b.args.map(a=>`<li>${esc(a)}</li>`).join("")}</ul>`; }
  const parts=(x.parts||[]).filter(p=>!p[3]);
  return `${x.prep&&x.rank&&x.role?`<b class="kban">Ban n°${x.rank} : ${esc(ROLE_NAMES[x.role])}</b>`:`<b>${esc(x.name)}</b> <span class="sc">${x.rank?"ban n°"+x.rank:x.score+"/100"}</span>`}${parts.length?`<div class="bars b${parts.length}">${parts.map(p=>`<span><i style="width:${Math.round(p[1]*100)}%"></i><em>${p[0]}</em></span>`).join("")}</div>`:""}<div class="why">${x.why.map(esc).join("<br>")}</div>`;
}
// Critère par critère, en points du pourcentage affiché en haut : la couleur dit quelle équipe y gagne
const DUEL={"Matchups de lane":"Lanes","Counters entre rôles":"Duels croisés","Plans de jeu":"Plan de jeu","Synergies":"Synergies","Méta / force des picks":"Force des picks","Cohérence de compo":"Équilibre"};
function duelHtml(A){ const L=Object.keys(DUEL).map(k=>{ const f=A.factors.find(x=>x.label===k); return f?{k,f,v:Math.round(f.pts*0.6*10)/10}:null; }).filter(x=>x&&Math.abs(x.v)>=0.3).sort((a,b)=>Math.abs(b.v)-Math.abs(a.v)); // seulement ce qui fait une différence, le plus important en premier
  if(!L.length) return `<p class="muted">Rien ne sépare les deux drafts.</p>`;
  return `<div class="dcs">${L.map(({k,f,v})=>`<div class="dc ${v>0?"us":"th"}" title="${esc(f.detail)}"><em>${DUEL[k]}</em><u><i style="width:${Math.min(100,Math.abs(v)/5*100)}%"></i></u><b>${v>0?"+":"−"}${Math.abs(v).toFixed(1).replace(".",",")}</b></div>`).join("")}</div>`; }
// L'expérience des joueurs dit qui connaît ses champions, pas qui a la meilleure draft : à côté du pourcentage (Bastien, 26/12)
const expHtml=A=>A.exp?`<p class="wexp"><b>Maîtrise des champions</b>, hors calcul : <span class="us">nous ${A.exp[0]}</span> · <span class="th">eux ${A.exp[1]}</span> sur 100</p>`:"";
// Mini-carte : le côté à jouer ressort
const mapSvg=sd=>{ const c=k=>k===sd?'stroke="#ddae6c" stroke-width="7"':'stroke="#ffffff40" stroke-width="3"'; return `<svg class="mmap" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="60" height="60" rx="8" fill="#0d1014" stroke="#ffffff2e"/><path d="M11 50V12h38" ${c("T")}/><path d="M15 49L49 15" ${c("M")}/><path d="M14 53h39V15" ${c("B")}/></svg>`; };
// Fin de draft (v4.3) : les picks sont faits, l'écran prépare la game. Ordre : confiance (détail au survol), comment on gagne, lanes, côté et carries, consignes par phase, résultat
function finalHtml(d,ro){
  const hs=ro==="hist"?histAll()[(ui.hist||{}).s]:null, A=analyzeFinal(cfg,d,hs?prepFor(hs):prep,hs?hs.lineup||{}:prep.lineup), us=d.side, G=gamePlan(teamPicks(d,us),teamPicks(d,us==="B"?"R":"B"),A.lanes), W=x=>String(Math.round(x*10)/10).replace(".",",")+" %"; // Historique : même contexte que la revue
  // Consignes : portrait devant chaque champion, vert ou violet selon le camp, pour les lire en diagonale
  const NM=[...teamPicks(d,us).map(p=>[p.name,"us"]),...teamPicks(d,us==="B"?"R":"B").map(p=>[p.name,"th"])].sort((a,b)=>b[0].length-a[0].length), named=t=>NM.reduce((h,[n,c],i)=>h.split(esc(n)).join(`\u0001${i}\u0002`),t).replace(/\u0001(\d+)\u0002/g,(m,i)=>`<span class="nmk ${NM[i][1]}">${av(NM[i][0],"sm")}${esc(NM[i][0])}</span>`);
  const ph=(t,m,L)=>!L.length?"":`<div class="fph"><b>${t}<small>${m}</small></b><ul>${L.map(x=>`<li>${named(esc(x).replace(/ :/g,"\u00a0:"))}</li>`).join("")}</ul></div>`, at=G?compoAttr(G.us):null, sp=G&&G.split;
  const cars=(C,cls,t)=>`<div class="fbox ${cls}"><h4>${t}</h4><div class="fcrs">${C.map(x=>`<div class="fcv" title="${esc(`${x.name} : dégâts ${String(Math.round(x.w*100)/100).replace(".",",")} fois la moyenne`)}"${vig(x.name)}>${x.when?`<b>${x.when}</b>`:""}</div>`).join("")}</div></div>`;
  const SD={T:"Top",B:"Bot"}, res=d===live.draft||live.series.games.includes(d);
  return `<div class="final"><h3 class="fttl">Plan de jeu</h3><div class="winbox" tabindex="0" aria-label="Avantage de draft et son détail"><div class="wl${us==="R"?" th":""}">${esc(us==="R"?theirName():ourName())}</div><div class="wbar${us==="R"?" rev":""}"><i style="width:${A.win}%"></i><b>${us==="R"?100-A.win:A.win} %</b><b class="r">${us==="R"?A.win:100-A.win} %</b></div><span class="wmid">Avantage de draft ⓘ</span><div class="wtip"><b>D'où vient notre ${A.win} %</b>${duelHtml(A)}${expHtml(A)}</div><div class="wl r${us==="R"?"":" th"}">${esc(us==="R"?ourName():theirName())}</div></div>
    ${at?`<div class="fhow"><small>Comment on gagne</small><b>${esc(at.plan+(sp&&at.plan!==FAMS.S.fr?`, ${sp} en split`:""))}</b><p>${named(esc(G.line).replace(/ :/g,"\u00a0:"))}</p></div>`:""}
    ${lanesNow(d,true)}
    ${G?`<div class="fkey"><div class="fbox gold"><h4>Côté à jouer</h4><div class="fside">${mapSvg(G.side)}<span><b>${SD[G.side]}</b><small>${esc(G.sideWhy)}</small></span></div></div>${cars(G.carry,"us","Nos carries")}${cars(G.threat,"th","Leurs carries")}</div>
    <div class="fphs">${ph("Early game","0 à 14 min",G.early)}${ph("Mid game","14 à 25 min",G.mid)}${ph("Late game","après 25 min",G.late)}</div>`:""}
    ${ro==="hist"?"":`<div class="fact">${res?`<div class="fres" role="group" aria-label="Résultat de la game"><button class="btn w${d.result==="W"?" on":""}" data-act="result" data-v="W">Victoire</button><button class="btn l${d.result==="L"?" on":""}" data-act="result" data-v="L">Défaite</button></div>`:""}${ro?`<button class="btn" data-act="viewgame" data-k="-1">Retour à la draft en cours</button>`:`${live.series.games.length+2<=5&&!drafterLinked()?`<button class="btn pri" data-act="nextgame" title="${d.result?"":"Indique d'abord Victoire ou Défaite"}">Partie suivante → game ${live.series.games.length+2}</button>`:""}<button class="btn${ui.askEnd?" ask":""}" data-act="endseries" title="Archive la série et lance l'export des stats depuis le client LoL">${ui.askEnd?"Reclique pour terminer la série":"Fin de série"}</button><button class="btn" data-act="undo" title="Revenir à l'étape précédente. Pour corriger un pick : clique-le dans la colonne.">↶ Retour</button>`}</div>`}</div>`;
}
// Builds adaptés (fin de draft) : un clic sur un de nos champions ouvre son build (icônes), items adaptés surlignés et expliqués
const ITEM_NAMES_LONG=Object.keys(ITEM_META).sort((a,b)=>b.length-a.length);
const itFr=n=>(ITEM_META[n]||[])[2]||n;
const frItems=t=>ITEM_NAMES_LONG.reduce((s,n)=>s.indexOf(n)<0?s:s.split(n).join(itFr(n)),t);
function itIco(n,cls=""){ const m=ITEM_META[n]; if(!m) return `<span class="it none ${cls}" title="${esc(n)}">?</span>`; return `<span class="it ${cls}" style="--c:${m[0]%12};--r:${Math.floor(m[0]/12)}" title="${esc(m[2]+" · "+n)}"></span>`; }
function draftComplete(d){ return d&&["B","R"].every(t=>teamPicks(d,t).filter(a=>a.role&&!a.miss).length>=5); }
function buildsOf(d){ if(!draftComplete(d)) return null; const us=d.side, them=us==="B"?"R":"B", P=t=>teamPicks(d,t).filter(a=>a.role&&!a.miss).map(a=>({name:a.name,role:a.role}));
  try{ return draftBuilds(P(us),P(them)); }catch(e){ return null; } }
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
  const ban=x=>{const a=d.actions[x.k], p=pv(x.k); return `<button${lockSt(x.k,ro)} class="ban ${x.k===i?"cur":""} ${p?"pv":""}${hv(x.k)?" hov":""}${lockCls(x.k,ro)}" ${hv(x.k)?`title="${esc(p)} survolé sur Drafter (pas encore validé)"`:""} ${ro?"disabled":""} data-act="editslot" data-k="${x.k}">${p?av(p,"md"):a&&a.miss?`<span class="miss" title="Ban raté">∅</span>`:a?av(a.name,"md"):""}</button>`;};
  // Pool restant de l'adversaire : pour chaque rôle encore libre, ses champions les plus joués encore disponibles
  let pools=null, pi=0;
  if(!ro&&team!==d.side){ try{ pools=(prep.players||[]).length?predictEnemy(cfg,live.series,{...d,actions:d.actions.map(a=>a&&a.flex?{...a,flex:false}:a)},prep,prep.lineup,99).map(q=>({...q,list:inPool(q).slice(0,6).map(c=>({name:c.name,why:c.why,danger:c.danger}))})):null; }catch(e){ pools=null; } }
  // Idées dans notre première case vide (v4.31). Une note n'est affichée que si elle ne bougera plus : first pick dès les bans (1 point d'écart au plus sur 29 drafts), paires seulement une fois leur B1 connu
  let ideas=null; const pk0=d.actions.findIndex(a=>!a);
  if(!ro&&team===d.side&&pk0>=0&&pk0<=(team==="B"?6:8)&&sideOk()&&live.draft===d){ try{ ideas=memo("ideas",()=>pickIdeas(cfg,live.series,d,prep.lineup,5)); }catch(e){ ideas=null; } }
  let ii=0; const full=draftComplete(d)&&(ro||i===-1);
  const gl=`--gl:-${Date.now()%2800}ms`;
  const pick=x=>{const a=d.actions[x.k], p=pv(x.k);
    if(!a&&!p&&ideas&&ideas.list.length&&ii<1){ ii++; const R=ideas.kind==="R", go=STEPS[pk0][0]==="pick"&&STEPS[pk0][1]===team, sure=!R||go;
      const c=(x,r)=>`<${go?"button":"span"} class="kc" ${go?`data-act="choose" data-n="${esc(x.name)}" data-r="${r}"`:""} title="${esc(x.name+" · "+ROLE_NAMES[r]+(sure?" · "+x.score:""))}">${av(x.name,"md")}${sure?`<em>${x.score}</em>`:""}</${go?"button":"span"}>`;
      return `<div class="pk empty kidea${x.k===i?" cur":""}" style="${gl}"><b class="kt">${R?"Paires R1-R2":team==="B"?"First pick":"Avec "+esc(d.actions[7].name)}</b><div class="${R?"kpair":"kfp"}">${ideas.list.slice(0,R?3:5).map(y=>R?`<span>${c(y.a,y.roles[0])}${c(y.b,y.roles[1])}</span>`:c(y,y.role)).join("")}</div></div>`; }
    // un champion présélectionné (pas encore confirmé) occupe la case : il « consomme » la ligne de son rôle pour ne pas décaler les suivantes
    if(!a&&p&&pools&&pools.length>pi){ const rs=CHAMPS[p]?CHAMPS[p].roles:[]; let j=pools.findIndex((q,k)=>k>=pi&&rs[0]===q.role); if(j<0) j=pools.findIndex((q,k)=>k>=pi&&rs.includes(q.role)); if(j<0) j=pi; pools.splice(pi,0,pools.splice(j,1)[0]); pi++; }
    if(!a&&!p&&pools&&pools[pi]){ const q=pools[pi++];
      return `<div class="pk empty pred ${x.k===i?"cur":""}" style="${gl}"><div class="prl">${ROLE_NAMES[q.role]}${q.player?` · ${esc(q.player)}`:""}${q.list.some(c=>c.danger)?'<span class="dgl" title="Cercle rouge : bat notre pick du même poste (52 % ou plus)"><i></i>Nous contre</span>':""}</div><div class="prb">${q.list.length?q.list.map(c=>`<span class="prc${c.danger?" dgr":""}" title="${esc((c.danger?"⚠ Bat notre pick du même poste · ":"")+c.name+" · "+(c.why||[]).slice(0,3).join(" · "))}">${av(c.name,"md")}</span>`).join(""):'<span class="muted">pool épuisé</span>'}</div></div>`; }
    if(!a&&!p) return `<div class="pk empty ${x.k===i?"cur":""}" style="${gl}">${x.k===i&&team===d.side?`<span class="left">${openRoles(teamPicks(d,team)).map(r=>roleIcon(r,40)).join("")}</span>`:""}</div>`;
    if(a&&a.miss&&!p) return `<div class="pk miss ${x.k===i?"cur":""}" ${ro?"":`data-act="editslot" data-k="${x.k}" title="Clique pour indiquer le champion"`}><span class="miss">∅</span><div class="pki"><span class="muted">Pick raté : clique pour corriger</span></div></div>`;
    if(p) return `<div class="pk cur pv${hv(x.k)?" hov":""}">${splash(p)}${av(p,"xl")}<div class="pki"><span class="nm">${esc(p)}</span><span class="muted">${hv(x.k)?"survolé sur Drafter":"à confirmer"}</span></div></div>`;
    const bk=full&&team===d.side;
    return `<div${lockSt(x.k,ro)} class="pk rl-${a.role||""} ${x.k===i?"cur":""}${bk?" bk":""}${lockCls(x.k,ro)}">${splash(a.name)}<button class="pkb" ${ro&&!bk?"disabled":""} data-act="${bk?"bld":"editslot"}" data-k="${x.k}" title="${bk?"Voir le build adapté à la draft":"Corriger"}">${av(a.name,"xl")}${bk?'<i class="bkb">build</i>':""}</button><div class="pki"><span class="nm">${esc(a.name)}</span>
      <div class="pkrow">${ro?`<span class="muted">${ROLE_NAMES[a.role]||""}</span>`:`<select data-act="role" data-k="${x.k}" ${!a.lock&&a.p?`title="${esc(`${ROLE_NAMES[a.role]} : ${pct(a.p[a.role])} de chances. Change-le s'il est faux.`)}"`:""}>${ROLES.map(r=>`<option value="${r}" ${a.role===r?"selected":""}>${ROLE_NAMES[r]}</option>`).join("")}</select>`}</div>${showFlex(a)?`<div class="fxl" title="${esc(flexWho(a)||"D'après la solo Q, les pros et leurs autres picks")}">${flexTxt(a)}</div>`:""}</div>
      ${ro?"":`<button class="flex ${a.flex?"on":""}" data-act="flex" data-k="${x.k}" title="${a.flex?"Rôle incertain : clique pour garder "+ROLE_NAMES[a.role]:"Marquer ce rôle comme incertain"}">*</button>`}</div>`;};
  const name=d.side===team?ourName():theirName();
  // Nos 3 bans préparés, en petit à côté de notre nom, pendant la première phase de bans ; barré = déjà fait ou pris
  const bp=!ro&&team===d.side&&pk0>=0&&pk0<6?myBans():[], gone=bp.length?unavailable(live.series,d):null;
  return `<div class="colw"><div class="tname ${team}">${esc(name)}${bp.length?`<span class="tbp" title="Nos bans préparés">${bp.map((c,k)=>`<span class="${gone.has(c)?"off":""}"><i>${k+1}</i>${av(c,"sm")}</span>`).join("")}</span>`:""}</div><div class="col ${team}${d.side===team?" us":""}${active?" active":""}">
    <div class="bans">${bans.slice(0,3).map(ban).join("")}<i></i>${bans.slice(3).map(ban).join("")}</div>${scoutRow(team,d)}${picks.map(pick).join("")}${compoCard(d,team)}</div></div>`;
}
// Splash arts centrés, rangés dans splash/ (v4.2) ; s'il en manque un, le portrait habituel reste
const vig=c=>ICON_INDEX[c]!=null?` style="--v:url(splash/mini/${ICON_KEYS[ICON_INDEX[c]]}.webp)"`:""; // vignette des conseils et des duels (tools/vignettes.py)
const splash=c=>ICON_INDEX[c]!=null?`<img class="spl" alt="" src="splash/${ICON_KEYS[ICON_INDEX[c]]}.webp" onerror="this.parentNode.classList.add('nosp');this.remove()">`:"";
function teamPicksNames(d,team){ return d.actions.map((a,k)=>a&&a.name&&STEPS[k][0]==="pick"&&STEPS[k][1]===team?a.name:null).filter(Boolean); }
// Profil d'une compo sous ses picks, dès 3 picks (v4.31). Early / Late : place parmi 25 562 compos pro 2026 ; [moyenne, écart-type] à 5 champions, élargi s'il en manque
const PRO_LATE=[1.28,1.9];
const proRank=(v,[m,s],n)=>1/(1+Math.exp(-1.7*(v-m)/(s*Math.sqrt(5/n))));
function compoCard(d,team){ const P=teamPicks(d,team).filter(p=>CHAMPS[p.name]), N=P.map(p=>p.name), n=N.length; if(n<3) return "";
  const T=compTags(N), W=T.weak, R=planRead(N), us=team===d.side, lo={engage:W.includes("Peu d'engage"),teamfight:W.includes("Teamfight faible")};
  const G=P.map(p=>lateGain(p.name,p.role)).filter(x=>x!=null), late=G.length?Math.round(100*proRank(G.reduce((a,x)=>a+x,0)/G.length,PRO_LATE,G.length)):null;
  const D=teamDmg(P), ap=D&&D.ap+D.ad>0?Math.round(100*D.ap/(D.ap+D.ad)):50;
  const split=(c,a,b,x,t)=>`<div class="ksplit ${c}" title="${esc(t)}"><i class="${x<50?"on":""}${x>40?" sf":""}" style="flex:${Math.max(26,100-x)}">${a}</i><i class="${x>50?"on":""}${x<60?" sf":""}" style="flex:${Math.max(26,x)}">${b}</i></div>`;
  // v4.44 : des mots-clés à la place des 4 jauges (aucune n'avait d'effet mesuré sur la victoire, et une barre basse passait pour un défaut). Le plan s'il est net, puis les points marqués ; un manque seulement s'il est réel
  const KW={"Engage / teamfight":["Engage","Teamfight"],"Poke / siège":["Poke"],"Pick / dive":["Pick / dive"],"Early game":[],"Scaling":[],"Réception / protection":["Protection"]}, kw=[], put=x=>{ if(!kw.includes(x)) kw.push(x); };
  if(R.conf>=0.45) put({E:"Engage",P:"Pick",D:"Dive",K:"Poke",F:"Front-to-back",S:"Split"}[R.main]);
  T.strong.flatMap(x=>KW[x]||[x]).forEach(x=>{ if(x!=="Pick / dive"||!(kw.includes("Pick")||kw.includes("Dive"))) put(x); });
  // Early / Late : le mot seulement si c'est marquant (15 % des compos pro de chaque côté). À 3 picks, 3 % seulement changent de côté ensuite
  if(late!=null&&(late>=85||late<=15)) kw.splice(2,9,late>=85?"Late":"Early");
  // Dégâts d'un seul type : seulement compo complète (à 4 picks, 4 alertes sur 5 disparaissent au 5e)
  const heavy=n<5?null:ap>=65?"AP":ap<=35?"AD":null;
  const miss=[heavy&&us&&`Trop d'${heavy}`,lo.engage&&"Manque engage",lo.teamfight&&"Manque teamfight"].filter(Boolean), tags=kw.slice(0,3).map(x=>`<i>${esc(x)}</i>`).join("")+miss.map(x=>`<i class="m">${x}</i>`).join("");
  return `<div class="kpro ${us?"us":"th"}">${tags?`<div class="kwd">${tags}</div>`:""}
    ${split("kd"+(heavy?" hv"+heavy:""),`AD ${100-ap}`,`AP ${ap}`,ap,"Dégâts aux champions attendus, hors dégâts bruts")}${heavy&&!us?`<div class="kal">${heavy==="AP"?"Prendre de la résistance magique":"Prendre de l'armure"}</div>`:""}</div>`; }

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
// Tuto (v4.32) : une page par sujet, le visuel de l'outil comme exemple
const TUTO=[["Installer",()=>`<ol class="ttb"><li><b>Affiche ta barre de favoris</b><p>Ctrl + Maj + B</p></li><li><b>Glisse ce bouton dedans</b><p><a class="btn pri bm" href="javascript:${encodeURIComponent(RELAY_CODE)}">BBJ ➜ Drafter</a></p></li><li><b>Dans la room Drafter, clique le favori</b><p>Autorise les pop-ups la première fois. L'outil s'ouvre à côté et se remplit tout seul.</p></li></ol>
  <p class="ttk">Les games suivantes suivent sans rien faire. Reclique le favori seulement si tu recharges la page Drafter. S'il ne répond plus : « Passer en manuel », dans le bandeau du haut.</p>
  <details><summary>Le bouton ne se glisse pas ?</summary><p>Crée un favori à la main et colle ce texte comme adresse.</p><textarea class="relaycode" readonly>javascript:${esc(encodeURIComponent(RELAY_CODE))}</textarea></details>`],
 ["La draft",()=>`<ol class="ttb"><li><b>Bans 1-3</b><p>Nos bans au centre, nos first picks ou nos paires dans notre première case.</p></li><li><b>Picks</b><p>Nos champions classés par rôle. Survole pour le détail, double-clique pour confirmer.</p></li><li><b>Bans 4-5</b><p>Leurs picks probables aux rôles qu'il leur reste, du ban le plus utile au moins utile. En gris : on le bat, à laisser, ou c'est notre pick.</p></li><li><b>Fin de draft</b><p>Les lanes, puis comment jouer la partie. Ensuite : partie suivante ou fin de série.</p></li></ol>
  <h4>Lire l'écran</h4><div class="tleg"><span class="tsa"><i class="tdg">${av("Jax","md")}</i></span><p><b>Cercle rouge</b> : leur pick probable qui nous contre, lane à 52 % ou plus.</p>
  <span class="tsa">${duelBar(51.2,false)}</span><p><b>Barre d'un duel</b> : elle part vers celui qui gagne. Vert = nous, violet = eux.</p>
  <span class="tsa"><span class="kwd" style="--c:var(--us);--ct:var(--ust)"><i>Engage</i></span></span><p><b>Mots-clés de compo</b> : ce qu'elle fait bien, dès 3 picks. En rouge, un manque.</p>
  <span class="tsa twd2" style="color:#c6c9d0">1 game équipe</span><p>Champion presque jamais joué, ni en équipe ni en solo Q. Ses raisons sont au survol.</p>
  <span class="tsa twd2">Blind</span><p>Sûr à prendre avant de connaître son adversaire.</p>
  <span class="tsa twd2">Counter</span><p>Gagne sa lane. <b>Bon contre</b> : fort contre un de leurs autres picks.</p>
  <span class="tsa twd2">Comble</span><p>Apporte ce qui manque à notre compo.</p>
  <span class="tsa twd2" style="color:#f7a898">Craint</span><p>En rouge : le défaut du pick (lane perdue, mauvais duo, champion à craindre). Le détail est au survol.</p></div>`],
 ["Les notes",()=>`<div class="tscale"><span style="flex:20"><b>Moins de 62</b>À éviter</span><span style="flex:20"><b>62-74</b>Correct</span><span style="flex:20"><b>75-84</b>Très bon</span><span style="flex:20"><b>85 et plus</b>Excellent</span></div>
  <p class="ttk">Presque jamais 90 avec une lane perdante. <b>★ Exceptionnel</b> est une mention à part, pour un pick fait pour cette draft précise (Poppy contre trois dashs).</p>
  <h4>Ce qui fait la note, selon le moment</h4><div class="tbal">${[["1er pick",28,49,23,0],["Picks 2-3",34,27,33,6],["Picks 4-5",28,14,33,25]].map(([l,...v])=>`<b>${l}</b><div>${v.map((x,k)=>x?`<i class="q${k}" style="flex:${x}">${x}</i>`:"").join("")}</div>`).join("")}</div>
  <p class="tbk"><i class="q0"></i>Notre équipe <i class="q1"></i>Pros <i class="q2"></i>Solo Q <i class="q3"></i>Compo</p>
  <p class="ttk">Part de chaque source, en %, mesurée sur nos drafts. Une note compare des picks à un moment donné : elle change dès qu'un champion est pris ou banni.</p>`],
 ["Préparation",()=>`<div class="ttr"><b>L'équipe</b><p>En haut de l'onglet, choisis qui joue ce soir. Un remplaçant apparaît en doré, ici et pendant la draft.</p><b>Nos 3 bans</b><p>Trois candidats avec leurs preuves, les autres au survol. Valide-en trois : ils s'affichent en petit pendant la draft.</p><b>Les joueurs adverses</b><p>Clique un nom pour sa fiche : ce qu'il joue et avec quoi on le bat. Elle s'ouvre aussi pendant la draft.</p><b>Le plan</b><p>Une idée pour la prochaine game. « Modifier » ouvre le détail et permet de changer les champions ou l'ordre.</p><b>Nos pools</b><p>Les tier lists de S à D. À tenir à jour : tous les conseils en partent.</p><b>Historique</b><p>Notre bilan et chaque game : sa draft, ses stats, et ce que la préparation avait vu juste.</p></div>`],
 ["S'entraîner",()=>`<div class="ttr"><b>Adversaire auto</b><p>L'outil joue les bans et les picks d'en face. Avec un adversaire préparé, il pioche dans les pools de ses joueurs.</p><b>Niveau</b><p>Réaliste hésite, Fort hésite peu, Extrême prend toujours son meilleur choix.</p><b>Style</b><p>Libre, ou une compo imposée : dive, poke, engage…</p><b>Rejouer</b><p>Mêmes choix de notre côté, même adversaire. Pratique pour comparer deux drafts.</p><b>Autres choix</b><p>Même niveau, même style, mais il ne refera pas les mêmes picks.</p><b>Retour</b><p>Revient en arrière et met l'adversaire en pause.</p></div>`],
 ["Les sources",()=>`<div class="ttr"><b>Solo Q</b><p>Lolalytics, Diamant et plus : duels, synergies, dégâts, winrate selon la durée.</p><b>Pros</b><p>12 781 games de 2026 : ordre des picks, présence, compos.</p><b>Nous</b><p>Nos scrims, nos compétitions et nos tier lists.</p><b>Adversaires</b><p>Leur op.gg, relevé avant chaque match.</p></div>
  <p class="ttk">Le pourcentage de fin de draft tombe juste sur les games pro : 58 % ou plus annoncé, 60 % de victoires. Il ne connaît ni la forme du jour, ni la communication, ni l'exécution.</p>`]];
function tutoModal(){ const k=ui.tutoTab||0; return `<div class="scmodal" data-act="tutoclose"><div class="ttm" data-act="none" role="dialog" aria-label="Tuto"><nav class="ttn"><b>Tuto</b>${TUTO.map(([t],i)=>`<button data-act="tutotab" data-k="${i}" class="${i===k?"on":""}">${t}</button>`).join("")}</nav><section><button class="ttx" data-act="tutoclose" aria-label="Fermer">✕</button><h2>${TUTO[k][0]}</h2>${TUTO[k][1]()}</section></div></div>`; }
function scoutModal(){
  const r=ui.scout; let P=[]; try{ P=prepPlayers(prep); }catch(e){} const p=P.find(x=>x.role===r); if(!p) return "";
  const un=unavailable(live.series,live.draft), I=ctrIndex(cfg), our=prep.lineup[r];
  const RK=rankPlayers(P), me=RK.find(x=>x.p===p), S=me.s;
  // Fiche vivante : on suit la draft. Notre pick à ce rôle déjà locké → c'est lui seul qu'on compare ; un champion indisponible (pick, ban, fearless) disparaît de la fiche
  const usSide=live.draft.side, myPick=live.draft.actions.find((a,k)=>a&&a.name&&STEPS[k][0]==="pick"&&STEPS[k][1]===usSide&&a.role===r&&!a.flex);
  const theirPick=live.draft.actions.find((a,k)=>a&&a.name&&STEPS[k][0]==="pick"&&STEPS[k][1]!==usSide&&a.role===r&&!a.flex);
  const pool=(p.all||p.list).filter(x=>!un.has(x.c)), all=pool.slice().sort((a,b)=>b.g-a.g), sure=all.filter(x=>sureRole(p,x.c)), L=ui.scMore?all:sure.slice(0,12), faceC=(p.list[0]||pool[0]||{}).c, mine=myPick&&myPick.name, R=playerRead(p,sure);
  const habits=mine?vsAgainst(p,mine).filter(x=>!un.has(x.c)&&x.g>=2).slice(0,6):[], flex=p.list.filter(x=>x.g>=10&&!un.has(x.c)).map(x=>{ const o=P.filter(q=>q!==p&&q.list.some(y=>y.c===x.c&&y.g>=10)).map(q=>ROLE_NAMES[q.role].toLowerCase()); return o.length?`${x.c} (${o.join(", ")})`:null; }).filter(Boolean).slice(0,4).join(", ");
  const bubs=(k,L,cl)=>L.length?`<div><dt>${k}</dt><dd class="fjb">${L.map(x=>`<span data-c="${esc(x.c)}" data-f="t|${esc(x.c)}|${r}">${av(x.c,"sm")}<i class="${cl}">${x.wr}&nbsp;%</i></span>`).join("")}</dd></div>`:"";
  const line=(k,t,cl="")=>t?`<div class="${cl}"><dt>${k}</dt><dd>${nb(t)}</dd></div>`:"";
  return `<div class="scmodal" data-act="scoutclose"><div class="scbox fj" data-act="none">
   <div class="scban">${faceC?splash(faceC)+av(faceC,"xl"):""}<button class="btn sm" data-act="scoutclose">✕</button><div class="schead">${roleIcon(r,26)}<div><b>${nick(p)}</b><span>${ROLE_NAMES[r]} · <span title="Place dans leur cinq (LP et pic, puis rendement, puis pool méta)">${me.rank===1?"leur meilleur joueur":`${me.rank}e de leur équipe`}</span></span></div></div>
   <div class="scstats">${p.rank?`<span><em>Rang</em>${rankHtml(p.rank)}</span>`:""}${p.peak?`<span><em>Pic</em>${rankHtml(p.peak)}</span>`:""}${S.games?`<span><em>Games</em>${S.games}</span>`:""}${S.wr!=null?`<span><em>Victoires</em>${S.wr} %</span>`:""}</div></div>
   ${theirPick?`<p class="flx">A pické <b data-c="${esc(theirPick.name)}">${esc(theirPick.name)}</b>.</p>`:""}
   <dl class="fjr">${bubs("Il gagne avec",R.up,"good")}${bubs("Il perd avec",R.dn,"bad")}${line("Point faible",R.wk)}${line("Flex",flex)}</dl>
   <div class="fjl">${L.map(x=>poolRow(p,x,all[0].g,un,3,mine)).join("")}</div>
   ${all.length>L.length||ui.scMore?`<button class="btn sm fjmore" data-act="scoutmore">${ui.scMore?"Afficher moins":`Afficher les ${all.length-L.length} autres`}</button>`:""}
   ${habits.length?`<div class="fjseen"><span>Ce qu'il joue contre ${esc(mine)}</span>${habits.map(x=>`<span data-c="${esc(x.c)}">${av(x.c,"sm")} ${x.g} g, ${x.wr}&nbsp;%</span>`).join("")}</div>`:""}
   ${mine?"":'<p class="fjleg"><i class="rr"></i>Peu joué chez nous</p>'}${seenHtml(p.name)}
  </div></div>`;
}

// ---------- Préparation : tableau de bord sur un écran (v3.33). Le détail est au survol, dans les fiches et derrière « Modifier » ----------
const wrCls=w=>w==null?"":w>=55?"good":w<=47?"bad":"";
// Rang affiché avec son emblème : « Diamant 2 22 LP » → [◆] 2 · 22 LP ; « Diamant (S2024) » → [◆] S2024. Texte inconnu : laissé tel quel
const RANKS={fer:"iron",bronze:"bronze",argent:"silver",or:"gold",platine:"platinum","émeraude":"emerald",diamant:"diamond","maître":"master",master:"master","grand maître":"grandmaster",grandmaster:"grandmaster",challenger:"challenger"};
function rankHtml(t){ const m=String(t||"").match(/^(grand maître|[^\s(]+)\s*(.*)$/i), k=m&&RANKS[m[1].toLowerCase()]; if(!k) return esc(t||"");
  const rest=m[2].replace(/^\((.*)\)$/,"$1").replace(/^(\d) (?=\d)/,"$1 · "); return `<i class="rki ${k}" role="img" aria-label="${esc(m[1])}" title="${esc(m[1])}"></i>${esc(rest)}`; }
const shortRank=t=>String(t||"").replace(/\s*\(.*$/,"").replace(/^(\S+)\s+(\d)\s+.*$/,"$1 $2"); // « Diamant 2 22 LP » → « Diamant 2 » ; « Maître 350 LP » reste entier
const wr1=w=>String(Math.round(w*10)/10).replace(".",",")+"\u00a0%";
// Nos réponses à UN champion précis : nos S/A ou ce qu'on a joué 3 fois en équipe, au-dessus de 50,5 %, le confort départage. En plus, un vrai counter qu'on joue peu (tier B ou C), signalé comme tel
function prepReply(c,r,un){ const I=ctrIndex(cfg), pid=prep.lineup[r], A=CHAMP_NAMES.filter(o=>o!==c&&(un?!un.has(o):!live.series.locked.includes(o)&&!myBans().includes(o))).map(o=>{ const t=tierFor(cfg,pid,r,o), a=affinity(cfg,pid,r,o), x=laneFit(I,o,c,r), w=x&&x.w; return t!=="D"&&x&&x.f>=50.4&&(["S","A","B","C"].includes(t)||(a.games||0)>=3)?{c:o,w,f:x.f,s:(x.f-50)*(0.4+a.v),few:!(t==="S"||t==="A"||(a.games||0)>=3)}:null; }).filter(Boolean);
  const N=A.filter(x=>!x.few).sort((x,y)=>y.s-x.s).slice(0,2), F=A.filter(x=>x.few&&x.f>=52&&x.f>=Math.max(50,...N.map(y=>y.f))+0.7).sort((x,y)=>y.f-x.f)[0]; if(F||N.length) return F?[F,...N]:N; return A.sort((x,y)=>y.f-x.f).slice(0,1); /* rien de net : la meilleure de nos tier lists, forcément peu jouée (Bastien, 26/12) */ }
// Nos 3 bans, choisis par l'équipe, liés à cet adversaire
const banKey=()=>(prep.players||[]).map(p=>p.name).join("|");
const myBans=()=>prep.myb&&prep.myb.k===banKey()?prep.myb.L.filter(c=>!live.series.locked.includes(c)):[];
function toggleBan(c){ const L=myBans(); if(L.includes(c)) prep.myb={k:banKey(),L:L.filter(x=>x!==c)}; else if(L.length>=3) return flash("Déjà 3 bans : enlèves-en un d'abord"); else { prep.myb={k:banKey(),L:[...L,c]}; if(L.length===2) ui.banEdit=false; } saveLocal(); render(); }
// Notre plan modifié, gardé avec l'adversaire, un par côté : L = champions, o = ordre des postes. Ignoré si un de ses champions n'est plus disponible
const myPlan=(sd,k)=>{ const x=prep.mypl&&prep.mypl.k===banKey()?prep.mypl[sd]:null; return x&&x.i===k&&!(x.L||[]).some(c=>myBans().includes(c)||live.series.locked.includes(c))?x:null; };
function setPlan(sd,k,v){ if(!prep.mypl||prep.mypl.k!==banKey()) prep.mypl={k:banKey()}; prep.mypl[sd]=v?{...(myPlan(sd,k)||{}),i:k,...v}:null; saveLocal(); render(); }
const planSide=()=>ui.prepSide||live.draft.side||"B", planCut=(o,sd)=>{ let i=0; return PLAN_TURN[sd].size.map(n=>o.slice(i,i+=n)); };
const planNow=()=>{ const sd=planSide(), G=gamePlans(cfg,prepPlayers(prep),prep.lineup,sd,new Set(live.series.locked),myBans()), k=G[ui.planK]?ui.planK:0, m=myPlan(sd,k), g=m&&m.L?G[k].read(m.L):G[k]; return {sd,k,L:g.L,o:m&&m.o||g.order.t.flat()}; };
function swapTurn(a,b){ const p=planNow(), o=p.o.slice(), i=o.indexOf(a), j=o.indexOf(b); if(i<0||j<0||i===j) return; [o[i],o[j]]=[b,a]; setPlan(p.sd,p.k,{o}); }
const annoys=(c,r,un)=>{ const I=ctrIndex(cfg); return CHAMP_NAMES.filter(o=>o!==c&&!(un?un.has(o):live.series.locked.includes(o))&&["S","A"].includes(tierFor(cfg,prep.lineup[r],r,o))).map(o=>[o,laneFit(I,o,c,r)]).filter(y=>y[1]&&y[1].f<=49).sort((a,b)=>a[1].f-b[1].f).slice(0,3).map(y=>[y[0],y[1].w]); };
const styleOf=c=>familiesOf(c).map(k=>FAMS[k].fr).concat(PROTECT.has(c)?["Protège"]:[]).join(" · ");
const nb=t=>esc(String(t).replace(/ %/g,"\u00a0%"));
// Fiches au survol (data-f = "t|champion|poste" pour eux, "u|…" pour nous) : courtes
function ficheHtml(f){ const [side,c,r]=f.split("|"), P=prepPlayers(prep), I=ctrIndex(cfg), row=(a,b)=>b?`<dt>${a}</dt><dd>${nb(b)}</dd>`:"", kd=x=>x!=null?` · KDA ${String(x).replace(".",",")}`:"";
  if(side==="t"){ const F=banFacts(P,c,r); return F?`<div class="fch fban"><div class="fcht">${av(c,"md")}<div><b>${esc(c)}</b><span>${nick(F.p)} · ${esc([ROLE_NAMES[F.r],styleOf(c)].filter(Boolean).join(" · "))}</span></div></div>${banNums(F)}${banWhys(F)}${banNext(F)}</div>`:""; }
  const pid=prep.lineup[r], a=affinity(cfg,pid,r,c), sq=((OUR_SQ[pid]||{})[c]||{}), un=[...live.series.locked,...myBans()], p=P.find(q=>q.role===r), D=(p?p.list:[]).filter(x=>x.g>=5&&x.c!==c&&!un.includes(x.c)).map(x=>[x.c,laneFit(I,c,x.c,r)]).filter(x=>x[1]).map(x=>[x[0],x[1].w,x[1].f]), t=tierFor(cfg,pid,r,c);
  return `<div class="fch"><div class="fcht">${av(c,"md")}<div><b>${esc(c)}</b><span>${esc([pid,ROLE_NAMES[r],styleOf(c),/^[SABCD]$/.test(t)?`tier ${t}`:""].filter(Boolean).join(" · "))}</span></div></div><p>${nb(`${a.games?`${a.games} games en équipe · ${a.wr} % de victoires`:"Jamais joué en équipe"} · ${sq.g||0} en solo Q`)}</p><dl>${row("Bat",D.filter(x=>x[2]>=51).sort((x,y)=>y[2]-x[2]).slice(0,3).map(x=>`${x[0]} ${wr1(x[1])}`).join(", "))}${row("Perd contre",D.filter(x=>x[2]<=49).sort((x,y)=>x[2]-y[2]).slice(0,3).map(x=>`${x[0]} ${wr1(x[1])}`).join(", "))}</dl></div>`; }
// Dossier d'un ban : les mesures du calcul (banValue), rangées en raisons de bannir et de laisser. Même information pour tous les candidats
function banFacts(P,c,r){ const has=p=>p&&(p.all||p.list).find(y=>y.c===c), p=has(P.find(q=>q.role===r))?P.find(q=>q.role===r):P.filter(has).sort((a,b)=>has(b).g-has(a).g)[0]; if(!p) return null; r=p.role;
  const x=memo("banplan"+planSide(),prepBanPlan).find(y=>y.name===c)||{tags:[]}, V=x.V||{T:[]}, z=has(p), all=p.all||p.list, S=all.reduce((t,y)=>t+y.g,0)||1, ot=all.filter(y=>y.c!==c&&y.wr!=null), G=ot.reduce((t,y)=>t+y.g,0), sh=z.g/S, RK=rankPlayers(P), rk=RK.findIndex(y=>y.p===p), lp=q=>playerStrength(q).lp, LP=P.map(lp).filter(v=>v!=null), d=lp(p)==null?0:lp(p)-LP.reduce((t,v)=>t+v,0)/LP.length;
  const A=prepReply(c,r), N=annoys(c,r), mi=metaInfo(c,r), wr=mi.wr!=null&&!mi.off?mi.wr:null, o=(OPGG[c]||{})[r], pk=o?(o.m||o.e)[1]:null, pro=[], con=[], ic=L=>L.map(y=>`<span data-f="u|${esc(y[0])}|${r}"${y[2]?' class="rare"':""}>${av(y[0],"sm")}${wr1(y[1])}</span>`).join("");
  if(x.tags.includes("Flex")) pro.push("Joué par deux de leurs joueurs"); if(rk===0) pro.push("Leur meilleur joueur"); else if(d>=100) pro.push("Joueur au-dessus de leur moyenne");
  if(N.length) pro.push(`Bat nos ${ic(N.map(y=>[y[0],100-y[1]]))}`); if(!A.length) pro.push("Aucune réponse nette chez nous");
  if(wr!=null&&wr>=51) pro.push(`Fort en ce moment : ${wr1(wr)}`); if(sh>=0.2&&pk!=null&&pk<4) pro.push("Rare en solo Q : on le connaît mal");
  if(A.length) con.push(`On répond ${ic(A.map(y=>[y.c,y.w,y.few]))}`); if(d<=-100&&sh<0.5) con.push("Joueur en dessous de leur moyenne"); if(wr!=null&&wr<=49.5) con.push(`Faible en ce moment : ${wr1(wr)}`);
  if(["S","A"].includes(tierFor(cfg,prep.lineup[r],r,c))) con.push(`Aussi un pick de ${esc(prep.lineup[r])}`);
  return {p,r,z,sh,rest:G>=30?ot.reduce((t,y)=>t+y.g*y.wr,0)/G:null,pro,con,otp:x.tags.includes("One-trick"),next:p.list.filter(y=>y.c!==c&&y.g>=5&&!live.series.locked.includes(y.c)&&!myBans().includes(y.c)).slice(0,3)}; }
const banNums=F=>`<div class="bnum"><div><b>${Math.round(100*F.sh)}&nbsp;%</b><span>de ses parties (${F.z.g})</span></div>${F.z.wr!=null?`<div><b class="${wrCls(F.z.wr)}">${F.z.wr}&nbsp;%</b><span>de victoires avec</span></div>`:""}${F.rest!=null?`<div><b>${Math.round(F.rest)}&nbsp;%</b><span>avec le reste</span></div>`:""}</div>`;
const banWhys=F=>`<div class="bpc"><div class="pro"><h5>Pour le bannir</h5>${F.pro.map(t=>`<p>${t}</p>`).join("")||"<p>Rien de plus que ses games</p>"}</div><div class="con"><h5>Pour le laisser</h5>${F.con.map(t=>`<p>${t}</p>`).join("")||"<p>Rien</p>"}</div></div>`;
const banNext=F=>F.next.length?`<div class="bnext"><span>S'il est banni, il joue</span>${F.next.map(y=>`<span data-f="t|${esc(y.c)}|${F.r}">${av(y.c,"sm")}${y.wr!=null?`<i class="${y.g>=10?wrCls(y.wr):""}">${y.wr}&nbsp;%</i>`:""}</span>`).join("")}</div>`:"";
const nick=p=>esc(String(p.name).split("#")[0]);
// Bans : trois dossiers à juger ; un ban validé monte dans la bande et le candidat suivant avance. Aux 3 bans, il ne reste que la bande
const bansDone=()=>myBans().length>=3&&!ui.banEdit;
function prepBans(P,plan){ const B=myBans(), done=bansDone(), free=plan.filter(x=>!live.series.locked.includes(x.name)&&!B.includes(x.name)), role=c=>(plan.find(x=>x.name===c)||{}).role||"";
  const chips=B.map((c,k)=>`<div class="bslot on" draggable="true" data-drag="ban|${esc(c)}" data-f="t|${esc(c)}|${role(c)}"${vig(c)}><i>${k+1}</i><b>${esc(c)}</b><span class="bmv">${k?`<button data-act="banmove" data-k="${k}" data-d="-1" title="Bannir plus tôt">‹</button>`:""}${k<B.length-1?`<button data-act="banmove" data-k="${k}" data-d="1" title="Bannir plus tard">›</button>`:""}<button data-act="myban" data-n="${esc(c)}" title="Enlever ce ban">✕</button></span></div>`).join("");
  if(done) return `<section class="bsec done"><h2>Nos bans</h2>${chips}<button class="btn sm" data-act="banedit">Modifier les bans</button></section>`;
  const card=x=>{ const c=x.name, F=banFacts(P,c,x.role); if(!F) return ""; return `<article class="bdos"><div class="bpic"${vig(c)}></div><div class="bmain"><header><b>${esc(c)}</b>${F.otp?"<em>OTP</em>":""}<button class="bwho" data-act="scout" data-r="${F.r}" title="Voir sa fiche">${roleIcon(F.r,16)}${nick(F.p)}<small>${esc(shortRank(F.p.rank))}</small></button><button class="btn sm bcp" data-act="myban" data-n="${esc(c)}"${B.length>=3?" disabled":""}>Valider</button></header>${banNums(F)}${banWhys(F)}${banNext(F)}</div></article>`; };
  const left=3-B.length;
  return `<section class="bsec"><div class="bhead"><div class="bchips">${chips}</div><h2>${left?`${left} ban${left>1?"s":""} à choisir`:"Enlève un ban pour en changer"}</h2><div>${left?"":'<button class="btn sm" data-act="banedit">Garder ces 3 bans</button>'}</div></div><div class="bdoss">${free.slice(0,3).map(card).join("")}</div>
    <div class="both"><b>Autres candidats</b><div>${free.slice(3,13).map(x=>{ const p=P.find(q=>q.name===x.player), z=p&&(p.all||p.list).find(y=>y.c===x.name); return `<button data-act="myban" data-n="${esc(x.name)}" data-f="t|${esc(x.name)}|${x.role}"${vig(x.name)}><span>${roleIcon(x.role,14)}${z?`${z.g} g`:""}</span></button>`; }).join("")}</div></div></section>`; }
// Un champion de leur pool sur une ligne : games, victoires, nos réponses. Ce qu'il bat chez nous est au survol. m = notre pick déjà fait à ce poste
const ansOne=(y,w,r,few)=>`<span data-c="${esc(y)}" data-f="u|${esc(y)}|${r}"${few?' class="rare"':""}>${av(y,"sm")}<i>${wr1(w)}</i></span>`;
function poolRow(p,x,max,un,big,mine){ const r=p.role, m=mine&&laneWR(ctrIndex(cfg),mine,x.c,r);
  return `<div class="prow${myBans().includes(x.c)?" isb":""}"><button class="pcc" data-act="${big?"none":"myban"}" data-c="${esc(x.c)}" data-n="${esc(x.c)}" data-f="t|${esc(x.c)}|${r}"${vig(x.c)}></button><span class="pbarw"><i style="width:${Math.max(3,Math.round((big?56:40)*x.g/max))}px"></i><b>${x.g}</b></span><em class="${big?x.g>=10?wrCls(x.wr):"few":x.wr==null?"":(x.wr>=50?"good":"bad")+(x.g<10?" dim":"")}">${x.wr!=null?x.wr+"&nbsp;%":""}</em><span class="prep1">${mine?m==null?"–":`<i class="${m>=50?"good":"bad"}">${wr1(m)}</i>`:prepReply(x.c,r,un).slice(0,big||1).map(y=>ansOne(y.c,y.w,r,y.few)).join("")||"–"}</span>${big&&!sureRole(p,x.c)?'<small title="op.gg ne dit pas à quel poste ces games ont été jouées">Poste incertain</small>':""}</div>`; }
// Vraiment joué à son poste ? op.gg compte tous les postes ensemble. D'abord ses parties relevées par l'API Riot ([games à son poste, games ailleurs]), sinon les postes où ce champion se joue vraiment (10 %)
function sureRole(p,c){ const k=Object.keys(p.pos||{}).find(x=>findChamp(x)===c), z=k&&p.pos[k]; return z&&z[0]+z[1]?z[0]>0:realRoles(c).includes(p.role); }
// Forces et faiblesses d'un joueur, mesurées sur ses games (winrate ramené vers 50 % quand il a peu joué le champion)
function playerRead(p,L){ const w=x=>(x.wr*x.g+50*20)/(x.g+20), Q=L.filter(x=>x.g>=15&&x.wr!=null).sort((a,b)=>b.g-a.g);
  return {up:Q.filter(x=>w(x)>=52.5).slice(0,6),dn:Q.filter(x=>w(x)<=47).slice(0,6),wk:playerWeak({...p,list:L})}; }
function prepDuel(r,P,best){ const p=P.find(x=>x.role===r), lk=live.series.locked, B=myBans(); if(!p) return `<div class="pcol"><div class="pch1">${roleIcon(r,20)}<b>${ROLE_NAMES[r]}</b></div><span class="muted">Pas de profil</span></div>`;
  const L=(p.list||[]).filter(x=>x.g>=5&&!lk.includes(x.c)).slice(0,bansDone()?10:6), max=L[0]?L[0].g:1, R=playerRead(p,(p.list||[]).filter(x=>!lk.includes(x.c)&&!B.includes(x.c)));
  return `<div class="pcol"><button class="pch1" data-act="scout" data-r="${r}" title="Voir sa fiche">${roleIcon(r,20)}<b>${nick(p)}</b>${best===p?'<i title="Leur meilleur joueur">★</i>':""}<span>${rankHtml(shortRank(p.rank))}</span></button>
    <div class="prows">${L.map(x=>poolRow(p,x,max)).join("")||'<span class="muted">Moins de 5 games par champion</span>'}</div>
    <div class="pwk">${R.wk?esc(R.wk):""}</div></div>`; }
// Plan de la prochaine game : une proposition qu'on modifie (clic sur un champion), recalculée avec les bans choisis, leurs pools et notre côté
function prepPlan(P){ const sd=planSide(), un=new Set(live.series.locked), n=live.series.games.length+1, bans=myBans(), G=memo("plan"+sd,()=>gamePlans(cfg,P,prep.lineup,sd,un,bans)), k=G[ui.planK]?ui.planK||0:0, mp=myPlan(sd,k), ov=mp&&mp.L, base=G[k], g=base&&ov?memo("plan"+sd+k+ov.join(),()=>base.read(ov)):base, oth=G[1-k];
  const head=`<div class="pbh"><h3>Plan de la game ${n}</h3><span class="muted">${P.length?bans.length?"avec les bans choisis":"aucun ban choisi pour l'instant":"sans adversaire : nos synergies seulement"} · clique un champion pour le changer, ‹ › ou glisse-le pour changer l'ordre</span>${mp?'<button class="btn sm" data-act="planreset">Revenir à la proposition</button>':""}<button class="btn sm" data-act="planopen">Réduire</button><div class="seg">${["B","R"].map(s=>`<button data-act="prepside" data-v="${s}" class="${s===sd?"on "+s:""}">${s==="B"?"Blue":"Red"}</button>`).join("")}</div></div>`;
  if(!g) return `<section class="pbox">${head}<span class="muted">Plus assez de champions disponibles.</span></section>`;
  const turns=mp&&mp.o?planCut(mp.o,sd):g.order.t, whys=mp&&mp.o?g.whyOf(turns):g.order.why;
  const Q=P.map(p=>({...p,list:p.list.filter(x=>!un.has(x.c)&&!bans.includes(x.c))})), sup=surprisePicks(cfg,Q,prep.lineup,new Set([...un,...bans])), T=compTags(g.L), sg=x=>(x>=0?"+":"−")+Math.abs(x).toFixed(1).replace(".",","), likely=[]; ROLES.forEach(r=>{ const p=Q.find(x=>x.role===r), x=p&&p.list.find(y=>!likely.some(z=>z[0]===y.c)); if(x) likely.push([x.c,r]); });
  const why2=oth?(d=>`${d.length} autres champions : ${d.slice(0,3).join(", ")}${P.length&&Math.abs(oth.edge-g.edge)>=0.5?` · ${oth.edge>g.edge?"mieux":"moins bien"} placée contre leurs pools`:""}`)(oth.L.filter(c=>!g.L.includes(c))):"";
  const J=P.length&&g.L[3]==="Jinx"&&g.L[1]!=="Jarvan IV"&&!un.has("Jarvan IV")&&!bans.includes("Jarvan IV");
  if(!ui.planOpen) return `<section class="pmini${bansDone()?" xl":""}"><h2>Idée pour la game ${n}</h2><div class="pmt">${turns.map((t,q)=>`<div><small>${g.order.lab[q]}</small><span>${t.map(r=>{ const i=ROLES.indexOf(r), c=g.L[i], bt=bansDone()?g.vs[i].beats.slice(0,2):[]; return `<div><i data-f="u|${esc(c)}|${r}"${vig(c)}>${roleIcon(r,14)}</i>${bansDone()?`<em>${bt.length?`Bat ${bt.map(y=>av(y[0],"sm")).join("")}`:""}</em>`:""}</div>`; }).join("")}</span></div>`).join("")}<p><b>${esc(FAMS[planRead(g.L).main].fr)}</b><button class="btn sm" data-act="planopen">Modifier</button></p></div></section>`;
  return `<section class="pbox">${head}<div class="pplan"><div class="pleft"><div class="pturns">${turns.map((t,q)=>`<div class="pturn" style="flex:${t.length}"><div class="ptl"><b>${g.order.lab[q]}</b><span>${esc(whys[q])}</span></div><div class="ptc">${t.map(r=>{ const i=ROLES.indexOf(r), c=g.L[i], op=ui.planSel===r; return `<div class="pplc" draggable="true" data-drag="turn|${r}"><span class="pmv">${(F=>{ const n=F.indexOf(r); return `${n?`<button data-act="turnmove" data-r="${r}" data-t="${F[n-1]}" title="Échanger avec le pick d'avant">‹</button>`:""}${n<4?`<button data-act="turnmove" data-r="${r}" data-t="${F[n+1]}" title="Échanger avec le pick d'après">›</button>`:""}`; })(turns.flat())}</span><button class="ppi" data-act="plansel" data-r="${r}" data-f="u|${esc(c)}|${r}">${av(c,"xl")}<span class="ppt"><b>${esc(c)}</b><span>${roleIcon(r,12)} ${esc(prep.lineup[r])}</span>${P.length?`<em class="${g.vs[i].v>=0.3?"good":g.vs[i].v<=-0.3?"bad":""}">${sg(g.vs[i].v)} contre eux</em>`:""}</span></button>
        ${op?`<div class="palts">${g.alt[i].map(x=>`<button data-act="planswap" data-r="${r}" data-n="${esc(x)}" data-f="u|${esc(x)}|${r}">${av(x,"md")}</button>`).join("")}</div>`:`<ul>${planWhy(cfg,g,prep.lineup,i).map(x=>`<li>${nb(x)}</li>`).join("")}</ul>`}</div>`; }).join("")}</div></div>`).join("")}</div>${oth?`<button class="poth" data-act="prepplan" data-k="${1-k}"><span>${k?"Plan principal":"Autre option"} : ${esc(FAMS[oth.C.plan].fr)}</span>${oth.L.map(c=>av(c,"sm")).join("")}<small>${esc(why2)}</small></button>`:""}</div>
    <div class="pside"><div class="psc"><div><b>${esc(FAMS[planRead(g.L).main].fr)}</b><p>${esc((PLAN_HOW[planRead(g.L).main]||PLAN_HOW[g.C.plan])(g.L))}</p></div>
     <div class="pnum"><span title="95 = notre meilleure compo gagnée">Synergie <b>${g.syn}</b></span>${P.length?`<span title="Somme des 5 contre leurs pools ouverts, en points de winrate">Contre eux <b class="${g.edge>=1?"good":g.edge<=-1?"bad":""}">${sg(g.edge)}</b></span>`:""}</div>
     <div class="ptg">${T.strong.map(x=>`<i class="ok">${esc(x)}</i>`).join("")}${T.weak.map(x=>`<i class="ko">${esc(x)}</i>`).join("")}</div>
     ${g.W.length?`<div><b>Leurs manques</b>${g.W.map(w=>`<p>${esc(w.t)} (${esc(String(w.who.name).split("#")[0])}) : ${esc(w.how)}</p>`).join("")}</div>`:""}${J?"<p>Avec Jinx, pensez au ban Jarvan IV.</p>":""}</div>
     <div class="psc">${likely.length?`<div><b>Leurs picks probables</b><div class="plk">${likely.map(([c,r])=>`<span data-f="t|${esc(c)}|${r}">${av(c,"sm")}</span>`).join("")}</div></div>`:""}
     ${P.length?`<div><b>Surprises</b>${sup.length?sup.slice(0,3).map(h=>`<div class="psu" data-f="u|${esc(h.c)}|${h.r}">${av(h.c,"sm")}<span>${esc(h.c)}</span><u>›</u>${h.vs.slice(0,1).map(x=>`${av(x[0],"sm")}<em class="good">${wr1(x[1])}</em>`).join("")}</div>`).join(""):"<p>Rien d'assez fort contre ce qui reste ouvert.</p>"}</div>`:""}
</div></div></div></section>`; }
// Compos à travailler en scrim : 2 ou 3 tests autour d'une base qui a gagné chez nous, chacun son tour. Affichage seul, indépendant de l'adversaire
function prepTrain(){ const T=COMPOS.filter(x=>x.test), C=T[ui.trainK]||T[0], sd=planSide(), D=compoBase(prep.lineup).duo, base=ROLES.filter(r=>!C.test.includes(r)).map(r=>C.picks[r][0]+"|"+r);
  const won=base.flatMap((a,i)=>base.slice(i+1).map(b=>[a,b,D[[a,b].sort().join("+")]])).filter(x=>x[2]).map(([a,b,o])=>`${a.split("|")[0]} + ${b.split("|")[0]} : ${o[1]} V, ${o[0]-o[1]} D chez nous`);
  return `<section class="pbox"><div class="pbh"><h3>À travailler en scrim</h3><span class="muted">2 ou 3 tests, les autres sur du solide</span><div class="seg">${T.map((x,k)=>`<button data-act="trainpick" data-k="${k}" class="${x===C?"on tr":""}">${esc(x.n)}</button>`).join("")}</div></div><div class="pplan"><div class="pleft"><div class="pturns">${C[sd].map((t,q)=>`<div class="pturn" style="flex:${t.length}"><div class="ptl"><b>${PLAN_TURN[sd].lab[q]}</b></div><div class="ptc">${[...t].map(r=>{ const [c,alt]=C.picks[r], pid=prep.lineup[r], a=affinity(cfg,pid,r,c), m=metaInfo(c,r), g=a.games||0, test=C.test.includes(r);
    return `<div class="pplc"><div class="ppi" data-f="u|${esc(c)}|${r}">${av(c,"xl")}<span class="ppt"><b>${esc(c)}</b><span>${roleIcon(r,12)} ${esc(pid)}</span>${test?'<em class="good">Test</em>':""}</span></div><ul>${test?`<li>Solo Q du patch : ${wr1(m.wr)}</li>`:""}<li>${g?`${g} game${g>1?"s":""} en équipe, ${a.wr}\u00a0%`:"Jamais joué en équipe"}</li>${alt?`<li data-f="u|${esc(alt)}|${r}">Si banni : <b>${esc(alt)}</b></li>`:""}</ul></div>`; }).join("")}</div></div>`).join("")}</div></div>
    <div class="pside"><div class="psc"><div><b>Comment la jouer</b><p>${esc(C.how)}</p><p>${esc(C.why)}</p></div></div><div class="psc"><div><b>Preuves</b>${[...won,...C.proof].map(x=>`<p>${nb(x)}</p>`).join("")}${C.risk?`<p class="muted">${nb(C.risk)}</p>`:""}</div></div></div></div></section>`; }
const manualLine=p=>p.name+" : "+p.list.map(x=>`${x.c} ${x.g} ${x.wr??""}`.trim()).join(", ");
function prepSettings(P){ return `<section class="card prephero"><div class="row"><input data-act="popp" value="${esc(prep.opponent)}" placeholder="Nom de l'équipe adverse"><input data-act="pteam2" value="${esc(prep.team||"BBJ")}" placeholder="Notre équipe" style="max-width:120px">${P.length?`<button class="btn sm" data-act="clearprep">Effacer l'adversaire</button>`:""}</div>
     ${P.length?`<div class="lineup">${P.map((p,k)=>`<label><em>${esc(String(p.name).split("#")[0])}</em><select data-act="prole" data-k="${k}">${ROLES.map(r=>`<option value="${r}" ${p.role===r?"selected":""}>${ROLE_NAMES[r]}</option>`).join("")}</select></label>`).join("")}</div>`:""}
     <details ${ui.manual?"open":""}><summary>Saisie manuelle des profils adverses</summary>
     <p class="muted">Une ligne par joueur : <b>Pseudo : Champion games WR, …</b> (ex. <i>Adv : Ornn 182 53, Garen 60 59</i>).</p>
     <textarea id="manual" rows="5">${esc(ui.manual?ui.manual.txt:P.map(manualLine).join("\n"))}</textarea>
     ${ui.manual?`<p class="kwarn">${esc(ui.manual.err)}</p>`:""}
     <div class="row"><button class="btn" data-act="applymanual">Appliquer</button></div></details></section>`; }
// Bans de la Préparation : les fiches de banPlan, dans l'ordre du même calcul que la draft
function prepBanPlan(){ const L=banPlan(cfg,prep,prep.lineup); if(!L.length) return L; const V=banValue(cfg,{locked:live.series.locked||[],games:[]},{side:planSide(),actions:Array(20).fill(null)},prep,prep.lineup,200), rk=new Map(V.map((x,i)=>[x.name,i])); L.forEach(x=>x.V=V[rk.get(x.name)]); return L.slice().sort((a,b)=>(rk.has(a.name)?rk.get(a.name):999)-(rk.has(b.name)?rk.get(b.name):999)); }
function viewPrep(){ const P=prepPlayers(prep), plan=memo("banplan"+planSide(),prepBanPlan), best=(rankPlayers(P)[0]||{}).p;
  return `<div class="pdash"><div class="pbar"><h2>${esc(prep.team||"BBJ")} <small>contre</small> ${esc(prep.opponent||"…")}</h2>${prep.train?'<span class="trtag">Entraînement</span>':""}${prep.updatedAt?`<span class="muted">Profils du ${esc(String(prep.updatedAt).split(" ")[0])}</span>`:""}<div class="pteam" title="Qui joue ce soir : les conseils suivent ces joueurs">${ROLES.map(r=>`<label class="${prep.lineup[r]!==DEF_LINEUP[r]?"sub":""}">${roleIcon(r,15)}<select aria-label="${ROLE_NAMES[r]}" data-act="lineup" data-r="${r}">${playerOpts(prep.lineup[r])}</select></label>`).join("")}</div><span class="sp"></span>
     ${prep.link?`<a class="btn sm" href="${esc(prep.link)}" target="_blank" rel="noopener">op.gg ↗</a>`:""}<button class="btn sm" data-act="gopools" title="Tier lists et stats de nos joueurs">Nos pools</button><button class="btn sm${ui.train?" pri":""}" data-act="preptrain" title="Des compos pour tester des champions forts en ce moment">À travailler en scrim</button><button class="btn sm${ui.prepEdit?" pri":""}" data-act="prepedit">Modifier</button></div>
   ${dupWarn()}${ui.prepEdit?prepSettings(P):""}${ui.train?prepTrain():""}
   ${P.length?`${prepBans(P,plan)}
   <section class="psec"><h2 class="pttl">Leurs joueurs</h2><div class="pleg2"><span>À droite : notre meilleure réponse</span><span><i class="rr"></i>Réponse peu jouée chez nous</span><span>★ Leur meilleur joueur</span></div><div class="pcols">${ROLES.map(r=>prepDuel(r,P,best)).join("")}</div></section>`
   :`<section class="pbox pnone">Pas encore d'adversaire préparé. Les bans et les lanes apparaîtront ici.<br><br><button class="btn" data-act="lastprep">Revoir le dernier adversaire</button></section>`}
   ${prepPlan(P)}</div>${ui.scout?scoutModal():""}`; }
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

// ---------- Actions ----------
function flash(msg){ const t=$("#toast"); t.textContent=msg; t.classList.add("on"); clearTimeout(flash.t); flash.t=setTimeout(()=>t.classList.remove("on"),2200); }
// ===== Simulation de l'adversaire (tests de draft) : bans et picks joués automatiquement à leur tour =====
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
// Adversaire auto : prendre ce rôle dévoile son flex (v4.20, Bastien). Ça ne vaut le coup que si le duel est nettement gagné : coût plein à 50 %, nul à 52 %, sans palier.
// Deux parts : le doute perdu (seulement si l'un des rôles du flex est encore ouvert chez nous, et selon la vraie part du second rôle), et le champion envoyé dans un rôle que leur joueur joue peu
function simFlexCost(theirP,ourOpen,role,w){ let s=0; theirP.forEach(a=>{ if(!a.flex||!a.p||!(a.p[role]>=0.05)) return; const L=ROLES.filter(r=>a.p[r]>=0.05).sort((x,y)=>a.p[y]-a.p[x]); if(L.length<2) return;
    const to=L.find(r=>r!==role), rest=1-clamp01(((w||50)-50)/2); s+=rest*((L.some(r=>ourOpen.includes(r))?8*Math.min(1,2*a.p[L[1]]):0)+12*(1-a.p[to]/a.p[L[0]])); }); return s; }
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
  const theirP=teamPicks(d,them), ourLane={}, ourOpen=openRoles(teamPicks(d,d.side)), flexCost=(role,w)=>ctx.after>0?simFlexCost(theirP,ourOpen,role,w):0; teamPicks(d,d.side).forEach(o=>{ if(o.role&&!o.flex) ourLane[o.role]=o.name; }); ctx.open.forEach(role=>{ const pl=P.find(q=>q.role===role), pool={}; if(pl){ // son vrai pool à ce rôle : ses 8 champions les plus joués au rôle, pondérés par le volume (part de ses games) et son winrate dessus
      const R=pl.list.filter(x=>x.g>=5&&CHAMPS[x.c]&&CHAMPS[x.c].roles.includes(role)).slice(0,8), mx=Math.max(1,...R.map(x=>x.g));
      R.forEach(x=>{ const vol=Math.log(1+x.g)/Math.log(1+mx), wr=x.wr==null?0.5:((x.wr/100)*x.g+0.5*15)/(x.g+15); pool[x.c]=Math.pow(vol,1.5)*(0.6+2*(wr-0.5)+0.4); }); }
    // Sans pool scouté : seulement des picks réalistes à ce rôle = vraiment joués en solo Q Diamant+ à ce rôle ET déjà vus en pro à ce rôle
    // (Wukong top, Zac top… exclus). Avec un pool scouté, ses picks atypiques restent possibles : c'est un vrai signal.
    const cands=new Set(Object.keys(pool)); if(!pl) CHAMP_NAMES.forEach(c=>{ if(simRealistic(c,role)) cands.add(c); });
    if(![...cands].some(c=>!un.has(c))) for(const f of [c=>pl&&pl.list.some(x=>x.c===c),c=>simRealistic(c,role),()=>true]){ CHAMP_NAMES.forEach(c=>{ if(!un.has(c)&&CHAMPS[c].roles.includes(role)&&f(c)) cands.add(c); }); if([...cands].some(c=>!un.has(c))) break; } // fearless : ses champions principaux sont tous grillés → le reste de son pool, puis un pick courant au poste (sinon il ne jouait pas)
    const famOnly=simFamSet(role,cands,un);  // famille cochée : seulement les champions du plan à ce rôle (si le rôle s'y prête)
    const run=set=>{ const T=[]; set.forEach(c=>{ if(un.has(c)||!CHAMPS[c]||!CHAMPS[c].roles.includes(role)) return; let x; try{ x=scorePick(cfg,c,role,ctx); }catch(e){ return; }
      const pr=PRO[c], pp=pr?Math.min(1,pr.p/250):0, opp=ourLane[role], ru=simRule(c,role,opp,plan); let s0=x.score+(pool[c]!=null?30*pool[c]:6*pp)+3*(prio[role]||0)+simStyleBonus(c,role,theirP,plan,blueFirst)+ru.s; s0+=simTaste(c);
      s0-=flexCost(role,ru.w); // dévoiler un flex trop tôt
      // Pas encore leur dernier pick : un pick exposé au counter se garde pour plus tard (top surtout, pické en 4-5 en pro)
      if(ctx.after>0&&!opp){ const bi=blindInfo(cfg,c,role); /* notre pick de la lane déjà connu : plus d'exposition au counter */ s0-=bi.badge==="C"?14:bi.badge==="B"?0:6; if(role==="T") s0-=bi.badge==="B"?5:10; // en pro, le top se garde pour la fin
        const ps=PRO_SLOT[c+"|"+role]; if(ps&&ps.n>=5) s0-=4*Math.max(0,ps.s-(ctx.pickGrp||ctx.pickNo||1)-0.5);
        // notre rôle encore ouvert : nos picks visibles (solo Q / matchs) qui le contrent
        if(!teamPicks(d,d.side).some(o=>o.role===role)){ const I=ctrIndex(cfg); let worst=0; Object.entries(use).forEach(([k,u])=>{ const [oc,or]=k.split("|"); if(or!==role||u<0.3||un.has(oc)) return; const w=laneWR(I,oc,c,role); if(w!=null&&w-50>worst)worst=w-50; }); if(worst>=2) s0-=worst*2.5; } }
      T.push({name:c, role, s:s0, why:ru.t+(ru.w!=null?" "+ru.w.toFixed(1):"")}); }); return T; };
    let T=run(famOnly||cands); if(famOnly&&(!T.length||T.slice().sort((x,y)=>y.s-x.s)[0].why.startsWith("perdant"))) T=run(cands); /* le meilleur du plan perd sa lane : rôle libre */
    L.push(...T); });
  L.sort((a,b)=>b.s-a.s); return L.length?pickW(L,0,theirN.length<=1?1.8:1):null; } // 1er pick : on hésite plus (pas toujours le même ouvreur)
function simMenuHtml(){ const sc=simCfg(), pp=sc.fam?null:simPoolPlan(), SN={E:"Engage",P:"Pick",D:"Dive",K:"Poke",F:"Front-to-back",S:"Split"};
  return `<div class="simset"><h4>Niveau</h4><div class="sxs">${Object.entries(SIM_LVL).map(([k,v])=>`<button data-act="simlvl" data-v="${k}" class="${sc.lvl===k?"on":""}">${v.t}</button>`).join("")}</div>
  <p>${sc.lvl==="n"?"Hésite entre plusieurs bons choix, comme une vraie équipe.":sc.lvl==="f"?"Hésite peu, et ses bans 4-5 visent notre plan.":"Prend toujours son meilleur choix."}</p>
  <h4>Style de compo</h4><div class="sxp"><button data-act="simstyle" data-v="" class="${sc.fam?"":"on"}">Libre</button>${PLAN_KEYS.map(k=>`<button data-act="simstyle" data-v="${k}" class="${sc.fam&&sc.plan===k?"on":""}">${SN[k]||esc(FAMS[k].fr)}</button>`).join("")}</div>
  <p>${sc.fam?(sc.plan==="S"?"Un splitter au top, le reste libre.":"Seulement des champions de ce style."):pp?`Ses meilleurs picks. Leurs pools vont plutôt vers : ${esc((SN[pp.plan]||FAMS[pp.plan].s).toLowerCase())}.`:"Ses meilleurs picks, sans style imposé."}</p>
  <div class="sxf"><button class="btn sm" data-act="simreplay" title="Vide la draft. Mêmes choix de notre côté = même adversaire">Rejouer la draft</button><button class="btn sm" data-act="simseed" title="Même niveau, même style, mais d'autres goûts : il ne refera pas les mêmes picks">Autres choix</button></div></div>`; }
function simRealistic(c,role){ if(!CHAMPS[c]||!CHAMPS[c].roles.includes(role)) return false; const m=metaInfo(c,role), pres=m.pres||0, ps=PRO_SLOT[c+"|"+role];
  return !m.off&&pres>=3&&((ps&&ps.n>=1)||pres>=8); }
let _simT=null;
function simTick(){ clearTimeout(_simT); if(!ui.sim||ui.simPause||!sideOk()||ui.tab!=="draft"||ui.viewGame!=null) return; const i=targetIndex(); if(i<0||STEPS[i][1]===live.draft.side) return;
  _simT=setTimeout(()=>{ if(!ui.sim||ui.simPause) return; const c=simEnemyChoice(); if(c){ live.series.sim=true; /* simulation : jamais archivée (historique = notes) */ } if(c) addChamp(c.name,c.role||null); /* rôle pour lequel il a été choisi : un flex évalué jungle reste jungle */ },350); }
// Rôle fixé par quelqu'un : si un autre pick de la même équipe y était verrouillé, c'est lui qui est à replacer
function lockRole(a,r,s){ teamPicks(live.draft,s).forEach(b=>{ if(b!==a&&b.lock&&b.role===r) delete b.lock; }); a.role=r; a.lock=true; a.flex=false; delete a.fm; }
function addChamp(name,role){
  if(ui.sim&&STEPS[targetIndex()]&&STEPS[targetIndex()][1]===live.draft.side) ui.simPause=false;
  const i=targetIndex(); if(i<0) return false; const n=findChamp(name); if(!n){ flash("Champion inconnu"); return false; }
  const old=live.draft.actions[i];
  const un=unavailable(live.series,live.draft); if(un.has(n)&&!(old&&old.name===n)){ flash(n+" n'est plus disponible"); return false; }
  const [t,s]=STEPS[i]; const a={name:n};
  if(t==="pick"){ const keep=old&&old.lock&&CHAMPS[n].roles.includes(old.role)?old.role:null; a.role=role||keep; a.flex=false; if(a.role) lockRole(a,a.role,s); }
  live.draft.actions[i]=a; if(ui.edit!=null||(old&&old.miss)){ (live.draft.manual=live.draft.manual||{})[i]=a; } ui.hover=null; ui.pending=null; ui.edit=null; ui.gridQ=""; ui.gridOpen=false; ui.gridRole="all"; saveLocal(); render(); return true;
}
// bad (facultatif) : reçoit ce qui n'est pas compris, pour le dire au lieu de l'ignorer
function parseManual(txt,bad=[]){
  return txt.split("\n").map(l=>l.trim()).filter(Boolean).map(l=>{ const k=l.indexOf(":"); const name=k>0?l.slice(0,k).trim():""; const rest=k>0?l.slice(k+1):l;
    const miss=[], champs=rest.split(",").map(s=>s.trim()).filter(Boolean).map(s=>{ const m=s.match(/^(.+?)\s+(\d+)(?:\s+(\d+(?:[.,]\d+)?))?\s*%?$/); const c=findChamp(m?m[1]:s); if(!c) miss.push(s); return c?[c,m?+m[2]:0,m&&m[3]?parseFloat(m[3].replace(",",".")):null]:null; }).filter(Boolean);
    bad.push(...(champs.length?miss:[l])); return {name, champs}; }).filter(p=>p.champs.length);
}
document.addEventListener("click",e=>{
  if(ui.simMenu&&!e.target.closest(".simgrp")){ ui.simMenu=false; const m=$(".simset"); if(m) m.remove(); const g=$(".gear"); if(g) g.classList.remove("on"); } // clic ailleurs : le menu se ferme
  if(ui.oppMenu&&!e.target.closest(".oppgrp")){ ui.oppMenu=false; const m=$(".oppset"); if(m) m.remove(); }
  const sc=e.target.closest("[data-act]"); if(sc&&sc.dataset.act==="none") return;
  if(sc&&sc.dataset.act==="scout"){ ui.scout=sc.dataset.r; ui.scMore=false; render(); return; }
  if(sc&&sc.dataset.act==="scoutclose"){ ui.scout=null; render(); return; }
  if(sc&&sc.dataset.act==="bld"){ ui.bld={k:+sc.dataset.k,src:ui.tab==="hist"?"hist":ui.viewGame!=null?"vg":"live"}; render(); return; }
  if(sc&&sc.dataset.act==="bldclose"){ ui.bld=null; render(); return; }
  if(sc&&sc.dataset.act==="editslot"&&ui.bld){ ui.bld=null; }
  if(sc&&sc.dataset.act==="tuto"){ ui.tuto=true; render(); return; }
  if(sc&&sc.dataset.act==="tutotab"){ ui.tutoTab=+sc.dataset.k; render(); return; }
  if(sc&&sc.dataset.act==="tutoclose"){ ui.tuto=false; render(); return; }
  const b=e.target.closest("[data-act]"); if(!b||["SELECT","INPUT","TEXTAREA"].includes(b.tagName)) return; const act=b.dataset.act;
  if(ui.askEnd&&act!=="endseries"){ ui.askEnd=0; document.querySelectorAll('[data-act="endseries"]').forEach(x=>{ x.textContent="Fin de série"; x.classList.remove("ask"); }); } // un autre clic annule
  // Drafter lié : la page sert de conseil, Drafter fait foi → pas de sélection de champions, pas d'adversaire auto
  if(drafterLinked()&&["choose","confirm","noban","sim","simreplay","undo","clearslot","editslot","flexi"].includes(act)){ flash("Draft pilotée par Drafter : faites vos choix dans Drafter"); return; }
  if(act==="side"){ live.draft.side=b.dataset.v; live.sideManual=curGameNo(); live.sideHow="manuel";
    if(drafterLinked()){ rememberSide(b.dataset.v); if(prep.opponent&&live.sideNames&&prep.opponent.toLowerCase().trim()===live.sideNames[0]) prep.opponent=""; /* mauvais côté d'abord : notre nom avait été pris pour le leur */ } saveLocal(); render(); }
  else if(act==="byhand"){ live.byHand=true; ui.hover=null; clk=null; saveLocal(); render(); paintDrafter(); }
  else if(act==="bydrafter"){ delete live.byHand; saveLocal(); render(); paintDrafter(); }
  else if(act==="compogo"){ const I=memo("compos",()=>compoIdeas(live.series,live.draft,prep.lineup)), n=I.length; ui.compoK=((ui.compoK||0)+ +b.dataset.k+n)%n; ui.compoId=I[ui.compoK].id; ui.compoSel=null; render(); }
  else if(act==="composel"){ ui.compoSel=ui.compoSel===b.dataset.r?null:b.dataset.r; render(); }
  else if(act==="composet"){ const I=memo("compos",()=>compoIdeas(live.series,live.draft,prep.lineup)), id=I[ui.compoK].id; ui.compoId=id; ui.compoOv={...(ui.compoOv&&ui.compoOv.id===id?ui.compoOv:{}),id,[b.dataset.r]:b.dataset.n}; ui.compoSel=null; render(); }
  else if(act==="choose"){ const n=b.dataset.n, now=Date.now();
    // double-clic : le premier clic redessine la grille, donc on le détecte nous-mêmes (même champion cliqué deux fois en moins de 450 ms)
    if(ui._lastChoose&&ui._lastChoose.n===n&&now-ui._lastChoose.t<450){ ui._lastChoose=null; addChamp(n,b.dataset.r||null); return; }
    ui._lastChoose={n,t:now}; ui.pending={name:n,role:b.dataset.r||null}; patchDraft({board:1,cbar:1,sel:1}); }
  else if(act==="flexi"){ const a=live.draft.actions[+b.dataset.k]; if(a){ lockRole(a,b.dataset.to,live.draft.side); ui.pending={name:b.dataset.a,role:b.dataset.ra}; saveLocal(); render(); } }
  else if(act==="noban"){ const i=curStep(); if(i<0||STEPS[i][0]!=="ban") return; if(STEPS[i][1]===live.draft.side) ui.simPause=false; live.draft.actions[i]={name:"",miss:true}; ui.pending=null; saveLocal(); render(); }
  else if(act==="confirm"){ if(ui.pending) addChamp(ui.pending.name,ui.pending.role); }
  else if(act==="editslot"){ const k=+b.dataset.k; if(!live.draft.actions[k]) return; ui.edit=k; ui.pending=null; render(); }
  else if(act==="missadd"){ const v=$("#misslk").value.split(/[,;]/).map(x=>x.trim()).filter(Boolean), ko=v.filter(x=>!findChamp(x)); v.map(findChamp).filter(Boolean).forEach(c=>{ if(!live.series.locked.includes(c)) live.series.locked.push(c); }); saveLocal(); render(); if(ko.length) flash("Inconnu : "+ko.join(", ")); }
  else if(act==="missok"){ live.missOk=(live.missOk||0)+missingGames(); saveLocal(); render(); }
  else if(act==="canceledit"){ ui.edit=null; ui.pending=null; render(); }
  else if(act==="clearslot"){ live.draft.actions[ui.edit]=null; if(live.draft.manual) delete live.draft.manual[ui.edit]; ui.edit=null; ui.pending=null; saveLocal(); render(); }
  else if(act==="grole"){ const same=gridOpen()&&ui.gridRole===b.dataset.v; ui.gridOpen=!same; ui.gridRole=same?"all":b.dataset.v; patchDraft({grid:1}); }
  else if(act==="viewgame"){ const k=+b.dataset.k; ui.viewGame=k<0?null:k; render(); }
  else if(act==="sim"){ ui.sim=!ui.sim; ui.simPause=false; render(); }
  else if(act==="simmenu"){ ui.simMenu=!ui.simMenu; render(); }
  else if(act==="oppmenu"){ ui.oppMenu=!ui.oppMenu; ui.oppAsk=null; render(); }
  else if(act==="opp"){ pickOpp(b.dataset.v); }
  else if(act==="simlvl"){ simCfg().lvl=b.dataset.v; simSave(); render(); }
  else if(act==="simstyle"){ const c=simCfg(); c.fam=!!b.dataset.v; if(c.fam) c.plan=b.dataset.v; simSave(); render(); }
  else if(act==="simseed"){ simCfg().seed=1+Math.floor(Math.random()*1e6); simSave(); render(); }
  else if(act==="simreplay"){ live.draft.actions=live.draft.actions.map(()=>null); delete live.draft.manual; ui.pending=null; ui.edit=null; ui.simPause=false; saveLocal(); render(); }
  else if(act==="undo"){ ui.simPause=!!ui.sim; let i=curStep(); i=i<0?19:i-1; if(i>=0){ live.draft.actions[i]=null; if(live.draft.manual) delete live.draft.manual[i]; } ui.pending=null; saveLocal(); render(); }
  else if(act==="flex"){ const k=+b.dataset.k, a=live.draft.actions[k]; if(a.flex) lockRole(a,a.role,STEPS[k][1]); else { delete a.lock; a.fm=true; } saveLocal(); render(); }
  else if(act==="nextgame"&&draftComplete(live.draft)&&!live.draft.result){ flash("Indique d'abord Victoire ou Défaite"); const r=$("#view .fres"); if(r) r.scrollIntoView({block:"center"}); return; }
  else if(act==="nextgame"){ if(live.series.games.length+2>5) return; /* une série LoL : 5 games maximum */ const names=live.draft.actions.filter((a,i)=>a&&a.name&&STEPS[i][0]==="pick").map(a=>a.name);
    live.series.locked.push(...names); live.series.games.push({side:live.draft.side,actions:live.draft.actions,result:live.draft.result||null,log:live.draft.log});
    live.draft={side:live.draft.side,actions:Array(20).fill(null)}; ui.edit=null; ui.pending=null; ui.viewGame=null; saveLocal(); flash(names.length+" champions verrouillés"); render(); }
  else if(act==="endseries"){ if(!ui.askEnd||Date.now()-ui.askEnd<600){ if(!ui.askEnd){ ui.askEnd=Date.now(); if(prep.train) flash("Tu es en entraînement contre "+oppName()+" : reclique pour l'enregistrer comme une vraie série"); render(); } return; } ui.askEnd=0; /* double-clic par erreur : ne confirme pas */ delete live.series.sim; /* v4.37 (Bastien) : « Fin de série » = vraie série, même si l'adversaire auto a servi ; seules « Nouvelle série » et le changement de room ignorent les simulations */ const n=live.series.games.length+(live.draft.actions.every(Boolean)?1:0); archiveSeries(true,true); leaveTrain();
    const S0=history.series[0]; if(S0){ S0.id=S0.id||Date.now(); S0.pendingExport={n, at:Date.now()}; }
    // La série voyage avec le lien : le script du PC l'ajoute (avec les stats) à team.json sur GitHub pour toute l'équipe
    let sp=""; try{ const c=JSON.parse(JSON.stringify(S0||{})); delete c.pendingExport; if(c.scouting) delete c.scouting.players;
      sp="&s="+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(c)))).replace(/=+$/,"").replace(/\+/g,"-").replace(/\//g,"_"); }catch(e){}
    ui.viewGame=null; ui.edit=null; ui.pending=null; live={series:{locked:[],games:[]},draft:{side:live.draft.side,actions:Array(20).fill(null)}}; saveLocal(); saveLocal();
    // Fichier « bbj-serie-<id>.json » dans Téléchargements : « Importer les series.bat » (bbj-importer.ps1, lancé à la main) le récupère, retrouve dans l'historique LoL
    // les parties dont les 10 champions correspondent à chaque draft (les autres parties perso sont ignorées) et publie sur GitHub
    try{ const c={id:S0.id,...JSON.parse(JSON.stringify(S0))}; delete c.pendingExport; if(c.scouting) delete c.scouting.players;
      const KEY={}; Object.keys(RIOT_KEY).forEach(k=>KEY[RIOT_KEY[k]]=+k);
      c.games=c.games.filter((g,i,A)=>g.actions.filter((x,k)=>x&&x.name&&STEPS[k][0]==="pick").length>=8&& /* moins de 8 picks : introuvable dans le client, elle bloquerait toute la série */ !A.slice(0,i).some(h=>JSON.stringify(h.actions)===JSON.stringify(g.actions))); c.cids=c.games.map(g=>g.actions.filter((x,i)=>x&&x.name&&STEPS[i][0]==="pick").map(x=>KEY[x.name]||0));
      const bl=new Blob([JSON.stringify({v:1,serie:c})],{type:"application/json"}), a=document.createElement("a");
      a.href=URL.createObjectURL(bl); a.download="bbj-serie-"+c.id+".json"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),5000);
      // v4.36 : lance l'import une seule fois sur le PC (lien bbj-import://, « Installer import Fin de serie.bat »). Sans lien installé, rien ne se passe : « Importer les series » marche toujours à la main
      setTimeout(()=>{ const l=document.createElement("a"); l.href="bbj-import://serie"; document.body.appendChild(l); l.click(); l.remove(); },1500);
      flash("Série enregistrée : l'import se lance sur le PC (sinon « Importer les series » dans le dossier BBJ)"); }
    catch(e){ const a=document.createElement("a"); a.href="bbj-export://run?n="+n+sp; document.body.appendChild(a); a.click(); a.remove(); }
    clearPrep(); flash("Série enregistrée dans Téléchargements · profils adverses retirés"); ui.tab="hist"; render(); }
  else if(act==="hdelno"){ ui.delS=null; render(); }
  else if(act==="hdel"){ const si=+b.dataset.s, se=(history.series||[])[si]; if(!se||se.games.some(g=>g.stats)) return; if(ui.delS!==si){ ui.delS=si; render(); return; } ui.delS=null; history.series.splice(si,1); saveLocal(); flash("Série supprimée de l'historique"); render(); }
  else if(act==="cancelnew"){ ui.confirmNew=false; render(); }
  else if(act==="newseries"){ const has=live.series.games.length||live.draft.actions.some(Boolean); if(has&&!ui.confirmNew){ ui.confirmNew=true; render(); return; } ui.confirmNew=false; archiveSeries(true); ui.viewGame=null; ui.edit=null; ui.pending=null; live={series:{locked:[],games:[]},draft:{side:live.draft.side,actions:Array(20).fill(null)}}; saveLocal(); render(); }
  else if(act==="clearprep"){ if(prep.train) leaveTrain(); else clearPrep(); flash("Préparation remise à zéro"); render(); }
  else if(act==="result"){ const g=ui.viewGame!=null?live.series.games[ui.viewGame]:live.draft; g.result=g.result===b.dataset.v?null:b.dataset.v; saveLocal(); render(); }
  else if(act==="hview"){ ui.hist={s:+b.dataset.s,g:+b.dataset.g}; render(); }
  else if(act==="hclose"){ ui.hist=null; ui.bld=null; render(); }
  else if(act==="hopen"){ const k=+b.dataset.s, o=ui.hopen=ui.hopen||{}; o[k]=!o[k]; render(); }
  else if(act==="hbil"){ const k=+b.dataset.s, o=ui.hbil=ui.hbil||{}; o[k]=!o[k]; render(); }
  else if(act==="hmore"){ const k=+b.dataset.s; ui.hmore=ui.hmore===k?null:k; ui.delS=null; render(); }
  else if(act==="hsim"){ const k=b.dataset.v, dirty=live.series.games.length||live.draft.actions.some(Boolean); ui.tab="draft"; ui.hist=null; if(dirty&&ui.oppAsk!==k) ui.oppMenu=true; pickOpp(k); window.scrollTo(0,0); }
  else if(act==="harch"){ ui.archOpen=!ui.archOpen; ui.hist=null; render(); }
  else if(act==="htype"){ const s=history.series[+b.dataset.s]; const T=["Scrim","Compétition"]; s.type=T[(T.indexOf(s.type||"Scrim")+1)%T.length]; s.ed=1; saveLocal(); render(); }
  else if(act==="goprep"){ ui.tab="prep"; render(); }
  else if(act==="pplayer"){ ui.poolPlayer=b.dataset.p; ui.tierPop=null; render(); }
  else if(act==="tierpop"){ ui.tierPop=b.dataset.c; render(); }
  else if(act==="settier"){ const t=b.dataset.t, c=ui.tierPop, T=cfg.tiers[ui.poolPlayer]=cfg.tiers[ui.poolPlayer]||{};
    if(t==="-") delete T[c]; else if(t!=="x") T[c]=t; ui.tierPop=null; if(t!=="x") saveLocal(); render(); }
  else if(act==="addpool"){ const n=findChamp($("#addpool").value); if(!n) return flash("Champion inconnu"); (cfg.tiers[ui.poolPlayer]=cfg.tiers[ui.poolPlayer]||{})[n]="B"; saveLocal(); render(); }
  else if(act==="applymanual"){ const txt=$("#manual").value, bad=[], pl=parseManual(txt,bad);
    if(bad.length||!pl.length){ ui.manual={txt,err:bad.length?`Pas compris : ${bad.map(x=>x.length>60?x.slice(0,58)+"…":x).join(" · ")}. Rien n'a été changé : corrige, puis Appliquer.`:"Aucune ligne à appliquer : rien n'a été changé."}; render(); return; }
    const old=prepPlayers(prep).map((p,k)=>[p.name,manualLine(p),prep.players[k]]); // une ligne laissée telle quelle garde tout son profil (poste, rang, champions non affichés)
    prep.players=pl.map((p,k)=>{ const o=old.find(x=>x[0]===p.name); return !o?{name:p.name,champs:p.champs}:manualLine({name:p.name,list:p.champs.map(([c,g,wr])=>({c,g,wr}))})===o[1]?o[2]:{...o[2],champs:p.champs}; }); prep.updatedAt=new Date().toLocaleString("fr-FR"); ui.manual=null; saveLocal(); render(); }
  else if(act==="lastprep"){ leaveTrain(); fetch("team.json",{cache:"no-store"}).then(r=>r.json()).then(s=>{ if(!(s.prep&&(s.prep.players||[]).length)) return flash("Aucun adversaire enregistré"); const {opponent,link,players,updatedAt}=s.prep; Object.assign(prep,{opponent,link,players,updatedAt}); saveLocal(); render(); flash("Pour l'enlever : Modifier → Effacer l'adversaire"); }).catch(()=>flash("Chargement impossible")); }
  else if(act==="trainpick"){ ui.trainK=+b.dataset.k; render(); }
  else if(act==="preptrain"){ ui.train=!ui.train; render(); }
  else if(act==="prepedit"){ ui.prepEdit=!ui.prepEdit; render(); }
  else if(act==="prepside"){ ui.prepSide=b.dataset.v; ui.planK=0; ui.planSel=null; render(); }
  else if(act==="prepplan"){ ui.planK=+b.dataset.k; ui.planSel=null; render(); }
  else if(act==="myban") toggleBan(b.dataset.n);
  else if(act==="planopen"){ ui.planOpen=!ui.planOpen; render(); }
  else if(act==="banedit"){ ui.banEdit=!ui.banEdit; render(); }
  else if(act==="scoutmore"){ ui.scMore=!ui.scMore; render(); }
  else if(act==="seengame"){ ui.scout=null; ui.tab="hist"; ui.hist={s:+b.dataset.s,g:+b.dataset.g}; render(); }
  else if(act==="plansel"){ ui.planSel=ui.planSel===b.dataset.r?null:b.dataset.r; render(); }
  else if(act==="planreset"){ ui.planSel=null; setPlan(planSide(),ui.planK||0,null); }
  else if(act==="banmove"){ const L=myBans().slice(), k=+b.dataset.k, j=k+(+b.dataset.d); [L[k],L[j]]=[L[j],L[k]]; prep.myb={k:banKey(),L}; saveLocal(); render(); }
  else if(act==="turnmove") swapTurn(b.dataset.r,b.dataset.t);
  else if(act==="planswap"){ const p=planNow(), L=p.L.slice(); L[ROLES.indexOf(b.dataset.r)]=b.dataset.n; ui.planSel=null; setPlan(p.sd,p.k,{L}); }
  else if(act==="gopools"){ ui.tab="pools"; render(); }
});
document.addEventListener("change",e=>{
  const b=e.target; const act=b.dataset&&b.dataset.act; if(!act) return;
  if(act==="lineup"){ prep.lineup[b.dataset.r]=b.value; saveLocal(); render(); }
  else if(act==="hopp"){ Object.assign(history.series[+b.dataset.s],{opponent:b.value.trim()||"Adversaire",ed:1}); saveLocal(); render(); }
  else if(act==="role"){ lockRole(live.draft.actions[+b.dataset.k],b.value,STEPS[+b.dataset.k][1]); saveLocal(); render(); }
  else if(act==="prole"){ const p=prep.players[+b.dataset.k]; if(p){ p.role=b.value; saveLocal(); render(); } }
  else if(act==="pteam2"){ prep.team=b.value.trim(); saveLocal(); }
  else if(act==="popp"){ prep.opponent=b.value; saveLocal(); }
});
// Grille, à notre pick : survol d'un champion = « pourquoi (pas) ? » — son score, son rang parmi les suggestions du rôle, ses arguments et l'alerte qui le freine
function whyNotHtml(n){ const ti=targetIndex(); if(ti<0||STEPS[ti][0]!=="pick"||STEPS[ti][1]!==live.draft.side) return null;
  const R=memo("picks",()=>recommendPicks(cfg,live.series,live.draft,prep.lineup,24)), open=Object.keys(R); if(!open.length||!CHAMPS[n]) return null;
  const roles=(ui.gridRole!=="all"?[ui.gridRole]:CHAMPS[n].roles).filter(r=>open.includes(r)); if(!roles.length) return `<b>${esc(n)}</b><div class="kwho">Aucun rôle encore libre pour lui</div>`;
  const ctx=pickContext(live.draft,prep.lineup,live.series); ctx.cfg=cfg;
  const best=roles.map(r=>{ try{ return scorePick(cfg,n,r,ctx); }catch(e){ return null; } }).filter(Boolean).sort((a,b)=>b.score-a.score)[0]; if(!best) return null;
  const L=R[best.role].list, rank=L.filter(y=>y.score>best.score).length+1, inPool=poolOf(cfg,prep.lineup[best.role],best.role).includes(n);
  return `<b>${esc(n)}</b> <span class="sc">${best.score} · ${best.verdict}</span><div class="kwho">${ROLE_NAMES[best.role]} · ${rank<=L.length?`n°${rank} des suggestions`:`derrière les ${L.length} suggestions`}${inPool?"":" · hors de son pool"}</div>${pickTip(best)}`; }
// Survol d'un pick adverse : seulement son duel contre notre pick du même poste ; rien tant qu'il n'est pas pris (Bastien, 26/12)
function enemyPickHtml(k){ const d=live.draft, a=d.actions[k]; if(!a||!a.name||STEPS[k][0]!=="pick"||STEPS[k][1]===d.side) return null;
  const I=ctrIndex(cfg), role=a.role||(CHAMPS[a.name]?CHAMPS[a.name].roles[0]:null), ours=teamPicks(d,d.side), L=[];
  const lan=ours.find(o=>o.role===role); if(lan){ const w=laneWR(I,a.name,lan.name,role); if(w!=null) L.push(`vs ${lan.name} : ${String(Math.round(w*10)/10).replace(".",",")} % pour ${a.name}`); else L.push(`vs ${lan.name} : trop peu de games`); }
  else return null;
  return `<b>${esc(a.name)}</b>${role?` <span class="sc">${ROLE_NAMES[role]}</span>`:""}<ul class="kargs">${L.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`; }
// Glisser-déposer dans la Préparation : échanger deux bans, ou deux picks du plan
let _drag=null; document.addEventListener("dragstart",e=>{ const d=e.target.closest&&e.target.closest("[data-drag]"); _drag=d?d.dataset.drag.split("|"):null; $("#tip").classList.remove("on"); });
document.addEventListener("dragover",e=>{ const d=e.target.closest&&e.target.closest("[data-drag]"); if(_drag&&d&&d.dataset.drag.startsWith(_drag[0]+"|")) e.preventDefault(); });
document.addEventListener("drop",e=>{ const d=e.target.closest&&e.target.closest("[data-drag]"); if(!_drag||!d) return; const [t,a]=_drag, [u,b]=d.dataset.drag.split("|"); _drag=null; if(t!==u||a===b) return; e.preventDefault();
  if(t==="turn") swapTurn(a,b); else { const L=myBans().slice(), i=L.indexOf(a), j=L.indexOf(b); [L[i],L[j]]=[b,a]; prep.myb={k:banKey(),L}; saveLocal(); render(); } });
document.addEventListener("mouseover",e=>{ const b=e.target.closest("[data-f]"); if(!b) return; const h=ficheHtml(b.dataset.f); if(!h) return; const tip=$("#tip"), r=b.getBoundingClientRect(); tip.innerHTML=h; tip.classList.add("on"); const w=tip.offsetWidth, H=tip.offsetHeight, below=r.bottom+6+H<=innerHeight; tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+"px"; tip.style.top=(below?r.bottom+6:Math.max(4,r.top-6-H))+scrollY+"px"; });
document.addEventListener("mouseover",e=>{ const b=e.target.closest(".pkb"); if(!b||!b.dataset.k) return; const tip=$("#tip"), h=enemyPickHtml(+b.dataset.k); if(!h){ tip.classList.remove("on"); return; } tip.innerHTML=h; const r=b.getBoundingClientRect(); tip.classList.add("on"); const w=tip.offsetWidth; tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right+8))+"px"; tip.style.top=(r.top+scrollY)+"px"; });
let _gcT=null;
document.addEventListener("mouseover",e=>{ const g=e.target.closest(".gc"); if(g&&!g.disabled){ clearTimeout(_gcT); _gcT=setTimeout(()=>{ const h=whyNotHtml(g.dataset.n), tip=$("#tip"); if(!h||!g.isConnected) return; tip.innerHTML=h; const r=g.getBoundingClientRect(); tip.classList.add("on"); const w=tip.offsetWidth; tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+"px"; tip.style.top=(r.bottom+6+scrollY)+"px"; },180); return; } clearTimeout(_gcT); });
document.addEventListener("mouseover",e=>{ const b=e.target.closest(".bub"); const tip=$("#tip"); if(!b){ if(e.target.closest(".gc")||e.target.closest(".pkb")||e.target.closest("[data-f]")) return; if(!e.target.closest("#tip")) tip.classList.remove("on"); return; }
  const x=lastRecs[b.dataset.h]; if(!x) return; tip.innerHTML=tipHtml(x); const r=b.getBoundingClientRect();
  tip.classList.add("on"); const w=tip.offsetWidth; tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+"px"; tip.style.top=(r.bottom+6+scrollY)+"px"; });
// Recherche : on masque/affiche les champions déjà présents dans la grille (aucun recalcul, instantané)
document.addEventListener("input",e=>{ if(e.target.id==="gq"){ ui.gridQ=e.target.value; const gb=$("#view .gridbox"); if(gb) gb.classList.toggle("open",gridOpen()); const cg=$("#view .cgrid"); if(!cg) return patchDraft({grid:1}); const q=normName(ui.gridQ);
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
// Au démarrage, on charge team.json publié avec le site (tiers, préparation, historique) s'il est plus récent que celui du navigateur
// Préparation d'une série déjà jouée (sa série, avec le même op.gg, est dans l'historique avec les stats) : on ne la recharge plus
function prepDone(sp,hist){ if(!sp||!(sp.players||[]).length) return true; const L=String(sp.link||""), O=String(sp.opponent||"");
  return ((hist&&hist.series)||[]).some(se=>(se.games||[]).some(g=>g.stats)&&((L&&se.scouting&&se.scouting.link===L)||(O&&se.opponent===O))); }
// Historique publié + nos séries récentes pas encore importées (14 jours) : une publication ne les efface plus
function mergeHistory(pub){ const H=Object.assign({series:[]},pub), sig=s=>JSON.stringify((s.games||[]).map(g=>(g.actions||[]).map(a=>a&&a.name))), known=new Set(H.series.map(sig)), ids=new Set(H.series.map(s=>s.id).filter(Boolean)), lim=new Date(Date.now()-14*864e5).toISOString().slice(0,10);
  const mine=(history.series||[]).filter(s=>!(s.games||[]).some(g=>g.stats)&&_dmy(s.date)>=lim&&!ids.has(s.id)&&!known.has(sig(s))); // Nom et type corrigés à la main dans ce navigateur : la publication ne les annule plus
  const edits=(history.series||[]).filter(s=>s.ed), series=H.series.map(p=>{ const m=edits.find(s=>s.id&&p.id?s.id===p.id:s.date===p.date&&sig(s)===sig(p)); return m?{...p,opponent:m.opponent,type:m.type,ed:1}:p; });
  return {...H,series:mine.concat(series)}; }
async function initSnapshot(){
  try{ const r=await fetch("team.json",{cache:"no-store"}); if(!r.ok) return; const s=await r.json(); if(!s||!s.at) return; PUB=s.prep||null;
    let seen=0; try{ seen=+localStorage.getItem(LS+"-snap")||0; }catch(e){}
    // Profils adverses perdus en local (série remise à zéro, nouveau navigateur…) : on recharge la préparation publiée, sans toucher au reste
    if(s.at<=seen){ if(!prep.train&&!(prep.players||[]).length&&s.prep&&!prepDone(s.prep,s.history)){ prep=Object.assign({opponent:"",link:"",players:[],lineup:{...DEF_LINEUP}},prep,{opponent:s.prep.opponent||prep.opponent,link:s.prep.link||"",players:s.prep.players,updatedAt:s.prep.updatedAt||""}); fixNames(); saveLocal(); render(); flash("Profils adverses rechargés"); } return; }
    if(s.config) cfg=migrate(Object.assign(defaultConfig(),s.config)); if(s.prep) prep=Object.assign({opponent:"",link:"",players:[],lineup:{...DEF_LINEUP}},prepDone(s.prep,s.history)?{lineup:s.prep.lineup||prep.lineup}:s.prep); if(s.history) history=mergeHistory(s.history); fixNames();
    try{ localStorage.setItem(LS+"-snap",String(s.at)); }catch(e){}
    syncNote="Données de l'équipe du "+new Date(s.at).toLocaleDateString("fr-FR"); saveLocal(); render(); renderSync();
  }catch(e){}
}
if(new URLSearchParams(location.search).get("embed")) document.body.classList.add("embed");
// Stats envoyées par le script « Fin de série » du PC (lien #import=...) : rattachées à la série archivée qui les attend
const bbjBC=("BroadcastChannel" in window)?new BroadcastChannel("bbj-outil"):null;
if(bbjBC) bbjBC.onmessage=e=>{ const m=e.data; if(window.__bbjYield) return; if(m==="reload"){ loadLocal(); render(); flash("Stats de la série importées"); return; }
  const age=drafterAge();
  if(m&&m.type==="bbj-open"){ if(age==null||age>=5) retireWindow(false); return; } // celle qui reçoit Drafter garde la main
  if(m&&m.type==="bbj-active"&&age==null){ if(window.name!=="bbj_outil"||Date.now()-WIN_START>10000) retireWindow(true); return; } // ouverte par le favori : Drafter arrive dans la seconde
  if(m&&m.type==="bbj-active"&&m.id!==WIN_ID&&drafterLast){ const mine=live.drafterGame||0; if(m.game>mine||(m.game===mine&&m.start>WIN_START)) yieldWindow(); } };
function importFromHash(){ const m=location.hash.match(/^#import=([\w-]+)/); if(!m) return;
  window.history.replaceState(null,"",location.pathname+location.search);
  let data; try{ const b=m[1].replace(/-/g,"+").replace(/_/g,"/"), bin=atob(b+"===".slice((b.length+3)%4)); data=JSON.parse(new TextDecoder().decode(Uint8Array.from(bin,c=>c.charCodeAt(0)))); }catch(e){ flash("Import illisible"); return; }
  const G=(data.games||[]).slice().sort((a,b)=>a.at-b.at); if(!G.length) return;
  const S=realSeries(); let s=S.find(x=>x.pendingExport)||S.find(x=>x.games.length===G.length&&!x.games.some(g=>g.stats))||S[0]; if(!s) return;
  const games=s.games, off=Math.max(0,G.length-games.length), list=G.slice(off);
  games.forEach((g,i)=>{ const x=list[i]; if(!x) return; g.stats={gameId:x.gameId,min:x.min,us:x.us,them:x.them,objUs:x.objUs,objThem:x.objThem}; if(!g.result&&x.win!=null) g.result=x.win?"W":"L"; });
  delete s.pendingExport; saveLocal(); saveNow(); if(bbjBC) bbjBC.postMessage("reload");
  ui.tab="hist"; flash(`Stats de ${Math.min(list.length,games.length)} games ajoutées à la série vs ${s.opponent}`); render(); }
loadLocal(); ui.tuto=false; if(bbjBC&&!/^#import=/.test(location.hash)) bbjBC.postMessage({type:"bbj-open"}); render(); initSnapshot(); setTimeout(importFromHash,300); loadArchive().then(()=>setTimeout(rvWarm,2000));
