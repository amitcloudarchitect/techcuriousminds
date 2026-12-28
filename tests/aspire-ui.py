from playwright.sync_api import sync_playwright
import subprocess,time,os,json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
server=subprocess.Popen(['node',str(root/'server.mjs')],env={**os.environ,'PORT':'8370','CAREER_STORE':'','GEMINI_API_KEY':''})
time.sleep(.6)
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('BROWSER_PATH',p.chromium.executable_path),args=['--no-sandbox','--single-process','--no-zygote'])
  page=b.new_page(viewport={'width':1440,'height':1000})
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.route('**/auth.js',lambda r:r.fulfill(content_type='text/javascript',body='window.enabledProviders=["google.com","password"];window.tcmAuth={token:async()=>"test.token.signature"};'))
  page.route('**/api/talent/feed',lambda r:r.fulfill(content_type='application/json',body=json.dumps({'items':[{'title':'An official cloud update','link':'https://cloud.google.com/blog/','source':'Google Cloud Blog','publishedAt':'2026-12-26T00:00:00Z','areas':[0,2]}],'fetchedAt':'2026-12-27T00:00:00Z','cached':False,'sources':[{'name':'Google Cloud Blog','page':'https://cloud.google.com/blog/','status':'available'}],'note':'Publisher headlines only.'})))
  base='http://127.0.0.1:8370'
  page.goto(base);page.wait_for_selector('.intro-platform')
  assert page.locator('.intro-platform').count()==1
  page.goto(base+'/#self-assessment/cloud-architect')
  page.wait_for_selector('#role-assessment-form')
  for name,value in [('c-capacity',1),('c-monitor',1),('c-failure',2)]:
   page.locator('input[name="'+name+'"][value="'+str(value)+'"]').check()
  assert page.locator('#assessment-progress-label').inner_text()=='3 / 3 answered'
  page.get_by_role('button',name='Check my answers',exact=True).click()
  page.wait_for_selector('#role-result h2')
  assert page.locator('#role-result h2').inner_text()=='3 / 3 correct'
  assert 'not' in page.locator('#role-result').inner_text()
  page.get_by_text('Use this in my learning plan',exact=False).click()
  page.wait_for_selector('#goal-form')
  assert page.locator('select[name=targetRole]').input_value()=='cloud-architect'
  page.get_by_role('button',name='Save browser draft',exact=True).click()
  draft=page.evaluate("JSON.parse(localStorage['tcm-career-draft:guest']).profile")
  assert draft['roleId']=='cloud-architect'
  assert draft['guided']['practice']['roleId']=='cloud-architect'
  page.goto(base+'/#cv-review')
  page.locator('#cv-login').wait_for()
  assert not page.locator('#cv-form').count()
  page.evaluate('setLearner({uid:"cv-test"})')
  page.wait_for_selector('#cv-status')
  page.wait_for_function("document.querySelector('#cv-status').textContent.includes('not configured')")
  assert page.locator('#cv-form').is_hidden()
  page.route('**/api/career/status',lambda r:r.fulfill(json={'aiConfigured':True}))
  page.get_by_text('Check again',exact=True).click()
  cv='Maintained cloud systems and deployed virtual machines. '*3
  page.fill('textarea[name=cv]',cv)
  page.check('#cv-form input[name=consent]')
  page.route('**/api/talent/cv',lambda r:r.fulfill(status=502,json={'error':'Retry later'}))
  page.locator('#cv-form button').click()
  page.get_by_text('Retry later',exact=False).wait_for()
  assert page.locator('textarea[name=cv]').input_value()==cv
  page.route('**/api/talent/cv',lambda r:r.fulfill(json={'summary':'Review your experience','findings':[{'criterion':1,'status':'improve','evidence':'Maintained cloud systems','advice':'<img src=x> Add context.'}]}))
  page.locator('#cv-form button').click()
  page.locator('#cv-result summary').click()
  assert page.locator('#cv-result img').count()==0
  assert 'Add context.' in page.locator('#cv-result').inner_text()
  assert not page.evaluate("JSON.stringify(localStorage).includes('Maintained cloud systems')")
  page.locator('#cv-clear').click()
  assert page.locator('textarea[name=cv]').input_value()==''
  page.evaluate('setLearner(null)')
  page.goto(base+'/#market');page.wait_for_selector('#market-results')
  page.select_option('#market-area','AI')
  page.select_option('#market-segment','Start-ups')
  assert page.locator('#market-results .catalog-card').count()>=1
  assert '2030' in page.locator('.market-source').inner_text()
  assert 'No verified data feed' in page.locator('main').inner_text()
  page.goto(base+'/#industry');page.wait_for_selector('#feed-results a')
  assert page.locator('#feed-results a').get_attribute('href').startswith('https://cloud.google.com')
  page.goto(base+'/#employers');page.wait_for_selector('main h1')
  assert 'No public contact' in page.locator('main').inner_text()
  page.goto(base+'/#discovery');page.locator('#auth-form').wait_for()
  page.evaluate('setLearner({uid:"learner-ui"})')
  page.route('**/api/talent/me',lambda r:r.fulfill(content_type='application/json',body=json.dumps({'roleAssessments':{},'cvReview':[],'employer':None,'discovery':None})))
  page.route('**/api/talent/profile',lambda r:r.fulfill(content_type='application/json',body=json.dumps({'saved':True,'visible':r.request.post_data_json['visible']})))
  page.goto(base+'/#employers')
  page.goto(base+'/#discovery');page.wait_for_selector('#discovery-form')
  assert not page.locator('input[name=visible]').is_checked()
  assert not page.locator('input[name=shareAssessment]').is_checked()
  page.locator('input[name=displayName]').fill('Learner example')
  page.select_option('select[name=roleIds]',['cloud-architect'])
  page.locator('input[name=consent]').check()
  page.get_by_role('button',name='Save my visibility settings',exact=True).click()
  page.wait_for_function("document.querySelector('#talent-message').textContent.includes('not listed')")
  for width in [1440,1024,768,390,320]:
   page.set_viewport_size({'width':width,'height':950})
   for route in ['home','goal','self-assessment/ai-engineer','cv-review','market','industry','employers','employers/directory','discovery']:
    page.goto(base+'/#'+route);page.wait_for_timeout(160)
    assert page.evaluate('document.documentElement.scrollWidth')<=width,(width,route,page.evaluate('document.documentElement.scrollWidth'))
  page.set_viewport_size({'width':1440,'height':1000})
  page.goto(base+'/#goal');page.wait_for_selector('#goal-form')
  page.screenshot(path='/tmp/aspire-goal.png',full_page=True)
  page.goto(base+'/#market');page.wait_for_selector('#market-results')
  page.screenshot(path='/tmp/aspire-market.png',full_page=True)
  assert not errors,errors
  print(json.dumps({'passed':'role quiz scoring and progress, practice-to-plan mapping, guided role flow, AI CV review with fixture responses, market/source filters, industry links, publication opt-in and responsive new routes','errors':errors}))
  b.close()
finally:server.terminate()
