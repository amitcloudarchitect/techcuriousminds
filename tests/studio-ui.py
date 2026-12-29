from playwright.sync_api import sync_playwright
import subprocess,os,time,urllib.request,json
base='http://127.0.0.1:8387/'
server=subprocess.Popen(['node','server.mjs'],env=dict(os.environ,PORT='8387'))
try:
 for _ in range(100):
  try:urllib.request.urlopen(base);break
  except Exception:time.sleep(.2)
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('BROWSER_PATH',p.chromium.executable_path),args=['--no-sandbox','--no-zygote'])
  page=browser.new_page(reduced_motion='reduce')
  page.set_default_timeout(9000)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.route('**/auth.js',lambda r:r.fulfill(content_type='text/javascript',body='window.setLearner(null);window.tcmAuth={token:async()=>"test.token.signature"}'))
  courses=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {courses,content} from './backend/study.mjs';console.log(JSON.stringify(courses.map(content)))"]))
  def mock(r):
   assert r.request.headers['authorization']=='Bearer test.token.signature'
   path=r.request.url.split('/')[-1]
   if '.' in path:return r.fulfill(path='public/media/'+path,content_type={'webm':'video/webm','vtt':'text/vtt','png':'image/png'}[path.split('.')[-1]])
   r.fulfill(json={'course':next(c for c in courses if c['id']==path),'saved':{}})
  page.route('**/api/career/study/*',mock)
  page.route('**/api/career/media/*',mock)
  def check():
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),page.url
  page.goto(base+'#library')
  page.wait_for_selector('.st-course')
  assert page.locator('.st-course').count()==6
  for width in [360,768,1440]:
   page.set_viewport_size({'width':width,'height':820});check()
  page.fill('.st-filter input','precision')
  assert page.locator('.st-course').count()==1
  page.click('.st-course .btn')
  page.wait_for_url('**/#login')
  page.evaluate('setLearner({uid:"test"})')
  page.wait_for_selector('#st-body p')
  assert '#study/ai' in page.url
  for c in courses:
   for width in [360,1280]:
    page.set_viewport_size({'width':width,'height':850})
    page.evaluate('document.documentElement.dataset.theme=innerWidth===360?"light":"dark"')
    for key,selector in [('read-0-2','p'),('game-0','button'),('case-0','button'),('project','details'),('final','fieldset')]:
     page.goto(base+'#study/'+c['id']+'/'+key)
     page.wait_for_selector('#st-body '+selector);check()
  for i in range(4):
   page.goto(base+'#study/cloud/watch-'+str(i))
   page.wait_for_selector('video[src^="blob"]')
   page.wait_for_function('document.querySelector("video")?.textTracks[0]?.cues?.length>5')
   v=page.locator('video')
   v.evaluate('v=>v.play()')
   page.wait_for_function('document.querySelector("video").currentTime>.15')
   assert v.evaluate('v=>v.duration>45 && v.videoWidth===960 && v.webkitAudioDecodedByteCount>0 && Math.abs(v.duration-Array.from(v.textTracks[0].cues).at(-1).endTime)<2')
   v.evaluate('v=>v.pause()')
   print('Played',i,v.evaluate('v=>v.duration'),flush=True)
   page.goto(base+'#study/cloud/read-0-0')
   page.wait_for_selector('#st-body p')
  assert not errors,errors
  print('Studio checks passed')
finally:server.terminate()
