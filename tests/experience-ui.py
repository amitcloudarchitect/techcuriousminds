import os,time,subprocess,json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
s=subprocess.Popen(['node','server.mjs'],cwd=root,env={**os.environ,'PORT':'8375'})
try:
 time.sleep(1)
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('BROWSER_PATH',p.chromium.executable_path),args=['--no-sandbox','--single-process','--no-zygote'])
  page=b.new_page(viewport={'width':1440,'height':1000});errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.route('**/auth.js',lambda r:r.fulfill(content_type='text/javascript',body='window.enabledProviders=["google.com","password"];'))
  page.goto('http://localhost:8375');page.wait_for_selector('#platform-numbers');page.wait_for_timeout(900)
  assert page.locator('main>section').evaluate_all('(es)=>es.map(e=>e.className)').index('career-home') < page.locator('main>section').evaluate_all('(es)=>es.map(e=>e.className)').index('path-section')
  assert page.locator('.career-home').count()==1
  assert page.locator('.discovery-section').count()==1
  assert page.locator('.goal-section,.benefits,#industry-home').count()==0
  assert page.locator('main h1').count()==1
  assert page.locator('.footer-group').count()==3
  page.screenshot(path='/tmp/tcm-home-desktop.png',full_page=True)
  for width in [1440,1024,900,768,600,390,320]:
   page.set_viewport_size({'width':width,'height':950})
   for route in ['home','paths','goal','sample-growth','practice','career','industry','self-assessment/cloud-architect','login']:
    page.goto('http://localhost:8375/#'+route);page.wait_for_timeout(300)
    if route=='goal':page.wait_for_selector('#goal-form')
    if route=='sample-growth':
     page.wait_for_selector('.growth-ring')
     assert page.locator('.growth-section-nav>a').count()==4
     assert page.locator('.growth-evidence-pair>section').count()==2
    if route=='home':
     page.wait_for_timeout(700)
     assert page.locator('.blueprint-window').evaluate('(e)=>e.getBoundingClientRect().bottom<=e.closest(".learning-scene").getBoundingClientRect().bottom+3'),('clipped illustration',width)
    assert page.evaluate('document.documentElement.scrollWidth')<=width,(width,route,page.evaluate('document.documentElement.scrollWidth'),page.locator('body').evaluate('(e)=>Array.from(e.querySelectorAll("*")).filter(x=>x.getBoundingClientRect().right>innerWidth+1).slice(0,6).map(x=>x.className)'))
  page.set_viewport_size({'width':390,'height':844});page.goto('http://localhost:8375/#home');page.wait_for_selector('#platform-numbers');page.wait_for_timeout(900);page.screenshot(path='/tmp/tcm-home-mobile.png',full_page=True)
  page.set_viewport_size({'width':1440,'height':1000});page.goto('http://localhost:8375/#sample-growth');page.wait_for_selector('.growth-ring');page.screenshot(path='/tmp/tcm-dashboard.png',full_page=True)
  page.locator('.growth-section-nav a').filter(has_text='Assessments').click()
  assert page.locator('#growth-assessments h2').evaluate('(e)=>e===document.activeElement')
  page.goto('http://localhost:8375/#home');page.wait_for_selector('.blueprint-node')
  page.get_by_role('button',name='Pause animations',exact=True).click()
  assert page.locator('.blueprint-node').first.evaluate('(e)=>getComputedStyle(e).animationPlayState')=='paused'
  page.emulate_media(reduced_motion='reduce')
  assert page.locator('.blueprint-node').first.evaluate('(e)=>getComputedStyle(e).animationName')=='none'
  print(json.dumps({'errors':errors,'responsive':'7 widths, 9 routes, illustration bounds, page structure, dashboard shortcuts, motion controls'}));assert not errors
  b.close()
finally:s.terminate()
