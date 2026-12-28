from playwright.sync_api import sync_playwright
from pathlib import Path
import subprocess,time,os,json
root=Path(__file__).resolve().parents[1]
server=subprocess.Popen(['node','server.mjs'],cwd=root,env={**os.environ,'PORT':'8381','CAREER_STORE':'','GEMINI_API_KEY':''})
try:
 time.sleep(1)
 with sync_playwright() as p:
  errors=[];base='http://127.0.0.1:8381'
  for width,height in [(320,568),(360,640),(390,844),(430,932),(844,390)]:
   b=p.chromium.launch(executable_path=os.environ.get('BROWSER_PATH',p.chromium.executable_path),args=['--no-sandbox','--single-process','--no-zygote'])
   ctx=b.new_context(viewport={'width':width,'height':height},is_mobile=True,has_touch=True,device_scale_factor=2)
   page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
   page.route('**/auth.js',lambda r:r.fulfill(content_type='text/javascript',body='window.enabledProviders=["google.com","password"];'))
   page.route('**/api/talent/feed',lambda r:r.fulfill(content_type='application/json',body=json.dumps({'items':[],'sources':[],'fetchedAt':'2026-12-27','note':'Test feed','cached':False})))
   page.goto(base);page.wait_for_selector('.intro-platform')
   assert page.evaluate('document.documentElement.scrollWidth')<=width,(width,'home')
   page.locator('#menu-toggle').click()
   assert page.locator('body').evaluate('(e)=>getComputedStyle(e).overflow')=='hidden'
   assert page.locator('main').evaluate('(e)=>e.inert')
   assert page.locator('#menu-toggle').get_attribute('aria-label')=='Close menu'
   page.locator('.nav-career summary').click()
   assert page.locator('.nav-career summary').bounding_box()['height']>=44
   page.locator('.nav-career a[href="#goal"]').click();page.locator('#goal-form').wait_for()
   assert not page.locator('main').evaluate('(e)=>e.inert')
   assert not page.locator('body').evaluate('(e)=>e.classList.contains("mobile-menu-open")')
   page.locator('.secondary-role-picker summary').click()
   choices=page.locator('.secondary-role-options input')
   for i in range(4):choices.nth(i).check()
   assert page.locator('.secondary-role-options input:checked').count()==4
   assert page.locator('.secondary-role-options input:not(:checked):disabled').count()>0
   choices.nth(0).uncheck();assert page.locator('.secondary-role-options input:disabled').count()==0
   choices.nth(4).check()
   selected=page.locator('.secondary-role-options input:checked').evaluate_all('(es)=>es.map(e=>e.value)')
   assert len(page.locator('select[name=primary] option').all())==5
   page.reload();page.locator('#goal-form').wait_for();page.locator('.secondary-role-picker summary').click()
   assert page.locator('.secondary-role-options input:checked').evaluate_all('(es)=>es.map(e=>e.value)')==selected
   if width<=900:
    assert page.locator('select[name=targetRole]').evaluate('(e)=>parseFloat(getComputedStyle(e).fontSize)')>=16
    assert page.locator('.secondary-role-options label').first.bounding_box()['height']>=44
   for route in ['solutions','guide','paths','practice','preview','events','market','industry','cv-review','sample-growth','login']:
    page.goto(base+'/#'+route);page.wait_for_timeout(170)
    if route=='sample-growth':page.wait_for_selector('.growth-ring')
    assert page.evaluate('document.documentElement.scrollWidth')<=width,(width,route)
    if width<=600 and route=='preview':
     assert page.get_by_role('tab',name='02. Experiment',exact=True).bounding_box()['height']>=44
     page.get_by_role('tab',name='02. Experiment',exact=True).click()
     page.locator('#sample-range').fill('4');assert 'smallest resilient fleet' in page.locator('#sample-result').inner_text()
    if width<=600 and route=='login':
     assert page.locator('input[name=email]').evaluate('(e)=>parseFloat(getComputedStyle(e).fontSize)')>=16
     assert page.get_by_role('button',name='Sign in',exact=True).bounding_box()['height']>=44
   page.goto(base+'/#solutions')
   if width<=600:
    assert page.locator('.needs-choices').is_hidden()
    page.select_option('#need-mobile-choice','real-world')
    assert 'real-world context' in page.locator('#need-detail h3').inner_text()
    assert page.locator('#need-mobile-choice').bounding_box()['height']>=44
   page.locator('#menu-toggle').click()
   page.get_by_role('button',name='Search the platform',exact=True).click()
   assert not page.locator('main').evaluate('(e)=>e.inert')
   page.locator('#global-query').fill('platform guide')
   page.get_by_role('button',name='Close search',exact=True).click()
   assert page.locator('#menu-toggle').evaluate('(e)=>document.activeElement===e')
   page.locator('#menu-toggle').click();page.locator('.nav-learn summary').click();page.locator('.nav-learn summary').press('Escape')
   assert page.locator('#menu-toggle').get_attribute('aria-expanded')=='false'
   assert not page.locator('main').evaluate('(e)=>e.inert')
   page.locator('#menu-toggle').click();page.set_viewport_size({'width':1280,'height':900})
   assert not page.locator('body').evaluate('(e)=>e.classList.contains("mobile-menu-open")')
   assert not page.locator('main').evaluate('(e)=>e.inert')
   if width==390:
    page.set_viewport_size({'width':390,'height':844});page.goto(base+'/#home');page.wait_for_timeout(800);page.screenshot(path='/tmp/tcm-mobile-friendly.png',full_page=True)
   b.close()
  assert not errors,errors
  print(json.dumps({'passed':'touch contexts at 320, 360, 390, 430 and landscape 844; menu scroll lock and recovery; compact problem picker; role checkbox limit and persistence; 16px controls; tap targets; simulator; search focus; desktop resize; public routes without horizontal overflow','errors':errors,'limit':'Chromium mobile emulation, not physical iOS/Android devices'}))
finally:server.terminate()
