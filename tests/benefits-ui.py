from pathlib import Path
import os,subprocess,time,socket
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
server=subprocess.Popen(['node','server.mjs'],cwd=root,env={**os.environ,'PORT':'8385','CAREER_STORE':'','GEMINI_API_KEY':''})
try:
 for _ in range(120):
  try:
   with socket.create_connection(('127.0.0.1',8385),timeout=.2):break
  except OSError:time.sleep(.1)
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('BROWSER_PATH',p.chromium.executable_path),args=['--no-sandbox','--single-process','--no-zygote'])
  page=b.new_page(viewport={'width':1440,'height':960},reduced_motion='reduce')
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.route('**/auth.js',lambda r:r.fulfill(content_type='text/javascript',body='window.enabledProviders=["google.com","password"]'))
  base='http://127.0.0.1:8385/'
  page.goto(base)
  page.wait_for_function("document.querySelector('#cv-availability')?.textContent==='Coming soon'")
  assert page.locator('#sharing-availability').inner_text()=='Coming soon'
  assert not page.locator('#trial,.workplace-case').count()
  page.screenshot(path='/tmp/tour.png',full_page=True)
  for width in (1440,768,390,320):
   page.set_viewport_size({'width':width,'height':900})
   if width==390:page.locator('#theme-toggle').click()
   for summary in page.locator('.career-benefits summary').all():
    summary.click()
    assert page.evaluate('document.documentElement.scrollWidth')<=width,width
    summary.click()
  page.get_by_text('Mock interviews',exact=True).last.click()
  page.locator('.career-benefits a[href="#career/interviews"]').click()
  page.wait_for_selector('#practice-role')
  assert page.locator('#practice-role option').count()==18
  page.select_option('#practice-role','ai-engineer')
  assert page.locator('#career-exercise h2').inner_text()=='AI Engineer'
  assert page.locator('#career-exercise>details').count()==3
  page.locator('[data-note="0"]').fill('Example response')
  page.select_option('#practice-role','cloud-architect')
  assert page.locator('[data-note="0"]').input_value()==''
  page.select_option('#practice-role','ai-engineer')
  assert page.locator('[data-note="0"]').input_value()=='Example response'
  assert page.evaluate('document.documentElement.scrollWidth')<=320
  page.locator('#career-exercise a[href="#career/resume"]').click()
  page.wait_for_url('**/#career/resume')
  page.select_option('#practice-role','data-engineer')
  assert 'Data Engineer' in page.locator('#career-exercise').inner_text()
  assert page.evaluate('document.documentElement.scrollWidth')<=320
  page.goto(base+'#self-assessment/cloud-engineer')
  page.select_option('#check-role','ai-engineer')
  page.wait_for_url('**/#self-assessment/ai-engineer')
  page.wait_for_selector('#role-assessment-form')
  assert 'AI Engineer' in page.locator('main h1').inner_text()
  assert not errors,errors
  print('Passed homepage benefits, availability, role selection, mock interviews, profile guidance, note isolation and responsive views.')
  b.close()
finally:server.terminate()
