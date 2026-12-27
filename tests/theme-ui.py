"""Run with BROWSER_PATH pointing at Chromium. Sign-in is simulated."""
from pathlib import Path
import os,subprocess,time,socket
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
base='http://127.0.0.1:8392'
server=subprocess.Popen(['node','server.mjs'],cwd=root,env={**os.environ,'PORT':'8392','CAREER_STORE':''})
try:
 for _ in range(120):
  try:
   with socket.create_connection(('127.0.0.1',8392),timeout=.2):break
  except OSError:time.sleep(.1)
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('BROWSER_PATH',p.chromium.executable_path),args=['--no-sandbox','--single-process','--no-zygote'])
  page=b.new_page(viewport={'width':1440,'height':960},color_scheme='dark',reduced_motion='reduce')
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.route('**/auth.js',lambda r:r.fulfill(content_type='text/javascript',body='window.enabledProviders=["google.com","password"]'))
  page.goto(base)
  toggle=page.get_by_role('switch',name='Dark theme')
  def check(dark):
   assert toggle.get_attribute('aria-checked')==str(dark).lower()
   assert page.locator('html').get_attribute('data-theme')==('dark' if dark else 'light')
   assert page.locator('body').evaluate('el=>getComputedStyle(el).backgroundColor')==('rgb(12, 20, 35)' if dark else 'rgb(255, 255, 255)')
  check(False)
  toggle.press('Space')
  check(True)
  page.reload()
  check(True)
  page.screenshot(path='/tmp/th-home.png')
  for width in (1440,1100,1024,960,901,900,768,600,430,390,360,320):
   page.set_viewport_size({'width':width,'height':860})
   assert page.evaluate('document.documentElement.scrollWidth')<=width,width
   assert page.evaluate("""()=>{const items=Array.from(document.querySelectorAll('header nav>.logo,#links,#menu-toggle,#tools>*')).filter(e=>e.offsetWidth).map(e=>e.getBoundingClientRect()).sort((a,b)=>a.x-b.x);return items.every((r,i)=>r.right<=innerWidth+1&&(!i||r.left>=items[i-1].right-1))}"""),('header',width)
  page.locator('#menu-toggle').click()
  page.screenshot(path='/tmp/th-menu.png')
  page.keyboard.press('Escape')
  for route in ['paths','area/0','course/1','practice','ai-workshop','goal','sample-growth','career','login','dashboard']:
   page.goto(base+'/#'+route)
   if route=='dashboard':
    page.evaluate("setLearner({uid:'theme-ui'})")
    page.wait_for_selector('.score-ring')
   if route=='goal':page.wait_for_selector('#goal-form')
   if route=='sample-growth':page.wait_for_selector('.growth-ring')
   check(True)
   assert page.evaluate('document.documentElement.scrollWidth')<=320,route
   if route in ['goal','dashboard','login']:page.screenshot(path='/tmp/th-'+route+'.png')
  toggle.press('Enter')
  check(False)
  page.reload()
  check(False)
  page.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw Error('Storage blocked')}})")
  page.goto(base+'/?blocked')
  check(False)
  toggle.click()
  check(True)
  assert not errors,errors
  print('Passed default light, keyboard, persistence, mobile menu, 12 header widths, public and signed-in views, blocked storage')
  b.close()
finally:server.terminate()
