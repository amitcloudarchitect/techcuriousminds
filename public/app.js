const $=q=>document.querySelector(q), main=$('main'), dialog=$('dialog')
const paths={search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',saved:'M5 3h14v19l-7-5-7 5Z',next:'M4 12h16m-6-6 6 6-6 6',user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',lab:'M8 3h8M10 3v7L4 20q0 1 2 1h12q2 0 2-1l-6-10V3M8 15h8'}
const icon=(k,n=20,fill=false)=>`<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="${fill?'currentColor':'none'}"><path d="${paths[k]||k}"/></svg>`
const link=(url,label,cls='btn')=>`<a class="${cls}" href="#${url}">${label} ${icon('next',17)}</a>`
const art=`<svg aria-hidden="true" viewBox="0 0 600 340">
<defs>
<linearGradient id="face" x2="1" y2="1"><stop stop-color="#69f5ff"/><stop offset=".44" stop-color="#327eff"/><stop offset="1" stop-color="#3938cf"/></linearGradient>
<linearGradient id="edge"><stop stop-color="#215ced"/><stop offset=".48" stop-color="#54caff"/><stop offset=".52" stop-color="#1330a1"/><stop offset="1" stop-color="#4378ff"/></linearGradient>
<pattern id="mesh" width="80" height="40" patternUnits="userSpaceOnUse"><path d="M0 20 40 0 80 20 40 40Z" stroke="#679eff" stroke-opacity=".18" fill="none"/></pattern>
<filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="10"/></filter>
<g id="chip"><path d="M-130 0v18q0 5 8 9L-10 83q10 5 20 0l112-56q8-4 8-9V0" fill="url(#edge)" stroke="#639cff"/>
<path d="M-122-7 -10-63q10-5 20 0L122-7q16 7 0 14L10 63q-10 5-20 0L-122 7q-16-7 0-14" stroke="#a2eeff" stroke-width="2" fill="url(#face)"/>
<path d="M-105 28l25 13m8 4 5 2" stroke="#abffff" stroke-width="3"/></g></defs>
<path d="M0 170 340 0h260v340H215Z" fill="url(#mesh)"/>
<g transform="translate(308 204)">
${[1,-1].map(s=>`<g transform="scale(${s} 1)" stroke="#68caff" fill="none"><path d="M90-18 186-66v-40l50-25M70 48l64 32h62l70 35M100 20l85 42h55M95 6l92-46h43"/><g fill="#92ffff"><circle cx="236" cy="-131" r="4"/><circle cx="240" cy="62" r="4"/><circle cx="196" cy="80" r="3"/><circle cx="230" cy="-40" r="4"/></g></g>`).join('')}
${[10,-43,-96].map(y=>`<ellipse cy="${y+16}" rx="128" ry="50" fill="#27daff" filter="url(#glow)"/><use href="#chip" y="${y}"/>`).join('')}
<path d="M-48-106 -70-95 -48-84M48-106 70-95 48-84M17-119 -17-70" stroke="white" stroke-width="9" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
</g>
${[[108,170,0],[503,104,2],[457,253,1]].map(([x,y,i])=>`<g transform="translate(${x} ${y})"><rect x="-30" y="-30" width="60" height="60" rx="16" fill="#183e89" stroke="#78cfff"/><g transform="translate(-17 -17)" color="#acffff">${icon(topics[i][3],34)}</g></g>`).join('')}</svg>`
let saved=[],done=[]
let learner=null

function persist(){try{if(learner)localStorage['tcm:'+learner.uid]=JSON.stringify([saved,done])}catch{$('footer span').textContent='Progress available for this session only'}}
function complete(id){if(!done.includes(id))done.push(id);persist()}
$('#tools').innerHTML=`<button aria-label="Search" onclick="search()">${icon('search',22)}</button><a class="tag" href="#saved" aria-label="Saved paths">${icon('saved',21)}</a><a class="avatar tag" href="#progress" aria-label="My progress">${icon('user')}</a>`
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
function render(){
 const [page,id,m]=location.hash.slice(1).split('/'),i=Number(id),t=topics[i],mode=Number(m)||0
 dialog.close()
 document.querySelectorAll('#links a').forEach(a=>a.classList.toggle('active',a.hash==='#'+(page==='topic'?'paths':page||'home')))
 const count=done.filter(Number.isInteger).length
 if(page==='topic'&&t&&modes[mode]){
 main.innerHTML=`<a href="#paths" class="blue">← Learning paths</a><div class="panel"><div class="eyebrow">${t[0]} / Free introduction</div><h2>${t[1]}</h2>
 <div class="filters">${modes.map((s,j)=>`<a class="${mode===j?'active':''}" href="#topic/${i}/${j}">${s}</a>`).join('')}</div>
 <section id="lesson"></section></div><div class="panel"><div class="eyebrow">Planned · Paid advanced lab</div><h3>${t[11]}</h3></div>`
 const lesson=$('#lesson')
 if(mode===0)lesson.innerHTML=`<h3>Key idea</h3><p>${t[5]}</p>${link('topic/'+i+'/3','Try the challenge')}`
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
 else lesson.innerHTML=`<h3>${t[0]} ${modes[mode].toLowerCase()} coming soon</h3><p>Try the free Cloud ${mode===1?'capacity simulator':'scaling game'} while this activity is in development.</p>${link('topic/0/'+mode,'Try Cloud')}`
 }else if(page==='practice'){
 main.innerHTML='<h2>Practice</h2><p>Choose an activity to get started.</p>'+modes.slice(1).map((s,j)=>`<div class="panel"><h3>${s}</h3><p>${['Adjust capacity during an outage.','Handle three traffic spikes with the smallest fleet.','Test a decision and get instant feedback.','Build a portfolio project from a workplace brief.'][j]}</p><div class="filters">${topics.slice(0,j<2?1:6).map((u,k)=>`<a href="#topic/${k}/${j+1}">${u[0]} →</a>`).join('')}</div></div>`).join('')
 }else if(page==='career'){
 main.innerHTML=`<h2>Career hub</h2><div class="panel"><h3>Choose your starting point</h3><p><b>New to tech?</b> Start with theory and test one idea in a challenge.</p><p><b>Switching roles?</b> Pick a target role below and build a portfolio example.</p><p><b>Experienced engineer?</b> Extend the brief with failure cases, costs and a design review.</p></div><div class="grid">${topics.map((u,k)=>`<article class="card"><h3>${u[4]}</h3><p>${u[10]}</p>${link('topic/'+k+'/4','Open brief','blue tag')}</article>`).join('')}</div>`
 }else if(page==='progress')main.innerHTML=`<h2>My progress</h2><div class="panel"><h3>${count} of 6 introductions complete</h3><progress value="${count}" max="6"></progress><p>Pass a path’s challenge to complete its introduction.</p><p>Cloud lab · ${done.includes('lab')?'Completed':'Pending'} &nbsp; / &nbsp; Cloud game · ${done.includes('game')?'Completed':'Pending'}</p></div>${cards()}`
 else if(page==='saved')main.innerHTML='<h2 class="heading">Saved paths</h2>'+(saved.length?cards(saved):'<p>Use the bookmark on a path to save it here.</p><br>'+link('paths','Explore paths'))
 else if(page==='paths')main.innerHTML='<h2>Learning paths</h2><p>Start with a free introduction. Choose a challenge or a workplace project when you’re ready.</p><br>'+cards()
 else main.innerHTML=`<section class="hero">${art}<div class="eyebrow">TechCuriousMinds Academy</div><h1>Learn by <em>doing.</em></h1><p>Build real-world tech skills with hands-on labs, interactive games and practical challenges.</p><div class="actions">${link('paths','Explore paths')}<a class="btn ghost" href="#topic/0/1">${icon('lab',17)} Try a lab</a></div></section>
 <div class="row heading"><h2>Learning paths</h2>${link('paths','View all','tag blue')}</div>${cards()}
 <div class="panel"><h3>From learning to your next role</h3><p>Explore six roles and build a project you can discuss in an interview.</p>${link('career','Visit career hub','blue tag')}</div>`
 window.scrollTo(0,0)
}
function answer(i,j){
 const t=topics[i],correct=j===t[8]
 if(correct)complete(i)
 $('#feedback').innerHTML=correct?`<b>Correct · Introduction complete</b><p>${t[9]}</p>${link('topic/'+i+'/4','Apply it at work')}`:`<b>Try again</b><p>${t[5]}</p>`
}
function game(round){
 const demand=[175,410,300][round]
 if(round===3){complete('game');$('#lesson').innerHTML='<h3>3 / 3 · All traffic served!</h3><button class="btn" onclick="game(0)">Play again</button>';return}
 $('#lesson').innerHTML=`<h3>Traffic rush · Round ${round+1} of 3</h3><p>Serve ${demand} requests/sec with the fewest instances. Each handles 100 requests/sec. Keep one extra for failover.</p><div class="actions">${[2,3,4,5,6].map(n=>`<button class="btn" onclick="check(${round},${n-Math.ceil(demand/100)-1})">${n}</button>`).join('')}</div><p aria-live="polite" id="hint"></p>`
}
function check(round,diff){if(!diff)game(round+1);else $('#hint').textContent=diff>0?'Too much spare capacity. Try fewer.':'Too few to survive a failure. Try more.'}
onhashchange=render
render()

const baseRender=render
render=function(){
 baseRender()
 const page=location.hash.slice(1).split('/')[0]
 if(page&&page!=='home')return
 
 main.innerHTML=`<div class="workspace-head"><div><div class="eyebrow">WELCOME TO TECHCURIOUSMINDS</div><h1>Learn emerging technology<span>.</span></h1><p>Practical technology learning for students, career switchers and working professionals.</p></div>${link(learner?'dashboard':'login',learner?'My learning area':'Sign in','tag blue')}</div>
 <section class="hero dashboard-hero">${art}<div class="eyebrow">UNDERSTAND. EXPERIMENT. APPLY.</div><h2>Build real skills.<br>Learn through <em>practice.</em></h2><p>TechCuriousMinds helps you understand emerging technologies and apply them through theory, practical labs, games, challenges and real workplace problems.</p><div class="actions">${link('paths','Explore learning paths')}<a class="btn ghost" href="#practice">${icon('lab',17)} Try an activity</a></div><div class="hero-foot">CLOUD · DATA · AI · MICROSERVICES · QUANTUM · CYBERSECURITY</div></section>
 <div class="row heading"><div><div class="eyebrow">HOW LEARNING WORKS HERE</div><h2>From your first concept to real application.</h2></div></div>
 <section class="grid" aria-label="How learning works">
 <article class="panel"><div class="eyebrow">01 / UNDERSTAND</div><h3>Make the concepts clear</h3><p>Start with concise theory and examples. Explore the free introductions across six technology areas.</p>${link('paths','Find a subject','tag blue')}</article>
 <article class="panel"><div class="eyebrow">02 / EXPERIMENT</div><h3>Learn by trying</h3><p>Test your understanding with challenges and feedback. Try the Cloud simulator and game, with more labs planned.</p>${link('practice','Explore activities','tag blue')}</article>
 <article class="panel"><div class="eyebrow">03 / APPLY</div><h3>Connect skills to careers</h3><p>Work through realistic project briefs. Build examples you can use to explain your decisions in interviews and at work.</p>${link('career','Explore career projects','tag blue')}</article>
 </section>
 <div class="row heading"><div><div class="eyebrow">FIND YOUR DIRECTION</div><h2>One curiosity. Countless possibilities.</h2></div>${link('paths','Explore all paths','tag blue')}</div>${cards()}
 <section class="panel"><div class="eyebrow">A STARTING POINT FOR EVERY LEARNER</div><h2>Build skills for the opportunity ahead.</h2><p><b>Students and beginners</b> — build foundations and practise your first technology decisions.</p><p><b>Career switchers</b> — explore a new role through structured introductions and practical projects.</p><p><b>Working professionals</b> — connect new technologies to the problems you solve every day.</p></section><section class="panel"><h2>Start with curiosity. Keep learning through practice.</h2><p>Free introductions across six technology areas. Cloud includes our first interactive lab and game. Paid advanced labs are planned as the curriculum expands.</p><details><summary>Do I need an account?</summary><p>You can explore the platform freely. Sign in to enter your learning area and save progress.</p></details><details><summary>Do I need prior experience?</summary><p>Start with an introductory concept or explore a project brief that matches your experience.</p></details><details><summary>What can I build for my career?</summary><p>Use the career hub’s workplace briefs to develop portfolio examples and practise explaining your decisions.</p></details></section><section class="career-banner"><div><div class="eyebrow">LEARN IT. BUILD IT. SHOW IT.</div><h2>Make your next career move tangible.</h2><p>Turn workplace problems into portfolio projects worth talking about.</p></div>${link('career','Discover career paths')}</section>`
}
onhashchange=render
render()

const publicRender=render
render=function(){
 const page=location.hash.slice(1).split('/')[0]
 const privatePage=['dashboard','progress','saved'].includes(page)||page==='topic'
 if(privatePage&&!learner){loginView();return}
 if(page==='login'||page==='signup'){loginView(page==='signup');return}
 if(page==='dashboard'){
 const count=topics.filter((_,i)=>done.includes(i)).length
 main.innerHTML='<div class="eyebrow">MY LEARNING AREA</div><h1>Your learning dashboard</h1><div class="panel"><h3>'+count+' of 6 introductions complete</h3><progress max="6" value="'+count+'"></progress><p>Choose a path and build your skills through practice.</p></div>'+cards()+'<div class="actions">'+link('progress','View my progress')+'<button class="btn ghost" onclick="window.tcmAuth.logout()">Sign out</button></div>'
 return
 }
 publicRender()
}
function loginView(signup=false){
 main.innerHTML='<section class="panel auth-panel"><div class="eyebrow">YOUR LEARNING STARTS HERE</div><h1>'+(signup?'Create your account':'Welcome to TechCuriousMinds')+'</h1><p>Save your learning progress and explore practical technology skills.</p><div class="auth-providers">'+['Google','Microsoft / Outlook','Facebook'].map((s,i)=>'<button class="option" onclick="providerLogin('+i+')">Continue with '+s+'</button>').join('')+'</div><p>Or use your email address</p><form id="auth-form"><label>Email<input name="email" type="email" autocomplete="email" required></label><label>Password<input name="password" type="password" minlength="8" autocomplete="'+(signup?'new-password':'current-password')+'" required></label><button class="btn" type="submit">'+(signup?'Create account':'Sign in')+'</button></form><p id="auth-message" role="status" aria-live="polite"></p><button onclick="resetPassword()">Forgot password?</button><a class="blue" href="#'+(signup?'login':'signup')+'">'+(signup?'Already registered? Sign in':'Create a separate account')+'</a></section>'
 $('#auth-form').onsubmit=async event=>{event.preventDefault();await authAction(()=>window.tcmAuth.email(event.target.email.value,event.target.password.value,signup))}
}
async function authAction(action){
 const message=$('#auth-message')
 if(!window.tcmAuth){message.textContent='Sign-in is being prepared. Please try again shortly.';return}
 try{await action()}catch(e){message.textContent=e.message}
}
function providerLogin(i){authAction(()=>window.tcmAuth.provider(i))}
function resetPassword(){authAction(async()=>{const email=$('#auth-form').email.value;if(!email)throw Error('Enter your email address first.');await window.tcmAuth.reset(email);$('#auth-message').textContent='If this email is registered, a reset email will be sent.'})}
window.setLearner=user=>{
 learner=user;saved=[];done=[]
 if(user)try{[saved,done]=JSON.parse(localStorage['tcm:'+user.uid]||'[[],[]]')}catch{}
 if(user&&['login','signup'].includes(location.hash.slice(1)))location.hash='dashboard'
 else render()
}
const guestComplete=complete,guestBookmark=bookmark
complete=function(id){if(learner)guestComplete(id)}
bookmark=function(i,btn){if(!learner){location.hash='login';return}guestBookmark(i,btn)}
onhashchange=render
render()
