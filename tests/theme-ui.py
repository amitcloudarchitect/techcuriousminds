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
  context=b.new_context(viewport={'width':1440,'height':960},color_scheme='light',reduced_motion='reduce')
  page=context.new_page()
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  context.route('**/auth.js',lambda r:r.fulfill(content_type='text/javascript',body='window.enabledProviders=["google.com","password"];window.setLearner(null)'))
  page.goto(base)
  toggle=page.get_by_role('switch',name='Dark theme')
  def check(dark):
   assert toggle.get_attribute('aria-checked')==str(dark).lower()
   assert page.locator('html').get_attribute('data-theme')==('dark' if dark else 'light')
   assert page.locator('body').evaluate('el=>getComputedStyle(el).backgroundColor')==('rgb(12, 20, 35)' if dark else 'rgb(255, 255, 255)')
  check(True)
  toggle.press('Space')
  check(False)
  page.reload()
  check(False)
  toggle.press('Enter')
  page.reload()
  check(True)
  for width in (1822,1440,1100,1024,960,901,900,768,600,430,390,360,320):
   page.set_viewport_size({'width':width,'height':860})
   footer=page.locator('.site-footer')
   assert page.evaluate('document.documentElement.scrollWidth')<=width,width
   assert footer.locator('.site-links a').count()==8
   assert footer.evaluate("""el=>[...el.querySelectorAll('a,button')].every(a=>a.getBoundingClientRect().right<=el.getBoundingClientRect().right+1&&a.scrollWidth<=a.clientWidth+1)"""),width
   if width in [1440,390]:footer.screenshot(path='/tmp/foot'+str(width)+'.png',timeout=45000)
  for route in ['tour','experience','careers','profile-demo','insights','employers']:
   page.click('.site-links a[href="#'+route+'"]')
   page.wait_for_url('**/#'+route)
   page.wait_for_selector('.showroom h1')
   page.click('#back-top')
   assert page.evaluate("document.activeElement.matches('header .logo') && scrollY===0")
   assert page.url.endswith('#'+route)
  page.evaluate("setLearner({uid:'theme-ui'})")
  page.goto(base+'/#settings')
  page.wait_for_selector('footer.site-footer')
  check(True)
  page.evaluate("setLearner(null)")
  page.wait_for_url('**/#login')
  page.goto(base+'/#home')
  toggle.click()
  check(False)
  other=page.context.new_page()
  other.goto(base)
  other.evaluate("localStorage.removeItem('tcm-theme')")
  page.wait_for_function("document.documentElement.dataset.theme==='dark'")
  other.close()
  page.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw Error('Storage blocked')}})")
  page.goto(base+'/?blocked')
  check(True)
  toggle.click()
  check(False)
  assert not errors,errors
  print('Default dark, keyboard, persistence, 13 widths, eight footer links, top focus, cross-tab reset and blocked storage passed')
  b.close()
finally:server.terminate()
