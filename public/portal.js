// Public routes explain the platform. All activity routes require a session.
const visitorMenu=[
 ['home','Home'],
 ['tour','How It Works'],
 ['learn','Learn',[['library','Learning library'],['gather','Tech events'],['catalogue','Explore Technologies'],['experience','Learning Experience']]],
 ['careers','Careers',[['careers','Career Growth'],['insights','Industry Insights']]],
 ['employers','For Employers'],['about','About Us']
]
const knownPages=new Set('home login signup gather library catalogue study goal growth plan baseline sample-plan sample-growth self-assessment industry market cv-review discovery employers contacts ai-workshop guide solutions explore onboarding area course practice projects project quiz challenges challenge career role dashboard preview topic saved scores rewards settings league certs coach scenario'.split(' '))
// Older links and bookmarks lead to the page that replaced them.
const movedPages={events:'gather',event:'gather',community:'gather',planned:'practice',paths:'library',how:'area',progress:'scores'}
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
// On the home page itself, a link to Home goes back to the top.
document.addEventListener('click',event=>{if(event.target.closest?.('a[href="#home"]')&&(location.hash.slice(1)||'home')==='home')window.scrollTo({top:0,behavior:'smooth'})})
document.addEventListener('focusin',event=>{
 if(!matchMedia('(max-width:900px)').matches){
  for(const group of document.querySelectorAll('.public-group[open]'))if(!group.contains(event.target))group.open=false
 }
})
const journeys=[
 {label:'Find my first job',kind:'first-role',steps:[
  ['Know what to learn first','Choose a role and take a short knowledge check. See which skills you already understand and which ones need practice.','Role profiles','Skills check'],
  ['Build experience you can show','Follow a weekly plan from short lessons to guided projects. Use the project rubric to check your work and improve it.','Personal study plan','Guided projects'],
  ['Walk into interviews with evidence','Turn your project decisions into clear CV points. Rehearse how to explain what you built, how you tested it and what you learned.','CV writing prompts','Mock interviews']
 ]},
 {label:'Switch careers',kind:'switch',steps:[
  ['See which skills transfer','Bring your experience and a target job description. Compare the role’s requirements with what you know and check gaps before choosing courses.','Role comparison','Knowledge checks'],
  ['Focus on the skills you’re missing','Review a plan that fits your available hours. Adjust the activities, then practise unfamiliar skills through decisions, puzzles and projects.','Weekly roadmap','Practice with feedback'],
  ['Explain why you fit the new role','Connect past achievements to recent project work. Use profile prompts and interview practice to make your career change clear to employers.','Transferable skills','Project evidence']
 ]},
 {label:'Grow in my team',kind:'internal',steps:[
  ['Define your next responsibility','Describe the work you want to take on. Use your team’s role expectations and a skills check to choose a development priority.','Role expectations','Skills review'],
  ['Practise the decisions you’ll own','Work through branching stories and challenges. Compare the consequences of different choices, then apply what you learn in a project.','Workplace stories','Decision challenges'],
  ['Show how your work has grown','Use your project notes and assessment results to explain what you can now handle independently and where you still need support.','Progress history','Development review']
 ]},
 {label:'Earn a certification',kind:'certification',steps:[
  ['Map out the exam objectives','Start with the official exam guide. Compare its objectives with your current knowledge and flag unfamiliar topics for study.','Certification guides','Knowledge checks'],
  ['Plan revision around your time','Set a target date and weekly study hours. Use the roadmap to organise revision and check where you need material beyond the library.','Weekly schedule','Coverage gaps'],
  ['Decide what to revise next','Use explained answers and retry scores to find weak areas. Check them against the official exam guide before deciding when to book.','Explained answers','Revision priorities']
 ]},
 {label:'Master a technology',kind:'strengthen',steps:[
  ['Find the right level','Browse the syllabus and prerequisites. Check your understanding to decide where to begin and which foundations to revisit.','Course syllabus','Starting skills'],
  ['Learn by doing','Read or watch a concept, try it in a puzzle or game, then apply it to a project. Use feedback to understand why a choice works.','Lessons and games','Project rubrics'],
  ['Test your understanding','Revisit missed questions and explain your project decisions in your own words. Use your results to choose the next skill to deepen.','Quiz history','Project review']
 ]},
 {label:'Prepare for interviews',kind:'strengthen',steps:[
  ['Know what the role calls for','Compare your CV with your target role. Identify skills that need more practice and achievements that deserve a clearer explanation.','Profile prompts','Role requirements'],
  ['Rehearse answers out loud','Use role-specific interview prompts. Compare your reasoning with the discussion points and repeat the answers that need more detail.','Mock interviews','Discussion points'],
  ['Make your contribution clear','Refine each answer until you can describe your choices, the results and what you would improve. Keep your strongest evidence ready for follow-up questions.','Answer review','Portfolio evidence']
 ]}
]
const journeyStages=['Starting point','Guided practice','Target outcome']
const benefits=[
 ['experience','Practise through play','Stories, puzzles, challenges, games and simulations turn concepts into decisions.','Work through a workplace scenario','Try a decision and read the feedback','Apply the idea to a portfolio project'],
 ['careers','Build a plan around your skills','Check your starting point for a role and choose what to learn next.','Choose one primary goal and add secondary goals','Use a short knowledge check to spot gaps','Set a weekly pace and review your learning plan'],
 ['profile-demo','Prepare for your next interview','Turn your projects into a stronger profile, CV and interview answers.','Describe a project and the decisions you made','Rehearse three self-guided interview questions','Use profile prompts to make your evidence specific'],
 ['insights','Understand the industry','Connect technology news and role expectations to your learning.','Follow updates from official publishers','Compare role families across company types','Choose a skill to practise in your next project'],
 ['mentor-demo','Ask an AI study companion','An optional assistant for questions about careers, learning, practice and interviews. Availability can vary. Every lesson and activity works without it.','Choose a specialist','Ask a focused question without confidential details','Check the suggestion before applying it'],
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
 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 8l-2 6-6 2 2-6Z',
 'M3 7h4m4 0h10M3 17h10m4 0h4M7 4h4v6H7ZM13 14h4v6h-4Z']
let aspiration=0
function portalLink(route,text){return `<a href="#${route}">${text} ${icon('next',16)}</a>`}
function picker(){
 return `<label class="pick">My goal<select id="aspiration">${journeys.map(({label},i)=>`<option value="${i}" ${i===aspiration?'selected':''}>${label}</option>`).join('')}</select></label>`
}
let stopReel
function mountReel(){
 const root=$('#reel'),motion=matchMedia('(prefers-reduced-motion: reduce)')
 const goals=[...root.querySelectorAll('.goal-buttons button')],chapters=[...root.querySelectorAll('.chapter')]
 const scene=$('#scene'),play=$('#play-reel'),bar=$('#playhead')
 let part=0,elapsed=0,last=0,frame=0,playing=!motion.matches,visible=false,ended=false
 const duration=8500
 function show(){
  const {label,steps}=journeys[aspiration]
  const [title,copy,first,second]=steps[part]
  const sheet=['Find your priorities','Build your skills','Show your progress'][part]
  scene.innerHTML=`<div class="script"><small>${label} · ${journeyStages[part]}</small><h2>${title}</h2><p>${copy}</p></div>
   <div class="evidence-sheet"><small>${sheet}</small>
    <div class="evidence"><i>${icon(goalIcons[aspiration],20)}</i>${first}</div>
    <div class="evidence"><i>${icon('next',20)}</i>${second}</div>
   </div>`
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
// The journey on the home page: icon, step, what the learner does.
const pathSteps=[
 ['M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 12h.01','Set your goal','Choose a role and get a personal plan'],
 ['M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0M15.5 15.5 21 21M7.8 10.5l2 2 3.6-3.8','Find your gaps','Knowledge checks show what to learn'],
 ['M12 6Q8 3.500 3 4.500V19Q8 18 12 20.500 16 18 21 19V4.500Q16 3.500 12 6ZM12 6V20.500','Learn','Short lessons, stories and puzzles'],
 ['M9 3h6M10 3v6L4.500 18.500Q4 21 6.500 21h11Q20 21 19.500 18.500L14 9V3M7.500 15h9','Practise','Hands-on labs and realistic simulations'],
 ['M3 7.500h18V20H3ZM8 7.500V4h8v3.500M8.500 13.800l2.500 2.400 4.700-4.700','Prove it','Projects you can explain in interviews']
]
function publicPage(route,id){
 main.className='showroom'
 const chooser=picker()+'<div id="story" aria-live="polite"></div>'
 const head=(tag,title,copy)=>`<div class="eyebrow">${tag}</div><h1>${title}</h1><p>${copy}</p>`
 if(route==='home'){
  main.classList.add('front')
  main.innerHTML=`<section class="welcome-line"><h1>Build the skills for <em>your next role.</em></h1><p>Your <strong>AI-powered</strong>, guided journey from first goal to job interview.</p><div class="free-ticket"><strong>${icon('M12 3l2.200 6.300L20.500 12l-6.300 2.200L12 21l-2.200-6.800L3.500 12l6.300-2.700Z',18,true)} Learn for free</strong><span>Every course, lab and project</span></div><div class="st-actions"><a class="btn" href="#goal">Build my learning plan →</a><a href="#library">Explore courses</a></div>
   <ol class="path-steps" aria-label="Your career transformation journey">${pathSteps.map(([path,title,copy])=>`<li><span class="journey-icon">${icon(path,24)}</span><strong>${title}</strong><span>${copy}</span></li>`).join('')}</ol></section>
  <section id="reel" aria-label="How we support your goal">
   <div class="goal-buttons" role="group" aria-label="Choose your goal">${journeys.map(({label:name},i)=>`<button>${icon(goalIcons[i],19)}<span>${name}</span></button>`).join('')}</div>
   <div class="theatre">
    <div id="scene"></div>
    <div class="play-track"><div id="playhead"></div></div>
    <div class="controls"><button id="play-reel">Play</button>${['Start','Practice','Outcome'].map((label,i)=>`<button class="chapter">0${i+1} · ${label}</button>`).join('')}<small>How it works</small></div>
   </div>
   <div class="tour-next">${portalLink('tour','See your full learning journey')}</div>
  </section>
   <div class="subject-strip">${topics.map(([name,,color,path],i)=>`<a href="#catalogue/${i}">${icon(path,24)} ${name}</a>`).join('')}</div>
   <section class="slate"><div class="eyebrow">Inside the library</div><h2>Learn, practise and build a portfolio.</h2><p>Choose a course, check your understanding with explained answers and turn what you learn into work you can share.</p><div class="library-facts" aria-label="Published learning materials"></div><div class="st-actions">${portalLink('library','Browse the learning library')}${portalLink('gather','Find tech events')}</div></section>
   <section><h2>From learning to opportunity</h2><div class="benefit-list">${benefits.filter(([url])=>url!=='mentor-demo').map(([url,title,copy],i)=>`<a href="#${url}"><small>0${i+1}</small><strong>${title}</strong><span>${copy}</span>${icon('next')}</a>`).join('')}</div></section>`
  main.insertAdjacentHTML('beforeend','<section class="slate"><div class="eyebrow">Your next step</div><h2>Make time for one new skill.</h2><p>Choose a role and check your starting point. Turn your available hours into a plan you can review before you start.</p><a href="#goal" class="btn">Build my learning plan →</a></section>')
  mountReel();libraryFacts()
 }else if(route==='tour'){
  main.innerHTML=head('HOW IT WORKS','From where you are to where you want to be.','Choose your goal to see how a skills check, a personal study plan and guided practice work together.')+chooser+
   `<section class="slate journey-plan"><h2>Set a pace you can keep.</h2><p>Choose how much time you have each week. Review your plan before you start, track completed work separately from quiz scores and adjust your schedule as your priorities change.</p><div class="st-actions">${link('goal','Build my learning plan')}${portalLink('library','Explore courses')}</div></section>`
 }else if(route==='catalogue'){
  const i=/^[0-5]$/.test(id)?Number(id):0
  main.innerHTML=head('COURSE CATALOGUE','Explore six technologies.','Browse each introductory syllabus. Sign in to learn, practise and save your work for free.')+
   `<div class="subject-strip">${topics.map(([name],j)=>`<a class="${i===j?'chosen':''}" href="#catalogue/${j}">${name}</a>`).join('')}</div><section class="slate"><div class="eyebrow">${topics[i][0]} · FOUNDATION</div><h2>${topics[i][1]}</h2><p>${outcomes[i]}</p><ol><li>Core concepts</li><li>${workplaceLessons[i].title} · guided exercise</li><li>Portfolio brief for a ${topics[i][4]}</li></ol><div class="st-actions">${portalLink('library/'+i,'Open syllabus')}${portalLink('experience','Explore the learning experience')}</div></section>`
 }else if(route==='about'){
  main.classList.add('about-page')
  main.innerHTML=head('ABOUT TECHCURIOUSMINDS','Learn technology by putting it to work.','TechCuriousMinds is a free learning platform for people starting a tech career, changing roles or growing in their current team.')+
   `<section class="slate"><h2>Why we built it</h2><p>Knowing the theory is one thing. Explaining how you would keep an online shop running during a sale takes practice. We bring those two parts of learning together, from the first concept to a decision you can explain in an interview.</p>${portalLink('tour','See how learning works')}</section>
   <section class="slate founder"><div class="eyebrow">WHO DEVELOPED IT</div><h2>Amit Kumar</h2><p><strong>Enterprise Architect · 18+ years of experience in the IT industry</strong></p><p>TechCuriousMinds is developed by Amit Kumar, an Enterprise Architect who specialises in the six technology areas you can learn here:</p><ul>${topics.map(([name],i)=>`<li><a href="#catalogue/${i}">${name}</a></li>`).join('')}</ul></section>
   <section><h2>What you can do here</h2><div class="benefit-list">
   ${[['careers','Choose a direction','Pick a role or certification, check your knowledge and decide which gaps to work on first.'],['experience','Practise a decision','Try a simulation or game, see what happened and use the feedback to improve.'],['profile-demo','Show your work','Turn your projects into portfolio examples and rehearse the reasoning behind your choices.']].map(([url,label,desc],i)=>`<a href="#${url}"><small>0${i+1}</small><strong>${label}</strong><span>${desc}</span>${icon('next')}</a>`).join('')}
   </div></section><section class="slate"><h2>Six areas to explore</h2><p>Study cloud infrastructure, data engineering, AI, microservices, quantum computing and cybersecurity. Browse the catalogue and learning journeys before creating a free account.</p>${portalLink('catalogue','Explore technologies')}</section>`
 }else if(route==='employers'){
  main.innerHTML=head('EMPLOYER PORTAL','Meet learners who want to connect.','Register your organisation for manual verification. Once approved, filter opt-in profiles by target role and related skills, review shared quiz evidence and request an introduction.')+'<p>Only the learner can release their contact details. Quiz scores are limited evidence and do not rank applicants.</p>'+link('employers/directory','Employer registration & access')
 }else{
  const [,title,copy,...steps]=benefits.find(x=>x[0]===route)
  main.innerHTML=head('PLATFORM WALKTHROUGH',title,copy)+`<section class="slate"><h2>How it works</h2><ol>${steps.map(s=>`<li>${s}</li>`).join('')}</ol>${portalLink('tour','See how it works')}</section>`
 }
 if(route!=='home'&&route!=='employers')main.insertAdjacentHTML('beforeend','<p class="free-note">Every available tool is free with your account.</p>')
 if(['mentor-demo','opportunity-demo','profile-demo','careers','employers'].includes(route)){
  const status=document.createElement('p');main.append(status)
  cApi('status').then(s=>{
   const unavailable=[]
   if(!s.aiConfigured&&['mentor-demo','profile-demo','careers'].includes(route))unavailable.push('AI study companion, AI CV review and AI learning plans')
   if(!s.storageConfigured)unavailable.push('Saved learning plans and employer services')
   if(unavailable.length)status.textContent='Not available right now · '+unavailable.join(' · ')
  }).catch(()=>status.textContent='We could not check which features are available. Please try again later.')
 }
 const select=$('#aspiration')
 if(!select)return
 function draw(){
  const {steps}=journeys[aspiration]
  $('#story').innerHTML=`<div class="trail goal-trail">${steps.map(([title,copy,first,second],i)=>`
   <div><small>0${i+1} / ${journeyStages[i]}</small><h2>${title}</h2><p>${copy}</p>
   <div class="journey-tools"><span>${first}</span><span>${second}</span></div></div>`).join('')}</div>`
 }
 select.onchange=()=>{aspiration=Number(select.value);draw()}
 draw()
}
function libraryFacts(){
 const host=document.querySelector('.library-facts')
 if(!host)return
 studio.directory().then(list=>{
  if(!host.isConnected||!list.length)return
  const total=get=>list.reduce((n,c)=>n+get(c),0)
  const counts=[[new Set(list.map(c=>c.area)).size,'Technology areas'],[total(c=>c.modules.reduce((n,m)=>n+m.lessons.length,0)),'Written lessons'],[total(c=>c.count+c.modules.reduce((n,m)=>n+m.quiz,0)),'Quiz questions'],[total(c=>c.labs.length+c.sims.length),'Labs & simulators'],[total(c=>c.games.length+c.stories.length),'Puzzles & stories'],[total(c=>Number(!!c.project)),'Guided projects']]
  host.innerHTML=counts.map(([value,label])=>`<div><strong>${value}</strong><span>${label}</span></div>`).join('')
 }).catch(()=>{host.hidden=true})
}
const railGroups=[
 ['Overview',['home','Home'],['dashboard','My dashboard'],['growth','My roadmap'],['goal','Goals & schedule'],['coach','AI companion']],
 ['Learn',['library','Courses'],['saved','Saved courses'],['certs','Certifications']],
 ['Practise',['practice','Activities'],['projects','Portfolio projects'],['challenges','Practice briefs']],
 ['Progress',['scores','Skills & scores'],['self-assessment','Role knowledge check'],['rewards','Achievements'],['league','Weekly competition']],
 ['Career',['career','Career hub'],['career/interviews','Mock interviews'],['career/resume','Profile guidance'],['cv-review','AI CV review'],['market','Role research']],
 ['Discover',['industry','Industry updates'],['gather','Tech events'],['employers','Employer portal']],
 ['Settings',['settings','Profile & preferences'],['discovery','Employer visibility'],['contacts','Introduction requests']]
]
function shell(page){
 stopReel?.();stopReel=null
 const route=location.hash.slice(1)||'home'
 if(Object.hasOwn(movedPages,page)){location.replace('#'+movedPages[page]+(/^how\/[0-5]$/.test(route)?route.slice(3):''));return true}
 const known=knownPages.has(page)||Object.hasOwn(legalPages,page)||publicLinks.some(([key])=>page===key)||benefits.some(([key])=>page===key)
 const publicRoute=(route==='home'||Object.hasOwn(legalPages,route)||publicLinks.some(([key])=>route===key)||benefits.some(([key])=>route===key)||/^(catalogue|library)\/[0-5]$/.test(route))
 const auth=['login','signup'].includes(page)
 const inside=!!learner&&(!publicRoute||['library','gather','employers'].includes(page))&&!auth
 const destinations=railGroups.flatMap(([, ...links])=>links.map(([r])=>r))
 const parent={area:'library',course:'library',study:'library',scenario:'library',project:'projects',topic:'practice',preview:'practice',quiz:'practice','ai-workshop':'practice',plan:'growth',baseline:'self-assessment',role:'career',challenge:'challenges'}
 const active=destinations.includes(route)?route:destinations.includes(page)?page:parent[page]
 const currentSection=railGroups.findIndex(([, ...links])=>links.some(([r])=>r===active))
 main.dataset.tone=['sky','violet','teal','amber','rose','sky','violet'][currentSection]||'sky'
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
 (inside?'<button aria-label="Search" onclick="platformSearch()">'+icon('search')+'</button><a class="btn small" href="#dashboard">My dashboard</a>':auth?'':link(entry,learner?'My dashboard':'Transform My Career','btn small'))
 syncThemeButton()
 if(!known){notFound();return true}
 if(page==='library'){studio.browse(route.split('/')[1]);return true}
 if(page==='gather'){
  main.innerHTML='<section class="studio"><div class="eyebrow">Learn with others</div><h1>Tech events and communities</h1><p>Find a workshop, conference, meetup or hackathon through these organisers. Each link opens the organiser’s website. Check dates, prices and registration there.</p>'+studio.links()+'<p>Links checked 29 December 2026.</p><div class="st-actions"><a href="#challenges">Try a practice brief →</a></div></section>';return true
 }
 if(Object.hasOwn(legalPages,route)){main.className='showroom';legalPage(route);return true}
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
 if(['area','scenario'].includes(page)){pathView(page,route.split('/')[1]);return true}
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
    draft.goals=[{text:journeys[i].label,kind:journeys[i].kind}]
    cProfile=draft;cStep=0;cLocalSave()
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
 if(JSON.stringify(spaceRead(key,null))===JSON.stringify(value))return
 try{localStorage['space:'+learner.uid+':'+key]=JSON.stringify(value)}catch{}
 aMark(key==='learning-area'?'learningArea':key)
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
  const checks=roleChecks(account)
  const rows=learnerProgress(cCatalog.filter(a=>a.type!=='assessment').map(a=>a.id),account,courses).filter(r=>!r.optional||r.complete)
  const overall=points(rows,roles,checks)
  const areaRows=i=>rows.filter(r=>r.area===i)
  const forRole=r=>points(areaRows(r.area),[r],checks).value
  const plan=account?.active?.plan
  const path=plan?learnerProgress(planIds(plan),account,courses):areaRows(role.area)
  const pending=path.find(r=>!r.complete)
  const steps=plan?plan.phases.map(p=>[p.title,p.activities.every(a=>path.find(r=>r.id===a.contentId)?.complete),'growth']):[
   ['Check foundations',!!checks[role.id],'self-assessment/'+role.id],
   ['Learn & practise',path.filter(r=>r.type!=='project').every(r=>r.complete),'area/'+role.area],
   ['Build a project',path.some(r=>r.type==='project'&&r.complete),'project/'+role.area]]
  const roadmap='<div class="road-steps" aria-label="Milestones">'+steps.map(([name,ready,url],i)=>'<a href="#'+url+'"><small>'+(ready?'✓ Complete':'Step '+(i+1))+'</small>'+cEscape(name)+'</a>').join('')+'</div>'
  const next=plan?(pending?[pending.route,pending.title,'Next in your active learning plan.']:['growth','Review milestones','Check your evidence against your plan.']):!goal?['goal','Set a career goal','Choose a target role to focus your practice.']:!checks[role.id]?['self-assessment/'+role.id,'Check your starting point','Identify foundations to revisit for '+role.name+'.']:pending?[pending.route,pending.title,'Your next unfinished activity in '+topics[role.area][0]+'.']:['career/interviews','Rehearse an interview','Explain your decisions in your own words.']
  const completed=rows.filter(x=>x.complete)
  const xp=completed.length*20+Object.values(checks).reduce((v,r)=>v+r.correct*5,0)+roles.filter(r=>done.includes('interview.'+r.id)).length*10
  const badges=[['First step',completed.length>0],['Knowledge explorer',Object.values(checks).some(r=>r.correct===r.total)],['Project builder',completed.some(r=>r.type==='project')],['Path explorer',new Set(completed.map(r=>r.area)).size>=3]]
  const target=goal?points(path,[role],checks):overall
  const summary=`<section class="slate"><div class="dial" style="--pct:${target.value}%"><strong>${target.value}<small> / 100</small></strong></div><h2>Learning score</h2><p>${goal?(plan?'Active plan':'Goal')+' · '+cEscape(role.name):'All six technologies'} · activity and practice score</p>${portalLink('scores','View score details')}</section>`
  const mygoal=`<section class="slate"><div class="eyebrow">PRIMARY GOAL</div><h2>${cEscape(goal||'Choose a direction')}</h2><p>${goal?profile.hours+' hours per week · '+(profile.goals.length-1)+' secondary goals':'Set your pace and choose a target role.'}</p>${portalLink('goal','Edit goals')} ${portalLink('growth','Plan & milestones')}</section>`
  const stats=`<section class="slate"><div class="eyebrow">ACHIEVEMENTS</div><h2>${xp} XP · Level ${1+Math.floor(xp/100)}</h2><progress max="100" value="${xp%100}" aria-label="XP earned this level"></progress><p>${badges.filter(b=>b[1]).length} of 4 badges · ${streak()} day streak</p>${portalLink('rewards','View rewards')}</section>`
  const title=t=>`<div class="eyebrow">MY LEARNING WORKSPACE</div><h1>${t}</h1>`
  if(page==='dashboard')host.innerHTML='<div class="dashboard-heading">'+title('My dashboard')+'<a class="btn" href="#library">All courses →</a></div>'+
   learnerOverview({courses,profile,account,goal,role,checks,plan,path,next,summary,stats,roadmap,xp})
  if(page==='scores')host.innerHTML=title('Skills & scores')+summary+
   `<p>Your score reflects the activities in your learning plan, or your target technology if you have no plan yet. Each finished activity, quiz and interview practice adds to it. Anything you have not tried counts as zero, so expect a low score when you start.</p><section class="slate">${target.categories.map(([name,w,a])=>meters(name+' · '+w+'% weight',Math.round(a.reduce((x,y)=>x+y,0)*100/a.length))).join('')}</section>
   <p>You record projects and interviews yourself. Roles in the same technology share a three-question check. The score shows your practice on this platform. It is not a certification.</p>${topics.map(([name],i)=>`<details class="slate"><summary>${name} · ${points(areaRows(i),roles.filter(r=>r.area===i),checks).value} / 100</summary>${roles.filter(r=>r.area===i).map(r=>meters(r.name,forRole(r))+portalLink('self-assessment/'+r.id,checks[r.id]?'Review gaps · '+checks[r.id].correct+'/3 correct':'Take role check')).join('')}</details>`).join('')}`
  if(page==='rewards')host.innerHTML=title('Achievements')+stats+'<p>20 XP per completed activity, 5 per correct role answer and 10 per interview. Repeats never stack. Every 100 XP unlocks a new level. Streaks count consecutive days of activity.</p>'+badges.map(([label,on])=>`<div class="slate">${on?'★ Earned':'○ Locked'} · ${label}</div>`).join('')+portalLink('league','Weekly leaderboard')+portalLink('challenges','Practice briefs')
  if(page==='settings')host.innerHTML=title('Profile & preferences')+mygoal+portalLink('career/resume','Professional profile')+portalLink('discovery','Privacy & employer visibility')+'<button class="btn" onclick="toggleTheme()">Switch theme</button>'
  if(page==='certs')host.innerHTML=title('Certification planning')+'<p>Choose a certification goal and review official sources before scheduling an exam.</p>'+portalLink('goal','Plan my preparation')+cCerts.map(c=>`<section class="slate">${cEscape(c.name||c.title||c.id)} · <a href="${cEscape(c.source)}" target="_blank" rel="noopener">Official guide ↗</a> · Checked ${cEscape(c.checkedAt)}</section>`).join('')
  if(page==='dashboard'){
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
  if(!account)host.insertAdjacentHTML('beforeend','<p>We could not reach your account, so this shows the progress saved on this device.</p>')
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
  ['Browse courses','Choose a technology and find the concepts to study first.'],
  ['Explore practice activities','Try a game, simulation or challenge to practise a skill.'],
  ['Check your skills','Take a short role assessment to identify topics worth revisiting.'],
  ['Start a mock interview','Rehearse three interview questions and compare your answers with discussion points.'],
  ['Build your profile','Describe a project and the skills you used to deliver it.'],
  ['Browse industry updates','Explore recent technology updates from official publishers.']
 ]
 const agents=[['career','Career mentor','goal'],['learning','Learning coach','library'],['practice','Practice coach','practice'],['skills','Skill evaluator','self-assessment'],['interview','Interview coach','career/interviews'],['profile','Profile advisor','career/resume'],['industry','Industry advisor','industry']]
 host.innerHTML=`<div class="eyebrow">AI STUDY COMPANION</div><h1>My AI companion</h1><form class="slate companion"><label>Choose your specialist<select id="specialist">${cOptions(agents.map(([id,name])=>[id,name]),'career')}</select></label><div id="alternative"></div>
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
 host.innerHTML=`<div class="eyebrow">WEEKLY COMPETITION</div><h1>${tData.roles[week%tData.roles.length].name}</h1><p>Take this week’s introductory knowledge check. A new role opens each Monday at 00:00 UTC.</p>${portalLink('self-assessment/'+id,'Open the weekly check')}<section class="slate"><h2>Optional leaderboard</h2><div id="board" role="status"></div></section>${portalLink('challenges','Try a practice brief')}`
 const board=host.querySelector('#board')
 if(!status.storageConfigured){board.textContent='The leaderboard is unavailable right now. You can still take the check for yourself.';return}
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
