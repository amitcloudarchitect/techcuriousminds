from playwright.sync_api import sync_playwright
import json,subprocess,time,os
from pathlib import Path
root=Path(__file__).resolve().parents[1]
server=subprocess.Popen(["node",str(root/"server.mjs")],env={**os.environ,"PORT":"8365"})
time.sleep(.5)
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('BROWSER_PATH',p.chromium.executable_path),args=['--no-sandbox','--single-process','--no-zygote'])
 page=browser.new_page(viewport={'width':1440,'height':1050})
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 # Test the public UI independently of Firebase network availability.
 page.route('**/auth.js',lambda r:r.fulfill(content_type='text/javascript',body='window.enabledProviders=["google.com","password"];'))
 page.goto('http://127.0.0.1:8365')
 page.wait_for_timeout(1100)
 page.screenshot(path='/tmp/tcm-desktop.png',full_page=True)
 assert page.locator('h1').inner_text().startswith('Turn your')
 assert page.locator('.path-tile').count()==6
 assert page.locator('.ribbon-set[aria-hidden="true"] a[tabindex="-1"]').count()==6
 page.get_by_role('button',name='Pause animations').click()
 assert page.locator('.ribbon-track').evaluate('(e)=>getComputedStyle(e).animationPlayState')=='paused'
 page.get_by_role('button',name='Resume animations').click()
 page.locator('.topic-pill').first.focus()
 assert page.locator('.ribbon-track').evaluate('(e)=>getComputedStyle(e).animationPlayState')=='paused'
 page.get_by_role('tab',name='02. Experiment').click()
 page.locator('#sample-range').fill('4')
 assert 'smallest resilient fleet' in page.locator('#sample-result').inner_text()
 page.get_by_role('tab',name='03. Apply').click()
 assert 'zone goes offline' in page.locator('#sample-content').inner_text()
 page.get_by_role('tab',name='03. Apply').press('ArrowLeft')
 assert page.locator('#tab-try').get_attribute('aria-selected')=='true'
 for width in [1440,1024,768,390,320]:
  page.set_viewport_size({'width':width,'height':900})
  assert page.evaluate('document.documentElement.scrollWidth')<=width,(width,page.evaluate('document.documentElement.scrollWidth'))
 page.set_viewport_size({'width':390,'height':844})
 page.goto('http://127.0.0.1:8365/#home')
 page.wait_for_timeout(1100)
 page.evaluate('window.scrollTo(0,0)')
 page.screenshot(path='/tmp/tcm-mobile.png',full_page=True)
 page.locator('#menu-toggle').click()
 assert page.locator('#links').is_visible()
 page.get_by_role('link',name='How It Works',exact=True).click()
 page.wait_for_timeout(100)
 assert page.locator('#how-section').is_visible()
 page.goto('http://127.0.0.1:8365/#login')
 assert page.get_by_role('button',name='Continue with Google').count()==1
 assert page.get_by_role('button',name='Continue with Facebook').count()==0
 assert page.get_by_role('button',name='Continue with Microsoft / Outlook').count()==0
 for route in ['paths','practice','career','signup','topic/0','progress','saved','dashboard']:
  page.goto('http://127.0.0.1:8365/#'+route)
  page.wait_for_timeout(50)
  assert page.evaluate('document.documentElement.scrollWidth')<=390,route
 page.goto('http://127.0.0.1:8365/#paths')
 page.get_by_role('button',name='Search',exact=True).click()
 page.locator('dialog input').fill('cloud architect')
 assert page.locator('#results a').count()==1
 page.get_by_role('button',name='Close',exact=True).click()
 for route in ['topic/0','dashboard','progress','saved']:
  page.goto('http://127.0.0.1:8365/#'+route)
  assert page.locator('#auth-form').count()==1
 # Exercise existing course logic with a simulated authenticated account.
 page.evaluate('setLearner({uid:"ui-test-a"})')
 page.goto('http://127.0.0.1:8365/#topic/0/3')
 page.locator('.option').nth(1).click()
 assert 'Correct' in page.locator('#feedback').inner_text()
 page.evaluate('setLearner({uid:"ui-test-b"})')
 page.goto('http://127.0.0.1:8365/#dashboard')
 assert '0 of 6' in page.locator('main').inner_text()
 page.evaluate('setLearner({uid:"ui-test-a"})')
 page.goto('http://127.0.0.1:8365/#dashboard')
 assert '1 of 6' in page.locator('main').inner_text()
 page.evaluate('setLearner(null)')
 page.goto('http://127.0.0.1:8365/#home')
 page.emulate_media(reduced_motion='reduce')
 assert page.locator('.ribbon-track').evaluate('(e)=>getComputedStyle(e).animationName')=='none'
 assert page.locator('.node').first.evaluate('(e)=>getComputedStyle(e).animationName')=='none'
 assert not page.locator('#motion-toggle').is_visible()
 assert page.locator('.landing-hero h1').is_visible()
 print(json.dumps({'passed':'responsive layout, sample tabs and keyboard, simulator, banner pause/focus, provider filtering, route gates, challenge, account isolation, reduced motion','errors':errors}))
 assert not errors,errors
 browser.close()
 server.terminate()
