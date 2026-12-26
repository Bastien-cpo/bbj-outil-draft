"""Tests d'affichage (Playwright + Chrome) : à lancer depuis la racine du dépôt.
Sert index.html en local, joue des drafts complètes côté bleu et rouge, ouvre chaque fiche adverse
à chaque étape et vérifie : pas d'erreur JS, pas de texte « undefined/NaN », aucun champion indisponible dans une fiche, pas de débordement. Vérifie aussi le favori Drafter de bout en bout."""
import asyncio, json, sys, threading, http.server, socketserver, os, functools
from playwright.async_api import async_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PORT=8799
SEQ=["Ahri","Kassadin","Jhin","Viktor","Olaf","Corki","Jarvan IV","Diana","Graves","Ornn","Tristana","Ambessa","Rell","Lulu","Nautilus","Milio","Thresh","Leona","Orianna","Galio"]
ROLE={6:"J",7:"J",8:"A",9:"T",10:"A",11:"T",16:"S",17:"S",18:"M",19:"M"}
def browser(): # CHROME = chemin d'un navigateur ; sinon Edge sous Windows, Chrome ailleurs
  c=os.environ.get("CHROME") or (None if sys.platform=="win32" else "/usr/bin/google-chrome")
  return {"args":["--no-sandbox"],**({"executable_path":c} if c else {"channel":"msedge"})}
def serve():
  class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
  h=functools.partial(Q,directory=ROOT)
  socketserver.TCPServer.allow_reuse_address=True
  with socketserver.TCPServer(("",PORT),h) as s: s.serve_forever()
async def run():
  errs=[]
  async with async_playwright() as p:
    b=await p.chromium.launch(**browser())
    for side in "BR":
      for W in (1280,390):
        pg=await b.new_page(viewport={'width':W,'height':900})
        pg.on('pageerror',lambda e,s=side,w=W:errs.append(f'{s}{w} pageerror {e}'))
        await pg.goto(f'http://localhost:{PORT}/index.html'); await pg.wait_for_timeout(1200)
        await pg.evaluate(f"localStorage.clear();live.series={{locked:[],games:[]}};live.draft={{side:'{side}',actions:Array(20).fill(null)}};live.sideManual=curGameNo();ui.tab='draft';render()")
        for i in range(21):
          txt=await pg.evaluate("document.querySelector('#view').innerText")
          for bad in ['undefined','NaN','[object']:
            if bad in txt: errs.append(f'{side}{W} étape {i}: "{bad}" affiché')
          ov=await pg.evaluate("document.documentElement.scrollWidth>document.documentElement.clientWidth+2")
          if ov: errs.append(f'{side}{W} étape {i}: débordement horizontal')
          # v4.29 : un style de la v4.27 sortait « BBJ » du titre. Aucun texte hors de son cadre ni posé sur un autre
          out=await pg.evaluate("""(()=>{const bad=new Set(), T=[];const w=document.createTreeWalker(document.querySelector('#view'),NodeFilter.SHOW_TEXT);while(w.nextNode()){const n=w.currentNode,e=n.parentElement;if(!n.textContent.trim()||e.closest('option,select,svg')||!e.checkVisibility())continue;const g=document.createRange();g.selectNodeContents(n);const r=g.getBoundingClientRect();if(!r.width)continue;
            const c=e.closest('.turn,.flane,.pk,.kpro'); if(c){const b=c.getBoundingClientRect();if(r.right<b.left||r.left>b.right||r.bottom<b.top||r.top>b.bottom)bad.add('hors cadre : '+n.textContent.trim());} if(r.right<0||r.left>innerWidth)bad.add('hors écran : '+n.textContent.trim()); if(e.closest('.turn,.flane,.kpro,.kidea'))T.push([r,n.textContent.trim()]);}
            T.forEach(([a,x],i)=>T.slice(i+1).forEach(([b,y])=>{if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>4)bad.add('superposés : '+x+' / '+y)}));return [...bad].slice(0,4)})()""")
          if out: errs.append(f'{side}{W} étape {i}: {out}')
          if W==1280:
            for r in "TJMAS":
              res=await pg.evaluate(f"""(()=>{{ ui.scout='{r}'; render(); const m=document.querySelector('.scbox'); if(!m) return null;
                const un=unavailable(live.series,live.draft); const names=[...m.querySelectorAll('[data-c]')].map(e=>e.dataset.c);
                const atRole=live.draft.actions.filter((a,k)=>a&&a.name&&STEPS[k][0]==='pick'&&a.role==='{r}').map(a=>a.name); const bad=names.filter(n=>un.has(n)&&!atRole.includes(n)); const me=(m.querySelector('.schead b')||{{}}).innerText||''; if(me&&m.innerText.includes('et '+me+' aussi')) bad.push('flex avec lui-même'); ui.scout=null; render(); return bad.length?bad:null; }})()""")
              if res: errs.append(f'{side} étape {i} fiche {r}: indisponibles affichés {res}')
          if i==20:
            if await pg.evaluate("[...document.querySelectorAll('.final>*')].some(e=>e.scrollHeight>e.clientHeight+3)||document.querySelectorAll('.fph').length!==3"): errs.append(f'{side}{W} fin de draft : bloc rogné ou tableau des phases incomplet')
            break
          # v3.30 : nos scores restent affichés à chaque étape, la liste complète reste repliée
          if not (side=='B' and i==19) and await pg.evaluate("!document.querySelector('.sugg .bub .sc')||!!document.querySelector('.gridbox.open')"): errs.append(f'{side}{W} étape {i}: scores absents ou liste ouverte')
          # v4.2 : Confirmer visible à l'écran, au-dessus de nos prochains picks, même avec la liste complète ouverte
          if W==1280:
            for op in ('false','true'):
              if not await pg.evaluate(f"(()=>{{ui.gridOpen={op};render();const c=document.querySelector('[data-act=confirm]').getBoundingClientRect(),p=[...document.querySelectorAll('.sugg .rrow:not(.duo) .bub[data-r],.sugg .waitl')][0];return c.bottom<=innerHeight&&(!p||c.bottom<=p.getBoundingClientRect().top+1)}})()"): errs.append(f'{side}{W} étape {i}: Confirmer mal placé (liste {op})')
            await pg.evaluate("ui.gridOpen=false;render()")
          a={'name':SEQ[i]}
          if i in ROLE: a.update(role=ROLE[i],flex=False)
          await pg.evaluate(f"live.draft.actions[{i}]={json.dumps(a)};render()")
        await pg.close()
    errs+=await attente(b)
    errs+=await preparation(b)
    errs+=await drafter(b)
    errs+=await jour(b)
    errs+=await barres(b)
    errs+=await historique(b)
    await b.close()
  return errs
# v4.32 : traits alignés, options de l'adversaire auto, joueurs dans la Préparation, double-clic, tuto
async def barres(b):
  E=[]
  for W in (1908,1280,390):
    pg=await b.new_page(viewport={'width':W,'height':900}); pg.on('pageerror',lambda e,w=W:E.append(f'barres {w} pageerror {e}'))
    await pg.goto(f'http://localhost:{PORT}/index.html'); await pg.wait_for_timeout(900)
    await pg.evaluate("live.series={locked:[],games:[]};live.draft={side:'B',actions:Array(20).fill(null)};live.sideManual=curGameNo();ui.sim=false;render()")
    if await pg.evaluate("document.querySelector('.confirm').getBoundingClientRect().right>document.querySelector('.cbar').getBoundingClientRect().right"): E.append(f'barres {W} : Confirmer coupé')
    if W>390:
      r=await pg.evaluate("[document.querySelector('.turn').getBoundingClientRect().bottom-2,...[...document.querySelectorAll('.col')].map(e=>e.getBoundingClientRect().top)]")
      if max(r)-min(r)>1: E.append(f'barres {W} : traits pas alignés {r}')
    await pg.click('.gear'); await pg.click('[data-act=simstyle][data-v=K]'); await pg.click('[data-act=simlvl][data-v=f]')
    if not await pg.evaluate("simCfg().fam&&simCfg().plan==='K'&&simCfg().lvl==='f'"): E.append(f'barres {W} : options sans effet')
    x=await pg.evaluate("(()=>{const r=document.querySelector('.simset').getBoundingClientRect();return r.left<0||r.right>innerWidth})()")
    if x: E.append(f'barres {W} : menu hors écran')
    await pg.click('[data-act=simstyle][data-v=""]'); await pg.click('h1')
    if await pg.locator('.simset').count() or await pg.evaluate("simCfg().fam"): E.append(f'barres {W} : menu resté ouvert')
    # Entraînement : la vraie préparation revient telle quelle et rien n'entre dans l'historique
    if not await pg.evaluate("(()=>{const h=history.series.length,av=JSON.stringify(prep),t=trainList()[0];if(!t)return false;pickOpp(trainKey(t));const ok=!!prep.train&&prep.players.length===5;pickOpp('real');const r=ok&&JSON.stringify(prep)===av&&history.series.length===h;live.sideManual=curGameNo();render();return r})()"): E.append(f'barres {W} : entraînement')
    await pg.locator('.sugg .bub').first.dblclick(); await pg.wait_for_timeout(150)
    if not await pg.evaluate("!!live.draft.actions[0]"): E.append(f'barres {W} : double-clic sans effet')
    await pg.click('[data-act=undo]')
    if await pg.evaluate("!!live.draft.actions[0]"): E.append(f'barres {W} : retour sans effet')
    await pg.click('[data-tab=prep]'); await pg.select_option('.pteam [data-r=T]','Yeyozz'); await pg.click('[data-tab=draft]')
    if await pg.locator('.subp button').count()!=1: E.append(f'barres {W} : remplaçant pas signalé')
    await pg.click('[data-act=tuto]')
    for k in range(6):
      await pg.click(f'[data-act=tutotab][data-k="{k}"]'); t=await pg.inner_text('.ttm section')
      if len(t)<120 or 'undefined' in t: E.append(f'barres {W} : tuto page {k} cassée')
      if await pg.evaluate("(()=>{const s=document.querySelector('.ttm section');return s.scrollWidth>s.clientWidth+2})()"): E.append(f'barres {W} : tuto page {k} déborde')
    await pg.click('.ttx')
    if await pg.locator('.ttm').count(): E.append(f'barres {W} : tuto reste ouvert')
    await pg.close()
  return E
# Historique : l'onglet, un filtre, chaque type de game ouverte, le contrôle de l'outil
async def historique(b):
  E=[]
  for W in (1536,1280,390):
    pg=await b.new_page(viewport={'width':W,'height':864}); pg.on('pageerror',lambda e,w=W:E.append(f'historique {w} pageerror {e}'))
    await pg.goto(f'http://localhost:{PORT}/index.html'); await pg.wait_for_timeout(1200)
    for nom,js in (('onglet',"ui.tab='hist';render()"),('ligne',"document.querySelector('.hmini').click()"),('tout',"ui.toolChk=true;ui.archOpen=true;ui.hbil={0:true,1:true,2:true,3:true};ui.hmore=0;render()"),('game',"document.querySelector('button.hrw').click()"),('archive',"ui.hist={s:histAll().length-1,g:0};render()")):
      await pg.evaluate(js); await pg.wait_for_timeout(200); txt=await pg.evaluate("document.querySelector('#view').innerText")
      if any(x in txt for x in ('undefined','NaN','[object')): E.append(f'historique {W} {nom} : texte cassé')
      if len(txt)<200: E.append(f'historique {W} {nom} : vide')
      if await pg.evaluate("document.documentElement.scrollWidth>innerWidth+2"): E.append(f'historique {W} {nom} : débordement')
    await pg.evaluate("ui.hist=null;ui.tab='hist';live={series:{locked:[],games:[]},draft:{side:'B',actions:Array(20).fill(null)}};render()"); await pg.locator('[data-act=hsim]').first.click(); await pg.wait_for_timeout(300)
    if not await pg.evaluate("ui.tab==='draft'&&!!prep.train&&prep.players.length===5"): E.append(f'historique {W} : simulation en panne')
    await pg.close()
  return E
# Préparation : un écran sans défiler sur 1536x864, pas de débordement ailleurs, fiche et compo qui s'ouvrent, page sans adversaire
async def preparation(b):
  E=[]; T=json.load(open(os.path.join(ROOT,'team.json'),encoding='utf8')).get('prep') or {}
  if not T.get('players'): T={'opponent':'Test','players':[{'name':r+'#1','role':r,'champs':[[c,90,55,3],[d,30,48,2]]} for r,c,d in (('T','Sett','Garen'),('J','Vi','Diana'),('M','Ahri','Zed'),('A','Jinx','Jhin'),('S','Nautilus','Bard'))]}
  for W,H in ((1536,864),(1280,720),(900,1000),(390,844)):
    pg=await b.new_page(viewport={'width':W,'height':H}); pg.on('pageerror',lambda e,w=W:E.append(f'préparation {w} pageerror {e}'))
    await pg.goto(f'http://localhost:{PORT}/index.html'); await pg.wait_for_timeout(700)
    await pg.evaluate("p=>{live.series={locked:['Sett','Jinx'],games:[]};prep=Object.assign(prep,{players:[]});ui.tab='prep';render();prep=Object.assign(prep,p);render()}",T)
    if await pg.evaluate("document.documentElement.scrollWidth>innerWidth+2"): E.append(f'préparation {W} : débordement horizontal')
    if W>=1536 and await pg.evaluate("document.documentElement.scrollHeight>innerHeight+2"): E.append(f'préparation {W} : ne tient pas sur un écran')
    txt=await pg.inner_text('#view')
    if W==1536:
      await pg.evaluate("clearPrep();render()"); await pg.click('[data-act=lastprep]'); await pg.wait_for_timeout(400)
      if not await pg.locator('.pch1').count(): E.append('préparation : dernier adversaire non rechargé')
    if any(x in txt for x in ('undefined','NaN','[object')): E.append(f'préparation {W} : texte cassé')
    await pg.locator('.pch1').first.click(); ok=await pg.locator('.scbox').is_visible(); await pg.keyboard.press('Escape')
    await pg.click('[data-act=planopen]'); await pg.click('.poth'); ok=ok and await pg.locator('.pplc').count()==5
    await pg.click('[data-act=preptrain]'); await pg.click('[data-act=trainpick][data-k="1"]')
    if 'Zeri' not in await pg.inner_text('#view') or await pg.locator('.pplc').count()!=10 or await pg.evaluate("document.documentElement.scrollWidth>innerWidth+2"): E.append(f'préparation {W} : compo à travailler en panne')
    await pg.click('[data-act=preptrain]')
    # Atelier : 3 bans au clic, jamais 4, la fiche au survol, un pick du plan qu'on change puis qu'on annule
    for k in range(3): await pg.locator('.bcp').first.click()
    n=await pg.locator('.bslot.on').count(); await pg.locator('.prow:not(.isb) .pcc').first.click()
    if n!=3 or await pg.locator('.bslot.on').count()!=3: E.append(f'préparation {W} : choix des bans en panne')
    if await pg.locator('.bdos').count(): E.append(f'préparation {W} : dossiers encore ouverts après 3 bans')
    await pg.click('[data-act=banedit]')
    if await pg.locator('.bdos').count()!=3: E.append(f'préparation {W} : modifier les bans en panne')
    await pg.click('[data-act=banedit]')
    b2=await pg.locator('.bslot.on b').nth(1).inner_text(); await pg.locator('.bslot.on').nth(1).locator('[data-d="-1"]').click()
    if await pg.locator('.bslot.on b').first.inner_text()!=b2: E.append(f'préparation {W} : ordre des bans en panne')
    p1=await pg.locator('.ppi b').first.inner_text(); await pg.locator('.pmv button').first.click()
    if await pg.locator('.ppi b').first.inner_text()==p1: E.append(f'préparation {W} : ordre des picks en panne')
    await pg.click('[data-act=planreset]')
    seq=await pg.locator('.ppi b').all_inner_texts()
    for k in range(4): # le 1er pick avance d'une place à la fois jusqu'au dernier
      await pg.locator('.pplc').nth(k).locator('.pmv button').last.click(); got=await pg.locator('.ppi b').all_inner_texts()
      if got!=seq[1:k+2]+[seq[0]]+seq[k+2:]: E.append(f'préparation {W} : flèche {k+1} saute une place')
    await pg.click('[data-act=planreset]')
    if await pg.evaluate("[...document.querySelectorAll('.bslot.on')].some(e=>e.scrollHeight>e.clientHeight+1)"): E.append(f'préparation {W} : texte hors du cadre des bans')
    if await pg.locator('.ppi b').first.inner_text()!=p1: E.append(f'préparation {W} : ordre proposé non retrouvé')
    await pg.keyboard.press('Escape'); await pg.locator('.pcc').nth(1).evaluate("e=>e.scrollIntoView({block:'center'})"); await pg.locator('.pcc').nth(1).hover(); await pg.wait_for_timeout(60)
    if not await pg.locator('#tip .fch').is_visible(): E.append(f'préparation {W} : fiche au survol absente')
    a=await pg.locator('.ppi b').first.inner_text(); await pg.locator('.ppi').first.click(); await pg.locator('.palts button').first.click()
    if await pg.locator('[data-act=planreset]').count()!=1: E.append(f'préparation {W} : pick du plan non changé')
    else: await pg.click('[data-act=planreset]')
    if await pg.locator('.ppi b').first.inner_text()!=a: E.append(f'préparation {W} : retour à la proposition en panne')
    await pg.click('[data-act=prepside][data-v=R]'); await pg.click('[data-act=prepedit]')
    if not ok or not await pg.locator('[data-act=popp]').is_visible() or await pg.locator('.scbox').count(): E.append(f'préparation {W} : fiche, autre plan ou réglages en panne')
    await pg.close()
  return E
# Tour adverse : un clic sur nos suggestions note le champion pour eux sans imposer notre rôle ; la recherche ouvre la liste, le pick la referme
async def attente(b):
  E=[]; pg=await b.new_page(viewport={'width':1536,'height':864}); await pg.goto(f'http://localhost:{PORT}/index.html'); await pg.wait_for_timeout(800)
  await pg.evaluate("live.series={locked:[],games:[]};live.draft={side:'B',actions:Array(20).fill(null)};live.sideManual=curGameNo();['Zed','Fizz','Teemo','Yuumi','Shaco','Zoe'].forEach((n,i)=>live.draft.actions[i]={name:n});live.draft.actions[6]={name:'Vi',role:'J'};render()")
  n=await pg.locator('.sugg .bub').first.get_attribute('data-n'); await pg.locator('.sugg .bub').first.click()
  if await pg.evaluate("ui.pending.role!==null"): E.append('attente : notre rôle imposé à un pick adverse')
  await pg.click('[data-act=confirm]')
  if await pg.evaluate("live.draft.actions[7].name")!=n: E.append('attente : clic sur une suggestion non pris')
  await pg.fill('#gq','garen')
  if not await pg.locator('.gc[data-n=Garen]').is_visible(): E.append('recherche : la liste ne s\'ouvre pas')
  await pg.press('#gq','Enter'); await pg.keyboard.press('Enter')
  if await pg.evaluate("(live.draft.actions[8]||{}).name!=='Garen'||!!document.querySelector('.gridbox.open')"): E.append('recherche : pick au clavier ou fermeture en panne')
  await pg.close(); return E
# Jour de match (audit du 26/12) : une panne trouvée = une vérification ici
async def jour(b):
  U=f'http://localhost:{PORT}/index.html'; E=[]
  MSG="void(envoi=(g,bp,x={})=>window.postMessage({type:'bbj-drafter',state:{v:3,ok:true,game:g,url:'https://drafter.lol/draft/jour',blue:'Équipe X',red:'Les Rouges',bb:['Ahri','Vi','Zed',null,null],rb:['Corki','Jax','Lux',null,null],bp:[...bp,...Array(5-bp.length).fill(null)],rp:Array(5).fill(null),...x}},'*'))"
  async def ouvre(cx):
    pg=await cx.new_page(); pg.on('pageerror',lambda e:E.append(f'jour de match : pageerror {e}')); await pg.goto(U); await pg.wait_for_timeout(1000); await pg.evaluate(MSG); return pg
  async def ok(pg,label,js):
    if not await pg.evaluate(js): E.append('jour de match : '+label)
  # Nom inconnu : le clic sur le côté marche pendant que Drafter est relié
  cx=await b.new_context(viewport={'width':1536,'height':864}); pg=await ouvre(cx)
  await pg.evaluate("envoi(1,['Garen'])"); await pg.wait_for_timeout(200); await pg.click('.sidepick .sbR'); await pg.evaluate("envoi(1,['Garen'])"); await pg.wait_for_timeout(200)
  await ok(pg,"clic Rouge refusé ou oublié avec Drafter relié","live.draft.side==='R'&&sideOk()&&!document.querySelector('.sidepick')")
  await pg.click('.seg [data-v=B]'); await pg.evaluate("envoi(1,['Garen'])"); await pg.wait_for_timeout(200); await ok(pg,"changer d'avis sur le côté","live.draft.side==='B'")
  # Drafter ne répond plus : « Passer en manuel », Drafter n'écrase plus rien, puis « Reprendre Drafter »
  await pg.evaluate("drafterLast=Date.now()-9000;paintDrafter()"); await pg.click('#drlost [data-act=byhand]'); await pg.evaluate("addChamp('Ornn');envoi(1,['Garen'])"); await pg.wait_for_timeout(200)
  await ok(pg,"passer en manuel : saisie refusée ou écrasée","live.draft.actions.some(a=>a&&a.name==='Ornn')&&!drafterLinked()"); await pg.evaluate("paintDrafter()"); await pg.click('#drlost [data-act=bydrafter]'); await pg.evaluate("envoi(1,['Garen'])"); await pg.wait_for_timeout(200)
  await ok(pg,"Reprendre Drafter","drafterLinked()&&!live.draft.actions.some(a=>a&&a.name==='Ornn')")
  await pg.evaluate("drafterOk=false;drafterOkAt=Date.now()-9000;paintDrafter()"); await ok(pg,"draft illisible : pas de bouton « Passer en manuel »","!!document.querySelector('#drlost [data-act=byhand]')&&/illisible/.test(document.querySelector('#drlost').innerText)")
  # Fin de draft reliée : pas de « Partie suivante ». Fin de série : un seul clic (ou un double-clic) n'efface rien, le 2e confirme
  await pg.evaluate("drafterOk=true;paintDrafter();window.__dl=0;URL.createObjectURL=()=>{__dl++;return 'about:blank#'};HTMLAnchorElement.prototype.click=()=>{};const S=%s,R=%s;live.draft.actions=S.map((n,i)=>R[i]?{name:n,role:R[i],flex:false}:{name:n});prep.players=[{name:'A#1',champs:[['Garen',20,50]]}];render()"%(json.dumps(SEQ),json.dumps(ROLE)))
  await ok(pg,"« Partie suivante » visible alors que Drafter est relié","!document.querySelector('[data-act=nextgame]')&&!!document.querySelector('[data-act=endseries]')")
  await pg.dblclick('[data-act=endseries]'); await ok(pg,"Fin de série : un double-clic a tout effacé","live.draft.actions.every(Boolean)&&prep.players.length===1&&!__dl&&/Reclique/.test(document.querySelector('[data-act=endseries]').innerText)")
  await pg.click('[data-act=result][data-v=W]'); await ok(pg,"Fin de série : un autre clic n'annule pas","document.querySelector('[data-act=endseries]').innerText==='Fin de série'")
  await pg.click('[data-act=endseries]'); await pg.wait_for_timeout(700); await pg.click('[data-act=endseries]'); await ok(pg,"Fin de série : le 2e clic ne confirme pas","__dl===1&&history.series[0].games.length===1&&history.series[0].games[0].result==='W'&&!live.draft.actions.some(Boolean)"); await cx.close()
  # Deux fenêtres : l'ancienne prévient et n'enregistre plus ; celle qui reçoit Drafter garde la main
  cx=await b.new_context(viewport={'width':1536,'height':864}); p1=await ouvre(cx); p2=await ouvre(cx); await p2.evaluate("live.sideManual=curGameNo();addChamp('Ornn');saveNow()"); await p1.evaluate("live.draft.actions=Array(20).fill(null);render();saveNow()")
  await ok(p1,"ancienne fenêtre sans avertissement","/autre fenêtre/.test(document.body.innerText)"); await ok(p2,"ancienne fenêtre : elle a effacé la draft","JSON.parse(localStorage.getItem(LS)).live.draft.actions[0].name==='Ornn'")
  await p1.click('text=Reprendre ici'); await p1.wait_for_timeout(900); await ok(p1,"« Reprendre ici » ne retrouve pas la draft","live.draft.actions[0].name==='Ornn'"); await ok(p2,"deux fenêtres actives après « Reprendre ici »","!!window.__bbjYield")
  await p1.evaluate(MSG); await p1.evaluate("envoi(1,['Garen']);setInterval(()=>envoi(1,['Garen']),300)"); await p1.wait_for_timeout(300); p3=await ouvre(cx); await p3.wait_for_timeout(1200); await ok(p1,"fenêtre reliée à Drafter coupée par une autre","!window.__bbjYield"); await ok(p3,"fenêtre en trop non signalée","/reliée à Drafter/.test(document.body.innerText)"); await cx.close()
  # Saisie manuelle : lignes non comprises signalées, profils gardés ; « Aucun ban »
  cx=await b.new_context(viewport={'width':1536,'height':864}); pg=await ouvre(cx)
  await pg.evaluate("prep.players=[{name:'A#1',role:'T',lp:900,champs:[['Garen',20,50],['Ahri',5,50]]},{name:'B#1',role:'M',champs:[['Ahri',30,52]]}];ui.tab='prep';ui.prepEdit=true;ui.manual={txt:'https://www.op.gg/multisearch/euw?summoners=a,b',err:''};render()")
  if await pg.locator('#manual').count()==0: E.append("jour de match : saisie manuelle introuvable dans la Préparation")
  else:
    await pg.evaluate("document.querySelector('[data-act=applymanual]').click()"); await ok(pg,"lien collé : profils perdus ou rien de signalé","prep.players.length===2&&/Pas compris/.test(document.querySelector('.kwarn').innerText)&&document.querySelector('#manual').value.startsWith('https')")
    await pg.evaluate("ui.manual={txt:'A#1 : Garen 20 50\\nB#1 : Syndra 40 55',err:''};render();document.querySelector('[data-act=applymanual]').click()"); await ok(pg,"ligne laissée telle quelle : profil abîmé","prep.players[0].lp===900&&prep.players[0].champs.length===2&&prep.players[1].champs[0][0]==='Syndra'&&prep.players[1].role==='M'")
  await pg.evaluate("ui.tab='draft';live.draft={side:'B',actions:Array(20).fill(null)};live.sideManual=curGameNo();render()"); await pg.click('[data-act=noban]'); await ok(pg,"« Aucun ban » ne passe pas l'étape","live.draft.actions[0].miss===true&&curStep()===1")
  await pg.evaluate("live.draft.actions=live.draft.actions.map((a,i)=>i<6?{name:CHAMP_NAMES[i]}:null);render()"); await ok(pg,"« Aucun ban » visible pendant un pick","!document.querySelector('[data-act=noban]')"); await cx.close(); return E
# Vrai favori, vrai relay/overlay.js, fausse page Drafter : 2 bans et 1 pick doivent arriver dans l'outil.
# (Le 15/12, relay/overlay.js a été déplacé : le favori est resté muet une semaine sans qu'aucun test ne le voie.)
SITE="https://bastien-cpo.github.io/bbj-outil-draft/"
PAGE="""<body><div>BBJ</div><div>côté bleu</div><div>Adversaires</div><div>côté rouge</div><div id="timer"></div><div id="timer">0:23</div>
<div id="blue-ban-1"><img alt="Ban" src="/champions/103-x.png"></div><div id="red-ban-1"><img alt="Ban" src="/champions/222-x.png"></div>
<div id="blue-pick-1"><img alt="Pick" src="/splashes/nautilus-x.png"></div><div id="red-pick-5"></div></body>"""
async def drafter(b):
  cx=await b.new_context()
  async def site(route):
    f=os.path.join(ROOT,route.request.url[len(SITE):].split("?")[0] or "index.html")
    await (route.fulfill(path=f) if os.path.isfile(f) else route.fulfill(status=404,body=""))
  await cx.route(SITE+"**",site)
  await cx.route("https://drafter.lol/**",lambda r:r.fulfill(content_type="text/html; charset=utf-8",body=PAGE))
  o=await cx.new_page(); await o.goto(SITE); code=await o.evaluate("RELAY_CODE"); await o.close()
  d=await cx.new_page(); await d.goto("https://drafter.lol/draft/test?game=1")
  async with cx.expect_page() as w: await d.evaluate(code)
  w=await w.value; await w.wait_for_timeout(3000)
  got=await w.evaluate("[live.draft.side,live.draft.actions[0]?.name,live.draft.actions[1]?.name,live.draft.actions[6]?.name]")
  # v4.40 : temps restant recopié, mis à jour, puis caché quand Drafter n'en affiche plus
  tk="document.querySelector('.tclk').textContent"; t1=await w.evaluate(tk); await d.evaluate("document.querySelectorAll('#timer')[1].textContent='8'"); await w.wait_for_timeout(900)
  t2=await w.evaluate(tk+"+document.querySelector('.tclk').className"); await d.evaluate("document.querySelectorAll('#timer')[1].textContent=''"); await w.wait_for_timeout(900); t3=await w.evaluate(tk)
  if [t1,t2,t3]!=['23','8tclk low','']: return [f'minuteur Drafter : {[t1,t2,t3]}']
  # Même room ouverte directement en game 2 : l'outil doit demander les champions déjà joués, puis les verrouiller
  await w.close(); await d.goto("https://drafter.lol/draft/test2?game=2")
  async with cx.expect_page() as w2: await d.evaluate(code)
  w2=await w2.value; await w2.wait_for_timeout(3000)
  try:
    await w2.fill("#misslk","Ahri, Ornn"); await w2.click('[data-act="missadd"]'); await w2.click('[data-act="missok"]')
    if await w2.evaluate("live.series.locked.join()+missingGames()")!="Ahri,Ornn0" or await w2.locator('.ser .av').count()!=2: return ["game 2 ouverte directement : saisie des champions joués en panne"]
  except Exception as x: return [f"game 2 ouverte directement : pas de bandeau ({str(x)[:80]})"]
  # Les bonus d'équipe doivent être les mêmes avant et après une visite de l'Historique (v3.10)
  await w2.close() # reliée à Drafter, elle garderait la main
  o=await cx.new_page(); await o.goto(SITE); await o.wait_for_timeout(2500); fp="JSON.stringify([TEAM_FP,TEAM_VS])"
  a=await o.evaluate(fp); await o.evaluate("ui.tab='hist';render();ui.tab='draft';render()"); await o.wait_for_timeout(1500)
  if a!=await o.evaluate(fp) or not await o.evaluate("ARCH&&ARCH.length>0"): return ["bonus d'équipe différents après une visite de l'Historique"]
  await cx.close(); return [] if got==["B","Ahri","Jinx","Nautilus"] else [f"favori Drafter : reçu {got} au lieu de B, Ahri, Jinx, Nautilus"]
if __name__=="__main__":
  threading.Thread(target=serve,daemon=True).start()
  e=asyncio.run(run()); print("\n".join(e) if e else "UI : OK"); sys.exit(1 if e else 0)
