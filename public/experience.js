/* Public discovery is separate from authenticated learning views. */
const careerExamples=[
 {label:'First job',kind:'first-role',area:1,role:'data-engineer',title:'Data Engineer',outcome:'Start with the basics, check your understanding and build a first portfolio project to discuss in interviews.'},
 {label:'Career switch',kind:'switch',area:0,role:'cloud-architect',title:'Cloud Architect',outcome:'Identify which skills transfer from your current role and which cloud skills to practise next.'},
 {label:'Grow at work',kind:'strengthen',area:5,role:'cloud-security-engineer',title:'Cloud Security Engineer',outcome:'Focus your study time on skills you can use in your current team and demonstrate in a review.'},
 {label:'Technology certifications',kind:'certification',area:0,role:'cloud-architect',certificationId:'aws-saa',title:'AWS Solutions Architect – Associate',outcome:'Use introductory exercises alongside the official exam guide to identify topics that need more study.'}
]
const workplaceLessons=[
 {title:'Keep a shop online during a sale',problem:'An online shop expects a rush of orders. Your team needs enough servers to keep checkout running even if one fails.',concept:'Share traffic across servers. In this example, each server can handle 100 requests per second. Leave enough spare capacity for one to fail.'},
 {title:'Fix an inflated sales report',problem:'An online store counted a payment twice. Find the duplicate and fix the daily sales total.',concept:'Each payment has a unique event ID. When the same record arrives twice, the ID stays the same.'},
 {title:'Keep an AI assistant’s answers up to date',problem:'A support assistant quoted an old refund policy. Your team needs it to use the latest approved rules whenever a customer asks for a refund.',concept:'Give the assistant the relevant policy before it answers. This is called retrieval. A citation lets staff check the answer against its source.'},
 {title:'Prevent a double charge at checkout',problem:'A customer paid, but the checkout screen timed out before confirmation arrived. Your service needs to retry safely.',concept:'Send a unique reference with the request. Reusing that reference and the same payment details tells the service that this is a retry. The reference is called an idempotency key.'},
 {title:'Explain a surprising simulator result',problem:'Your team ran a quantum simulation twice and got different counts of zeros and ones. A colleague suspects a bug. You need to explain the difference.',concept:'An ideal qubit prepared in an equal superposition has a 50% chance of each outcome. Like coin tosses, a small set of measurements can be uneven.'},
 {title:'Give an analyst access to one report',problem:'A new analyst needs to read the sales dashboard. Your team wants to keep other reports private and prevent accidental edits.',concept:'Grant only the access needed for the task. This principle is called least privilege. Consider both the action and the specific resource.'}
]
const lessonNames=workplaceLessons.map(s=>s.title)
function renderExperienceHome(){
 main.classList.add('experience-home','career-front')
 const steps=[
  ['paths','Choose a learning path','Explore six technology areas','M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1ZM12 6v14'],
  ['practice','Practise with feedback','Play games and try challenges','M8 6 2 12l6 6m8-12 6 6-6 6M14 4l-4 16'],
  ['projects','Build your portfolio','Turn practice into project work','M3 7h18v13H3zM8 7V4h8v3M3 11q9 6 18 0M12 12v4']
 ]
 main.innerHTML=`
 <section class="direction intro-platform">
  <div class="hero-copy">
   <div class="eyebrow">TECHNOLOGY LEARNING & CAREER DEVELOPMENT</div>
   <h1>Build skills for <span>your next role.</span></h1>
   <p>Check your skills against a target role, practise through games and simulations, and build a portfolio you can discuss in interviews. TechCuriousMinds brings it all into one learning platform.</p>
   <div class="actions">${pLink('paths','Explore learning paths','btn')}${pLink('goal','Plan my career')}</div>
  </div>
  <div class="learning-map" aria-label="How learning works" role="group">
   <svg aria-hidden="true" class="map-line" viewBox="0 0 500 360" preserveAspectRatio="none"><path d="M60 60 H427 Q476 60 476 120 T427 180 H73 Q24 180 24 240 T73 300 H444" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="6 7"/></svg>
   ${steps.map(([route,title,copy,path],i)=>`<a href="#${route}" class="map-stop"><span class="map-icon">${icon(path,25)}</span><span><small>0${i+1}</small><strong>${title}</strong><span>${copy}</span></span>${icon('next',17)}</a>`).join('')}
  </div>
 </section>
 <section class="topic-shelf" aria-label="Browse six technologies">${topics.map((t,i)=>`<a href="#area/${i}" style="--path-color:${t[2]}"><span class="path-icon">${icon(t[3],22)}</span>${t[0]}</a>`).join('')}</section>
 <section class="route-example goals-panel">
  <div class="goal-intro"><div class="eyebrow">CAREER PLANNING</div><h2>A personalised learning path</h2><p>Choose a role and take a short knowledge check to spot skill gaps. Use the results, your experience and your weekly schedule to shape your learning plan.</p>${pLink('sample-plan','Preview a learning plan')}</div>
  <div class="home-goal-picker">
   <div class="choice-line" role="group" aria-label="Choose a career goal">${careerExamples.map((e,i)=>`<button data-example="${i}" aria-controls="example-body">${e.label}</button>`).join('')}</div>
   <div id="example-body" aria-live="polite"></div>
  </div>
 </section>
 <section class="platform-tour" aria-labelledby="tour-title">
  <div class="tour-start">
   <div class="eyebrow">LEARN BY DOING</div>
   <h2 id="tour-title">Make practice feel like play</h2>
   <p>Step into a workplace story, solve a logic puzzle or test your decisions in a simulator. Try a game or a short challenge, see what worked and give it another go.</p>
   <div class="tour-actions">${pLink('how','Explore a sample lesson','btn')}${pLink('practice','Games & challenges')}</div>
  </div>
  <div class="career-benefits">
   <div class="eyebrow">BEYOND THE COURSE</div>
   <h2>Turn learning into career opportunities</h2>
   <details><summary>Personalised profile guidance</summary><p>Pick a target role and get prompts for your profile headline, project examples and the evidence to include in your portfolio.</p>${pLink('career/resume','Build my profile')}</details>
   <details><summary>AI CV screening <small id="cv-availability">Check availability</small></summary><p>Compare your CV with a target role or job description. The AI reviewer looks for missing evidence and suggests edits across ten criteria. Your feedback stays separate from your learning score.</p>${pLink('cv-review','AI CV review')}</details>
   <details><summary>Mock interviews</summary><p>Rehearse a technical decision, explain your reasoning and prepare for a follow-up question. Compare your answers with discussion points at your own pace.</p>${pLink('career/interviews','Practise an interview')}</details>
   <details><summary>Industry insights</summary><p>Follow technology updates from official publishers and explore how roles differ across product companies, IT services and start-ups.</p><div class="tour-actions">${pLink('industry','Industry updates')}${pLink('market','Explore roles')}</div></details>
   <details><summary>Share scores with employers <small id="sharing-availability">Check availability</small></summary><p>Choose whether to share your profile and selected role assessment scores with employers. You decide which contact requests to accept. Scores never trigger an automatic referral.</p>${pLink('discovery','Profile visibility')}</details>
  </div>
 </section>`
 const cv=$('#cv-availability'),sharing=$('#sharing-availability')
 cApi('status').then(status=>{
  cv.textContent=status.aiConfigured?'Sign-in required':'Coming soon'
  sharing.textContent=status.storageConfigured?'Opt-in only':'Coming soon'
 }).catch(()=>{})
 function choose(e){
  document.querySelectorAll('[data-example]').forEach(b=>b.setAttribute('aria-pressed',careerExamples[b.dataset.example]===e))
  $('#example-body').innerHTML=`<strong>${icon(topics[e.area][3],22)}${e.title} · Example</strong><p>${e.outcome}</p><div class="goal-links">${pLink('goal/'+e.kind+'~'+e.role,'Build my learning plan')}${pLink('self-assessment/'+e.role,'Check my skills')}</div>`
 }
 document.querySelectorAll('[data-example]').forEach(b=>b.onclick=()=>choose(careerExamples[b.dataset.example]))
 choose(careerExamples[0])
}
function renderSampleLesson(){
 main.classList.add('experience-home','career-front')
 main.innerHTML=`
 <section class="decision-demo" id="how-section" tabindex="-1">
  <div class="lesson-header">
   <div><div class="eyebrow">FREE SAMPLE LESSON · NO SIGN-IN</div><h1>Learn by solving workplace problems</h1><p>Learn the idea, test it in a challenge and apply it to a project.</p></div>
   <label>Choose a technology<select id="sample-goal-select">${topics.map((t,i)=>`<option value="${i}">${t[0]}</option>`).join('')}</select></label>
  </div>
  <div class="lesson-box" role="region" aria-labelledby="lesson-title">
   <div class="workplace-case" aria-live="polite"></div>
   <div class="lesson-nav" role="group" aria-label="Lesson steps">${['Learn','Practise','Apply'].map((s,i)=>`<button data-step="${i}" aria-controls="trial"><span>0${i+1}</span>${s}</button>`).join('')}</div>
   <div id="trial"></div>
  </div>
 </section>
 <div class="sample-return">${pLink('paths','All learning paths')}${pLink('home','Back to home')}</div>`
 const topic=$('#sample-goal-select')
 let answer
 function lesson(step,focus=false){
  const i=Number(topic.value),t=topics[i]
  document.querySelectorAll('[data-step]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.step)===step))
  const next=(label)=>`<button class="btn" id="lesson-next">${label} ${icon('next',15)}</button>`
  const trial=$('#trial')
  if(step===0){
   trial.innerHTML=`<div><strong>${t[4]} · Key idea</strong><h3>${workplaceLessons[i].concept}</h3></div>${next('Try the challenge')}`
  }else if(step===1){
   trial.innerHTML=`<h3>${t[6]}</h3><div class="responses">${t[7].map((a,j)=>`<button data-reply="${j}" aria-pressed="false">${a}</button>`).join('')}<div role="status" id="reason"></div></div>`
   const respond=j=>{
    answer=j
    trial.querySelectorAll('[data-reply]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.reply)===j))
    $('#reason').innerHTML=`<strong>${j===t[8]?'Correct.':'Try again.'}</strong> ${t[9]}${j===t[8]?next('Apply it to a project'):''}`
   }
   trial.querySelectorAll('[data-reply]').forEach(b=>b.onclick=()=>respond(Number(b.dataset.reply)))
   if(answer!==undefined)respond(answer)
  }else{
   const follow=i===2?pLink('ai-workshop','Try the AI workshop'):careerExamples.some(e=>e.area===i)?pLink('self-assessment/'+careerExamples.find(e=>e.area===i).role,'Check my starting skills'):pLink('area/'+i,'Explore '+t[0])
   trial.innerHTML=`<div><strong>Portfolio project</strong><h3>${t[10]}</h3></div><div class="project-links">${pLink('project/'+i,'Open project brief','btn')}${follow}</div>`
  }
  trial.onclick=event=>{if(event.target.closest('#lesson-next'))lesson(step+1,true)}
  if(focus){const heading=trial.querySelector('h3');heading.tabIndex=-1;heading.focus({preventScroll:true});heading.scrollIntoView({block:'nearest'})}
 }
 function resetLesson(){
  answer=undefined
  const i=Number(topic.value),example=workplaceLessons[i]
  $('.workplace-case').innerHTML=`<div class="eyebrow">${icon(topics[i][3],20)} ${topics[i][0]} · Workplace scenario</div><h3 id="lesson-title">${example.title}</h3><p>${example.problem}</p>`
  lesson(0)
 }
 topic.value='1'
 resetLesson()
 document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>lesson(Number(b.dataset.step)))
 topic.onchange=resetLesson
}

function experienceFooter(){
 $('footer').innerHTML='<div class="footer-intro"><a class="logo" href="#home">TechCurious<span class="brand-accent">Minds</span></a><p>Stay curious.<br>Build what’s next.</p><span>Concepts. Practice. Possibility.</span></div>'+platformSections.map(section=>'<div class="footer-group"><strong>'+section.label+'</strong>'+section.groups.flatMap(g=>g.items).slice(0,4).map(([r,h])=>'<a href="#'+r+'">'+h+'</a>').join('')+'</div>').join('')+'<div class="footer-bottom"><span>TechCuriousMinds · Learn it. Build it. Apply it.</span><a href="#guide">Explore the platform guide ↗︎</a></div>' 
}

function experienceGrowth(){
 const host=$('#career-root .learner-content');if(!host)return
 const sections=[...host.querySelectorAll(':scope>section')]
 const names={'My roadmap':['growth-roadmap','Roadmap'],"This week’s plan":['growth-week','This week'],'AI plan review':['growth-review','Plan review'],'Role self-assessment scores':['growth-assessments','Assessments']}
 const nav=document.createElement('nav');nav.className='growth-section-nav';nav.setAttribute('aria-label','Growth dashboard sections')
 for(const section of sections){const heading=section.querySelector('h2')?.textContent,entry=names[heading];if(entry){section.id=entry[0];const a=document.createElement('a');a.href='#'+entry[0];a.textContent=entry[1];a.onclick=e=>{e.preventDefault();section.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});const title=section.querySelector('h2');title.tabIndex=-1;title.focus({preventScroll:true})};nav.append(a)}}
 host.querySelector('.growth-actions')?.after(nav)
 const assessment=sections.find(s=>s.querySelector('h2')?.textContent==='Role self-assessment scores'),cv=sections.find(s=>s.querySelector('h2')?.textContent==='AI CV review')
 if(assessment&&cv){const group=document.createElement('div');group.className='platform-two growth-evidence-pair';assessment.before(group);group.append(assessment,cv)}
}
