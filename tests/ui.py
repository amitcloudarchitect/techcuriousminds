from playwright.sync_api import sync_playwright
import json,subprocess,time,os
from pathlib import Path
root=Path(__file__).resolve().parents[1]
server=subprocess.Popen(["node",str(root/"server.mjs")],env={**os.environ,"PORT":"8365"})
time.sleep(.5)
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('BROWSER_PATH',p.chromium.executable_path),args=['--no-sandbox','--single-process','--no-zygote'])
  page=browser.new_page(viewport={'width':1440,'height':1000},accept_downloads=True)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.route('**/auth.js',lambda r:r.fulfill(content_type='text/javascript',body='window.enabledProviders=["google.com","password"];'))
  base='http://127.0.0.1:8365'
  page.goto(base)
  assert page.locator('.path-tile').count()==6
  assert page.locator('.career-audiences>a').count()==5
  assert page.locator('.journey li').count()==4
  assert page.locator('.learning-scene .node').count()==6
  page.wait_for_timeout(1000)
  page.screenshot(path='/tmp/phase1-home.png',full_page=True)
  next_opportunity=page.get_by_role('button',name='Next opportunity',exact=True)
  next_opportunity.focus() # Focus pauses rotation before reading its current position.
  current,total=map(int,page.locator('#opportunity-status').inner_text().split('/'))
  next_opportunity.click()
  assert f'{current % total + 1} / {total}' in page.locator('#opportunity-status').inner_text()
  assert page.locator('#opportunity-pause').get_attribute('aria-pressed')=='true'
  page.get_by_role('button',name='Pause animations',exact=True).click()
  assert page.locator('.ribbon-track').evaluate('(e)=>getComputedStyle(e).animationPlayState')=='paused'
  page.goto(base+'/#onboarding/switch')
  page.select_option('select[name=experience]','Some experience')
  page.select_option('select[name=role]','2')
  page.select_option('select[name=time]','3–5 hours')
  page.locator('input[name=interest][value="2"]').check()
  page.get_by_role('button',name='Show my starting point').click()
  assert 'AI foundations' in page.locator('#recommendation').inner_text()
  page.reload()
  assert page.locator('input[name=interest][value="2"]').is_checked()
  page.goto(base+'/#practice')
  page.select_option('#filter-topic','Cloud')
  page.select_option('#filter-type','Knowledge quiz')
  assert page.locator('#practice-results .catalog-card').count()==1
  page.goto(base+'/#quiz')
  page.locator('.option').nth(1).click()
  assert 'Good reasoning' in page.locator('#quiz-feedback').inner_text()
  page.goto(base+'/#events')
  assert page.locator('#event-results .catalog-card').count()==6
  page.select_option('#filter-type','Webinar')
  assert page.locator('#event-results .catalog-card').count()==1
  page.locator('#filter-date').fill('2027-01-01')
  assert 'No scheduled events match' in page.locator('#event-results').inner_text()
  page.locator('#filter-date').fill('')
  page.get_by_role('button',name='Calendar view',exact=True).click()
  month=page.locator('.calendar-panel h2').inner_text()
  page.get_by_role('button',name='Next month').click()
  assert month!=page.locator('.calendar-panel h2').inner_text()
  page.goto(base+'/#event/cloud-workshop')
  page.locator('#calendar-form input').fill('2027-02-10')
  with page.expect_download() as info:page.get_by_role('button',name='Download personal reminder',exact=False).click()
  content=Path(info.value.path()).read_text()
  assert 'DTSTART;VALUE=DATE:20270210' in content and 'Not a scheduled event' in content
  page.get_by_role('button',name='Save sample event',exact=True).click()
  page.locator('#auth-form').wait_for()
  page.evaluate('setLearner({uid:"phase-a"})')
  page.wait_for_url('**/#event/cloud-workshop')
  page.get_by_role('button',name='Save sample event',exact=True).click()
  assert page.get_by_role('button',name='Remove saved sample',exact=True).is_visible()
  page.goto(base+'/#course/0')
  page.get_by_role('button',name='Save this path',exact=True).click()
  assert page.get_by_role('button',name='Remove saved path',exact=True).is_visible()
  assert page.evaluate("JSON.parse(localStorage['tcm:phase-a'])[0].includes(0)")
  page.goto(base+'/#project/0')
  page.locator('.check-label input').check()
  page.goto(base+'/#topic/0/3')
  page.locator('.option').nth(1).click()
  assert 'Correct' in page.locator('#feedback').inner_text()
  page.goto(base+'/#dashboard')
  assert '1 of 6' not in page.locator('main').inner_text() # dashboard uses visual count
  assert page.locator('.dashboard-count strong').inner_text().startswith('1')
  assert 'Designing for a busy website' in page.locator('main').inner_text()
  page.evaluate('setLearner({uid:"phase-b"})')
  assert page.locator('.dashboard-count strong').inner_text().startswith('0')
  assert 'No sample events saved yet' in page.locator('main').inner_text()
  page.evaluate('setLearner({uid:"phase-a"})')
  assert page.locator('.dashboard-count strong').inner_text().startswith('1')
  page.set_viewport_size({'width':320,'height':900})
  assert page.get_by_role('link',name='My learning dashboard',exact=True).is_visible()
  assert page.evaluate('document.documentElement.scrollWidth')<=320
  page.set_viewport_size({'width':1440,'height':1000})
  page.evaluate('setLearner(null)')
  page.goto(base+'/#login')
  assert page.get_by_role('button',name='Continue with Google').count()==1
  assert page.get_by_role('button',name='Continue with Facebook').count()==0
  page.get_by_role('button',name='Search the platform',exact=True).click()
  page.locator('#global-query').fill('workshop')
  assert page.locator('#global-results a').count()>=1
  page.get_by_role('button',name='Close search',exact=True).click()
  routes=['home','explore','paths','area/0','area/1','area/2','area/3','area/4','area/5','course/0','practice','projects','project/0','quiz','events','event/cloud-workshop','challenges','challenge/resilience','career','career/gaps','career/interviews','career/certifications','career/jobs','role/0','community','community/teammates','community/guidelines','onboarding','preview','planned/labs','login','signup']
  for width in [1440,1024,768,390,320]:
   page.set_viewport_size({'width':width,'height':950})
   for route in routes:
    page.goto(base+'/#'+route)
    page.wait_for_timeout(25)
    assert page.evaluate('document.documentElement.scrollWidth')<=width,(width,route,page.evaluate('document.documentElement.scrollWidth'))
    assert page.locator('main h1').count()>=1,(width,route,'missing heading')
  page.goto(base+'/#preview')
  page.get_by_role('tab',name='02. Experiment',exact=True).click()
  page.locator('#sample-range').fill('4')
  assert 'smallest resilient fleet' in page.locator('#sample-result').inner_text()
  page.get_by_role('tab',name='02. Experiment',exact=True).press('ArrowRight')
  assert page.locator('#tab-apply').get_attribute('aria-selected')=='true'
  page.goto(base+'/#home')
  page.locator('#menu-toggle').click()
  page.locator('.nav-group summary').first.click()
  page.get_by_role('link',name='Events & Hackathons',exact=True).first.click()
  page.wait_for_function("document.querySelector('main h1')?.textContent==='Be where the ideas happen.'")
  page.goto(base+'/#home')
  page.emulate_media(reduced_motion='reduce')
  assert page.locator('.ribbon-track').evaluate('(e)=>getComputedStyle(e).animationName')=='none'
  assert page.locator('.node').first.evaluate('(e)=>getComputedStyle(e).animationName')=='none'
  assert not page.locator('#opportunity-pause').is_visible()
  print(json.dumps({'passed':'phase-one navigation, 32 public routes at five widths, onboarding, practice filters, quiz, event filters/calendar/download/save, identity isolation, real course challenge, global search, keyboard tabs, motion controls and reduced motion','browser_errors':errors}))
  assert not errors,errors
  browser.close()
finally:
 server.terminate()

