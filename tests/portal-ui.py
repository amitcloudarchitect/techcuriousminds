import json,os,subprocess,time,urllib.request
from playwright.sync_api import sync_playwright
base='http://127.0.0.1:8374/'
server=subprocess.Popen(['node','server.mjs'],env=dict(os.environ,PORT='8374',CAREER_STORE='',GEMINI_API_KEY=''))
try:
 for i in range(120):
  try:urllib.request.urlopen(base);break
  except Exception:time.sleep(.2)
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('BROWSER_PATH',p.chromium.executable_path),args=['--no-sandbox','--single-process','--no-zygote'])
  page=b.new_page(reduced_motion='reduce')
  page.set_default_timeout(30000)
  errors=[]
  page.on('pageerror',lambda e:(print(e),errors.append(str(e))))
  page.route('**/auth.js',lambda r:r.fulfill(content_type='text/javascript',body='window.setLearner(null);window.enabledProviders=["password","google.com"];window.tcmAuth={email:(...args)=>window.emailArgs=args,provider:i=>window.providerIndex=i,reset:e=>window.resetEmail=e,token:async()=>"test.token.signature"}'))
  def fixture(route):
   assert route.request.headers.get('authorization')=='Bearer test.token.signature'
   if 'career/catalog' in route.request.url:
    result={'catalog':json.loads(open('public/career-catalog.json').read()),'certifications':json.loads(open('backend/certifications.json').read()),'baselines':[]}
   elif 'assessment?' in route.request.url:
    result={'version':'intro-v1','role':{'id':'cloud-engineer','name':'Cloud Engineer'},'questions':[dict(id=str(i),text='Practice question '+str(i),options=['A','B','C'],skill='Cloud') for i in range(3)]}
   else:
    result={'result':dict(roleId='cloud-engineer',correct=3,total=3,items=[],takenAt='2026-12-28T00:00:00Z')}
   route.fulfill(content_type='application/json',body=json.dumps(result))
  for pattern in ['**/api/career/catalog','**/api/talent/assessment?*','**/api/talent/practice']:page.route(pattern,fixture)
  page.goto(base)
  page.evaluate('document.fonts.ready')
  assert page.evaluate("document.fonts.check('780 60px Sora') && document.fonts.check('480 18px Inter')")
  assert page.locator('link[rel=icon][type="image/svg+xml"]').get_attribute('href')=='/mark.svg'
  assert page.locator('.book-symbol').evaluate('img=>img.naturalWidth>0')
  def check(route,w):
   page.set_viewport_size(dict(width=w,height=890))
   page.evaluate('r=>location.hash=r',route)
   page.wait_for_timeout(180)
   size=page.evaluate('document.documentElement.scrollWidth')
   if size>w:print('overflow',route,w,size)
   assert size<=w
  page.wait_for_selector('.library-facts strong')
  assert page.locator('.library-facts strong').count()==5
  for i in range(6):
   page.locator('.goal-buttons button').nth(i).click()
   titles=[]
   for j in range(3):
    page.locator('.chapter').nth(j).click()
    titles.append(page.locator('#scene h2').inner_text())
    assert 'example' not in page.locator('#reel').inner_text().lower()
   page.click('.tour-next a')
   page.wait_for_selector('#story h2')
   assert page.locator('#aspiration').input_value()==str(i)
   assert page.locator('#story h2').all_inner_texts()==titles
   assert all(x not in page.locator('main').inner_text().lower() for x in ['example workspace','fictional','sql','data quality project','running services'])
   if i==1:page.screenshot(path='/tmp/tour.png')
   check('home',1280)
  for w in [1822,1768,1740,1739,1641,1521,1440,1300,1280,1200,1100,1024,901,768,390,320]:
   check('home',w)
   if w>900:
    assert page.evaluate("parseFloat(getComputedStyle(document.querySelector('#links a')).fontSize)")>=(16 if w>=1100 else 14)
    assert page.evaluate("document.querySelector('header nav').scrollWidth<=innerWidth")
   assert page.locator('header a[href="#login"]').count()==1
   assert page.locator('#play-reel').inner_text()=='▶ Play'
   page.locator('.goal-buttons button').nth(1).click()
   assert 'See which skills transfer' in page.locator('#scene').inner_text()
   page.locator('.chapter').nth(2).click()
   assert 'Explain why you fit the new role' in page.locator('#scene').inner_text()
   page.click('#play-reel')
   assert 'Pause' in page.locator('#play-reel').inner_text()
   page.click('#play-reel')
   check('tour',w)
   page.select_option('#aspiration','3')
   assert page.locator('#story h2').count()==3
   assert 'official exam guide' in page.locator('#story').inner_text()
   check('catalogue/3',w)
   check('about',w)
   assert page.locator('h1').inner_text().startswith('Learn technology')
   assert page.locator('#links a[href="#about"]').count()==1
  for w in [1822,1300,1024,390,320]:
   check('home',w)
   page.click('#theme-toggle')
   if w<=900:page.click('#menu-toggle')
   menu=page.locator('.public-group summary')
   menu.first.focus()
   page.keyboard.press('Enter')
   page.wait_for_selector('#links a[href="#catalogue"]')
   page.keyboard.press('Escape')
   assert menu.first.evaluate("el=>el===document.activeElement")
   menu.last.click()
   page.click('#links a[href="#careers"]')
   page.wait_for_url('**/#careers')
   assert not page.locator('.public-group[open]').count()
   assert page.locator('h1').inner_text()=='Build a plan around your skills'
  for mode in ['login','signup']:
   for w in [1440,390,320]:
    check(mode,w)
   assert page.locator('[data-provider]').count()==1
   page.get_by_role('button',name='Continue with Google').click()
   assert page.evaluate('window.providerIndex')==0
   if mode=='signup':page.fill('[name=fullName]','Example Learner')
   page.fill('[name=email]','test@example.com')
   assert not page.locator('[name=password]').is_visible()
   page.click('#auth-form [type=submit]')
   if mode=='login':
    page.click('#reset-password')
    assert page.evaluate('window.resetEmail')=='test@example.com'
   page.fill('[name=password]','fixture-only')
   page.click('#auth-form [type=submit]')
   assert page.evaluate('window.emailArgs')==['test@example.com','fixture-only',mode=='signup','Example Learner' if mode=='signup' else None]
   page.click('.account-switch a')
   page.wait_for_url('**/#'+('signup' if mode=='login' else 'login'))
  page.evaluate('window.enabledProviders=["google.com","microsoft.com","facebook.com"];render()')
  assert page.locator('[data-provider] svg').count()==3
  assert page.locator('#auth-form').count()==0
  page.evaluate('window.enabledProviders=["password"];render()')
  for r in ['goal','cv-review','how','practice','topic/0/1','self-assessment','ai-workshop','dashboard','career/interviews']:
   check(r,390)
   page.wait_for_selector('#auth-form')
  page.evaluate('setLearner({uid:"alice"})')
  page.click('#skip-setup')
  page.wait_for_selector('.dial')
  for w in [1440,1024,768,390,320]:
   check('dashboard',w)
   page.wait_for_selector('.workspace-tools')
   assert not page.locator('.shortcuts').is_visible()
   page.locator('.workspace-tools summary').click()
   assert page.locator('.shortcuts a').count()==8
   assert page.evaluate('document.documentElement.scrollWidth')<=w
   check('scores',w)
   page.click('#theme-toggle')
  page.click('#menu-toggle')
  page.locator('#links summary').filter(has_text='Practise').click()
  page.locator('#links a[href="#practice"]').click()
  page.route('**/api/talent/feed',lambda r:r.fulfill(content_type='application/json',body=json.dumps(dict(items=[],sources=[],note='No updates'))))
  for w in [1822,1300,1024,768,390,320]:
   check('coach',w)
   page.wait_for_selector('#specialist')
   for agent in ['career','learning','practice','skills','profile','industry','interview']:
    page.select_option('#specialist',agent)
    assert page.locator('#specialist').evaluate("""el=>{const c=getComputedStyle(el);return el.clientHeight-parseFloat(c.paddingTop)-parseFloat(c.paddingBottom)>=parseFloat(c.fontSize)*1.25}""")
   assert page.locator('#alternative a').get_attribute('href')=='#career/interviews'
   page.click('#alternative a')
   page.wait_for_selector('#practice-role')
   page.click('#theme-toggle')
  for w in [1440,390,320]:
   for r in ['paths','how','area/0','course/0','topic/0/0','topic/0/1','topic/0/2','topic/0/3','topic/0/4','projects','project/0','quiz','challenges','practice','ai-workshop','career','career/resume','market','events','industry','goal','baseline','growth','certs','scores','cv-review','settings','league','discovery','contacts','employers/directory']:
    check(r,w)
    assert page.locator('main').inner_text().strip(),r
   page.click('#theme-toggle')
  for r in ['rewards','settings','coach','league','goal','career/interviews','certs','self-assessment/cloud-engineer']:
   check(r,390)
   print(r,page.locator('main').inner_text()[:55])
  page.wait_for_selector('#role-assessment-form')
  for i in range(3):page.locator('input[name="'+str(i)+'"][value="0"]').check()
  page.get_by_role('button',name='Check my answers',exact=True).click()
  page.wait_for_selector('#role-result h2')
  check('dashboard',390)
  page.wait_for_selector('.dial')
  assert '15 XP' in page.locator('main').inner_text()
  page.evaluate('setLearner(null)')
  page.wait_for_selector('#auth-form')
  page.evaluate('setLearner({uid:"bob"})')
  page.click('#begin')
  page.wait_for_selector('#goal-form')
  check('dashboard',390)
  page.wait_for_selector('.dial')
  assert '0 XP' in page.locator('main').inner_text()
  assert not errors,errors
  b.close()
  print('Portal checks passed')
finally:server.terminate();server.wait()
