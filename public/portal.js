// Public routes show examples only. All activity routes require a session.
const visitorMenu=[
 ['tour','How It Works'],
 ['learn','Learn',[['library','Learning library'],['gather','Events & community'],['catalogue','Explore Technologies'],['experience','Learning Experience']]],
 ['careers','Careers',[['careers','Career Growth'],['insights','Industry Insights']]],
 ['employers','For Employers'],['about','About Us']
]
const publicLinks=visitorMenu.flatMap(item=>item[2]||[item])
function visitorNavigation(page){
 const anchor=([key,label])=>`<a href="#${key}" ${page===key?'aria-current="page"':''}>${label}</a>`
 return visitorMenu.map(([key,label,children])=>children?
  `<details class="public-group" name="sections"><summary>${label} ${icon('M6 9l6 6 6-6',17)}</summary><div>${children.map(anchor).join('')}</div></details>`:anchor([key,label])).join('')
}
function closePublicGroups(event){
 for(const group of document.querySelectorAll('.public-group[open]')){
  if(!group.contains(event.target)||event.target.closest('a'))group.open=false
 }
}
document.addEventListener('click',closePublicGroups)
document.addEventListener('focusin',event=>{
 if(!matchMedia('(max-width:900px)').matches){
  for(const group of document.querySelectorAll('.public-group[open]'))if(!group.contains(event.target))group.open=false
 }
})
const journeys=[
 ['Find my first job','Cloud Engineer','Coursework but no project to discuss','Practise scaling a web service','Explain a capacity decision in a first interview','cloud-engineer'],
 ['Switch careers','Data Engineer','Support experience and basic SQL','Trace how records move through a pipeline','Present a data quality project and its trade-offs','data-engineer'],
 ['Grow in my team','Cloud Architect','Running services for one team','Compare reliability and cost in a design review','Propose a resilient architecture to stakeholders','cloud-architect'],
 ['Earn a certification','Cloud certification','A broad syllabus with no study schedule','Match weak topics to a weekly study plan','Review practice results against the official exam guide','cloud-engineer'],
 ['Master a technology','AI Engineer','Familiar with prompts, new to evaluation','Test an assistant against contrasting examples','Demonstrate where the system needs human review','ai-engineer'],
 ['Prepare for interviews','Backend Engineer','Working code but little interview practice','Rehearse how to handle API retries','Explain design choices and defend a trade-off','backend-engineer']
]
const benefits=[
 ['experience','Practise through play','Stories, puzzles, challenges, games and simulations turn concepts into decisions.','Work through a workplace scenario','Try a decision and read the feedback','Apply the idea to a portfolio project'],
 ['careers','Build a plan around your skills','Check your starting point for a role and choose what to learn next.','Choose one primary goal and add secondary goals','Use a short knowledge check to spot gaps','Set a weekly pace and review your learning plan'],
 ['profile-demo','Prepare for your next interview','Turn your projects into a stronger profile, CV and interview answers.','Describe a project and the decisions you made','Rehearse three self-guided interview questions','Use profile prompts to make your evidence specific'],
 ['insights','Understand the industry','Connect technology news and role expectations to your learning.','Follow updates from official publishers','Compare role families across company types','Choose a skill to practise in your next project'],
 ['mentor-demo','Get guidance from seven AI specialists','One assistant for career planning, learning, practice, evaluation, interviews, profile advice and industry context.','Choose a specialist','Ask a focused question without confidential details','Check the suggestion before applying it'],
 ['opportunity-demo','Meet potential employers','Control whether verified employers can see your profile and selected quiz results.','Opt in and select what to share','Review introduction requests','Choose whether to share your email']
]
const goalIcons=[
 'M3 7h18v13H3ZM8 7V4h8v3M3 12q9 4 18 0M12 12v4',
 'M3 7h17m-4-4 4 4-4 4M21 17H4m4-4-4 4 4 4',
 'M3 18l6-7 4 4 8-10m-7 0h7v7',
 'M18 9a6 6 0 1 1-12 0 6 6 0 1 1 12 0M8 14l-1 8 5-3 5 3-1-8',
 'M7 6l-5 6 5 6m10-12 5 6-5 6M14 3l-4 18',
 'M3 4h18v13H10l-6 4v-4H3ZM7 9h10M7 13h6'
]
const sectionIcons=['M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 'lab','M5 4h14v17H5ZM9 11l2 2 5-5M9 17h6',goalIcons[2],
 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 8l-2 6-6 2 2-6Z',goalIcons[3],
 'M3 7h4m4 0h10M3 17h10m4 0h4M7 4h4v6H7ZM13 14h4v6h-4Z']
let aspiration=1
function portalLink(route,text){return `<a href="#${route}">${text} ${icon('next',16)}</a>`}
function picker(){
 return `<label class="pick">My goal<select id="aspiration">${journeys.map(([label],i)=>`<option value="${i}" ${i===aspiration?'selected':''}>${label}</option>`).join('')}</select></label>`
}
const stories=[
 ['From coursework to a cloud project','I know the basics of cloud computing. I’ve never had to decide how much capacity a website needs.','Cloud concepts','Capacity planning','Adjust the server count in a traffic simulation. Test what happens when one server fails.','Traffic','Servers','Capacity','A scaling plan','I can show an interviewer how I chose the server count and what happens during an outage.'],
 ['From IT support to data engineering','I use SQL to investigate support tickets. I want to build data pipelines, but I’m unsure which skills to learn next.','SQL queries','Data quality','Follow a payment through a pipeline. Practise spotting repeated events and checking the final total.','Events','Filter','Report','A data quality project','I can show how my pipeline handles duplicate payments and explain why the totals are reliable.'],
 ['From operations to architecture','I keep cloud services running. I want to take responsibility for the design, too.','Cloud operations','Design trade-offs','Compare two designs under a traffic spike. Weigh the cost of spare capacity against downtime.','Demand','Design','Cost','An architecture proposal','I can present a design review and explain which reliability trade-offs fit my team’s budget.'],
 ['From a syllabus to a study plan','I have the exam guide, but I’m spending most of my time on topics I already know.','Cloud basics','Resilient design','Use a role check to find gaps. Match each topic to the exam guide and schedule short practice sessions.','Check','Study','Review','A focused revision plan','I can map practice results to the official exam guide and decide what to revise before booking.'],
 ['From using AI to evaluating it','I can write prompts. I need a way to tell when an AI assistant should ask a person for help.','Prompting','AI evaluation','Try the AI workshop. Compare answers when the assistant has enough evidence and when policy details are missing.','Question','Evidence','Decision','An AI evaluation brief','I can demonstrate which responses are supported by evidence and where human review is needed.'],
 ['From writing code to explaining it','I can implement an API, but I struggle to explain design decisions in interviews.','API basics','Design reasoning','Rehearse an interview about a payment retry. Explain your approach, then compare it with the discussion points.','Request','Retry','Response','A rehearsed design answer','I can walk through a retry, explain how I prevent duplicate charges and defend the trade-offs.']
]
let stopReel
function mountReel(){
 const root=$('#reel'),motion=matchMedia('(prefers-reduced-motion: reduce)')
 const goals=[...root.querySelectorAll('.goal-buttons button')],chapters=[...root.querySelectorAll('.chapter')]
 const scene=$('#scene'),play=$('#play-reel'),bar=$('#playhead')
 let part=0,elapsed=0,last=0,frame=0,playing=!motion.matches,visible=false,ended=false
 const duration=8500
 function show(){
  const [title,initial,known,gap,task,a,b,c,deliverable,result]=stories[aspiration]
  const badge=(symbol,text)=>`<div class="evidence"><i>${symbol}</i>${text}</div>`
  const visual=[
   `<small>Example skill check</small>${badge('✓',known+' · familiar')}${badge('→',gap+' · learn next')}`,
   `<small>Guided practice</small><div class="sequence">${[a,b,c].map((label,i)=>`<div><i>${icon(['M4 5h16v14H4ZM4 10h16M9 10v9','M4 7h16M4 17h16M8 4v6M16 14v6','M5 12l5 5L20 7'][i],25)}</i>${label}</div>`).join('')}</div>`,
   `<small>Example outcome</small><div class="output">${icon('M5 3h10l4 4v14H5ZM9 13l2 2 5-5',44)}<strong>${deliverable}</strong></div>`
  ]
  scene.innerHTML=`<div class="script"><small>${['Where I am today','How I practise','What I can demonstrate'][part]}</small><h2>${[title,'Practise with feedback',deliverable][part]}</h2><p>${[initial,task,result][part]}</p></div><div class="evidence-sheet">${visual[part]}</div>`
  goals.forEach((button,i)=>button.setAttribute('aria-pressed',i===aspiration))
  chapters.forEach((button,i)=>button.setAttribute('aria-pressed',i===part))
 }
 function update(){
  const active=playing&&visible&&!document.hidden
  root.classList.toggle('paused',!active)
  play.textContent=ended?'↻ Replay':playing?'Ⅱ Pause':'▶ Play'
  bar.style.transform='scaleX('+((part+elapsed/duration)/3)+')'
  cancelAnimationFrame(frame)
  last=performance.now()
  if(active)frame=requestAnimationFrame(tick)
 }
 function tick(now){
  elapsed+=now-last;last=now
  if(elapsed>=duration){
   if(part===2){ended=true;playing=false;elapsed=duration}
   else{part++;elapsed=0;show()}
   update();return
  }
  bar.style.transform='scaleX('+((part+elapsed/duration)/3)+')'
  frame=requestAnimationFrame(tick)
 }
 function seek(i,run){part=i;playing=run;elapsed=0;ended=false;show();update()}
 goals.forEach((button,i)=>button.onclick=()=>{aspiration=i;seek(0,!motion.matches&&(playing||ended))})
 chapters.forEach((button,i)=>button.onclick=()=>seek(i,false))
 play.onclick=()=>{if(ended)return seek(0,true);playing=!playing;update()}
 const observer=new IntersectionObserver(([entry])=>{visible=entry.intersectionRatio>=.35;update()},{threshold:[0,.35]})
 const pause=()=>{if(motion.matches){playing=false;update()}}
 document.addEventListener('visibilitychange',update)
 motion.addEventListener('change',pause)
 observer.observe(scene)
 stopReel=()=>{observer.disconnect();cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',update);motion.removeEventListener('change',pause)}
 show();update()
}
function publicPage(route,id){
 main.className='showroom'
 const chooser=picker()+'<div id="story" aria-live="polite"></div>'
 const head=(tag,title,copy)=>`<div class="eyebrow">${tag}</div><h1>${title}</h1><p>${copy}</p>`
 if(route==='home'){
  main.classList.add('front')
  main.innerHTML=`<section class="welcome-line">${head('TECHCURIOUSMINDS  /  LEARN FOR FREE','Build the skills for <em>your next role.</em>','Choose a goal, check your skills and follow a personal plan. Learn with short videos and stories, solve puzzles, then build projects you can explain in interviews.')}<div class="st-actions"><a class="btn" href="#goal">Build my learning plan →</a><a href="#library">Explore courses</a></div></section>
  <section id="reel" aria-label="Illustrative career journey">
   <div class="goal-buttons" role="group" aria-label="Choose your goal">${journeys.map(([name],i)=>`<button>${icon(goalIcons[i],19)}<span>${name}</span></button>`).join('')}</div>
   <div class="theatre">
    <div id="scene"></div>
    <div class="play-track"><div id="playhead"></div></div>
    <div class="controls"><button id="play-reel">Play</button>${['Today','Practice','Outcome'].map((label,i)=>`<button class="chapter">0${i+1} · ${label}</button>`).join('')}<small>Illustrative example</small></div>
   </div>
   <div class="tour-next">${portalLink('tour','Explore this example workspace')}</div>
  </section>
   <div class="subject-strip">${topics.map(([name,,color,path],i)=>`<a href="#catalogue/${i}">${icon(path,24)} ${name}</a>`).join('')}</div>
   <section class="slate"><div class="eyebrow">Inside the library</div><h2>Follow an order from click to checkout.</h2><p>Watch a request travel across a network. Decide who can read a receipt, solve a release puzzle and write a project review. Or explore a different skill in any of six streams.</p><div class="st-actions">${portalLink('library/0','See the Cloud syllabus')}${portalLink('gather','Events & community')}</div></section>
   <section><h2>From learning to opportunity</h2><div class="benefit-list">${benefits.map(([url,title,copy],i)=>`<a href="#${url}"><small>0${i+1}</small><strong>${title}</strong><span>${copy}</span>${icon('next')}</a>`).join('')}</div></section>`
  main.insertAdjacentHTML('beforeend','<section class="slate"><div class="eyebrow">Your next step</div><h2>Make time for one new skill.</h2><p>Choose a role and check your starting point. Turn your available hours into a plan you can review before you start.</p><a href="#goal" class="btn">Build my learning plan →</a></section>')
  mountReel()
 }else if(route==='tour'){
  main.innerHTML=head('HOW IT WORKS  /  ILLUSTRATIVE DEMO','See your learning journey.','Choose an ambition and explore an example workspace. All figures are fictional. No assessment or personal record is created.')+chooser
 }else if(route==='catalogue'){
  const i=/^[0-5]$/.test(id)?Number(id):0
  main.innerHTML=head('COURSE CATALOGUE','Explore six technologies.','Browse each introductory syllabus. Sign in to learn, practise and save your work for free.')+
   `<div class="subject-strip">${topics.map(([name],j)=>`<a class="${i===j?'chosen':''}" href="#catalogue/${j}">${name}</a>`).join('')}</div><section class="slate"><div class="eyebrow">${topics[i][0]} · FOUNDATION</div><h2>${topics[i][1]}</h2><p>${outcomes[i]}</p><ol><li>Core concepts</li><li>${workplaceLessons[i].title} · guided exercise</li><li>Portfolio brief for a ${topics[i][4]}</li></ol><div class="st-actions">${portalLink('library/'+i,'Open syllabus')}${portalLink('experience','Explore the learning experience')}</div></section>`
 }else if(route==='about'){
  main.classList.add('about-page')
  main.innerHTML=head('ABOUT TECHCURIOUSMINDS','Learn technology by putting it to work.','TechCuriousMinds is a free learning platform for people starting a tech career, changing roles or growing in their current team.')+
   `<section class="slate"><h2>Why we built it</h2><p>Knowing the theory is one thing. Explaining how you would keep an online shop running during a sale takes practice. We bring those two parts of learning together, from the first concept to a decision you can explain in an interview.</p>${portalLink('tour','See how learning works')}</section>
   <section><h2>What you can do here</h2><div class="benefit-list">
   ${[['careers','Choose a direction','Pick a role or certification, check your knowledge and decide which gaps to work on first.'],['experience','Practise a decision','Try a simulation or game, see what happened and use the feedback to improve.'],['profile-demo','Show your work','Turn your projects into portfolio examples and rehearse the reasoning behind your choices.']].map(([url,label,desc],i)=>`<a href="#${url}"><small>0${i+1}</small><strong>${label}</strong><span>${desc}</span>${icon('next')}</a>`).join('')}
   </div></section><section class="slate"><h2>Six areas to explore</h2><p>Study cloud infrastructure, data engineering, AI, microservices, quantum computing and cybersecurity. Browse the catalogue and example journeys before creating a free account.</p>${portalLink('catalogue','Explore technologies')}</section>`
 }else if(route==='employers'){
  main.innerHTML=head('EMPLOYER PORTAL','Meet learners who want to connect.','Register your organisation for manual verification. Once approved, filter opt-in profiles by target role and related skills, review shared quiz evidence and request an introduction.')+'<p>Only the learner can release their contact details. Quiz scores are limited evidence and do not rank applicants.</p>'+link('employers/directory','Employer registration & access')
 }else{
  const [,title,copy,...steps]=benefits.find(x=>x[0]===route)
  main.innerHTML=head('PLATFORM WALKTHROUGH',title,copy)+`<section class="slate"><h2>How it works</h2><ol>${steps.map(s=>`<li>${s}</li>`).join('')}</ol>${portalLink('tour','See the interactive example')}</section>`
 }
 if(route!=='home'&&route!=='employers')main.insertAdjacentHTML('beforeend','<p class="free-note">Every available tool is free with your account.</p>')
 if(['mentor-demo','opportunity-demo','profile-demo','careers','employers'].includes(route)){
  const status=document.createElement('p');main.append(status)
  cApi('status').then(s=>{
   const unavailable=[]
   if(!s.aiConfigured&&['mentor-demo','profile-demo','careers'].includes(route))unavailable.push('AI coaching, AI CV screening and AI plan generation')
   if(!s.storageConfigured)unavailable.push('Account plan activation and employer services')
   if(unavailable.length)status.textContent='Coming soon · '+unavailable.join(' · ')
  }).catch(()=>status.textContent='Service availability could not be checked.')
 }
 const select=$('#aspiration')
 if(!select)return
 let phase=0
 function draw(){
  const [,role,start,practice,result]=journeys[aspiration],story=$('#story')
  story.innerHTML=`<div class="trail">${[start,practice,result].map((s,i)=>`<div><small>0${i+1} / ${['Starting point','Guided practice','Target outcome'][i]}</small><strong>${s}</strong></div>`).join('')}</div>`+
  (`<section class="slate"><div class="eyebrow">EXAMPLE WORKSPACE · ${role}</div><h2>${['Identify skill gaps','Practise this week','Prepare your evidence'][phase]}</h2>
  <p>${[start+'. Review the knowledge check to choose a focus.',practice+'. Set aside two hours for practice.',result+'. Keep an example of your work for interviews.'][phase]}</p>
  <div class="dash-grid"><div class="slate"><div class="eyebrow">SKILL TO DEVELOP</div><h3>${['Capacity planning','Data quality','Reliability design','Exam coverage','Response evaluation','API design'][aspiration]}</h3><p>Example quiz · ${phase+1} / 3 correct</p></div><div class="slate"><div class="eyebrow">THIS WEEK</div><h3>${[0,1,2][phase]} of 2 hours</h3><p>${[practice,'Record your decisions','Review the result'][phase]}</p></div></div>
  <progress aria-label="Illustrative milestone" max="3" value="${phase+1}"></progress><p>Example milestone ${phase+1} of 3</p><div class="stages">${['Assess','Practise','Apply'].map((v,i)=>`<button aria-pressed="${phase===i}">${v}</button>`).join('')}</div></section>`)
  story.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{phase=i;draw();story.querySelectorAll('button')[i].focus()})
 }
 select.onchange=()=>{aspiration=Number(select.value);phase=0;draw()}
 draw()
}
const railGroups=[
 ['Overview',['dashboard','My dashboard'],['goal','Goals & schedule'],['growth','My roadmap'],['coach','AI companion']],
 ['Learn',['library','All courses'],['paths','Learning paths'],['how','Guided lessons'],['saved','Saved paths'],['certs','Certifications']],
 ['Practise',['practice','Activity library'],['preview','Cloud simulator'],['topic/0/2','Traffic rush game'],['ai-workshop','AI workshop'],['projects','Portfolio projects'],['challenges','Challenges & hackathons']],
 ['Evaluate',['self-assessment','Role knowledge check'],['baseline','Baseline assessment'],['quiz','Quick quiz'],['scores','Skill gaps & scores']],
 ['Accelerate',['career','Career hub'],['cv-review','AI CV screening'],['career/interviews','Mock interviews'],['career/resume','Profile guidance']],
 ['Discover',['community','Community'],['industry','Industry updates'],['market','Role research'],['events','Events'],['contacts','Introductions'],['employers','Employer portal']],
 ['Achievements',['rewards','XP, badges & rewards'],['league','Weekly competition']],
 ['Settings',['settings','Profile & preferences'],['discovery','Employer visibility']]
]
function shell(page){
 stopReel?.();stopReel=null
 const route=location.hash.slice(1)||'home'
 const publicRoute=(route==='home'||publicLinks.some(([key])=>route===key)||benefits.some(([key])=>route===key)||/^(catalogue|library)\/[0-5]$/.test(route))
 const auth=['login','signup'].includes(page)
 const inside=!!learner&&(!publicRoute||page==='library')&&!auth
 const destinations=railGroups.flatMap(([, ...links])=>links.map(([r])=>r))
 const parent={area:'paths',course:'paths',study:'library',scenario:'how',project:'projects',topic:'practice',event:'events',plan:'goal',role:'career',assessment:'self-assessment',challenge:'challenges',sample:'how'}
 const active=destinations.includes(route)?route:destinations.includes(page)?page:parent[page]
 const currentSection=railGroups.findIndex(([, ...links])=>links.some(([r])=>r===active))
 main.dataset.tone=['sky','violet','teal','amber','rose','sky','violet','teal'][currentSection]||'sky'
 main.className=''
 document.body.classList.toggle('inside',inside)
 document.body.classList.toggle('visitor',!inside)
 const rail=$('#rail')
 rail.hidden=!inside
 const entry=learner?'dashboard':'login'
 const items=railGroups.map(([label,...links],index)=>`<details ${index===currentSection?'open':''}><summary>${icon(sectionIcons[index],19)} ${label}</summary>${links.map(([r,l])=>`<a href="#${r}" ${active===r?'aria-current="page"':''}>${l}</a>`).join('')}</details>`).join('')+'<button onclick="window.tcmAuth.logout()">Sign out</button>'
 rail.innerHTML=inside?items:''
 $('#links').innerHTML=inside?items:visitorNavigation(page)
 $('#tools').innerHTML='<button id="theme-toggle" type="button" role="switch" aria-label="Dark theme" onclick="toggleTheme()"></button>'+
 (inside?'<button aria-label="Search" onclick="platformSearch()">'+icon('search')+'</button><a class="btn small" href="#dashboard">My Learning Workspace</a>':auth?'':link(entry,learner?'My Learning Workspace':'Transform My Career','btn small'))
 syncThemeButton()
 if(page==='library'){studio.browse(route.split('/')[1]);return true}
 if(page==='gather'){
  main.innerHTML='<section class="studio"><div class="eyebrow">Explore together</div><h1>Events & community</h1><p>Find a workshop, join a local study group or build with a team. There are no verified upcoming listings on the platform yet. Check dates, pricing and registration directly with the organiser.</p>'+studio.links()+'<p>Directory links checked 29 December 2026.</p><div class="st-actions"><a href="#challenges">Challenges & hackathons →</a><a href="#community">Community guide →</a><a href="#events">Sample calendar →</a></div></section>';return true
 }
 if(publicRoute){publicPage(page,route.split('/')[1]);return true}
 if(!learner){
  if(!auth&&!authResolved){
   main.innerHTML='<section class="panel"><p>Checking your session…</p><a href="#login" class="btn">Sign in</a></section>'
   return true
  }
  if(!auth){if(['study','goal'].includes(page))sessionStorage.setItem('studyReturn',route);else sessionStorage.removeItem('studyReturn');location.replace('#login')}
  else loginView(page==='signup')
  return true
 }
 if(['area','paths','how','scenario'].includes(page)){pathView(page,route.split('/')[1]);return true}
 if(page==='study'){studio.player(...route.split('/').slice(1));return true}
 if(auth){location.replace('#dashboard');return true}
 if(page==='dashboard'&&!spaceRead('welcomed',false)){
  main.className='showroom'
  main.innerHTML=`<div class="eyebrow">WELCOME TO YOUR WORKSPACE</div><h1>Choose your starting point.</h1><p>Set a goal and check your skills, or explore first. You can change your goals at any time.</p>${picker()}<div class="stages"><button class="btn" id="begin">Guide me</button><button id="skip-setup">Skip to dashboard</button></div>`
  $('#skip-setup').onclick=()=>{spaceSave('welcomed',true);dashboard('dashboard')}
  $('#begin').onclick=()=>{
   spaceSave('welcomed',true)
   const i=Number($('#aspiration').value),draft=cReadDraft()
   if(!draft.goals.some(g=>g.text)&&!draft.guided){
    draft.goals=[{text:journeys[i][0]+' · '+journeys[i][1],kind:['first-role','switch','internal','certification','strengthen','strengthen'][i]}]
    draft.roleId=journeys[i][5];draft.areas=[[0,1,0,0,2,3][i]]
    try{localStorage[cKey()]=JSON.stringify({profile:draft,step:0})}catch{}
   }
   location.hash='goal'
  }
  return true
 }
 if(['dashboard','scores','rewards','settings','league','certs','coach'].includes(page)){
  main.className='showroom'
  dashboard(page)
  return true
 }
 return false
}
function spaceRead(key,fallback){
 try{return JSON.parse(localStorage['space:'+learner.uid+':'+key])??fallback}catch{return fallback}
}
function spaceSave(key,value){
 try{localStorage['space:'+learner.uid+':'+key]=JSON.stringify(value)}catch{}
}
function practiceRecord(id){
 try{return JSON.parse(localStorage['tcm-role-practice:'+learner.uid+':'+id])}catch{return null}
}
function points(rows,roles,checks){
 const categories=[
 ['Knowledge checks',20,rows.filter(r=>r.type==='quiz').map(r=>r.fraction).concat(rows.filter(r=>r.courseCheck!=null).map(r=>r.courseCheck),roles.map(r=>checks[r.id]?.correct/checks[r.id]?.total||0))],
 ['Courses',15,rows.filter(r=>r.type==='theory').map(r=>r.fraction)],
 ['Labs & simulations',25,rows.filter(r=>['lab','game'].includes(r.type)).map(r=>r.fraction)],
 ['Challenges',15,rows.filter(r=>r.type==='challenge').map(r=>r.fraction)],
 ['Projects',15,rows.filter(r=>r.type==='project').map(r=>r.fraction)],
 ['Interview practice',10,roles.map(r=>Number(done.includes('interview.'+r.id)))]]
 const available=categories.filter(c=>c[2].length)
 const possible=available.reduce((v,c)=>v+c[1],0)
 const earned=available.reduce((v,[,w,a])=>v+w*a.reduce((x,y)=>x+y,0)/a.length,0)
 return {value:earned===possible?100:Math.min(99.9,Math.round(1000*earned/possible)/10),categories}
}
const meters=(name,v)=>`<div class="meter"><span>${cEscape(name)}</span><b>${v} / 100</b><progress aria-label="${cEscape(name)}" value="${v}" max="100"></progress></div>`
async function dashboard(page){
 const host=document.createElement('div')
 main.replaceChildren(host)
 host.innerHTML='<p role="status">Opening workspace…</p>'
 try{
  await cEnsureCatalog()
  if(!host.isConnected)return
  const status=await cApi('status')
  if(!host.isConnected)return
  if(page==='coach')return coaches(host,status)
  if(page==='league')return competition(host,status)
  const [account,courses]=await Promise.all([status.storageConfigured?cApi('state').catch(()=>null):null,courseRecords(status.storageConfigured)])
  if(!host.isConnected)return
  const profile=learningProfile(account)
  const roles=tData.roles,role=roles.find(r=>r.id===profile.roleId)||roles.find(r=>r.area===profile.areas[0])||roles[0]
  const goal=profile.goals[profile.primary]?.text
  const checks={...account?.roleAssessments}
  for(const r of roles){
   const local=practiceRecord(r.id)?.result
   if(local&&(!checks[r.id]||local.takenAt>=checks[r.id].takenAt))checks[r.id]=local
  }
  const withCourses=rows=>rows.map(r=>{
   const c=courses.find(x=>x.id+'.study'===r.id)
   if(!c)return r
   return {...r,fraction:c.started?c.n/c.core.length:r.fraction,courseCheck:(c.attempt?.best||0)/c.count}
  })
  const rows=withCourses(learningScore(cCatalog,{...account,active:null},done,pState().portfolio).rows)
  const overall=points(rows,roles,checks)
  const areaRows=i=>rows.filter(r=>r.area===i)
  const forRole=r=>points(areaRows(r.area),[r],checks).value
  const plan=account?.active?.plan
  const path=plan?withCourses(learningScore(cCatalog,account,done,pState().portfolio).rows):areaRows(role.area)
  const pending=path.find(r=>r.fraction<1)
  const steps=plan?plan.phases.map(p=>[p.title,p.activities.every(a=>path.find(r=>r.id===a.contentId)?.fraction===1),'growth']):[
   ['Check foundations',!!checks[role.id],'self-assessment/'+role.id],
   ['Learn & practise',path.filter(r=>r.type!=='project').every(r=>r.fraction===1),'area/'+role.area],
   ['Build a project',path.some(r=>r.type==='project'&&r.fraction===1),'project/'+role.area]]
  const roadmap='<div class="road-steps" aria-label="Milestones">'+steps.map(([name,ready,url],i)=>'<a href="#'+url+'"><small>'+(ready?'✓ Complete':'Step '+(i+1))+'</small>'+cEscape(name)+'</a>').join('')+'</div>'
  const next=plan?(pending?[pending.route,pending.title,'Next in your active learning plan.']:['growth','Review milestones','Check your evidence against your plan.']):!goal?['goal','Set a career goal','Choose a target role to focus your practice.']:!checks[role.id]?['self-assessment/'+role.id,'Check your starting point','Identify foundations to revisit for '+role.name+'.']:pending?[pending.route,pending.title,'Your next unfinished activity in '+topics[role.area][0]+'.']:['career/interviews','Rehearse an interview','Explain your decisions in your own words.']
  const completed=rows.filter(x=>x.fraction===1)
  const xp=completed.length*20+Object.values(checks).reduce((v,r)=>v+r.correct*5,0)+roles.filter(r=>done.includes('interview.'+r.id)).length*10
  const badges=[['First step',completed.length>0],['Knowledge explorer',Object.values(checks).some(r=>r.correct===r.total)],['Project builder',completed.some(r=>r.type==='project')],['Path explorer',new Set(completed.map(r=>r.area)).size>=3]]
  const target=goal?points(path,[role],checks):overall
  const summary=`<section class="slate"><div class="dial" style="--pct:${target.value}%"><strong>${target.value}<small> / 100</small></strong></div><h2>Learning score</h2><p>${goal?(plan?'Active plan':'Goal')+' · '+cEscape(role.name):'All six technologies'} · activity and practice score</p>${portalLink('scores','View score details')}</section>`
  const mygoal=`<section class="slate"><div class="eyebrow">PRIMARY GOAL</div><h2>${cEscape(goal||'Choose a direction')}</h2><p>${goal?profile.hours+' hours per week · '+(profile.goals.length-1)+' secondary goals':'Set your pace and choose a target role.'}</p>${portalLink('goal','Edit goals')} ${portalLink('growth','Plan & milestones')}</section>`
  const stats=`<section class="slate"><div class="eyebrow">ACHIEVEMENTS</div><h2>${xp} XP · Level ${1+Math.floor(xp/100)}</h2><progress max="100" value="${xp%100}" aria-label="XP earned this level"></progress><p>${badges.filter(b=>b[1]).length} of 4 badges · ${streak()} day streak</p>${portalLink('rewards','View rewards')}</section>`
  const title=t=>`<div class="eyebrow">MY LEARNING WORKSPACE</div><h1>${t}</h1>`
  if(page==='dashboard')host.innerHTML='<div class="dashboard-heading">'+title('My dashboard')+'<a class="btn" href="#library">All courses →</a></div>'+
   learnerOverview({courses,profile,account,goal,role,checks,plan,path,next,summary,stats,roadmap,xp})+
   `<details class="slate workspace-tools"><summary>More workspace tools</summary><div class="shortcuts">${[['paths','Courses'],['practice','Practice arena'],['projects','Projects'],['career/interviews','Mock interviews'],['cv-review','CV screening'],['industry','Industry'],['discovery','Employer visibility'],['league','Weekly competition']].map(a=>portalLink(...a)).join('')}</div></details>`
  if(page==='scores')host.innerHTML=title('Skills & scores')+summary+
   `<p>The dashboard uses your active plan or target technology, and the full catalogue before you choose a goal. Core course activities earn proportional credit. Your best course check also contributes to knowledge checks. Role scores combine shared technology activities with that role’s quiz and interview practice. Technology scores include all roles in that area. Unattempted work counts as zero. Missing activity types are excluded and the remaining weights rescaled.</p><section class="slate">${target.categories.map(([name,w,a])=>meters(name+' · '+w+'% weight',Math.round(a.reduce((x,y)=>x+y,0)*100/a.length))).join('')}</section>
   <p>Projects and interviews are self-reported practice. Roles in one area share a three-question check. A score measures activity and quiz results, not verified competence.</p>${topics.map(([name],i)=>`<details class="slate"><summary>${name} · ${points(areaRows(i),roles.filter(r=>r.area===i),checks).value} / 100</summary>${roles.filter(r=>r.area===i).map(r=>meters(r.name,forRole(r))+portalLink('self-assessment/'+r.id,checks[r.id]?'Review gaps · '+checks[r.id].correct+'/3 correct':'Take role check')).join('')}</details>`).join('')}`
  if(page==='rewards')host.innerHTML=title('Achievements')+stats+'<p>20 XP per completed activity, 5 per correct role answer and 10 per interview. Repeats never stack. Every 100 XP unlocks a new level. Streaks count consecutive days of activity on this device.</p>'+badges.map(([label,on])=>`<div class="slate">${on?'★ Earned':'○ Locked'} · ${label}</div>`).join('')+portalLink('league','Weekly leaderboard')+portalLink('challenges','Hackathon briefs')
  if(page==='settings')host.innerHTML=title('Profile & preferences')+mygoal+portalLink('career/resume','Professional profile')+portalLink('discovery','Privacy & employer visibility')+'<button class="btn" onclick="toggleTheme()">Switch theme</button>'
  if(page==='certs')host.innerHTML=title('Certification planning')+'<p>Choose a certification goal and review official sources before scheduling an exam.</p>'+portalLink('goal','Plan my preparation')+cCerts.map(c=>`<section class="slate">${cEscape(c.name||c.title||c.id)} · <a href="${cEscape(c.source)}">Official guide</a> · Checked ${cEscape(c.checkedAt)}</section>`).join('')
  if(page==='dashboard'){
   const data=pState()
   const savedEvents=tcmCatalog.events.filter(e=>data.events.includes(e.id))
   host.insertAdjacentHTML('beforeend','<details class="slate"><summary>Saved events · '+savedEvents.length+'</summary>'+savedEvents.map(e=>portalLink('event/'+e.id,e.title)).join('')+portalLink('events','Explore events')+'</details>')
   if(status.aiConfigured){
    const box=document.createElement('details')
    box.className='slate'
    box.innerHTML='<summary>AI study recommendation</summary><p>Send your target role and next activity to Gemini for a practice suggestion. No notes or contact details are included.</p><button class="btn">Suggest a study task</button><p role="status"></p>'
    host.append(box)
    const btn=box.querySelector('button'),msg=box.querySelector('[role=status]')
    btn.onclick=async()=>{
     btn.disabled=true;msg.textContent='Preparing a suggestion…'
     try{msg.textContent=(await tApi('coach','POST',{agent:'practice',question:'Suggest one short exercise for '+role.name+' on '+next[1]})).answer}
     catch(e){msg.textContent=e.message}finally{btn.disabled=false}
    }
   }
  }
  if(!account)host.insertAdjacentHTML('beforeend','<p>Showing progress from this browser. Account sync is unavailable.</p>')
 }catch(e){if(host.isConnected)host.innerHTML='<p role="alert">'+cEscape(e.message)+'</p><button class="btn" onclick="render()">Retry</button>'}
}
function streak(record=false){
 const days=spaceRead('days',[]),date=new Date()
 const day=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000
 if(record)spaceSave('days',[...new Set([...days,day])])
 let last=days.includes(day)?day:day-1,count=0
 while(days.includes(last--))count++
 return count
}
function coaches(host,status){
 const hints=[
  ['Plan your next role','Choose a target role and build a study schedule around your experience.'],
  ['Browse learning paths','Choose a technology and find the concepts to study first.'],
  ['Explore practice activities','Try a game, simulation or challenge to practise a skill.'],
  ['Check your skills','Take a short role assessment to identify topics worth revisiting.'],
  ['Start a mock interview','Rehearse three interview questions and compare your answers with discussion points.'],
  ['Build your profile','Describe a project and the skills you used to deliver it.'],
  ['Browse industry updates','Explore recent technology updates from official publishers.']
 ]
 const agents=[['career','Career mentor','goal'],['learning','Learning coach','paths'],['practice','Practice coach','practice'],['skills','Skill evaluator','self-assessment'],['interview','Interview coach','career/interviews'],['profile','Profile advisor','career/resume'],['industry','Industry advisor','industry']]
 host.innerHTML=`<div class="eyebrow">SEVEN SPECIALISTS</div><h1>My AI companion</h1><form class="slate companion"><label>Choose your specialist<select id="specialist">${cOptions(agents.map(([id,name])=>[id,name]),'career')}</select></label><div id="alternative"></div>
 ${status.aiConfigured?'<label>Ask a question<textarea required minlength="3" maxlength="1500" rows="5"></textarea></label><p>Only your question and specialist choice go to Gemini. Leave out personal and workplace details. Check AI advice before acting.</p><button class="btn">Ask specialist</button>':'<p>AI replies are currently unavailable. You can use this tool on your own.</p>'}<p role="status"></p></form>`
 const select=host.querySelector('select'),out=host.querySelector('[role=status]')
 select.onchange=()=>{
  const i=select.selectedIndex,[label,description]=hints[i]
  host.querySelector('#alternative').innerHTML='<p>'+description+'</p>'+portalLink(agents[i][2],label)
  out.textContent=''
 }
 select.onchange()
 host.querySelector('form').onsubmit=async e=>{
  e.preventDefault()
  const btn=e.target.querySelector('button')
  btn.disabled=select.disabled=true;out.textContent='Thinking…'
  try{out.textContent=(await tApi('coach','POST',{agent:select.value,question:host.querySelector('textarea').value})).answer}
  catch(err){out.textContent=err.message+' Try again.'}
  finally{select.disabled=btn.disabled=false}
 }
}
async function competition(host,status){
 const week=Math.floor((Date.now()-4*86400000)/604800000)
 const id=tData.roles[week%tData.roles.length].id
 const record=practiceRecord(id)
 host.innerHTML=`<div class="eyebrow">WEEKLY COMPETITION</div><h1>${tData.roles[week%tData.roles.length].name}</h1><p>Take this week’s introductory knowledge check. A new role opens each Monday at 00:00 UTC.</p>${portalLink('self-assessment/'+id,'Open the weekly check')}<section class="slate"><h2>Optional leaderboard</h2><div id="board" role="status"></div></section>${portalLink('challenges','Explore hackathon briefs')}`
 const board=host.querySelector('#board')
 if(!status.storageConfigured){board.textContent='Shared rankings require account storage and are currently unavailable. You can still practise privately.';return}
 async function show(body){
  board.textContent='Loading results…'
  try{
   const data=await tApi('league',body?'POST':'GET',body)
   if(!board.isConnected)return
   if(data.role!==id){board.textContent='A new round has started. Refresh to join.';return}
   const eligible=record&&Date.parse(record.result.takenAt)>=week*604800000+4*86400000
   board.innerHTML='<p>Up to 20 results. Only a weekly alias and quiz score appear. Repeats allowed. Participation is optional and can be withdrawn during this round.</p>'+
   (data.mine?'<p>Your alias · '+cEscape(data.mine.alias)+'</p><button class="btn">Withdraw my result</button>':eligible?'<button class="btn">Share my score this week</button>':'<p>Complete this week’s check to join.</p>')+
   '<ol>'+data.rows.map(r=>`<li>${cEscape(r.alias)} · ${r.correct}/${r.total}</li>`).join('')+'</ol>'
   const btn=board.querySelector('button')
   if(btn)btn.onclick=()=>show(data.mine?{action:'withdraw'}:{action:'join',consent:true,roleId:id,answers:record.answers})
  }catch(err){board.textContent=err.message;board.insertAdjacentHTML('beforeend','<button onclick="render()">Retry</button>')}
 }
 await show()
}
