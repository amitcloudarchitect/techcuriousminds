/* Practice catalogue and self-guided briefs. */
const tcmCatalog={
 goals:[
 ['basics','Start from the basics','Build a foundation you can use.','Beginner'],
 ['upskill','Upskill in my current role','Connect a new skill to your work.','Intermediate'],
 ['switch','Switch technology or career','Explore a role and map your next steps.','Beginner'],
 ['experience','Build practical experience','Learn through scenarios and projects.','Intermediate'],
 ['interviews','Prepare for interviews','Practise explaining your decisions.','Intermediate'],
 ['opportunities','Find tech events','Browse workshops, conferences and meetups.','Beginner']],
 activityTypes:['Hands-on lab','Knowledge quiz','Troubleshooting mission','Architecture scenario','Coding & API challenge','Security scenario','Real-world problem'],
 practices:[
 {id:'ai-policy',topic:2,type:'Knowledge quiz',level:'Beginner',duration:10,title:'An assistant that knows its limits',description:'Practise decisions about evidence, permissions and uncertainty.',status:'Working teaching simulation',target:'ai-workshop'},
 {id:'capacity',topic:0,type:'Hands-on lab',level:'Beginner',duration:10,title:'Keep the sale online',description:'Tune a fleet to survive one instance failure.',status:'Interactive preview',target:'preview'},
 {id:'rush',topic:0,type:'Architecture scenario',level:'Beginner',duration:10,title:'Traffic rush',description:'Choose capacity through three traffic spikes.',status:'Working sample',target:'topic/0/2'},
 {id:'quiz',topic:0,type:'Knowledge quiz',level:'Beginner',duration:5,title:'A little spare capacity',description:'Test a reliability decision and get feedback.',status:'Working sample',target:'quiz'},
 {id:'diagnose',topic:0,type:'Troubleshooting mission',level:'Intermediate',duration:20,title:'The healthy server that times out',description:'Plan how you would separate capacity, network and application symptoms.',status:'Brief available',target:'project/0'},
 {id:'api',topic:3,type:'Coding & API challenge',level:'Beginner',duration:5,title:'The double-payment retry',description:'Choose an idempotent retry strategy.',status:'Working sample',target:'topic/3/3'},
 {id:'access',topic:5,type:'Security scenario',level:'Beginner',duration:5,title:'The analyst who only needs a view',description:'Apply least privilege to a dashboard request.',status:'Working sample',target:'topic/5/3'},
 {id:'pipeline',topic:1,type:'Real-world problem',level:'Intermediate',duration:25,title:'A sales report with repeated events',description:'Outline a repeatable data-quality check.',status:'Brief available',target:'project/1'},
 {id:'quantum',topic:4,type:'Knowledge quiz',level:'Beginner',duration:5,title:'Expected outcomes, observed results',description:'Reason about a simple measurement experiment.',status:'Working sample',target:'topic/4/3'}],
 challenges:[
 {id:'resilience',topic:0,title:'Keep a service running',level:'Beginner',mode:'Individual or team',brief:'Design a service that handles traffic while an instance is unavailable.',deliverable:'Architecture diagram, capacity assumptions and a test plan.'},
 {id:'trust',topic:2,title:'An assistant with evidence',level:'Intermediate',mode:'Individual',brief:'Describe an assistant that answers from approved policy documents and cites its sources.',deliverable:'A workflow diagram and five test questions.'},
 {id:'retries',topic:3,title:'A checkout that survives retries',level:'Intermediate',mode:'Individual or team',brief:'Design a payment request flow that handles lost responses without charging twice.',deliverable:'API contract, sequence diagram and failure cases.'}]
}
const px=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const pLink=(route,label,cls='text-button')=>'<a class="'+cls+'" href="#'+route+'">'+label+' '+icon('next',14)+'</a>'
const pTag=(text,cls='')=>'<span class="catalog-tag '+cls+'">'+px(text)+'</span>'
function pState(){try{const d=JSON.parse(localStorage['tcm-platform:'+(learner?.uid||'guest')]||'{}');return {profile:d.profile||{},events:Array.isArray(d.events)?d.events:[],portfolio:Array.isArray(d.portfolio)?d.portfolio:[]}}catch{return {profile:{},events:[],portfolio:[]}}}
function pSave(d){try{localStorage['tcm-platform:'+(learner?.uid||'guest')]=JSON.stringify(d);aMark('platform');return true}catch{pNotice('Your browser could not save this change.');return false}}
function pNotice(text){let el=document.querySelector('#platform-notice');if(!el){el=document.createElement('div');el.id='platform-notice';el.className='notice';el.setAttribute('role','status');document.body.append(el)}el.textContent=text;clearTimeout(window.noticeTimer);window.noticeTimer=setTimeout(()=>el.remove(),5500)}
function pLogin(route){try{sessionStorage.tcmReturn=route}catch{}location.hash='login'}
function pHeading(kicker,title,description){return '<div class="page-heading"><div class="eyebrow">'+kicker+'</div><h1>'+title+'</h1><p>'+description+'</p></div>'}
function pEmpty(title,description,route='explore',label='Explore the platform'){return '<div class="empty-state"><span aria-hidden="true">✧</span><h3>'+title+'</h3><p>'+description+'</p>'+pLink(route,label)+'</div>'}
function pSelect(id,label,values){return '<label>'+label+'<select id="'+id+'"><option value="">'+({Technology:'All technologies',Difficulty:'Any difficulty','Activity type':'All activity types',Duration:'Any duration','Company type':'All company types',Role:'All roles',Skill:'All skills'}[label]||'All')+'</option>'+values.map(v=>'<option value="'+px(v)+'">'+px(v)+'</option>').join('')+'</select></label>'}
function pTopicSelect(){return pSelect('filter-topic','Technology',topics.map(t=>t[0]))}
function pAreaCards(){return '<div class="area-directory">'+topics.map((t,i)=>'<a class="area-entry" href="#area/'+i+'" style="--path-color:'+t[2]+'"><span class="path-icon">'+icon(t[3],30)+'</span><div><h3>'+t[0]+'</h3><p>'+t[1]+'</p><small>'+outcomes[i]+'</small></div><span aria-hidden="true">↗</span></a>').join('')+'</div>'}
function pCourse(i){const t=topics[i];return '<article class="catalog-card">'+pTag('Representative sample journey')+'<h3>'+t[0]+' foundations in practice</h3><p>'+t[5]+'</p><dl class="course-facts"><div><dt>Level</dt><dd>Beginner</dd></div><div><dt>Effort</dt><dd>30–60 min estimate</dd></div><div><dt>Prerequisites</dt><dd>Interest in '+t[0].toLowerCase()+'</dd></div></dl><p><strong>Skills</strong> · '+outcomes[i]+'.</p>'+pLink('course/'+i,'View course journey')+'</article>'}
function pArea(i){
 const t=topics[i];if(!t)return pEmpty('Area not found','Choose one of the six technology areas.','paths','Explore learning paths')
 return pHeading('LEARNING PATH · '+t[0].toUpperCase(),t[1],outcomes[i]+'.')+
 `<section class="area-hero" style="--path-color:${t[2]}"><div class="path-icon">${icon(t[3],52)}</div><div><h2>${lessonNames[i]}</h2><p>Start with one concept and finish with a project brief for a ${t[4].toLowerCase()}.</p>${pLink('course/'+i,'Open the introduction','btn')}</div></section>
 <details class="panel"><summary>More practice and career resources</summary><div class="career-steps">${i===0?pLink('preview','Capacity simulator')+pLink('topic/0/2','Scaling game'):i===2?pLink('ai-workshop','AI decision workshop'):pLink('topic/'+i+'/3','Decision challenge')}${pLink('role/'+i,'Explore the role')}${pLink('gather','Sample events')}</div></details>
 `
}
function pCourseDetail(i){
 const t=topics[i];if(!t)return pEmpty('Course not found','Explore a current introductory sample.','paths')
 const steps=[['Learn',lessonNames[i],'topic/'+i+'/0'],['Practise','Test your decision and see the reasoning.','topic/'+i+'/3'],['Apply',t[10],'project/'+i]]
 return pHeading('BEGINNER · 30–60 MINUTES',t[0]+' foundations',outcomes[i]+'. No prior experience required.')+
 `<ol class="course-journey">${steps.map(([label,text,route],j)=>`<li><span class="step-number">0${j+1}</span><div><h2>${label}</h2><p>${text}</p>${pLink(route,['Start lesson','Try challenge','View project'][j],j?'text-button':'btn')}</div></li>`).join('')}</ol>
 <div class="career-steps"><button class="text-button" onclick="pSavePath(${i})">${saved.includes(i)?'Remove saved path':'Save this path'}</button>${pLink('area/'+i,'More about '+t[0])}</div>`
}
function pPractice(){
 main.innerHTML=pHeading('PRACTICE & PLAY','Choose a practice activity','Filter by topic or time, then choose a simulation, game or workplace scenario.')+
 '<div class="catalog-filters">'+pTopicSelect()+pSelect('filter-level','Difficulty',['Beginner','Intermediate','Advanced'])+pSelect('filter-type','Activity type',tcmCatalog.activityTypes)+pSelect('filter-duration','Duration',['Up to 10 minutes','11–30 minutes'])+'</div><p id="catalog-count" class="filter-count" role="status"></p><div id="practice-results" class="catalog-grid"></div>'
 const update=()=>{const topic=$('#filter-topic').value,level=$('#filter-level').value,type=$('#filter-type').value,duration=$('#filter-duration').value
 const list=tcmCatalog.practices.filter(a=>(!topic||topics[a.topic][0]===topic)&&(!level||a.level===level)&&(!type||a.type===type)&&(!duration||(duration==='Up to 10 minutes'?a.duration<=10:a.duration>10)))
 $('#catalog-count').textContent=list.length+' activities'
 $('#practice-results').innerHTML=list.map(a=>'<article class="catalog-card"><div class="row">'+pTag(topics[a.topic][0])+'</div><h3>'+a.title+'</h3><p>'+a.description+'</p><div class="catalog-meta">'+a.type+' · '+a.level+' · ~'+a.duration+' min</div>'+pLink(a.target,a.status==='Brief available'?'Read the brief':'Start')+'</article>').join('')||pEmpty('No activities match','Try a different filter combination.','practice','Reset filters')
 }
 document.querySelectorAll('.catalog-filters select').forEach(e=>e.onchange=update);update()
}
function pProject(i){
 const t=topics[i];if(!t)return pEmpty('Project not found','Pick a technology project.','projects')
 const checked=pState().portfolio.includes(i)
 return pHeading('PORTFOLIO PROJECT',t[0]+' in the workplace','Build a concrete example you can explain in a design review or interview.')+
 '<div class="platform-two"><section class="panel"><h2>Your brief</h2><p>'+t[10]+'</p><h3>Deliverables</h3><ul><li>A one-page explanation of your approach.</li><li>A diagram or worked example.</li><li>At least three tests or failure cases.</li><li>One trade-off and the reason you chose it.</li></ul><h3>Review your work</h3><p>Can another person reproduce your reasoning? What evidence would change your decision?</p></section><section class="panel"><h2>Build your evidence</h2><p>This checklist records your own progress in your account. It does not submit, grade or publish your work.</p><label class="check-label"><input type="checkbox" '+(checked?'checked':'')+' onchange="pPortfolio('+i+',this.checked)"> I have drafted the project deliverables.</label>'+pLink('topic/'+i+'/3','Try the related challenge')+'<p class="storage-note">Only you can see this checklist.</p></section></div>'
}
function pPortfolio(i,checked){const d=pState();d.portfolio=checked?Array.from(new Set([...d.portfolio,i])):d.portfolio.filter(v=>v!==i);if(checked)streak(true);if(pSave(d))pNotice('Project checklist updated.')}
function pProjects(){return pHeading('REAL-WORLD PROJECTS','Build something you can explain.','Solve a realistic workplace problem and keep the result for your portfolio.')+'<div class="catalog-grid">'+topics.map((t,i)=>'<article class="catalog-card">'+pTag(t[0])+'<h3>'+outcomes[i]+'</h3><p>'+t[10]+'</p>'+pLink('project/'+i,'Open project brief')+'</article>').join('')+'</div>'}
function pQuiz(){
 main.innerHTML=pHeading('KNOWLEDGE CHECK','Choose a resilient fleet.','This is a practice exercise. It does not record course completion.')+'<section class="panel quiz-panel"><h2>A website serves 250 requests/sec.</h2><p>Each instance handles 100 requests/sec. What is the smallest fleet that can still serve every request after one instance fails?</p>'+['3 instances','4 instances','5 instances'].map((s,i)=>'<button class="option" onclick="pQuizAnswer('+i+')">'+s+'</button>').join('')+'<div id="quiz-feedback" role="status"></div></section>'
}
function pQuizAnswer(i){if(i===1&&learner)complete('cloud.quiz');$('#quiz-feedback').innerHTML=i===1?'<div class="completion"><span aria-hidden="true">✧</span><h3>Good reasoning.</h3><p>Three healthy instances handle 250 requests/sec. One spare brings the fleet to four.</p>'+pLink('project/0','Apply the idea')+'</div>':'<p>Work out how many healthy instances you need, then add one spare. You can try again.</p>'}
function pOnboarding(preset){
 const profile=pState().profile
 main.innerHTML=pHeading('FIND YOUR STARTING POINT','A path that fits your direction.','Choose your goal and experience. Your recommendation is a simple starting suggestion, not a formal skills assessment.')+
 '<form id="onboarding-form" class="panel onboarding"><fieldset><legend>What brings you here?</legend><div class="goal-options">'+tcmCatalog.goals.map(g=>'<label><input type="radio" name="goal" value="'+g[0]+'" required '+((preset||profile.goal)===g[0]?'checked':'')+'><span><strong>'+g[1]+'</strong><small>'+g[2]+'</small></span></label>').join('')+'</div></fieldset><div class="form-columns"><label>Current experience<select name="experience" required><option value="">Choose your experience</option>'+['New to technology','Some experience','Working professional'].map(v=>'<option '+(profile.experience===v?'selected':'')+'>'+v+'</option>').join('')+'</select></label><label>Target role<select name="role" required><option value="">Choose a role</option>'+topics.map((t,i)=>'<option value="'+i+'" '+(String(profile.role)===String(i)?'selected':'')+'>'+t[4]+'</option>').join('')+'</select></label><label>Time available each week<select name="time" required><option value="">Choose your time</option>'+['1–2 hours','3–5 hours','6+ hours'].map(v=>'<option '+(profile.time===v?'selected':'')+'>'+v+'</option>').join('')+'</select></label></div><fieldset><legend>Technology interests</legend><div class="interest-options">'+topics.map((t,i)=>'<label><input type="checkbox" name="interest" value="'+i+'" '+(profile.interests?.includes(i)?'checked':'')+'>'+t[0]+'</label>').join('')+'</div></fieldset><p class="storage-note">Preferences are saved to your account when you are signed in. Guest choices stay on this browser.</p><button class="btn" type="submit">Show my starting point →</button></form><section id="recommendation" aria-live="polite"></section>'
 $('#onboarding-form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),interests=f.getAll('interest').map(Number),d=pState();d.profile={goal:f.get('goal'),experience:f.get('experience'),role:Number(f.get('role')),time:f.get('time'),interests};if(!pSave(d))return;const i=interests.includes(d.profile.role)?d.profile.role:interests[0]??d.profile.role;const t=topics[i]
 $('#recommendation').innerHTML='<div class="panel recommendation"><div class="eyebrow">YOUR SUGGESTED FIRST STEP</div><h2>'+t[0]+' foundations in practice</h2><p>Based on your chosen interests and target role. Start with the introduction, try one challenge and build a small example.</p><p><strong>Your pace</strong> · '+px(d.profile.time)+' per week. Break the sample into short sessions that fit your schedule.</p>'+pLink(d.profile.goal==='opportunities'?'gather':d.profile.goal==='switch'?'role/'+d.profile.role:d.profile.goal==='interviews'?'career/interviews':d.profile.goal==='experience'?'project/'+i:d.profile.goal==='upskill'?'area/'+i:'course/'+i,'Open my starting recommendation','btn')+'</div>';$('#recommendation').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
}
function pChallenges(){
 return pHeading('PRACTICE BRIEFS','A problem worth getting curious about.','Choose a brief, work through it at your own pace and keep the result for your portfolio.')+
 '<div class="catalog-grid">'+tcmCatalog.challenges.map(c=>'<article class="catalog-card">'+pTag(topics[c.topic][0])+'<h3>'+c.title+'</h3><p>'+c.brief+'</p><div class="catalog-meta">'+c.level+' · '+c.mode+'</div>'+pLink('challenge/'+c.id,'Read the brief')+'</article>').join('')+'</div>'+
 '<section class="panel"><h2>Looking for a hackathon?</h2><p>Find team competitions through trusted organisers, then use a brief here to prepare.</p>'+pLink('gather','Find tech events')+'</section>'
}
function pChallenge(id){
 const c=tcmCatalog.challenges.find(c=>c.id===id);if(!c)return pEmpty('Brief not found','Choose another practice brief.','challenges','See all briefs')
 return pHeading('PRACTICE BRIEF',c.title,c.brief)+
 '<div class="platform-two"><section class="panel"><div class="tag-row">'+pTag(c.level)+pTag(c.mode)+'</div><h2>What to produce</h2><p>'+c.deliverable+'</p><h3>How to work</h3><ul><li>Write the explanation in your own words and credit anything you reuse.</li><li>State your assumptions and constraints.</li><li>Use made-up data and say how you would test the result.</li><li>If you work with others, note who did what.</li></ul></section><section class="panel"><h2>Review your work</h2><ul><li>Does the solution solve the problem in the brief?</li><li>Can someone else follow your reasoning?</li><li>Have you shown evidence, such as a test or worked example?</li><li>Have you explained what you gave up and why?</li></ul>'+pLink('project/'+c.topic,'Turn it into a portfolio project','btn')+'</section></div>'
}
const pCareerSections=[
 ['switch','Technology-switch plans','Choose a target role and map introductory learning to practical evidence.'],
 ['gaps','Skill-gap discovery','Use a small self-reflection to choose what to practise next.'],
 ['interviews','Self-guided mock interviews','Practise explaining a technical decision and its trade-offs.'],
 ['resume','Personalised profile guidance','Connect a project to the problem, your decision and the result you can demonstrate.']]
function pCareer(){
 return pHeading('CAREER HUB','Plan your next move','Choose a goal, check your skills or get feedback on your CV.')+
 '<div class="career-steps">'+pLink('goal','Build my plan','btn')+pLink('self-assessment/cloud-engineer','Check my skills')+pLink('cv-review','AI CV review')+'</div>'+
 '<details class="panel"><summary>Explore role roadmaps</summary><div class="mode-list">'+topics.map((t,i)=>'<a href="#role/'+i+'"><strong>'+t[4]+'</strong><span>'+outcomes[i]+' ↗</span></a>').join('')+'</div></details><details class="panel"><summary>Interview, portfolio and certification tools</summary><div class="mode-list">'+pCareerSections.map(([id,h,p])=>'<a href="#career/'+id+'"><strong>'+h+'</strong><span>'+p+'</span></a>').join('')+'</div></details>'
}
// Public, self-guided practice. Responses live only in this page.
async function careerPractice(mode){
 const interview=mode==='interviews'
 const host=document.createElement('section')
 host.className='guided-career'
 main.replaceChildren(host)
 host.textContent='Loading role profiles…'
 try{
  const {roles}=await tEnsure()
  if(!host.isConnected)return
  const preferred=cReadDraft().roleId
  const initial=roles.find(r=>r.id===preferred)||roles.find(r=>r.id==='cloud-engineer')
  host.innerHTML=cHeader('CAREER HUB',interview?'Self-guided mock interview':'Build your professional profile',interview?'Practise three questions. Compare your reasoning with the discussion points. There is no automatic grading.':'Choose a role and use the prompts to describe your own work. Include only skills and results you can demonstrate.')+
   `<div class="panel"><label class="target-picker">Target role<select id="practice-role">${cOptions(roles.map(r=>[r.id,r.name]),initial.id)}</select></label><div id="career-exercise"></div></div><p class="storage-note">Your notes stay on this page. Copy anything you want to keep before leaving.</p>`+pLink('career','Back to Career Hub')
  const select=host.querySelector('select'),panel=host.querySelector('#career-exercise')
  const notes=new Map()
  function draw(){
   const role=roles.find(r=>r.id===select.value)
   const area=role.area,t=topics[area],example=workplaceLessons[area]
   const skills=role.skills.join(', ')
   const prompts=interview?[
    ['Explain the concept',t[6],t[9]],
    ['Defend a decision','How would you approach this situation as a '+role.name+'? Which trade-off would you discuss with your team?',example.concept+' Explain one alternative and when you would choose it.'],
    ['Show your evidence','What would you test before recommending your approach?','Use a concrete example. '+t[10]+' Describe what would make you change your recommendation.']
   ]:[
    ['Profile headline','Which strength connects your current experience to a '+role.name+' role?','Try “Aspiring '+role.name+' | [demonstrated skill] | [project or result]”. Consider '+skills+'.'],
    ['Project story','What problem did you solve and which decisions were yours?','Describe the constraint, your approach and what changed. For a practice project, label it clearly. Example brief: '+t[10]],
    ['Evidence','What could a reviewer inspect to check your claim?','Include a diagram, test or worked example. Mention a measured result only if you have one.']
   ]
   panel.innerHTML=`<h2>${cEscape(role.name)}</h2><p>${interview?cEscape(example.problem):'Skills to consider · '+cEscape(skills)}</p>`+prompts.map(([name,q,hint],i)=>`
    <details ${i===0?'open':''}><summary>0${i+1} · ${cEscape(name)}</summary>
    <label>${cEscape(q)}<textarea data-note="${i}" rows="4" maxlength="2400" placeholder="Write your notes here"></textarea></label>
    ${interview?'<details><summary>Review discussion points</summary><p>'+cEscape(hint)+'</p></details>':'<p>'+cEscape(hint)+'</p>'}
    </details>`).join('')+`<div class="tour-actions">${pLink('project/'+area,'Related project brief')}${interview?pLink('career/resume','Build my profile'):pLink('cv-review','AI CV review')}</div>`
   if(interview)panel.insertAdjacentHTML('beforeend','<p role="status" data-credit>Write at least 15 characters per answer for practice credit.</p>')
   panel.querySelectorAll('textarea').forEach(el=>{
    const key=role.id+':'+el.dataset.note
    el.value=notes.get(key)||''
    el.oninput=()=>{notes.set(key,el.value)
     if(interview&&[0,1,2].every(i=>notes.get(role.id+':'+i)?.trim().length>=15)){
      complete('interview.'+role.id)
      panel.querySelector('[data-credit]').textContent='Practice recorded · self-guided, ungraded'
     }
    }
   })
  }
  select.onchange=draw
  draw()
 }catch{if(host.isConnected)host.innerHTML='<p>Role guidance could not load.</p><button class="btn" onclick="render()">Try again</button>'}
}
function pCareerDetail(id){
 if(id==='certifications'){location.replace('#certs');return ''}
 const item=pCareerSections.find(x=>x[0]===id);if(!item)return pCareer()
 let body=''
 if(id==='switch')body='<p>Choose your goal, experience, interests and target role. Use the recommendation as a starting point, then review the role roadmap.</p>'+pLink('onboarding/switch','Create a starting plan','btn')
 else if(id==='gaps')body='<p>Choose the statement that best describes your current confidence. This is a learning suggestion, not a validated skills assessment.</p><div class="gap-options">'+[['I am meeting these concepts for the first time.','Start with an introductory concept and one worked example.','paths'],['I understand the concepts but need practical experience.','Try the Cloud simulator and explain your choices.','preview'],['I can implement solutions but want to explain trade-offs better.','Develop a workplace brief and document your decision.','projects']].map(([q,a,r])=>'<details><summary>'+q+'</summary><p>'+a+'</p>'+pLink(r,'Explore this next step')+'</details>').join('')+'</div>'
 return pHeading('CAREER TOOL',item[1],item[2])+'<section class="panel">'+body+'</section>'
}
function pRole(i){
 const t=topics[i];if(!t)return pEmpty('Role not found','Explore the role roadmaps.','career')
 return pHeading('ROLE ROADMAP',t[4],'A typical path toward this role. Employers’ requirements vary, so compare it with real job descriptions.')+
 '<ol class="course-journey">'+[['Foundations','Understand core concepts in '+t[0]+'.','course/'+i],['Practical decisions','Work through a sample challenge and explain the answer.','topic/'+i+'/3'],['Portfolio evidence',t[10],'project/'+i],['Interview discussion','Explain constraints, assumptions, failure cases and trade-offs.','career/interviews']].map(([h,p,r],j)=>'<li><span class="step-number">0'+(j+1)+'</span><div><h3>'+h+'</h3><p>'+p+'</p>'+pLink(r,'Explore step')+'</div></li>').join('')+'</ol>'+pLink('onboarding/switch','Personalise a starting recommendation','btn')
}
function pExplore(){return pHeading('EXPLORE TECHCURIOUSMINDS','Find the part that fits your next step.','Technology learning, practical experience, career development and opportunity discovery in one place.')+
 '<div class="explore-grid">'+[['paths','Learn','Six technology areas with sample journeys and structured roadmaps.'],['practice','Practice & Play','Labs, quizzes, troubleshooting and architecture scenarios.'],['challenges','Practice briefs','Realistic problems to solve at your own pace.'],['gather','Tech events','Workshops, conferences, meetups and hackathons from trusted organisers.'],['career','Career Hub','Role roadmaps, interview practice and portfolio guidance.']].map(([r,h,d])=>'<a href="#'+r+'"><h2>'+h+'</h2><p>'+d+'</p><span aria-hidden="true">↗</span></a>').join('')+'</div>'+pLink('onboarding','Find my starting point','btn')}
// Only required activities contribute. Catalogue effort supplies fixed weights.
function learningScore(catalog,state,markers,portfolio){
 const active=state?.active
 const ids=active?[...new Set(active.plan.phases.flatMap(p=>p.activities.map(a=>a.contentId)))]:catalog.filter(a=>a.type!=='assessment').map(a=>a.id)
 const groups={theory:'Courses & training',challenge:'Challenges',quiz:'Knowledge checks',assessment:'Knowledge checks',lab:'Practical labs',game:'Games',project:'Projects'}
 const rows=ids.map(id=>{
  const a=catalog.find(x=>x.id===id)
  if(!a||!(a.minutes>0))throw Error('Incomplete catalogue')
  const record=state?.progress?.[id]
  const local=a.type==='project'?portfolio.includes(a.area):a.type==='challenge'&&id!=='ai.policy-workshop'?markers.includes(a.area):markers.includes(id)||(['lab','game'].includes(a.type)&&markers.includes(a.type))
  let fraction=record?Number(record.status==='complete'):Number(local)
  let note=record?'Plan record':local?(a.type==='project'?'Draft reported':'Recorded'):'To do'
  if(a.type==='assessment'){
   const result=state.roleAssessments?.[a.roleId||a.route.split('/')[1]]
   fraction=result?.total?Math.min(1,Math.max(0,result.correct/result.total)):0
   note=result?.total?result.correct+' / '+result.total+' correct':'Save a role check'
  }
  return {...a,route:id==='cloud.lab'?'topic/0/1':a.route,group:groups[a.type]||'Other training',fraction,note}
 })
 const weight=rows.reduce((sum,r)=>sum+r.minutes,0)
 if(!weight)throw Error('No activities')
 const points=rows.reduce((sum,r)=>sum+r.minutes*r.fraction,0)
 return {rows,weight,score:points===weight?100:Math.min(99,Math.round(100*points/weight))}
}
async function workspaceScore(host){
 const uid=learner.uid
 try{
  const [{catalog},state]=await Promise.all([cApi('catalog'),cApi('state').catch(()=>null)])
  if(learner?.uid!==uid||!host.isConnected)return
  const {rows,weight,score}=learningScore(catalog,state,done,pState().portfolio)
  const next=rows.find(r=>!r.fraction)||rows.find(r=>r.fraction<1)
  const breakdown=[...new Set(rows.map(r=>r.group))].map(group=>{
   const items=rows.filter(r=>r.group===group)
   const total=items.reduce((s,a)=>s+a.minutes,0),earned=items.reduce((s,a)=>s+a.minutes*a.fraction,0)
   return `<details><summary>${px(group)} <span>${(100*earned/weight).toFixed(1)} / ${(100*total/weight).toFixed(1)} pts</span><progress aria-label="${px(group)}" value="${earned}" max="${total}"></progress></summary>${items.map(a=>`<a class="score-task" href="#${a.route}"><strong>${px(a.title)}</strong><span>${a.note} · ${(100*a.minutes/weight).toFixed(1)} pts possible</span></a>`).join('')}</details>`
  }).join('')
  const scope=state?.active?'Active learning plan':state?'Foundations · all six paths':'Foundations · account plan unavailable'
  host.innerHTML=`<div class="score-top"><div class="score-ring" style="--earned:${score}%" role="img" aria-label="Learning score ${score} out of 100"><strong>${score}<small>/100</small></strong></div>
  <div><div class="eyebrow">LEARNING SCORE · ${scope}</div><h2>${next?'Next · '+px(next.title):'All required activities complete'}</h2>
  <p>${rows.filter(a=>a.fraction===1).length} of ${rows.length} activities at full credit</p>
  ${next?pLink(next.route,next.type==='assessment'?'Take the role check':'Continue learning','btn'):pLink('goal','Choose your next goal','btn')}</div></div>
  <div class="score-body"><h2>Where your points come from</h2>
  <p>${state?.active?'Your plan records take priority over other activity. Save activity updates in My Growth Dashboard.':'Using this account’s activity across the introductory catalogue.'} This measures learning progress, not job readiness.</p>
  ${breakdown}
  <details><summary>How scoring works</summary><p>Each activity’s share of 100 is based on its estimated minutes. Finishing it earns that share once. A saved role check earns the fraction answered correctly. Plan completions and project drafts can be self-reported. CV feedback and time spent do not earn points. Totals are rounded after adding the activities. Only full credit earns 100.</p></details>
  ${state?'':'<button class="text-button" id="reload-account">Retry account sync</button>'}</div>`
  const retry=host.querySelector('#reload-account')
  if(retry)retry.onclick=()=>{retry.disabled=true;retry.textContent='Checking…';workspaceScore(host)}
 }catch{
  if(!host.isConnected)return
  host.innerHTML='<p>Learning score unavailable. Your progress has not changed.</p><button class="text-button">Retry</button>'
  host.querySelector('button').onclick=()=>workspaceScore(host)
 }
}
function platformSearch(){
 dialog.innerHTML='<div class="row"><h2>Find your next step</h2><button aria-label="Close search" onclick="dialog.close()">✕</button></div><label for="global-query">Search the platform</label><input id="global-query" type="search" placeholder="Try cloud, interview or quantum"><div id="global-results" class="search-results"></div>'
 const items=[...topics.map((t,i)=>({title:t[0]+' · '+t[1],keywords:t[4],type:'Technology area',route:'area/'+i})),...tcmCatalog.practices.map(p=>({title:p.title+' · '+p.type,type:'Practice activity',route:p.target})),...pCareerSections.map(([id,h])=>({title:h,type:'Career tool',route:'career/'+id})),{title:'Tech events and communities',keywords:'event workshop webinar conference meetup hackathon study group',type:'Organiser links',route:'gather'},{title:'AI decision workshop',keywords:'AI evidence sources policy assistant agent human approval uncertainty',type:'Practice activity',route:'ai-workshop'},{title:'Platform guide',keywords:'menu sections navigation platform map',type:'Platform directory',route:'guide'},{title:'How TechCuriousMinds can help',keywords:learningNeeds.map(n=>n.title+' '+n.short).join(' '),type:'Learning challenges & solutions',route:'solutions'},{title:'Find my starting point',type:'Onboarding',route:'onboarding'},{title:'Practice briefs',keywords:'challenge hackathon',type:'Practice',route:'challenges'},{title:'Contact us',keywords:'help support email problem',type:'Help',route:'contact'},{title:'Privacy Policy',keywords:'data delete account',type:'Help',route:'privacy'},{title:'My Career Goal & Learning Plan',keywords:'AI personalised career goal learning roadmap',type:'Goal planning',route:'goal'},{title:'Role self-assessments',type:'Knowledge checks',route:'self-assessment/cloud-engineer'},{title:'Industry updates',type:'Publisher feeds',route:'industry'},{title:'2027 career research',type:'Role and company research',route:'market'},{title:'AI CV screening',type:'Career tool',route:'cv-review'},{title:'Employer discovery',type:'Opt-in introductions',route:'employers'},{title:'My Growth Dashboard',type:'Personal planning',route:'growth'},{title:'Explore a Sample Learning Plan',type:'Example',route:'sample-plan'},...['Explore','Learn','Practice & Play','Career Hub','Projects'].map((title,i)=>({title,type:'Section',route:['explore','paths','practice','career','projects'][i]}))]
 const input=$('#global-query'),update=()=>{const q=input.value.toLowerCase().trim(),found=items.filter(x=>(x.title+' '+(x.keywords||'')).toLowerCase().includes(q)).slice(0,12);$('#global-results').innerHTML=found.map(x=>'<a href="#'+x.route+'" onclick="dialog.close()"><strong>'+x.title+'</strong><small>'+x.type+'</small></a>').join('')||'<p>No results. Try a technology name or another activity.</p>'}
 studio.directory().then(list=>{
  items.push(...list.flatMap(c=>studio.rows(c).map(([key,type,title])=>({title,keywords:c.title+' '+c.role,type:type+' · '+c.title,route:'study/'+c.id+'/'+key}))))
  if(input.isConnected)update()
 }).catch(()=>{})
 input.oninput=update;update();dialog.showModal();input.focus()
}
function platformRender(page,parts){
 const id=parts[1],i=Number(id)
 if(page==='explore')main.innerHTML=pExplore()
 else if(page==='onboarding')pOnboarding(id)
 else if(page==='area')main.innerHTML=pArea(i)
 else if(page==='course')main.innerHTML=pCourseDetail(i)
 else if(page==='practice')pPractice()
 else if(page==='projects')main.innerHTML=pProjects()
 else if(page==='project')main.innerHTML=pProject(i)
 else if(page==='quiz')pQuiz()
 else if(page==='challenges')main.innerHTML=pChallenges()
 else if(page==='challenge')main.innerHTML=pChallenge(id)
 else if(page==='career'&&['interviews','resume'].includes(id))careerPractice(id)
 else if(page==='career')main.innerHTML=id?pCareerDetail(id):pCareer()
 else if(page==='role')main.innerHTML=pRole(i)
 else if(page==='paths')main.innerHTML=pHeading('LEARNING PATHS','Choose a technology','Open a path to learn the fundamentals, try a challenge and find a project.')+pAreaCards()
 else if(page==='preview'){main.innerHTML='<div class="preview-page">'+pHeading('PRACTICE','Explore a Cloud concept.','Try theory, a capacity simulator and an application prompt. Your actions here are not recorded as course completion.')+'<div class="sample-panel"><div class="sample-header">CLOUD / RESILIENCE '+pTag('Free lesson')+'</div><div role="tablist" aria-label="Sample lesson">'+[['concept','01. Understand'],['try','02. Experiment'],['apply','03. Apply']].map(([id,label])=>'<button role="tab" id="tab-'+id+'" aria-controls="sample-content" aria-selected="'+(id==='concept')+'" tabindex="'+(id==='concept'?0:-1)+'" onclick="sampleTab(\''+id+'\')">'+label+'</button>').join('')+'</div><div id="sample-content" role="tabpanel" aria-labelledby="tab-concept" tabindex="0"></div></div></div>';sampleTab('concept');pPreviewKeyboard()}
 else return false
 main.classList.add('platform-page');window.scrollTo(0,0);return true
}
function pPreviewKeyboard(){const tabs=Array.from(document.querySelectorAll('[role="tab"]'));tabs.forEach((tab,i)=>tab.onkeydown=e=>{let n;if(e.key==='ArrowRight')n=(i+1)%3;if(e.key==='ArrowLeft')n=(i+2)%3;if(e.key==='Home')n=0;if(e.key==='End')n=2;if(n!==undefined){e.preventDefault();tabs[n].click();tabs[n].focus()}})}

function pSavePath(i){
 if(!learner){pLogin('course/'+i);return}
 saved=saved.includes(i)?saved.filter(v=>v!==i):[...saved,i];persist()
 const y=scrollY;render();window.scrollTo(0,y);pNotice('Learning path '+(saved.includes(i)?'saved.':'removed.'))
}
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return
 const group=document.querySelector('header details[open]')
 if(group){group.open=false;group.querySelector('summary').focus();e.preventDefault()}
})
document.addEventListener('click',e=>{
 if(!e.target.closest('header'))document.querySelectorAll('header details[open]').forEach(d=>d.open=false)
})
document.querySelectorAll('header details').forEach(d=>d.addEventListener('toggle',()=>{
 if(d.open)document.querySelectorAll('header details').forEach(other=>{if(other!==d)other.open=false})
}))

