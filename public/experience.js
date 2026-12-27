/* Public discovery is composed here, separately from authenticated learning views. */
const careerExamples=[
 {label:'First job',kind:'first-role',area:1,role:'data-engineer',title:'Data Engineer',problem:'“How do I show experience when I haven’t had my first job?”',steps:['Learn how transaction IDs work.','Spot a duplicate payment in a sales feed.','Show the corrected total and explain your rule in an interview.']},
 {label:'Career switch',kind:'switch',area:0,role:'cloud-architect',title:'Cloud Architect',problem:'“I support servers today. How do I start designing cloud systems?”',steps:['Check what you know about cloud infrastructure.','Size a service that can survive a server failure.','Sketch a two-zone design and explain the cost of spare capacity.']},
 {label:'Grow at work',kind:'strengthen',area:5,role:'cloud-security-engineer',title:'Cloud Security Engineer',problem:'“I manage access requests. How can I lead our next permissions review?”',steps:['Learn how least privilege works.','Decide what access a dashboard viewer needs.','Bring a role matrix and a way to test it to your next team review.']},
 {label:'Technology certifications',kind:'certification',area:0,role:'cloud-architect',certificationId:'aws-saa',title:'AWS Solutions Architect – Associate',problem:'“I want to earn a certification. How do I know what to study first?”',steps:['Compare your skills with the official exam guide.','Practise sizing a cloud service for a server failure.','Explain your design, then revisit the topics you found difficult.']}
]
function renderExperienceHome(){
 main.classList.add('experience-home','career-front')
 main.innerHTML=`
 <section class="direction">
  <div class="hero-copy">
   <div class="eyebrow">CAREER-FOCUSED TECH LEARNING</div>
   <h1>Build skills for <span>your next role.</span></h1>
   <p>Which skills matter for the job you want? Check what you already know, practise real workplace decisions and build projects you can explain.</p>
   <div class="actions">${pLink('goal','Build my learning plan','btn')}${pLink('paths','Explore all paths')}</div>
  </div>
  <div class="route-example">
   <h2>What’s your goal?</h2>
   <div class="choice-line" role="group" aria-label="Choose a career example">${careerExamples.map((e,i)=>`<button data-example="${i}" aria-controls="example-body">${e.label}</button>`).join('')}</div>
   <div id="example-body" aria-live="polite"></div>
  </div>
 </section>
 <section class="decision-demo" id="how-section">
  <div class="eyebrow">TRY A CHALLENGE · NO SIGN-IN</div>
  <h2>What would you do on the job?</h2><p>Pick a topic, try a decision and get feedback. Then put the idea to work with a project brief.</p>
  <div class="choice-line" role="group" aria-label="Choose a practice topic">${topics.map((t,i)=>`<button data-try="${i}" aria-controls="trial">${icon(t[3],19)}${t[0]}</button>`).join('')}</div>
  <div id="trial"></div>
 </section>
 <div class="goal-section" hidden></div>
 <section class="path-section">
  <div class="section-heading"><div><div class="eyebrow">EXPLORE SIX TECHNOLOGIES</div><h2>What do you want to build?</h2></div>${pLink('paths','Compare learning paths')}</div>
  <div class="path-layout">${topics.map((t,i)=>`<a class="path-tile" href="#area/${i}" style="--path-color:${t[2]}"><span class="path-number">0${i+1}</span><span class="path-icon">${icon(t[3],24)}</span><div class="path-copy"><h3>${t[0]}</h3><p>${t[1]}</p><span class="path-outcome">${outcomes[i]}</span></div><span class="path-arrow" aria-hidden="true">${icon('next',18)}</span></a>`).join('')}</div>
 </section>
 <section class="field-notes">
  <div><div class="eyebrow">AI IN EVERYDAY WORK</div><h2>Would you trust an AI assistant to issue a refund?</h2><p>It takes more than a good prompt. The answer depends on the data it can read, the actions it can take and when someone should step in. Try making those calls in a fictional support case.</p>${pLink('ai-workshop','Try the AI workshop','btn')}</div>
  <div><div class="eyebrow">BEYOND THE LESSON</div><h2>Take your learning further.</h2>
   ${[['practice','Try a simulator, game or quiz'],['projects','Find a project for your portfolio'],['cv-review','Review your CV against a checklist'],['career','Prepare for interview questions'],['industry','Follow industry updates'],['events','Explore events and hackathons']].map(([id,label])=>pLink(id,label)).join('')}
  </div>
 </section>
 <section class="closing"><h2>Unsure where to start?</h2><p>Pick the part you’re finding difficult and see a practical way forward.</p><div class="actions">${pLink('solutions','Help me choose','btn')}${pLink('guide','Browse the platform')}</div></section>`
 careerHome()
 $('.goal-section').remove()
 $('.career-home').id='career-plan'
 function showTrial(i){
  const t=topics[i]
  document.querySelectorAll('[data-try]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.try)===i))
  $('#trial').innerHTML=`<div><strong>${t[4]} · Sample task</strong><h3>${t[6]}</h3><details><summary>Give me a hint</summary><p>${t[5]}</p></details></div><div class="responses">${t[7].map((answer,j)=>`<button data-reply="${j}" aria-pressed="false">${answer}</button>`).join('')}<div role="status" id="reason"></div></div>`
  document.querySelectorAll('[data-reply]').forEach(b=>b.onclick=()=>{
   document.querySelectorAll('[data-reply]').forEach(a=>a.setAttribute('aria-pressed',a===b))
   $('#reason').innerHTML=`<strong>${Number(b.dataset.reply)===t[8]?'Correct.':'Try again.'}</strong> ${t[9]} ${pLink('project/'+i,'See the project brief')}`
  })
 }
 function choose(i){
  const e=careerExamples[i]
  document.querySelectorAll('[data-example]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.example)===i))
  $('#example-body').innerHTML=`<p>${e.problem}</p><strong>${icon(topics[e.area][3],22)} ${e.title} · Example path</strong><ol>${e.steps.map(s=>'<li>'+s+'</li>').join('')}</ol>${pLink('self-assessment/'+e.role,'Check my starting skills')}`
  $('.direction .btn').href='#goal/'+e.kind+'~'+e.role
  $('#sample-goal-select').value=String(e.area)
  $('#sample-goal-select').onchange()
  if(e.certificationId){
   $('#career-home-preview h3').textContent=e.title
   $('#career-home-preview .storage-note').textContent='Introductory cloud practice only. Use the official exam guide to check full coverage.'
  }
  showTrial(e.area)
 }
 document.querySelectorAll('[data-example]').forEach(b=>b.onclick=()=>choose(Number(b.dataset.example)))
 document.querySelectorAll('[data-try]').forEach(b=>b.onclick=()=>showTrial(Number(b.dataset.try)))
 choose(0)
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
 const assessment=sections.find(s=>s.querySelector('h2')?.textContent==='Role self-assessment scores'),cv=sections.find(s=>s.querySelector('h2')?.textContent==='CV review progress')
 if(assessment&&cv){const group=document.createElement('div');group.className='platform-two growth-evidence-pair';assessment.before(group);group.append(assessment,cv)}
}
