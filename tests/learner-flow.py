"""Browser regression using fictional account data and the real course directory."""
import os,json,subprocess,time,urllib.request
from playwright.sync_api import sync_playwright
base='http://127.0.0.1:8397/'
server=subprocess.Popen(['node','server.mjs'],env=dict(os.environ,PORT='8397',CAREER_STORE='firestore'))
try:
 for _ in range(160):
  try:urllib.request.urlopen(base);break
  except Exception:time.sleep(.25)
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('BROWSER_PATH',p.chromium.executable_path),args=['--no-sandbox','--single-process','--no-zygote'])
  page=browser.new_page(reduced_motion='reduce')
  page.set_default_timeout(45000)
  errors=[]
  page.on('pageerror',lambda e:(print(e),errors.append(str(e))))
  page.route('**/auth.js',lambda r:r.fulfill(content_type='text/javascript',body='window.setLearner({uid:"demo"});window.tcmAuth={token:async()=>"test.token.signature"}'))
  profile=dict(currentRole='Systems administrator',goals=[dict(text='Cloud Architect')],roleId='cloud-architect',areas=[0],primary=0,hours=3)
  def fixture(r):
   assert r.request.headers['authorization']=='Bearer test.token.signature'
   data={'catalog':dict(catalog=json.load(open('public/career-catalog.json')),certifications=[],baselines=[]),'state':dict(draft=profile,progress={}),
    'enrolments':[dict(id='cloud',last='read-0-1',items={'read-0-0':dict(done=True)})]}
   r.fulfill(json=data[r.request.url.split('/')[-1]])
  for endpoint in ['catalog','state','enrolments']:page.route('**/api/career/'+endpoint,fixture)
  def visit(path,selector):
   page.goto(base+'#'+path)
   page.wait_for_selector(selector,state='attached')
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),path
  page.goto(base+'#area/0')
  page.wait_for_selector('#track')
  assert page.locator('#rail details[open] a[aria-current]').inner_text()=='Learning paths'
  assert 'Keep a shop' not in page.locator('main').inner_text()
  assert 'Cloud Foundations' in page.locator('main').inner_text()
  page.click('#rail a[href="#how"]')
  page.wait_for_selector('h1:has-text("Cloud lessons")')
  assert 'inflated sales' not in page.locator('main').inner_text()
  page.select_option('#track','1')
  page.wait_for_selector('h1:has-text("Data lessons")')
  page.evaluate("spaceSave('welcomed',true)")
  for width in [1360,768,360,320]:
   page.set_viewport_size(dict(width=width,height=920))
   visit('dashboard','.learner-overview')
   text=page.locator('main').inner_text()
   assert 'Cloud Architect' in text and 'Systems administrator' in text
   assert page.locator('.focus-step a').first.get_attribute('href')=='#study/cloud/read-0-1'
   assert 'Completed · 1' in text and 'Pending ·' in text
   assert float(page.locator('.dial strong').inner_text().split('/')[0])>0
   page.locator('.task-totals button').first.click()
   assert page.locator('#finished-work').evaluate('e=>e.open')
   assert 'Read the address' in page.locator('#finished-work').inner_text()
   page.evaluate('window.scrollTo(0,0)')
   page.screenshot(path='/tmp/learner'+str(width)+'.png')
   visit('area/0','#track')
   page.evaluate('toggleTheme()')
  assert not errors,errors
  print('Learner flow passed')
  browser.close()
finally:server.terminate()
