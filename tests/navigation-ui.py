from playwright.sync_api import sync_playwright
from pathlib import Path
import os,time,json,subprocess
root=Path(__file__).resolve().parents[1]
server=subprocess.Popen(['node','server.mjs'],cwd=root,env={**os.environ,'PORT':'8378'})
try:
 time.sleep(1)
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('BROWSER_PATH',p.chromium.executable_path),args=['--no-sandbox','--single-process','--no-zygote'])
  page=browser.new_page(viewport={'width':1440,'height':1000});errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.route('**/auth.js',lambda r:r.fulfill(content_type='text/javascript',body='window.enabledProviders=["google.com","password"];'))
  base='http://127.0.0.1:8378'
  page.goto(base);page.locator('.learning-needs').wait_for()
  sections=page.locator('main>section').evaluate_all('(es)=>es.map(e=>e.className)')
  assert sections.index('learning-needs')<sections.index('career-home')
  assert page.locator('.needs-choices button').count()==6
  assert page.locator('.footer-group').count()==4
  for i in range(6):
   page.locator('[data-need]').nth(i).click()
   assert page.locator('[data-need][aria-pressed=true]').count()==1
   assert len(page.locator('#need-detail h3').inner_text())>10
   assert page.locator('#need-detail .need-example').count()==1
   assert page.locator('#need-detail .need-steps li').count()==3
   for href in page.locator('#need-detail a').evaluate_all('(es)=>es.map(e=>e.getAttribute("href"))'):
    assert href.startswith('#') and len(href)>1
  page.screenshot(path='/tmp/tcm-problems-desktop.png',full_page=True)
  page.locator('.learning-needs').screenshot(path='/tmp/tcm-problem-section.png')
  page.goto(base+'/#solutions');assert page.locator('main h1').count()==1
  assert page.locator('#page-context [aria-current=page]').inner_text()=='How we can help'
  page.goto(base+'/#guide');assert page.locator('.guide-sections>section').count()==4
  menu_routes=page.locator('#links .menu-group a').evaluate_all('(es)=>es.map(e=>e.getAttribute("href"))')
  guide_routes=page.locator('.guide-groups a').evaluate_all('(es)=>es.map(e=>e.getAttribute("href"))')
  assert menu_routes==guide_routes
  assert 'planned' in page.locator('.guide-sections').inner_text()
  page.get_by_role('button',name='Search the platform').click()
  page.locator('#global-query').fill('platform guide')
  assert page.locator('#global-results a[href="#guide"]').count()==1
  page.get_by_role('button',name='Close search').click()
  for width in [1440,1024,900,768,600,390,320]:
   page.set_viewport_size({'width':width,'height':950})
   for route in ['home','solutions','guide','goal','paths','sample-growth']:
    page.goto(base+'/#'+route);page.wait_for_timeout(180)
    assert page.evaluate('document.documentElement.scrollWidth')<=width,(width,route)
   page.goto(base+'/#home')
   assert page.locator('.hero-copy h1').evaluate('(e)=>e.scrollWidth<=e.clientWidth+1'),('clipped headline',width)
   if width<=900:page.locator('#menu-toggle').click()
   for group in ['learn','practice','career','discover']:
    summary=page.locator('.nav-'+group+' summary');summary.click()
    assert page.locator('#links details[open]').count()==1
    panel=page.locator('.nav-'+group+' .structured-menu')
    assert panel.evaluate('(e)=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1}'),(width,group,'menu overflow')
    assert page.evaluate('document.documentElement.scrollWidth')<=width,(width,group)
   if width>900:
    page.locator('.nav-discover summary').press('Escape')
    assert page.locator('#links details[open]').count()==0
    assert page.locator('.nav-discover summary').evaluate('(e)=>e===document.activeElement')
   else:
    page.locator('.nav-discover .menu-group a[href="#guide"]').click()
    page.wait_for_url('**/#guide')
    assert page.locator('#menu-toggle').get_attribute('aria-expanded')=='false'
  page.set_viewport_size({'width':390,'height':844});page.goto(base+'/#solutions')
  page.select_option('#need-mobile-choice','real-world')
  page.get_by_role('button',name='Choose another challenge',exact=False).click()
  assert page.locator('#need-mobile-choice').evaluate('(e)=>e===document.activeElement')
  page.screenshot(path='/tmp/tcm-problems-mobile.png',full_page=True)
  page.goto(base+'/#home');assert not page.locator('#page-context').is_visible()
  page.emulate_media(reduced_motion='reduce');page.select_option('#need-mobile-choice','fun')
  assert page.locator('[data-need=fun]').evaluate('(e)=>getComputedStyle(e).transitionDuration')=='0s'
  assert not errors,errors
  print(json.dumps({'passed':'six challenge previews, real destinations, shared menu/guide routes, breadcrumbs, search, menu bounds at seven widths, keyboard dismissal, mobile focus return, reduced motion','errors':errors}))
  browser.close()
finally:server.terminate()
