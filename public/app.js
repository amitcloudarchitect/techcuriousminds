const $=q=>document.querySelector(q), main=$('main'), dialog=$('dialog')
const paths={search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',saved:'M5 3h14v19l-7-5-7 5Z',next:'M4 12h16m-6-6 6 6-6 6',user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',lab:'M8 3h8M10 3v7L4 20q0 1 2 1h12q2 0 2-1l-6-10V3M8 15h8'}
const icon=(k,n=20,fill=false)=>`<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="${fill?'currentColor':'none'}"><path d="${paths[k]||k}"/></svg>`
const link=(url,label,cls='btn')=>`<a class="${cls}" href="#${url}">${label} ${icon('next',17)}</a>`
let saved=[],done=[]
let learner=null,authResolved=false

function persist(){try{if(learner)localStorage['tcm:'+learner.uid]=JSON.stringify([saved,done])}catch{$('#storage-notice').textContent='Progress available for this session only'}aMark('progress')}
function complete(id){if(!done.includes(id))done.push(id);persist()}

function search(){
 dialog.innerHTML=`<div class="row"><h2>Find a path</h2><button aria-label="Close" onclick="dialog.close()">✕</button></div><input aria-label="Search topics and roles" placeholder="Try cloud or data engineer"><div id="results"></div>`
 const field=$('input')
 field.oninput=()=>$('#results').innerHTML=topics.map((t,i)=>[t[0],t[1],t[4],t[11]].join(' ').toLowerCase().includes(field.value.toLowerCase())?`<a class="option" onclick="dialog.close()" href="#topic/${i}">${t[0]} · ${t[1]}</a>`:'').join('')||'No matching paths'
 field.oninput();dialog.showModal();field.focus()
}
function bookmark(i,btn){
 saved=saved.includes(i)?saved.filter(v=>v!==i):[...saved,i];persist()
 if(location.hash==='#saved')return render()
 btn.classList.toggle('saved');btn.innerHTML=icon('saved',20,saved.includes(i));btn.setAttribute('aria-pressed',saved.includes(i))
}
function cards(list=topics.map((_,i)=>i)){
 return '<div class="grid">'+list.map(i=>{
 const [name,desc,c,d]=topics[i],s=saved.includes(i)
 return `<article class="card" style="--c:${c}"><div class="row"><div class="icon">${icon(d,29)}</div><button class="${s?'saved':''}" aria-label="Save ${name}" aria-pressed="${s}" onclick="bookmark(${i},this)">${icon('saved',20,s)}</button></div><h3><a href="#topic/${i}">${name}</a></h3><p>${desc}</p><div class="row meta"><span>${done.includes(i)?'✓ Introduction complete':'Free introduction'}</span><div class="tag">${done.includes(i)?'Review':'Start learning'} ${icon('next',16)}</div></div></article>`
 }).join('')+'</div>'
}
function renderLearning(){
 const [page,id,m]=location.hash.slice(1).split('/'),i=Number(id),t=topics[i],mode=Number(m)||0
 dialog.close()
 document.querySelectorAll('#links a').forEach(a=>a.classList.toggle('active',a.hash==='#'+(page==='topic'?'paths':page||'home')))
 const count=done.filter(Number.isInteger).length
 if(page==='topic'&&t&&modes[mode]){
 main.innerHTML=`<a href="#paths" class="blue">← Learning paths</a><div class="panel"><div class="eyebrow">${t[0]} / Free introduction</div><h1 class="lesson-title">${t[1]}</h1>
 <div class="filters">${modes.map((s,j)=>i&&[1,2].includes(j)?'':`<a class="${mode===j?'active':''}" href="#topic/${i}/${j}">${s}</a>`).join('')}</div>
 <section id="lesson"></section></div>`
 const lesson=$('#lesson')
 if(mode===0){lesson.innerHTML=`<h3>Key idea</h3><p>${t[5]}</p><button class="btn" id="finish-concept">Mark concept complete &amp; practise</button>`
 $('#finish-concept').onclick=()=>{complete(['cloud','data','ai','microservices','quantum','cybersecurity'][i]+'.theory');location.hash='topic/'+i+'/3'}
 }
 else if(mode===3)lesson.innerHTML=`<h3>${t[6]}</h3>${t[7].map((s,j)=>`<button class="option" onclick="answer(${i},${j})">${s}</button>`).join('')}<div aria-live="polite" id="feedback"></div>`
 else if(mode===4)lesson.innerHTML=`<h3>Portfolio task · ${t[4]}</h3><p>${t[10]}</p><p>Interview follow-up — What trade-off did you make, and how would you test your decision?</p>`
 else if(i===0&&mode===1){
 lesson.innerHTML=`<h3>Simulated lab · Survive an outage</h3><p>Serve 250 requests per second after losing one instance. Each handles 100. Find the lowest-cost fleet at ₹5 per instance per hour.</p><label>Provisioned instances <input type="range" min="1" max="8" value="2"></label><div aria-live="polite" id="capacity"></div>`
 const slider=$('input')
 slider.oninput=()=>{const n=+slider.value
 $('#capacity').innerHTML=`<b>${n} instances · ₹${5*n}/hour</b><p>Capacity after failure · ${100*(n-1)} requests/sec</p>${n<4?'Overloaded. Add capacity.':n>4?'Traffic served. Can you spend less?':'✓ Target met at minimum cost.'}`
 if(n===4)complete('lab')}
 slider.oninput()
 }else if(i===0)game(0)
 else lesson.innerHTML=`<h3>Try the ${t[0]} challenge</h3><p>Test a decision and see the reasoning behind it.</p>${link('topic/'+i+'/3','Open the challenge')}`
 }else if(page==='practice'){
 main.innerHTML='<h1>Practice</h1><p>Choose an activity to get started.</p>'+modes.slice(1).map((s,j)=>`<div class="panel"><h3>${s}</h3><p>${['Adjust capacity during an outage.','Handle three traffic spikes with the smallest fleet.','Test a decision and get instant feedback.','Build a portfolio project from a workplace brief.'][j]}</p><div class="filters">${topics.slice(0,j<2?1:6).map((u,k)=>`<a href="#topic/${k}/${j+1}">${u[0]} →</a>`).join('')}</div></div>`).join('')
 }else if(page==='career'){
 main.innerHTML=`<h1>Career hub</h1><div class="panel"><h3>Choose your starting point</h3><p><b>New to tech?</b> Start with theory and test one idea in a challenge.</p><p><b>Switching roles?</b> Pick a target role below and build a portfolio example.</p><p><b>Experienced engineer?</b> Extend the brief with failure cases, costs and a design review.</p></div><div class="grid">${topics.map((u,k)=>`<article class="card"><h3>${u[4]}</h3><p>${u[10]}</p>${link('topic/'+k+'/4','Open brief','blue tag')}</article>`).join('')}</div>`
 }else if(page==='progress')main.innerHTML=`<h1>My progress</h1><a class="text-button" href="#dashboard">View my learning score →</a><div class="panel"><h3>${count} of 6 introductions complete</h3><progress value="${count}" max="6"></progress><p>Pass a path’s challenge to complete its introduction.</p><p>Cloud lab · ${done.includes('lab')?'Completed':'Pending'} &nbsp; / &nbsp; Cloud game · ${done.includes('game')?'Completed':'Pending'}</p></div>${cards()}`
 else if(page==='saved')main.innerHTML='<h1 class="heading">Saved paths</h1>'+(saved.length?cards(saved):'<p>Use the bookmark on a path to save it here.</p><br>'+link('paths','Explore paths'))
 else if(page==='paths')main.innerHTML='<div class="row"><h1>Learning paths</h1><button class="text-button" onclick="search()">'+icon('search',18)+' Search</button></div><p>Start with a free introduction. Choose a challenge or a workplace project when you’re ready.</p><br>'+cards()
 else notFound()
 window.scrollTo(0,0)
}
function answer(i,j){
 const t=topics[i],correct=j===t[8]
 if(correct)complete(i)
 $('#feedback').innerHTML=correct?`<div class="completion"><b>Correct · Introduction complete</b></div><p>${t[9]}</p>${link('topic/'+i+'/4','Apply it at work')}`:`<b>Try again</b><p>${t[5]}</p>`
}
function game(round){
 const demand=[175,410,300][round]
 if(round===3){complete('game');$('#lesson').innerHTML='<h3>3 / 3 · All traffic served!</h3><button class="btn" onclick="game(0)">Play again</button>';return}
 $('#lesson').innerHTML=`<h3>Traffic rush · Round ${round+1} of 3</h3><p>Serve ${demand} requests/sec with the fewest instances. Each handles 100 requests/sec. Keep one extra for failover.</p><div class="actions">${[2,3,4,5,6].map(n=>`<button class="btn" onclick="check(${round},${n-Math.ceil(demand/100)-1})">${n}</button>`).join('')}</div><p aria-live="polite" id="hint"></p>`
}
function check(round,diff){if(!diff)game(round+1);else $('#hint').textContent=diff>0?'Too much spare capacity. Try fewer.':'Too few to survive a failure. Try more.'}

const accountProviders=[
 ['Google','google.com',`<path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.56c2.08-1.92 3.28-4.74 3.28-8.09Z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76c-.98.66-2.23 1.05-3.72 1.05-2.87 0-5.31-1.94-6.18-4.55H2.15v2.84A11 11 0 0 0 12 23Z"/><path fill="#FBBC05" d="M5.82 14.08a6.61 6.61 0 0 1 0-4.16V7.08H2.15a11 11 0 0 0 0 9.84Z"/><path fill="#EA4335" d="M12 5.37c1.62 0 3.06.56 4.2 1.64l3.15-3.15A10.54 10.54 0 0 0 12 1a11 11 0 0 0-9.85 6.08l3.67 2.84C6.69 7.31 9.13 5.37 12 5.37Z"/>`],
 ['Microsoft','microsoft.com','<path fill="#f25022" d="M1 1h10.5v10.5H1z"/><path fill="#7fba00" d="M12.5 1H23v10.5H12.5z"/><path fill="#00a4ef" d="M1 12.5h10.5V23H1z"/><path fill="#ffb900" d="M12.5 12.5H23V23H12.5z"/>'],
 ['Facebook','facebook.com','<circle cx="12" cy="12" r="11.5" fill="#0866ff"/><path fill="#fff" d="M14 23.4V15h2.8l.5-3.2H14V10c0-1.1.4-1.8 1.9-1.8h1.6V5.4c-.7-.1-1.6-.2-2.5-.2-3.1 0-4.8 1.8-4.8 4.9v1.7H7.5V15h2.7v8.4Z"/>']
]
function loginView(signup=false){
 const enabled=window.enabledProviders||[],email=enabled.includes('password')
 const options=accountProviders.map(([name,id,logo],i)=>enabled.includes(id)?
  `<button type="button" data-provider="${i}" aria-label="Continue with ${name}" title="Continue with ${name}"><svg aria-hidden="true" viewBox="0 0 24 24" width="26" height="26">${logo}</svg></button>`:'').join('')
 main.className='account-page'
 main.innerHTML=`<section aria-labelledby="account-heading">
   <h1 id="account-heading">${signup?(email?'Sign up with email':'Create your account'):'Sign in to continue your learning journey'}</h1>
   ${email?`<form id="auth-form">
    ${signup?'<label>Full name<input name="fullName" autocomplete="name" maxlength="100" required></label>':''}
    <label>Email<input name="email" type="email" autocomplete="email" required></label>
    <div id="password-step" hidden><label>Password<input name="password" type="password" autocomplete="${signup?'new-password':'current-password'}" ${signup?'minlength="8"':''} required disabled></label>
    ${signup?'<small>Use at least 8 characters.</small>':'<button type="button" id="reset-password">Forgot password?</button>'}</div>
    <button type="submit">Continue</button>
   </form>`:''}
   <p id="auth-message" role="status">${email||options?'':window.tcmAuth?'Sign-in is unavailable. Please retry later.':'Connecting to sign-in…'}</p>
   ${options?`<div class="login-divider">${email?'Other ':''}${signup?'sign-up':'sign-in'} options</div><div class="provider-icons">${options}</div>`:''}
   ${email?`<p class="account-switch">${signup?'Already have an account? <a href="#login">Sign in</a>':'Don’t have an account? <a href="#signup">Sign up</a>'}</p>`:''}
   ${signup?'<p class="account-terms">By creating an account, you agree to our <a href="#terms">Terms of Use</a> and acknowledge our <a href="#privacy">Privacy Policy</a>.</p>':''}
  </section>`
 main.querySelectorAll('[data-provider]').forEach(b=>b.onclick=()=>providerLogin(Number(b.dataset.provider)))
 if(!email)return
 const form=$('#auth-form'),fields=form.elements,step=$('#password-step')
 if(!signup)$('#reset-password').onclick=resetPassword
 form.onsubmit=event=>{
  event.preventDefault()
  const name=fields.fullName?.value.trim()
  if(signup&&!name){fields.fullName.focus();$('#auth-message').textContent='Enter your full name.';return}
  if(step.hidden){
   step.hidden=false
   fields.password.disabled=false
   fields.password.focus()
   form.querySelector('[type=submit]').textContent=signup?'Create account':'Sign in'
   $('#auth-message').textContent=''
   return
  }
  authAction(()=>window.tcmAuth.email(fields.email.value.trim(),fields.password.value,signup,name))
 }
}
async function authAction(action){
 const message=$('#auth-message')
 if(!window.tcmAuth){message.textContent='Sign-in is being prepared. Please try again shortly.';return}
 const buttons=main.querySelectorAll('button')
 buttons.forEach(b=>b.disabled=true)
 message.textContent='Please wait…'
 try{await action();if(message.textContent==='Please wait…')message.textContent=''}
 catch(e){message.textContent=e.message}
 finally{buttons.forEach(b=>b.disabled=false)}
}
function providerLogin(i){authAction(()=>window.tcmAuth.provider(i))}
function resetPassword(){
 const input=$('#auth-form').elements.email,message=$('#auth-message')
 if(!input.reportValidity())return
 authAction(async()=>{await window.tcmAuth.reset(input.value.trim());message.textContent='If this email is registered, a reset email will be sent.'})
}
window.setLearner=user=>{
 if(!authResolved&&!user&&main.classList.contains("account-page")){authResolved=true;return}
 authResolved=true
 tResult=tAttempt=null;cProfile=null;cAssessment={}
 careerOnSignIn(user)
 learner=user;saved=[];done=[]
 if(user)try{[saved,done]=JSON.parse(localStorage['tcm:'+user.uid]||'[[],[]]')}catch{}
 const open=()=>{
 if(user&&['login','signup'].includes(location.hash.slice(1))){
  const next=sessionStorage.getItem('studyReturn')||''
  sessionStorage.removeItem('studyReturn')
  location.replace(sessionStorage.getItem('employerAccess')==='1'?'#employers/directory':next==='goal'?'#goal':/^study\/[a-z]+(\/[a-z0-9-]+)?$/.test(next)?'#'+next:'#dashboard')
  sessionStorage.removeItem('employerAccess')
 }
 else render()
 }
 if(!user){open();return}
 // On a browser that has not loaded this account yet, wait briefly so saved work shows first.
 if(aMeta(user.uid).ready){open();aPull();return}
 Promise.race([aPull(false),new Promise(resolve=>setTimeout(()=>resolve('slow'),6000))]).then(result=>{
  if(learner!==user)return
  open()
  if(result==='slow')aPull()
 })
}
const outcomes=['Design resilient cloud infrastructure','Turn raw data into reliable insights','Build AI grounded in useful information','Design APIs that handle retries safely','Understand quantum measurement','Apply least-privilege access']
let sampleMode='concept'
function sampleTab(mode){
 sampleMode=mode
 document.querySelectorAll('[role="tab"]').forEach(el=>{const active=el.id==='tab-'+mode;el.setAttribute('aria-selected',active);el.tabIndex=active?0:-1})
 const content=$('#sample-content');content.setAttribute('aria-labelledby','tab-'+mode)
 if(mode==='concept')content.innerHTML='<div class="sample-index">THE IDEA IN 30 SECONDS</div><h3>Give your website a little breathing room.</h3><p>Each instance serves 100 requests per second. Your website needs to serve 250. Three instances can handle the traffic, but losing one leaves you short.</p><div class="capacity-visual"><span>100</span><b>+</b><span>100</span><b>+</b><span>100</span><b>= 300</b></div><p class="sample-hint">Keep spare capacity so a single failure doesn’t become an outage.</p><button class="text-button" onclick="sampleTab(\'try\')">Try the simulator →</button>'
 else if(mode==='try'){content.innerHTML='<div class="sample-index">YOUR TURN TO EXPERIMENT</div><h3>How many instances would you choose?</h3><p>Handle 250 requests/sec after one failure. Find the smallest fleet that works.</p><label for="sample-range">Provisioned instances <output id="sample-count">3</output></label><input id="sample-range" type="range" min="1" max="8" value="3"><div id="sample-result" aria-live="polite"></div>';$('#sample-range').oninput=updateSample;updateSample()}
 else content.innerHTML='<div class="sample-index">TAKE IT INTO THE REAL WORLD</div><h3>Now think like a cloud engineer.</h3><p>You found room for one instance to fail. What happens if a whole zone goes offline?</p><ul><li>Sketch the traffic flow across two zones.</li><li>Explain how much spare capacity you would keep.</li><li>Describe how you would test your design.</li></ul>'+link('topic/0','Explore the Cloud path','text-button')
}
function updateSample(){
 const n=Number($('#sample-range').value);$('#sample-count').textContent=n
 $('#sample-result').innerHTML='<div class="sample-capacity"><strong>'+((n-1)*100)+'</strong><span>requests/sec available<br>after one failure</span></div><p class="sample-status '+(n>=4?'success':'')+'">'+(n<4?'Not enough room yet. Try adding an instance.':n===4?'That works! Four is the smallest resilient fleet.':'Traffic served. Can you do it with fewer instances?')+'</p>'
}
function syncThemeButton(){
 const button=$('#theme-toggle')
 if(!button)return
 const dark=document.documentElement.dataset.theme==='dark'
 button.setAttribute('aria-checked',String(dark))
 button.title=dark?'Switch to light theme':'Switch to dark theme'
 button.innerHTML=icon(dark?'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5':'M20.7 14A9 9 0 0 1 10 3.3 9 9 0 1 0 20.7 14Z',20)
}
function applyTheme(theme){
 document.documentElement.dataset.theme=theme
 $('meta[name="theme-color"]').content=theme==='dark'?'#0c1423':'#ffffff'
 syncThemeButton()
}
function toggleTheme(){
 const theme=document.documentElement.dataset.theme==='dark'?'light':'dark'
 applyTheme(theme)
 try{localStorage.setItem('tcm-theme',theme)}catch{}
}
window.addEventListener('storage',event=>{
 if(event.key==='tcm-theme'||event.key===null)applyTheme(event.newValue==='light'?'light':'dark')
})
function render(){
 main.classList.remove('platform-page','experience-home','solutions-page','career-front','ai-workshop-page');document.querySelectorAll('header details[open]').forEach(d=>d.open=false)
 const page=location.hash.slice(1).split('/')[0]||'home'
 setMobileMenu(false)
 dialog.close()
 cEpoch++;tEpoch++;window.scrollTo(0,0)
 if(!learner&&page==='employers'&&location.hash.includes('/'))sessionStorage.setItem('employerAccess','1')
 if(page==='home')sessionStorage.removeItem('employerAccess')
 if(shell(page))return
 if(aspireRender(page,location.hash.slice(1).split('/')))return
 if(careerRender(page,location.hash.slice(1).split('/')))return
 if(page==='ai-workshop'){renderAIPage();return}
 if(experienceRender(page))return
 if(platformRender(page,location.hash.slice(1).split('/')))return

 if(page==='home'||page==='how'){if(page==='home')renderExperienceHome();else renderSampleLesson();window.scrollTo(0,0);return}
 renderLearning()
}
const guestComplete=complete,guestBookmark=bookmark
complete=function(id){if(learner){guestComplete(id);streak(true)}}
bookmark=function(i,btn){if(!learner){location.hash='login';return}guestBookmark(i,btn)}
$('#menu-toggle').onclick=()=>setMobileMenu(!$('#links').classList.contains('open'))
window.addEventListener('scroll',()=>$('header').classList.toggle('scrolled',scrollY>10),{passive:true})
window.addEventListener('auth-config-ready',()=>{if(['login','signup'].includes(location.hash.slice(1)))render()})
$('#site-year').textContent=new Date().getFullYear()
$('#back-top').onclick=()=>{
 $('header .logo').focus({preventScroll:true})
 window.scrollTo(0,0)
}
onhashchange=render
$('#links').addEventListener('click',event=>{if(event.target.closest('a'))setMobileMenu(false)})
render()

document.querySelector('.skip').onclick=e=>{e.preventDefault();main.focus();main.scrollIntoView()}

document.addEventListener('keydown',e=>{if(!e.defaultPrevented&&e.key==='Escape'&&$('#links').classList.contains('open')){setMobileMenu(false,true)}})


