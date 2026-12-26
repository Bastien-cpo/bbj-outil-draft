# Capture un onglet de l'outil : python3 tools/captures.py 1914 966 prep   (ou hist, ou draft). Écrit <onglet><largeur>.png, « ERR » = erreur JS.
import sys, asyncio, json, os, threading, time
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tests'))
import ui_scenarios as u
from playwright.async_api import async_playwright
W, H, T = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
threading.Thread(target=u.serve, daemon=True).start(); time.sleep(1)
async def m():
  async with async_playwright() as p:
    b = await p.chromium.launch(**u.browser())
    g = await b.new_page(viewport={'width': W, 'height': H}); g.on('pageerror', lambda e: print('ERR', e))
    await g.goto(f'http://localhost:{u.PORT}/index.html'); await g.wait_for_timeout(1500)
    await g.click('[data-tab=prep]'); await g.click('text=Revoir le dernier adversaire')
    if T == 'hist': await g.click('[data-tab=hist]')
    if T == 'draft':
      await g.evaluate("live.series={locked:[],games:[]};live.draft={side:'B',actions:Array(20).fill(null)};live.sideManual=curGameNo();ui.tab='draft';render()")
      for i in range(20):
        a = {'name': u.SEQ[i]}
        if i in u.ROLE: a.update(role=u.ROLE[i], flex=False)
        await g.evaluate(f"live.draft.actions[{i}]={json.dumps(a)};render()")
    await g.add_style_tag(content='#toast{display:none!important}'); await g.wait_for_timeout(700)
    await g.screenshot(path=f'{T}{W}.png', full_page=T != 'draft'); await b.close()
asyncio.run(m())
