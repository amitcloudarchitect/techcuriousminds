from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json,time,subprocess
root=Path(__file__).resolve().parents[1]
s=subprocess.Popen(['node','server.mjs'],cwd=root,env={**os.environ,'PORT':'8387','CAREER_STORE':'','GEMINI_API_KEY':''})
try:
 import socket
 for attempt in range(100):
  try:
   with socket.create_connection(('127.0.0.1',8387),timeout=.2):break
  except OSError:time.sleep(.1)
 else:raise RuntimeError('Test server did not start')
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('BROWSER_PATH',p.chromium.executable_path),args=['--no-sandbox','--single-process','--no-zygote'])
  page=b.new_page(viewport={'width':1440,'height':1000});errors=[];requests=[]
  page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:requests.append(r.url))
  page.route('**/auth.js',lambda r:r.fulfill(content_type='text/javascript',body='window.enabledProviders=["google.com","password"];'))
  base='http://127.0.0.1:8387';page.goto(base)
  assert 'Build skills' in page.locator('main h1').inner_text()
  assert page.locator('[data-reply]').count()==0
  assert page.locator('.career-front .topic-shelf a').count()==6
  assert page.locator('.intro-platform').count()==1
  assert page.locator('#platform-numbers,.opportunity-banner').count()==0
  page.screenshot(path='/tmp/tcm-guided-home.png',full_page=True)
  assert page.locator('.workplace-case,#trial,#sample-goal-select,.decision-demo').count()==0
  assert page.locator('.hero-copy .btn').get_attribute('href')=='#paths'
  assert 'inflated sales report' not in page.locator('main').inner_text()
  page.locator('.platform-tour a[href="#how"]').click()
  page.wait_for_url('**/#how')
  assert page.locator('.intro-platform').count()==0
  assert page.locator('#sample-goal-select').input_value()=='1'
  assert 'Learn by solving workplace problems' in page.locator('#how-section h1').inner_text()
  assert 'inflated sales report' in page.locator('#lesson-title').inner_text()
  assert 'counted a payment twice' in page.locator('.workplace-case p').inner_text()
  page.select_option('#sample-goal-select','2')
  assert 'AI engineer' in page.locator('#trial').inner_text()
  page.wait_for_timeout(800);page.screenshot(path='/tmp/tcm-ai-home.png',full_page=True)
  page.goto(base+'/#sample-plan/ai');page.wait_for_selector('.growth-roadmap');assert 'AI Engineer' in page.locator('main').inner_text();assert 'Policy assistant decision workshop' in page.locator('main').inner_text()
  page.get_by_role('link',name='Explore the sample dashboard',exact=True).click();page.wait_for_selector('.growth-ring');assert 'AI Engineer' in page.locator('main').inner_text()
  page.goto(base+'/#ai-workshop')
  page.locator('input[name=ai-answer][value="1"]').check();page.get_by_role('button',name='Check my decision',exact=True).click()
  assert page.locator('#ai-feedback').get_attribute('class').endswith('retry')
  assert page.locator('#ai-practice-score').inner_text()=='1 / 3 decisions checked · 0 correct'
  for case,answer in [(1,1),(2,2),(0,0)]:
   page.locator('[data-ai-case="'+str(case)+'"]').click();page.locator('input[name=ai-answer][value="'+str(answer)+'"]').check();page.get_by_role('button',name='Check my decision',exact=True).click()
   assert page.locator('#ai-feedback').get_attribute('class').endswith('correct')
  assert page.locator('#ai-practice-score').inner_text()=='3 / 3 decisions checked · 3 correct'
  assert 'do not certify' in page.locator('#ai-feedback').inner_text()
  page.locator('#ai-reset').click();assert page.locator('input[name=ai-answer]:checked').count()==0
  assert page.locator('#ai-practice-score').inner_text()=='0 / 3 decisions checked'
  assert not any('/generate' in r or 'generativelanguage.googleapis.com' in r for r in requests)
  catalog=page.request.get(base+'/api/career/catalog').json()['catalog']
  item=next(x for x in catalog if x['id']=='ai.policy-workshop');assert item['route']=='ai-workshop';assert item['prerequisites']==['ai.theory']
  page.goto(base+'/#goal/ai-engineer');page.locator('#goal-form').wait_for();assert page.locator('select[name=targetRole]').input_value()=='ai-engineer'
  page.select_option('select[name=targetRole]','cloud-architect');page.get_by_role('button',name='Save browser draft',exact=True).click()
  page.goto(base+'/#ai-workshop');page.goto(base+'/#goal/ai-engineer');page.locator('#goal-form').wait_for();assert page.locator('select[name=targetRole]').input_value()=='cloud-architect'
  page.evaluate("localStorage.removeItem('tcm-career-draft:guest')");page.goto(base);page.locator('#example-body a:first-child').click();page.locator('#goal-form').wait_for();assert page.locator('select[name=targetRole]').input_value()=='data-engineer';assert page.locator('select[name=goalKind]').input_value()=='first-role'
  for width in [1440,1024,768,600,390,320]:
   page.set_viewport_size({'width':width,'height':900})
   for route in ['home','ai-workshop']:
    page.goto(base+'/#'+route)
    if route=='home':
     for i,role,area in [(3,'cloud-architect',0),(1,'cloud-architect',0),(2,'cloud-security-engineer',5),(0,'data-engineer',1)]:
      page.locator(f'[data-example="{i}"]').click()
      if i==3:
       assert 'AWS Solutions Architect' in page.locator('#example-body strong').inner_text()
       assert '#goal/certification~cloud-architect'==page.locator('#example-body a:first-child').get_attribute('href')
       assert page.locator('#example-body a[href="#self-assessment/cloud-architect"]').count()==1
       assert page.evaluate('document.documentElement.scrollWidth')<=width
      assert role in page.locator('#example-body a:first-child').get_attribute('href')
      assert not page.locator('#trial').count()
      assert page.evaluate('document.documentElement.scrollWidth')<=width
     page.locator('.platform-tour a[href="#how"]').click()
     page.wait_for_url('**/#how')
     for i,answer in enumerate([1,2,0,1,2,0]):
      page.select_option('#sample-goal-select',str(i))
      scenario=page.locator('.workplace-case p').inner_text()
      assert len(scenario)>60
      page.locator('#lesson-next').click()
      page.locator(f'[data-reply="{answer}"]').click()
      assert 'Correct.' in page.locator('#reason').inner_text()
      page.locator('#lesson-next').click()
      assert page.locator(f'#trial a[href="#project/{i}"]').count()==1
      assert page.locator('.workplace-case p').inner_text()==scenario
      if i==2:assert page.locator('#trial a[href="#ai-workshop"]').count()==1
      assert page.evaluate('document.documentElement.scrollWidth')<=width,(width,i)
     continue
    page.wait_for_selector('#ai-decision-form');page.wait_for_timeout(200)
    assert page.evaluate('document.documentElement.scrollWidth')<=width,(width,route)
    if width<=700:
     assert page.locator('.ai-case-switcher').is_hidden();page.select_option('#ai-case-select','1')
     assert 'Where should the assistant stop?' in page.locator('#ai-case-content h3').inner_text()
     assert page.locator('#ai-case-select').evaluate('(e)=>parseFloat(getComputedStyle(e).fontSize)')>=16
    else:page.locator('[data-ai-case="1"]').click()
    page.locator('input[name=ai-answer][value="1"]').check();page.get_by_role('button',name='Check my decision',exact=True).click()
    assert 'well-supported' in page.locator('#ai-feedback').inner_text()
  page.set_viewport_size({'width':320,'height':568});page.goto(base);box=page.locator('.hero-copy .btn').bounding_box();assert box['y']+box['height']<=568
  page.set_viewport_size({'width':390,'height':844});page.goto(base);page.wait_for_timeout(800);page.screenshot(path='/tmp/tcm-ai-mobile.png',full_page=True)
  page.emulate_media(reduced_motion='reduce');assert page.locator('#example-body').evaluate('(e)=>getComputedStyle(e).animationName')=='none'
  assert not errors,errors
  print(json.dumps({'passed':'career-first homepage, three teaching decisions, correct/incorrect feedback, reset, no model calls, registered content, AI goal default without draft overwrite, mobile selectors, six viewport widths and reduced motion','errors':errors}));b.close()
finally:s.terminate()
