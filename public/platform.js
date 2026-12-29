/* Structured phase-one catalog. All opportunities are explicitly illustrative. */
const tcmCatalog={
 goals:[
 ['basics','Start from the basics','Build a foundation you can use.','Beginner'],
 ['upskill','Upskill in my current role','Connect a new skill to your work.','Intermediate'],
 ['switch','Switch technology or career','Explore a role and map your next steps.','Beginner'],
 ['experience','Build practical experience','Learn through scenarios and projects.','Intermediate'],
 ['interviews','Prepare for interviews','Practise explaining your decisions.','Intermediate'],
 ['opportunities','Discover events and competitions','Explore the opportunities hub.','Beginner']],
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
 {id:'agents',topic:2,type:'Hands-on lab',level:'Intermediate',duration:30,title:'An assistant that asks before acting',description:'Tool use and approval boundaries in an agent workflow.',status:'Planned',target:'planned/agent-lab'},
 {id:'quantum',topic:4,type:'Knowledge quiz',level:'Beginner',duration:5,title:'Expected outcomes, observed results',description:'Reason about a simple measurement experiment.',status:'Working sample',target:'topic/4/3'}],
 events:[
 {id:'cloud-workshop',topic:0,type:'Workshop',format:'Online',price:'Free sample',level:'Beginner',title:'Designing for a busy website',agenda:['Capacity and failure assumptions','A guided resilience scenario','Architecture discussion'],requirements:'Basic familiarity with servers.',registration:'Platform registration planned'},
 {id:'ai-webinar',topic:2,type:'Webinar',format:'Online',price:'Free sample',level:'Beginner',title:'From a prompt to a grounded assistant',agenda:['What retrieval adds','Checking source quality','Questions and discussion'],requirements:'No coding prerequisite.',registration:'External registration integration planned'},
 {id:'data-seminar',topic:1,type:'Seminar',format:'In person',price:'Price not set',level:'Intermediate',title:'Reliable data, repeatable decisions',agenda:['Duplicate events','Quality checks','Design review'],requirements:'A basic understanding of tables.',registration:'External registration integration planned'},
 {id:'api-meetup',topic:3,type:'Community meetup',format:'Online',price:'Free sample',level:'Beginner',title:'APIs and the art of a safe retry',agenda:['Lost responses','Idempotency choices','Project ideas'],requirements:'An interest in backend systems.',registration:'Platform registration planned'},
 {id:'security-conference',topic:5,type:'Conference',format:'In person',price:'Price not set',level:'Advanced',title:'Identity-first architecture forum',agenda:['Identity boundaries','Access review scenarios','Architecture trade-offs'],requirements:'Working knowledge of cloud infrastructure.',registration:'External registration integration planned'},
 {id:'cloud-hackathon',topic:0,type:'Hackathon',format:'Online',price:'Free sample',level:'Intermediate',title:'Build a resilient service',agenda:['Read the problem brief','Design and build a proposal','Demonstrate failure recovery'],requirements:'A small architecture or prototype project.',registration:'Platform registration planned'}],
 challenges:[
 {id:'resilience',topic:0,title:'Keep a service running',level:'Beginner',mode:'Individual or team',brief:'Design a service that handles traffic while an instance is unavailable.',deliverable:'Architecture diagram, capacity assumptions and a test plan.'},
 {id:'trust',topic:2,title:'An assistant with evidence',level:'Intermediate',mode:'Individual',brief:'Describe an assistant that answers from approved policy documents and cites its sources.',deliverable:'A workflow diagram and five test questions.'},
 {id:'retries',topic:3,title:'A checkout that survives retries',level:'Intermediate',mode:'Individual or team',brief:'Design a payment request flow that handles lost responses without charging twice.',deliverable:'API contract, sequence diagram and failure cases.'}]
}
const px=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const pLink=(route,label,cls='text-button')=>'<a class="'+cls+'" href="#'+route+'">'+label+' '+icon('next',14)+'</a>'
const pTag=(text,cls='')=>'<span class="catalog-tag '+cls+'">'+px(text)+'</span>'
function pState(){try{const d=JSON.parse(localStorage['tcm-platform:'+(learner?.uid||'guest')]||'{}');return {profile:d.profile||{},events:Array.isArray(d.events)?d.events:[],portfolio:Array.isArray(d.portfolio)?d.portfolio:[]}}catch{return {profile:{},events:[],portfolio:[]}}}
function pSave(d){try{localStorage['tcm-platform:'+(learner?.uid||'guest')]=JSON.stringify(d);return true}catch{pNotice('Your browser could not save this change.');return false}}
function pNotice(text){let el=document.querySelector('#platform-notice');if(!el){el=document.createElement('div');el.id='platform-notice';el.className='notice';el.setAttribute('role','status');document.body.append(el)}el.textContent=text;clearTimeout(window.noticeTimer);window.noticeTimer=setTimeout(()=>el.remove(),5500)}
function pLogin(route){try{sessionStorage.tcmReturn=route}catch{}location.hash='login'}
function pHeading(kicker,title,description){return '<div class="page-heading"><div class="eyebrow">'+kicker+'</div><h1>'+title+'</h1><p>'+description+'</p></div>'}
function pEmpty(title,description,route='explore',label='Explore the platform'){return '<div class="empty-state"><span aria-hidden="true">✧</span><h3>'+title+'</h3><p>'+description+'</p>'+pLink(route,label)+'</div>'}
function pSelect(id,label,values){return '<label>'+label+'<select id="'+id+'"><option value="">All '+label.toLowerCase()+'</option>'+values.map(v=>'<option value="'+px(v)+'">'+px(v)+'</option>').join('')+'</select></label>'}
function pTopicSelect(){return pSelect('filter-topic','Technology',topics.map(t=>t[0]))}
function pAreaCards(){return '<div class="area-directory">'+topics.map((t,i)=>'<a class="area-entry" href="#area/'+i+'" style="--path-color:'+t[2]+'"><span class="path-icon">'+icon(t[3],30)+'</span><div><h3>'+t[0]+'</h3><p>'+t[1]+'</p><small>'+outcomes[i]+'</small></div><span aria-hidden="true">↗</span></a>').join('')+'</div>'}
function pCourse(i){const t=topics[i];return '<article class="catalog-card">'+pTag('Representative sample journey')+'<h3>'+t[0]+' foundations in practice</h3><p>'+t[5]+'</p><dl class="course-facts"><div><dt>Level</dt><dd>Beginner</dd></div><div><dt>Effort</dt><dd>30–60 min estimate</dd></div><div><dt>Prerequisites</dt><dd>Interest in '+t[0].toLowerCase()+'</dd></div></dl><p><strong>Skills</strong> · '+outcomes[i]+'.</p>'+pLink('course/'+i,'View course journey')+'</article>'}
function pArea(i){
 const t=topics[i];if(!t)return pEmpty('Area not found','Choose one of the six technology areas.','paths','Explore learning paths')
 return pHeading('LEARNING PATH · '+t[0].toUpperCase(),t[1],outcomes[i]+'.')+
 `<section class="area-hero" style="--path-color:${t[2]}"><div class="path-icon">${icon(t[3],52)}</div><div><h2>${lessonNames[i]}</h2><p>Start with one concept and finish with a project brief for a ${t[4].toLowerCase()}.</p>${pLink('course/'+i,'Open the introduction','btn')}</div></section>
 <details class="panel"><summary>More practice and career resources</summary><div class="career-steps">${i===0?pLink('preview','Capacity simulator')+pLink('topic/0/2','Scaling game'):i===2?pLink('ai-workshop','AI decision workshop'):pLink('topic/'+i+'/3','Decision challenge')}${pLink('role/'+i,'Explore the role')}${pLink('events/topic/'+i,'Sample events')}</div></details>
 <details class="panel"><summary>Planned topics</summary><p>${t[11]}. Advanced design reviews and extended portfolio projects are planned.</p>${pLink('planned/labs','Lab availability')}</details>`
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
 $('#catalog-count').textContent=list.length+' sample activities'
 $('#practice-results').innerHTML=list.map(a=>'<article class="catalog-card"><div class="row">'+pTag(a.status)+pTag(topics[a.topic][0])+'</div><h3>'+a.title+'</h3><p>'+a.description+'</p><div class="catalog-meta">'+a.type+' · '+a.level+' · ~'+a.duration+' min</div>'+pLink(a.target,a.status==='Planned'?'See what’s planned':'Open sample')+'</article>').join('')||pEmpty('No activities match','Try a different filter combination.','practice','Reset filters')
 }
 document.querySelectorAll('.catalog-filters select').forEach(e=>e.onchange=update);update()
}
function pProject(i){
 const t=topics[i];if(!t)return pEmpty('Project not found','Pick a technology project.','projects')
 const checked=pState().portfolio.includes(i)
 return pHeading('PORTFOLIO PROJECT / SAMPLE BRIEF',t[0]+' in the workplace','Build a concrete example you can explain in a design review or interview.')+
 '<div class="platform-two"><section class="panel"><h2>Your brief</h2><p>'+t[10]+'</p><h3>Deliverables</h3><ul><li>A one-page explanation of your approach.</li><li>A diagram or worked example.</li><li>At least three tests or failure cases.</li><li>One trade-off and the reason you chose it.</li></ul><h3>Review your work</h3><p>Can another person reproduce your reasoning? What evidence would change your decision?</p></section><section class="panel"><h2>Build your evidence</h2><p>This checklist records your own progress on this device. It does not submit, grade or publish your work.</p><label class="check-label"><input type="checkbox" '+(checked?'checked':'')+' onchange="pPortfolio('+i+',this.checked)"> I have drafted the project deliverables.</label>'+pLink('topic/'+i+'/3','Try the related challenge')+'<p class="storage-note">Sign in to keep this checklist separate from guest activity on this browser.</p></section></div>'
}
function pPortfolio(i,checked){const d=pState();d.portfolio=checked?Array.from(new Set([...d.portfolio,i])):d.portfolio.filter(v=>v!==i);if(checked)streak(true);if(pSave(d))pNotice('Project checklist updated on this device.')}
function pProjects(){return pHeading('REAL-WORLD PROJECTS','Build something you can explain.','Sample workplace briefs connect your learning to portfolio evidence.')+'<div class="catalog-grid">'+topics.map((t,i)=>'<article class="catalog-card">'+pTag(t[0])+'<h3>'+outcomes[i]+'</h3><p>'+t[10]+'</p>'+pLink('project/'+i,'Open project brief')+'</article>').join('')+'</div>'}
function pQuiz(){
 main.innerHTML=pHeading('KNOWLEDGE CHECK','Choose a resilient fleet.','This is a practice exercise. It does not record course completion.')+'<section class="panel quiz-panel"><h2>A website serves 250 requests/sec.</h2><p>Each instance handles 100 requests/sec. What is the smallest fleet that can still serve every request after one instance fails?</p>'+['3 instances','4 instances','5 instances'].map((s,i)=>'<button class="option" onclick="pQuizAnswer('+i+')">'+s+'</button>').join('')+'<div id="quiz-feedback" role="status"></div></section>'
}
function pQuizAnswer(i){if(i===1&&learner)complete('cloud.quiz');$('#quiz-feedback').innerHTML=i===1?'<div class="completion"><span aria-hidden="true">✧</span><h3>Good reasoning.</h3><p>Three healthy instances handle 250 requests/sec. One spare brings the fleet to four.</p>'+pLink('project/0','Apply the idea')+'</div>':'<p>Work out how many healthy instances you need, then add one spare. You can try again.</p>'}
function pOnboarding(preset){
 const profile=pState().profile
 main.innerHTML=pHeading('FIND YOUR STARTING POINT','A path that fits your direction.','Choose your goal and experience. Your recommendation is a simple starting suggestion, not a formal skills assessment.')+
 '<form id="onboarding-form" class="panel onboarding"><fieldset><legend>What brings you here?</legend><div class="goal-options">'+tcmCatalog.goals.map(g=>'<label><input type="radio" name="goal" value="'+g[0]+'" required '+((preset||profile.goal)===g[0]?'checked':'')+'><span><strong>'+g[1]+'</strong><small>'+g[2]+'</small></span></label>').join('')+'</div></fieldset><div class="form-columns"><label>Current experience<select name="experience" required><option value="">Choose your experience</option>'+['New to technology','Some experience','Working professional'].map(v=>'<option '+(profile.experience===v?'selected':'')+'>'+v+'</option>').join('')+'</select></label><label>Target role<select name="role" required><option value="">Choose a role</option>'+topics.map((t,i)=>'<option value="'+i+'" '+(String(profile.role)===String(i)?'selected':'')+'>'+t[4]+'</option>').join('')+'</select></label><label>Time available each week<select name="time" required><option value="">Choose your time</option>'+['1–2 hours','3–5 hours','6+ hours'].map(v=>'<option '+(profile.time===v?'selected':'')+'>'+v+'</option>').join('')+'</select></label></div><fieldset><legend>Technology interests</legend><div class="interest-options">'+topics.map((t,i)=>'<label><input type="checkbox" name="interest" value="'+i+'" '+(profile.interests?.includes(i)?'checked':'')+'>'+t[0]+'</label>').join('')+'</div></fieldset><p class="storage-note">Preferences stay on this device. Guest choices and signed-in choices are stored separately.</p><button class="btn" type="submit">Show my starting point →</button></form><section id="recommendation" aria-live="polite"></section>'
 $('#onboarding-form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),interests=f.getAll('interest').map(Number),d=pState();d.profile={goal:f.get('goal'),experience:f.get('experience'),role:Number(f.get('role')),time:f.get('time'),interests};if(!pSave(d))return;const i=interests.includes(d.profile.role)?d.profile.role:interests[0]??d.profile.role;const t=topics[i]
 $('#recommendation').innerHTML='<div class="panel recommendation"><div class="eyebrow">YOUR SUGGESTED FIRST STEP</div><h2>'+t[0]+' foundations in practice</h2><p>Based on your chosen interests and target role. Start with the introduction, try one challenge and build a small example.</p><p><strong>Your pace</strong> · '+px(d.profile.time)+' per week. Break the sample into short sessions that fit your schedule.</p>'+pLink(d.profile.goal==='opportunities'?'events/topic/'+i:d.profile.goal==='switch'?'role/'+d.profile.role:d.profile.goal==='interviews'?'career/interviews':d.profile.goal==='experience'?'project/'+i:d.profile.goal==='upskill'?'area/'+i:'course/'+i,'Open my starting recommendation','btn')+'</div>';$('#recommendation').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
}
let pEventView='list',pCalendarDate=new Date()
function pEventCards(list){const saved=pState().events;return list.map(e=>'<article class="catalog-card"><div class="row">'+pTag('Demonstration event','demo')+pTag(e.type)+'</div><h3>'+e.title+'</h3><p>'+topics[e.topic][0]+' · '+e.format+' · '+e.level+'</p><div class="catalog-meta">Date, organiser and venue not scheduled.</div><div class="catalog-meta">'+e.price+' · '+e.registration+'</div><div class="row">'+pLink('event/'+e.id,'View sample details')+'<button class="text-button" aria-pressed="'+saved.includes(e.id)+'" onclick="pSaveEvent(\''+e.id+'\')">'+(saved.includes(e.id)?'Saved on device ✓':'Save sample')+'</button></div></article>').join('')}
function pEvents(topic){
 main.innerHTML=pHeading('EVENTS & OPPORTUNITIES','Be where the ideas happen.','Explore the directory structure for webinars, workshops, seminars, conferences, hackathons and community meetups.')+
 '<div class="demo-banner"><strong>Demonstration directory</strong><span>These are fictional, undated examples. No real events, availability or registrations are being advertised.</span></div>'+
 '<div class="catalog-filters"><label>Search<input id="event-query" type="search" placeholder="Search sample events"></label>'+pTopicSelect()+pSelect('filter-type','Event type',['Webinar','Seminar','Workshop','Conference','Hackathon','Community meetup'])+pSelect('filter-format','Format',['Online','In person'])+pSelect('filter-location','Location',['Online','Venue not scheduled'])+pSelect('filter-price','Price',['Free sample','Price not set'])+pSelect('filter-level','Experience',['Beginner','Intermediate','Advanced'])+'<label>On or after<input id="filter-date" type="date"></label></div>'+
 '<div class="row catalog-toolbar"><p id="event-count" role="status"></p><div class="view-toggle"><button id="event-list" aria-pressed="true">List view</button><button id="event-calendar" aria-pressed="false">Calendar view</button></div></div><div id="calendar-host"></div><div id="event-results" class="catalog-grid"></div>'
 if(topics[topic])$('#filter-topic').value=topics[topic][0]
 const update=()=>{const val=id=>$('#'+id).value,q=val('event-query').toLowerCase()
 const list=tcmCatalog.events.filter(e=>(!q||(e.title+' '+e.type).toLowerCase().includes(q))&&(!val('filter-topic')||topics[e.topic][0]===val('filter-topic'))&&(!val('filter-type')||e.type===val('filter-type'))&&(!val('filter-format')||e.format===val('filter-format'))&&(!val('filter-location')||(e.format==='Online'?'Online':'Venue not scheduled')===val('filter-location'))&&(!val('filter-price')||e.price===val('filter-price'))&&(!val('filter-level')||e.level===val('filter-level'))&&!val('filter-date'))
 $('#event-count').textContent=list.length+' unscheduled demonstration events'
 $('#event-results').innerHTML=pEventCards(list)||pEmpty('No scheduled events match','All demonstration events are undated. Clear the date or other filters to explore the examples.','events','Reset filters')
 $('#calendar-host').innerHTML=pEventView==='calendar'?pCalendar():''
 $('#event-list').setAttribute('aria-pressed',pEventView==='list');$('#event-calendar').setAttribute('aria-pressed',pEventView==='calendar')
 }
 document.querySelectorAll('.catalog-filters input,.catalog-filters select').forEach(el=>el.oninput=update)
 $('#event-list').onclick=()=>{pEventView='list';update()};$('#event-calendar').onclick=()=>{pEventView='calendar';update()}
 window.refreshEventList=update;update()
}
function pCalendar(){
 const y=pCalendarDate.getFullYear(),m=pCalendarDate.getMonth(),days=new Date(y,m+1,0).getDate(),offset=new Date(y,m,1).getDay()
 return '<section class="calendar-panel"><div class="row"><button class="text-button" aria-label="Previous month" onclick="pCalendarMove(-1)">←</button><h2>'+pCalendarDate.toLocaleDateString(undefined,{month:'long',year:'numeric'})+'</h2><button class="text-button" aria-label="Next month" onclick="pCalendarMove(1)">→</button></div><p>No verified events are scheduled for this month. Undated demonstration listings appear below.</p><div class="calendar-grid" aria-label="Calendar overview">'+['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=>'<strong>'+d+'</strong>').join('')+Array.from({length:offset},()=>'<span aria-hidden="true"></span>').join('')+Array.from({length:days},(_,i)=>'<span>'+String(i+1)+'</span>').join('')+'</div></section>'
}
function pCalendarMove(direction){pCalendarDate=new Date(pCalendarDate.getFullYear(),pCalendarDate.getMonth()+direction,1);$('#calendar-host').innerHTML=pCalendar()}
function pSaveEvent(id){
 if(!learner){pLogin('event/'+id);return}
 const d=pState();d.events=d.events.includes(id)?d.events.filter(v=>v!==id):[...d.events,id]
 if(!pSave(d))return
 const y=scrollY;render();window.scrollTo(0,y);pNotice('Sample event '+(d.events.includes(id)?'saved':'removed')+' on this device. This is not a registration.')
}
function pEventDetail(id){
 const e=tcmCatalog.events.find(e=>e.id===id);if(!e)return pEmpty('Event not found','Explore the demonstration directory.','events','Browse events')
 return pHeading('DEMONSTRATION EVENT',e.title,'Illustrative listing only. There is no scheduled date, confirmed organiser or live registration.')+
 '<div class="platform-two"><section class="panel"><div class="tag-row">'+pTag(e.type)+pTag(topics[e.topic][0])+pTag(e.format)+pTag(e.level)+'</div><dl class="detail-list"><div><dt>Organiser</dt><dd>Not assigned · sample listing</dd></div><div><dt>Date and timezone</dt><dd>Not scheduled</dd></div><div><dt>Location</dt><dd>'+(e.format==='Online'?'Online platform not assigned':'Venue not assigned')+'</dd></div><div><dt>Price</dt><dd>'+e.price+' · no actual offer</dd></div><div><dt>Prerequisites</dt><dd>'+e.requirements+'</dd></div></dl><h2>Illustrative agenda</h2><ol>'+e.agenda.map(a=>'<li>'+a+'</li>').join('')+'</ol></section><section class="panel"><h2>Participation</h2><p>'+e.registration+'. A verified organiser and registration destination will be shown when real sources are connected.</p>'+pLink('planned/event-registration','How registration will work')+'<button class="btn" onclick="pSaveEvent(\''+e.id+'\')">'+(pState().events.includes(id)?'Remove saved sample':'Save sample event')+'</button><p class="storage-note">Saving requires sign-in. Saved samples stay on this browser and do not reserve a place.</p><hr><h3>Create a personal calendar reminder</h3><p>This creates an all-day reminder on a date you choose. It does not schedule or register for this demonstration event.</p><form id="calendar-form"><label>My reminder date<input name="date" type="date" required></label><button class="text-button" type="submit">Download personal reminder (.ics) →</button></form></section></div>'
}
function pInitEvent(id){
 const e=tcmCatalog.events.find(e=>e.id===id);const form=$('#calendar-form');if(!e||!form)return
 form.onsubmit=event=>{event.preventDefault();const d=new FormData(form).get('date').replaceAll('-','');if(!/^\d{8}$/.test(d))return
 const text=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//TechCuriousMinds//Personal Sample Reminder//EN','BEGIN:VEVENT','UID:'+crypto.randomUUID()+'@techcuriousminds.com','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART;VALUE=DATE:'+d,'SUMMARY:Personal reminder - '+e.title,'DESCRIPTION:Personal reminder for an undated demonstration listing. Not a scheduled event or registration.','END:VEVENT','END:VCALENDAR'].join('\r\n')
 const url=URL.createObjectURL(new Blob([text],{type:'text/calendar;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='TechCuriousMinds_personal_reminder.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);pNotice('Personal reminder downloaded. No event registration was created.')}
}
function pChallenges(){
 return pHeading('CHALLENGES & HACKATHONS','A problem worth getting curious about.','Explore sample briefs, build evidence and see how future competitions will work.')+
 '<div class="demo-banner"><strong>Illustrative challenges</strong><span>No live competition, deadlines, prizes, entrants or rankings are advertised.</span></div>'+
 '<div class="catalog-grid">'+tcmCatalog.challenges.map(c=>'<article class="catalog-card">'+pTag(topics[c.topic][0])+'<h3>'+c.title+'</h3><p>'+c.brief+'</p><div class="catalog-meta">'+c.level+' · '+c.mode+'</div>'+pLink('challenge/'+c.id,'Read the challenge')+'</article>').join('')+'</div>'+
 '<div class="platform-two"><section class="panel"><h2>Upcoming hackathons</h2><p>No verified hackathons are listed yet. Explore an undated example with an agenda and participation format.</p>'+pLink('event/cloud-hackathon','View sample hackathon')+'</section><section class="panel"><h2>Past challenge showcase</h2><p>No submissions have been published. A showcase will display participant work only with permission.</p>'+pLink('projects','Explore project briefs')+'</section></div>'
}
function pChallenge(id){
 const c=tcmCatalog.challenges.find(c=>c.id===id);if(!c)return pEmpty('Challenge not found','Browse the sample challenge briefs.','challenges')
 return pHeading('SAMPLE CHALLENGE BRIEF',c.title,c.brief)+
 '<div class="platform-two"><section class="panel"><div class="tag-row">'+pTag(c.level)+pTag(c.mode)+'</div><h2>What to produce</h2><p>'+c.deliverable+'</p><h3>Sample rules</h3><ul><li>Use your own explanation and identify any reused material.</li><li>State assumptions and constraints.</li><li>Use synthetic data and document how you would test the result.</li><li>Credit collaborators and explain each contribution.</li></ul><h3>Illustrative review criteria</h3><p>Correctness, clarity, evidence and explanation of trade-offs. There is no active judging or scoring in this phase.</p>'+pLink('project/'+c.topic,'Start with the project brief')+'</section><section class="panel"><h2>Participation and submissions</h2><p>Individual and team participation are planned. No enrolment or uploads are being accepted yet.</p>'+pLink('planned/submissions','View submission requirements')+'<h3>Leaderboard</h3><p>No rankings exist. A leaderboard will appear only when a real challenge, rules and verified results are available.</p>'+pLink('community/teammates','Explore teammate matching plans')+'</section></div>'
}
const pCareerSections=[
 ['switch','Technology-switch plans','Choose a target role and map introductory learning to practical evidence.'],
 ['gaps','Skill-gap discovery','Use a small self-reflection to choose what to practise next.'],
 ['interviews','Self-guided mock interviews','Practise explaining a technical decision and its trade-offs.'],
 ['certifications','Certification preparation','Exam objectives and provider-aligned study resources are planned.'],
 ['resume','Personalised profile guidance','Connect a project to the problem, your decision and the result you can demonstrate.'],
 ['showcase','Project showcase','A public, permission-based portfolio gallery is planned.'],
 ['jobs','Job opportunities','Verified job feeds and filtering are planned. No vacancies are listed yet.']]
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
 const item=pCareerSections.find(x=>x[0]===id);if(!item)return pCareer()
 let body=''
 if(id==='switch')body='<p>Choose your goal, experience, interests and target role. Use the recommendation as a starting point, then review the role roadmap.</p>'+pLink('onboarding/switch','Create a starting plan','btn')
 else if(id==='gaps')body='<p>Choose the statement that best describes your current confidence. This is a learning suggestion, not a validated skills assessment.</p><div class="gap-options">'+[['I am meeting these concepts for the first time.','Start with an introductory concept and one worked example.','paths'],['I understand the concepts but need practical experience.','Try the Cloud simulator and explain your choices.','preview'],['I can implement solutions but want to explain trade-offs better.','Develop a workplace brief and document your decision.','projects']].map(([q,a,r])=>'<details><summary>'+q+'</summary><p>'+a+'</p>'+pLink(r,'Explore this next step')+'</details>').join('')+'</div>'
 else body=pEmpty(id==='jobs'?'No verified opportunities yet':id==='showcase'?'The showcase is taking shape':'Study resources are planned',item[2]+(id==='certifications'?' Platform completion badges are not accredited certifications.':''),'projects','Build portfolio evidence')
 return pHeading('CAREER TOOL',item[1],item[2])+'<section class="panel">'+body+'</section>'
}
function pRole(i){
 const t=topics[i];if(!t)return pEmpty('Role not found','Explore the role roadmaps.','career')
 return pHeading('ROLE ROADMAP',t[4],'An illustrative development path. Actual role requirements vary by employer and experience.')+
 '<ol class="course-journey">'+[['Foundations','Understand core concepts in '+t[0]+'.','course/'+i],['Practical decisions','Work through a sample challenge and explain the answer.','topic/'+i+'/3'],['Portfolio evidence',t[10],'project/'+i],['Interview discussion','Explain constraints, assumptions, failure cases and trade-offs.','career/interviews']].map(([h,p,r],j)=>'<li><span class="step-number">0'+(j+1)+'</span><div><h3>'+h+'</h3><p>'+p+'</p>'+pLink(r,'Explore step')+'</div></li>').join('')+'</ol>'+pLink('onboarding/switch','Personalise a starting recommendation','btn')
}
const pCommunitySections=[
 ['discussions','Topic discussions','A place for technical questions and explanations. Discussion publishing, moderation and topic subscriptions are planned.'],
 ['groups','Study groups','Small-group learning around shared goals. Group creation, scheduling and joining are planned.'],
 ['teammates','Find a project teammate','Discover people working toward a similar project. Profiles and opt-in matching are planned.'],
 ['mentors','Mentor sessions','Future mentor-led discussions and design reviews. No mentors or availability are listed yet.'],
 ['share','Share a project','Publish work with your permission. Uploads, review and public profiles are planned.'],
 ['guidelines','Community guidelines and reporting','Participate respectfully and make room for learning.']]
function pCommunity(id){
 const item=pCommunitySections.find(s=>s[0]===id)
 if(item)return pHeading('COMMUNITY',item[1],item[2])+'<section class="panel">'+(id==='guidelines'?'<ul><li>Be respectful. Critique ideas constructively.</li><li>Do not share private data, credentials or others’ work without permission.</li><li>Credit sources and describe your own contribution.</li><li>Keep discussions relevant and avoid spam.</li></ul><h3>Reporting</h3><p>In-platform reporting and moderation are planned. No public posting or messaging is available in this phase.</p>':pEmpty('This space is being prepared',item[2]+' No members, conversations or bookings are implied.','projects','Explore a project while we build'))+'</section>'
 return pHeading('COMMUNITY','Learning grows through good questions.','Explore how future discussions, study groups and collaboration will connect to your learning.')+'<div class="demo-banner"><strong>Community foundation</strong><span>There are no live posts, member counts, mentor bookings or team registrations yet.</span></div><div class="catalog-grid">'+pCommunitySections.map(([id,h,p])=>'<article class="catalog-card">'+pTag(id==='guidelines'?'Guidance available':'Planned')+'<h3>'+h+'</h3><p>'+p+'</p>'+pLink('community/'+id,'Explore this space')+'</article>').join('')+'</div>'
}
function pPlanned(id){const descriptions={
 'agent-lab':['Agentic AI lab','A guided assistant workflow with tool calls, evidence and human approval. No model calls or code execution are performed in this phase.'],
 labs:['Guided lab environments','Interactive Cloud samples are available. Additional provisioned lab environments are planned. No cloud resources are created.'],
 'event-registration':['Event registration','External events will link to verified organiser registration pages. Platform events will explicitly identify the platform registration flow. No live registration destination is connected yet.'],
 submissions:['Challenge submissions','Planned submissions will include an artifact, explanation, tests, sources and collaborator credits. Uploads, judging and publishing are not active.']}
 const [h,p]=descriptions[id]||['This feature is planned','A deeper experience will be added as the curriculum expands.']
 return pHeading('PLANNED FEATURE',h,p)+pEmpty('Explore what is available now','Try a practice quiz or develop a project brief.','quiz','Try the sample quiz')
}
let pOpportunityIndex=0,pOpportunityPaused=false,pOpportunityTimer,pOpportunityHover=false
const pOpportunities=[
 ['PRACTISE A REAL CONCEPT','A busy website. One failed server. What would you do?','Interactive Cloud sample · available now','preview','Try the sample'],
 ['EXPLORE OPPORTUNITIES','A place for your next workshop, webinar or hackathon.','Demonstration directory · no scheduled events','events','Explore sample events'],
 ['BUILD YOUR EVIDENCE','Turn a technical decision into a project you can explain.','Sample workplace briefs · available now','projects','Choose a project']]
function pOpportunity(){
 const item=pOpportunities[pOpportunityIndex],host=$('#opportunity-content');if(!host)return
 host.innerHTML='<div><div class="eyebrow">'+item[0]+'</div><h2>'+item[1]+'</h2><p>'+item[2]+'</p></div>'+pLink(item[3],item[4],'btn')
 $('#opportunity-status').textContent=(pOpportunityIndex+1)+' / '+pOpportunities.length
}
function pOpportunityMove(delta,manual=true){pOpportunityIndex=(pOpportunityIndex+delta+pOpportunities.length)%pOpportunities.length;if(manual)pOpportunityPaused=true;pOpportunity();pOpportunityControls()}
function pOpportunityControls(){const b=$('#opportunity-pause');if(!b)return;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;b.setAttribute('aria-pressed',pOpportunityPaused||reduced);b.textContent=pOpportunityPaused||reduced?'Resume automatic rotation':'Pause automatic rotation';b.disabled=reduced}
function pHomeEnhance(){
 const copy=$('.hero-copy');if(!copy)return
 copy.querySelector('h1').innerHTML='Learn. Build.<br><span class="gradient-text">Grow in tech.</span><svg class="underline" aria-hidden="true" viewBox="0 0 380 16"><path d="M3 12Q175-6 375 7" fill="none" stroke="#32bdb4" stroke-width="5" stroke-linecap="round"/></svg>'
 copy.querySelector('.lead').innerHTML='One place to understand technology and put it to work.<br class="desktop-break"> Learn concepts, practise decisions, play through challenges<br class="desktop-break"> and build evidence for your next career step.'
 copy.querySelector('.actions').innerHTML=pLink('paths','Explore Learning Paths','btn')+pLink('onboarding','Find My Starting Point','text-button')
 $('.learning-scene').insertAdjacentHTML('beforeend','<div class="node node-microservices">'+icon(topics[3][3],22)+'<span>APIs</span></div><div class="node node-quantum">'+icon(topics[4][3],22)+'<span>Quantum</span></div>')
 $('.learning-scene').setAttribute('aria-label','Connected Cloud, Data, AI, Microservices, Quantum and Cybersecurity subjects around a sample lesson')
 const pathSection=$('.path-section')
 pathSection.insertAdjacentHTML('beforebegin','<section class="goal-section"><div class="section-heading"><div><div class="eyebrow">START WITH WHAT MATTERS TO YOU</div><h2>What would you like to do next?</h2></div><p>A first step, a new role or a practical project. Choose a direction that fits.</p></div><div class="goal-grid">'+tcmCatalog.goals.map((g,i)=>'<a href="#onboarding/'+g[0]+'"><span class="goal-icon">'+['↗','⌘','⇄','◇','✧','◎'][i]+'</span><h3>'+g[1]+'</h3><p>'+g[2]+'</p><span aria-hidden="true">→</span></a>').join('')+'</div></section><section class="opportunity-banner" aria-label="Featured opportunities" aria-roledescription="carousel"><div id="opportunity-content"></div><div class="opportunity-controls"><button aria-label="Previous opportunity" onclick="pOpportunityMove(-1)">←</button><span id="opportunity-status" aria-live="off"></span><button aria-label="Next opportunity" onclick="pOpportunityMove(1)">→</button><button id="opportunity-pause">Pause automatic rotation</button></div></section>')
 pathSection.querySelectorAll('.path-tile').forEach((a,i)=>a.href='#area/'+i)
 const steps=[['Understand','Make the concept clear with concise theory.'],['Practise','Explore a lab or worked example.'],['Play','Test decisions with games and quizzes.'],['Solve','Work through a realistic problem.'],['Build','Develop a project and document evidence.'],['Demonstrate','Explain your choices and trade-offs.']]
 $('.journey').innerHTML=steps.map(([h,d],i)=>'<li class="reveal"><span class="step-number">0'+(i+1)+'</span><h3>'+h+'</h3><p>'+d+'</p></li>').join('')
 $('.how-section .section-heading h2').innerHTML='From a new idea<br>to something you can show.'
 const featured='<section class="platform-home-section"><div class="section-heading"><div><div class="eyebrow">REPRESENTATIVE LEARNING JOURNEYS</div><h2>Find a course. See where it leads.</h2></div>'+pLink('paths','Explore all six areas')+'</div><div class="catalog-grid">'+[0,2,3].map(i=>pCourse(i)).join('')+'</div></section>'
 $('.how-section').insertAdjacentHTML('afterend',featured)
 const deeper='<section class="platform-home-section"><div class="section-heading"><div><div class="eyebrow">PRACTICE & PLAY</div><h2>Give your knowledge a workout.</h2></div>'+pLink('practice','Browse activities')+'</div><div class="mode-pills">'+tcmCatalog.activityTypes.map(t=>pTag(t)).join('')+'</div><div class="platform-two"><article class="panel"><h3>Make a choice. See why it works.</h3><p>Try a capacity quiz or the Cloud simulator. Get feedback without provisioning anything.</p>'+pLink('quiz','Try the sample quiz')+'</article><article class="panel"><h3>Work on a problem that feels familiar.</h3><p>Plan a reliable sales report, a safe payment retry or a resilient cloud service.</p>'+pLink('projects','Explore workplace projects')+'</article></div></section><section class="platform-home-section tinted-section"><div class="section-heading"><div><div class="eyebrow">EVENTS & OPPORTUNITIES</div><h2>Ideas to explore beyond the lesson.</h2></div>'+pLink('events','Visit the events hub')+'</div><div class="catalog-grid">'+pEventCards(tcmCatalog.events.slice(0,3))+'</div></section><section class="platform-home-section"><div class="platform-two"><article class="panel"><div class="eyebrow">CAREER GROWTH</div><h2>Map learning to a direction.</h2><p>Explore role roadmaps, self-reflection, interview prompts and portfolio guidance.</p>'+pLink('career','Open Career Hub')+'</article><article class="panel"><div class="eyebrow">COMMUNITY IS TAKING SHAPE</div><h2>Build alongside curious people.</h2><p>Study groups, project teammates and mentor sessions are planned. Explore how these spaces will work.</p>'+pLink('community','Explore the community foundation')+'</article></div></section>'
 $('.closing').insertAdjacentHTML('beforebegin',deeper)
 $('.closing').insertAdjacentHTML('beforeend',pLink(learner?'dashboard':'signup',learner?'Go to my learning area':'Create My Free Account','text-button'))
 pOpportunity();pOpportunityControls()
 const banner=$('.opportunity-banner')
 banner.onpointerenter=()=>pOpportunityHover=true;banner.onpointerleave=()=>pOpportunityHover=false
 banner.onfocusin=()=>{pOpportunityPaused=true;pOpportunityControls()}
 $('#opportunity-pause').onclick=()=>{pOpportunityPaused=!pOpportunityPaused;pOpportunityControls()}
 clearInterval(pOpportunityTimer)
 pOpportunityTimer=setInterval(()=>{if(!pOpportunityPaused&&!pOpportunityHover&&!document.hidden&&!banner.matches(':focus-within')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)pOpportunityMove(1,false)},8000)
}
function pExplore(){return pHeading('EXPLORE TECHCURIOUSMINDS','Find the part that fits your next step.','Technology learning, practical experience, career development and opportunity discovery in one place.')+
 '<div class="explore-grid">'+[['paths','Learn','Six technology areas with sample journeys and structured roadmaps.'],['practice','Practice & Play','Labs, quizzes, troubleshooting and architecture scenarios.'],['challenges','Challenges & Hackathons','Sample competition briefs, rules and planned team participation.'],['events','Events','A directory foundation for webinars, workshops, conferences and meetups.'],['career','Career Hub','Role roadmaps, interview practice and portfolio guidance.'],['community','Community','Planned discussions, study groups, mentoring and collaboration.']].map(([r,h,d])=>'<a href="#'+r+'"><h2>'+h+'</h2><p>'+d+'</p><span aria-hidden="true">↗</span></a>').join('')+'</div>'+pLink('onboarding','Find my starting point','btn')}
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
  let note=record?'Plan record':local?(a.type==='project'?'Draft reported':'On this device'):'To do'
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
  <p>${state?.active?'Your plan records take priority over this browser’s activity. Save activity updates in My Growth Dashboard.':'Using this account’s activity on this browser across the introductory catalogue.'} This measures learning progress, not job readiness.</p>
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
function pDashboard(){
 const d=pState(),events=tcmCatalog.events.filter(e=>d.events.includes(e.id))
 main.innerHTML=`<div class="learner-shell"><aside class="learner-sidebar"><div class="eyebrow">MY LEARNING AREA</div>
 <a href="#dashboard" class="active">Overview</a><a href="#growth">My Growth Dashboard</a><a href="#goal">Career goal & plan</a><a href="#paths">Learning paths</a><a href="#progress">Skills & progress</a><a href="#saved">Saved paths</a><a href="#projects">Projects</a><a href="#cv-review">AI CV review</a><a href="#career">Career Hub</a>
 <button class="text-button" onclick="window.tcmAuth.logout()">Sign out</button></aside>
 <div class="learner-content workspace"><h1>My learning workspace</h1>
 <section id="learning-score" aria-live="polite">Calculating your learning score…</section>
 <section class="panel"><h2>My learning paths</h2><p>${topics.filter((_,i)=>done.includes(i)).length} of 6 introductions complete on this device</p>
 <div class="mode-list">${topics.map((t,i)=>`<a href="#area/${i}"><strong>${t[0]}</strong><span>${done.includes(i)?'Introduction complete':saved.includes(i)?'Saved':'Explore'} ↗</span></a>`).join('')}</div></section>
 <details class="panel"><summary>Saved events</summary>${events.length?events.map(e=>pLink('event/'+e.id,e.title)).join(''):'<p>No sample events saved yet.</p>'}${pLink('events','Browse events')}</details>
 </div></div>`
 workspaceScore($('#learning-score'))
}
function platformSearch(){
 dialog.innerHTML='<div class="row"><h2>Find your next step</h2><button aria-label="Close search" onclick="dialog.close()">✕</button></div><label for="global-query">Search the platform</label><input id="global-query" type="search" placeholder="Try cloud, workshop, interview or study groups"><div id="global-results" class="search-results"></div>'
 const items=[...topics.map((t,i)=>({title:t[0]+' · '+t[1],keywords:t[4],type:'Technology area',route:'area/'+i})),...tcmCatalog.practices.map(p=>({title:p.title+' · '+p.type,type:'Sample activity',route:p.target})),...tcmCatalog.events.map(e=>({title:e.title+' · '+e.type,type:'Demonstration event',route:'event/'+e.id})),...pCareerSections.map(([id,h])=>({title:h,type:'Career tool',route:'career/'+id})),...pCommunitySections.map(([id,h])=>({title:h,type:'Community',route:'community/'+id})),{title:'AI decision workshop',keywords:'AI evidence sources policy assistant agent human approval uncertainty',type:'Public teaching simulation',route:'ai-workshop'},{title:'Platform guide',keywords:'menu sections navigation platform map',type:'Platform directory',route:'guide'},{title:'How TechCuriousMinds can help',keywords:learningNeeds.map(n=>n.title+' '+n.short).join(' '),type:'Learning challenges & solutions',route:'solutions'},{title:'Find my starting point',type:'Onboarding',route:'onboarding'},{title:'Challenges & Hackathons',type:'Sample challenges',route:'challenges'},{title:'My Career Goal & Learning Plan',keywords:'AI personalised career goal learning roadmap',type:'Goal planning',route:'goal'},{title:'Role self-assessments',type:'Knowledge checks',route:'self-assessment/cloud-engineer'},{title:'Industry updates',type:'Publisher feeds',route:'industry'},{title:'2027 career research',type:'Role and company research',route:'market'},{title:'AI CV screening',type:'Career tool',route:'cv-review'},{title:'Employer discovery',type:'Opt-in introductions',route:'employers'},{title:'My Growth Dashboard',type:'Personal planning',route:'growth'},{title:'Explore a Sample Learning Plan',type:'Illustrative sample',route:'sample-plan'},...['Explore','Learn','Practice & Play','Events','Career Hub','Community','Projects'].map((title,i)=>({title,type:'Platform destination',route:['explore','paths','practice','events','career','community','projects'][i]}))]
 const input=$('#global-query'),update=()=>{const q=input.value.toLowerCase().trim(),found=items.filter(x=>(x.title+' '+(x.keywords||'')).toLowerCase().includes(q)).slice(0,12);$('#global-results').innerHTML=found.map(x=>'<a href="#'+x.route+'" onclick="dialog.close()"><strong>'+x.title+'</strong><small>'+x.type+'</small></a>').join('')||'<p>No results. Try a technology name or another activity.</p>'}
 studio.directory().then(list=>{
  items.push(...list.flatMap(c=>studio.rows(c).map(([key,type,title])=>({title,keywords:c.title+' '+c.role,type:type+' · '+c.title,route:'study/'+c.id+'/'+key}))))
  if(input.isConnected)update()
 }).catch(()=>{})
 input.oninput=update;update();dialog.showModal();input.focus()
}
function platformRender(page,parts){
 clearInterval(pOpportunityTimer)
 const id=parts[1],i=Number(id)
 if(page==='explore')main.innerHTML=pExplore()
 else if(page==='onboarding')pOnboarding(id)
 else if(page==='area')main.innerHTML=pArea(i)
 else if(page==='course')main.innerHTML=pCourseDetail(i)
 else if(page==='practice')pPractice()
 else if(page==='projects')main.innerHTML=pProjects()
 else if(page==='project')main.innerHTML=pProject(i)
 else if(page==='quiz')pQuiz()
 else if(page==='events')pEvents(parts[1]==='topic'?Number(parts[2]):undefined)
 else if(page==='event'){main.innerHTML=pEventDetail(id);pInitEvent(id)}
 else if(page==='challenges')main.innerHTML=pChallenges()
 else if(page==='challenge')main.innerHTML=pChallenge(id)
 else if(page==='career'&&['interviews','resume'].includes(id))careerPractice(id)
 else if(page==='career')main.innerHTML=id?pCareerDetail(id):pCareer()
 else if(page==='role')main.innerHTML=pRole(i)
 else if(page==='community')main.innerHTML=pCommunity(id)
 else if(page==='planned')main.innerHTML=pPlanned(id)
 else if(page==='dashboard'){pDashboard()}
 else if(page==='paths')main.innerHTML=pHeading('LEARNING PATHS','Choose a technology','Open a path to learn the fundamentals, try a challenge and find a project.')+pAreaCards()
 else if(page==='preview'){main.innerHTML='<div class="preview-page">'+pHeading('PRACTICE','Explore a Cloud concept.','Try theory, a capacity simulator and an application prompt. Your actions here are not recorded as course completion.')+'<div class="sample-panel"><div class="sample-header">CLOUD / RESILIENCE '+pTag('Public sample')+'</div><div role="tablist" aria-label="Sample lesson">'+[['concept','01. Understand'],['try','02. Experiment'],['apply','03. Apply']].map(([id,label])=>'<button role="tab" id="tab-'+id+'" aria-controls="sample-content" aria-selected="'+(id==='concept')+'" tabindex="'+(id==='concept'?0:-1)+'" onclick="sampleTab(\''+id+'\')">'+label+'</button>').join('')+'</div><div id="sample-content" role="tabpanel" aria-labelledby="tab-concept" tabindex="0"></div></div></div>';sampleTab('concept');pPreviewKeyboard()}
 else return false
 main.classList.add('platform-page');window.scrollTo(0,0);return true
}
function pPreviewKeyboard(){const tabs=Array.from(document.querySelectorAll('[role="tab"]'));tabs.forEach((tab,i)=>tab.onkeydown=e=>{let n;if(e.key==='ArrowRight')n=(i+1)%3;if(e.key==='ArrowLeft')n=(i+2)%3;if(e.key==='Home')n=0;if(e.key==='End')n=2;if(n!==undefined){e.preventDefault();tabs[n].click();tabs[n].focus()}})}

function pSavePath(i){
 if(!learner){pLogin('course/'+i);return}
 saved=saved.includes(i)?saved.filter(v=>v!==i):[...saved,i];persist()
 const y=scrollY;render();window.scrollTo(0,y);pNotice('Learning path '+(saved.includes(i)?'saved':'removed')+' on this device.')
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

