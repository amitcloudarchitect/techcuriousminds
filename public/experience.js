/* Public discovery is separate from authenticated learning views. */
const careerExamples=[
 {label:'First job',kind:'first-role',area:1,role:'data-engineer',title:'Data Engineer',outcome:'Build a sales report you can explain in an interview, including how you caught duplicate payments.'},
 {label:'Career switch',kind:'switch',area:0,role:'cloud-architect',title:'Cloud Architect',outcome:'Turn server support experience into a cloud design that keeps a shop online during a failure.'},
 {label:'Grow at work',kind:'strengthen',area:5,role:'cloud-security-engineer',title:'Cloud Security Engineer',outcome:'Lead an access review with a clear record of who needs each permission and why.'},
 {label:'Technology certifications',kind:'certification',area:0,role:'cloud-architect',certificationId:'aws-saa',title:'AWS Solutions Architect – Associate',outcome:'Practise resilient design and compare your work with the exam guide to decide what to study next.'}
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
 main.innerHTML=`
 <section class="direction">
  <div class="hero-copy">
   <div class="eyebrow">CAREER-FOCUSED TECH LEARNING</div>
   <h1>Build skills for <span>your next role.</span></h1>
   <p>Learn a concept, try it on a workplace problem and turn your solution into a project you can show.</p>
   <div class="actions"><button class="btn" id="start-example">Try a free lesson ${icon('next',16)}</button><button class="text-button" id="browse-topics">Browse topics ↓</button></div>
  </div>
  <div class="route-example">
   <h2>Choose your goal</h2>
   <div class="choice-line" role="group" aria-label="Choose a career example">${careerExamples.map((e,i)=>`<button data-example="${i}" aria-controls="example-body how-section">${e.label}</button>`).join('')}</div>
   <div id="example-body" aria-live="polite"></div>
  </div>
 </section>
 <section class="decision-demo" id="how-section" tabindex="-1">
  <div class="lesson-header">
   <div><div class="eyebrow">FREE SAMPLE LESSON · NO SIGN-IN</div><h2>Learn by solving workplace problems</h2><p>Learn the idea, test it in a challenge and apply it to a project.</p></div>
   <label>Choose a technology<select id="sample-goal-select">${topics.map((t,i)=>`<option value="${i}">${t[0]}</option>`).join('')}</select></label>
  </div>
  <div class="lesson-box" role="region" aria-labelledby="lesson-title">
   <div class="workplace-case" aria-live="polite"></div>
   <div class="lesson-nav" role="group" aria-label="Lesson steps">${['Learn','Practise','Apply'].map((s,i)=>`<button data-step="${i}" aria-controls="trial"><span>0${i+1}</span>${s}</button>`).join('')}</div>
   <div id="trial"></div>
  </div>
 </section>
 <section class="path-section" tabindex="-1">
  <div class="section-heading"><div><div class="eyebrow">LEARNING PATHS</div><h2>Explore by topic</h2><p>Choose a technology to see its lessons, practice activities and project briefs.</p>${pLink('paths','Compare all paths')}</div></div>
  <div class="path-layout">${topics.map((t,i)=>`<a class="path-tile" href="#area/${i}" style="--path-color:${t[2]}"><span class="path-icon">${icon(t[3],24)}</span><div class="path-copy"><h3>${t[0]}</h3><p>${outcomes[i]}</p></div><span class="path-arrow" aria-hidden="true">${icon('next',18)}</span></a>`).join('')}</div>
 </section>`
 const topic=$('#sample-goal-select')
 const moveTo=el=>{el.focus({preventScroll:true});el.scrollIntoView({block:'start'})}
 $('#start-example').onclick=()=>moveTo($('#how-section'))
 $('#browse-topics').onclick=()=>moveTo($('.path-section'))
 let selected,answer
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
   const follow=i===2?pLink('ai-workshop','Try the AI workshop'):i===selected.area?pLink('self-assessment/'+selected.role,'Check my starting skills'):pLink('area/'+i,'Explore '+t[0])
   trial.innerHTML=`<div><strong>Portfolio project</strong><h3>${t[10]}</h3></div><div class="project-links">${pLink('project/'+i,'Open project brief','btn')}${follow}</div>`
  }
  trial.onclick=event=>{if(event.target.closest('#lesson-next'))lesson(step+1,true)}
  if(focus){const heading=trial.querySelector('h3');heading.tabIndex=-1;heading.focus({preventScroll:true});heading.scrollIntoView({block:'nearest'})}
 }
 function resetLesson(){
  answer=undefined
  const i=Number(topic.value),example=workplaceLessons[i]
  $('.workplace-case').innerHTML=`<div class="eyebrow">${icon(topics[i][3],20)} ${topics[i][0]} · Workplace scenario</div><h3 id="lesson-title">${example.title}</h3><p>${example.problem}</p>`
  $('#start-example').innerHTML='Try a free '+topics[Number(topic.value)][0]+' lesson '+icon('next',16)
  lesson(0)
 }
 function choose(e){
  selected=e
  document.querySelectorAll('[data-example]').forEach(b=>b.setAttribute('aria-pressed',careerExamples[b.dataset.example]===e))
  $('#example-body').innerHTML=`<strong>${icon(topics[e.area][3],22)}${e.title} · Example</strong><p>${e.outcome}</p>${pLink('goal/'+e.kind+'~'+e.role,'Build my learning plan')}`
  topic.value=String(e.area)
  resetLesson()
 }
 document.querySelectorAll('[data-example]').forEach(b=>b.onclick=()=>choose(careerExamples[b.dataset.example]))
 document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>lesson(Number(b.dataset.step)))
 topic.onchange=resetLesson
 choose(careerExamples[0])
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
