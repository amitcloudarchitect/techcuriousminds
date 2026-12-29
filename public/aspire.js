let tData=null,tAttempt=null,tResult=null,tEpoch=0
async function tApi(path,method='GET',body,privateRoute=false){
 const uid=learner?.uid,headers={'Content-Type':'application/json'}
 privateRoute=path!=='catalog'
 if(privateRoute){if(!uid||!window.tcmAuth?.token)throw Error('Sign in to use account features.');headers.Authorization='Bearer '+await window.tcmAuth.token()}
 const r=await fetch('/api/talent/'+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(path==='cv'?70000:20000)}),d=await r.json()
 if(privateRoute&&uid!==learner?.uid)throw Error('The signed-in account changed. Reload this page.')
 if(!r.ok)throw Error(d.error||'This service is unavailable.')
 return d
}
async function tEnsure(){if(!tData)tData=await tApi('catalog');return tData}
const oldEnsureCareer=cEnsureCatalog
cEnsureCatalog=async()=>{await oldEnsureCareer();await tEnsure()}
function gSetup(){
 if(!cProfile.roleId){const text=cProfile.goals.map(g=>g.text).join(' ').toLowerCase(),r=tData.roles.find(r=>text.includes(r.name.toLowerCase()))||tData.roles.find(r=>r.area===cProfile.areas[0]);cProfile.roleId=r?.id||'cloud-engineer';if(cProfile.goals[0]?.text&&!cProfile.additionalInfo)cProfile.additionalInfo='Earlier aspiration: '+cProfile.goals.map(g=>g.text).join('; ')}
 cProfile.guided={education:'not-shared',experienceBand:'new',currentFamily:'fresher',foundations:[],technical:{},projectTypes:[],secondaryRoles:[],anchorRole:cProfile.roleId,contextAnswered:false,...cProfile.guided}
 try{const practice=JSON.parse(localStorage['tcm-role-practice:'+learner.uid+':'+cProfile.roleId]||'null');if(practice?.answers)cProfile.guided.practice={roleId:cProfile.roleId,answers:practice.answers}}catch{}
}
const oldCareerCapture=cCapture
cCapture=function(){
 const f=$('#goal-form');if(!f||!tData){oldCareerCapture();return}
 gSetup();const data=new FormData(f),g=cProfile.guided
 if(cStep===0){
  const anchorId=String(data.get('targetRole')||g.anchorRole||cProfile.roleId);g.anchorRole=anchorId;const role=tData.roles.find(r=>r.id===anchorId),kind=String(data.get('goalKind')||'other')
  if(!g.contextAnswered&&cProfile.goals[0]?.kind==='certification'&&(kind!=='certification'||anchorId!==cProfile.roleId))cProfile.certificationId=''
  g.secondaryRoles=data.getAll('secondaryRoles').filter(id=>id!==role.id).slice(0,4)
  cProfile.goals=[{text:({ 'first-role':'Prepare for a first role as ',switch:'Move toward ',senior:'Grow toward ',internal:'Progress internally toward ',strengthen:'Strengthen skills for ',certification:'Prepare relevant certification foundations for ',other:'Explore '})[kind]+role.name,kind},...g.secondaryRoles.map(id=>({text:'Build toward '+tData.roles.find(r=>r.id===id).name,kind:'other'}))]
  cProfile.primary=Math.min(Number(data.get('primary')||0),cProfile.goals.length-1);cProfile.roleId=[anchorId,...g.secondaryRoles][cProfile.primary]
  cProfile.areas=[...new Set([role.area,...g.secondaryRoles.map(id=>tData.roles.find(r=>r.id===id).area)])]
 }
 if(cStep===1){
  g.education=String(data.get('education')||'not-shared');g.experienceBand=String(data.get('experienceBand')||'new');g.currentFamily=String(data.get('currentFamily')||'fresher');g.foundations=data.getAll('foundations')
  g.contextAnswered=!!data.get('experienceBand')&&!!data.get('currentFamily')
  cProfile.currentRole={fresher:'Fresher',operations:'Operations or infrastructure',development:'Software development',data:'Data or analytics',security:'Security',other:'Another professional background'}[g.currentFamily]
  cProfile.experience={new:'No professional experience stated','under-1':'Under one year','1-3':'One to three years','3-5':'Three to five years','5-plus':'More than five years'}[g.experienceBand]
 }
 if(cStep===2){
  const role=tData.roles.find(r=>r.id===cProfile.roleId)
  role.questions.forEach((_,i)=>{const value=data.get('technical'+i);if(value)g.technical[role.id+':'+i]=String(value)})
  cProfile.skills=role.skills.map((name,i)=>({name,i})).filter(({i})=>g.technical[role.id+':'+i]).map(({name,i})=>({name,confidence:({new:'new',guided:'some',independent:'confident',explain:'confident'})[g.technical[role.id+':'+i]]||'new'}))
  g.projectTypes=data.getAll('projectTypes');cProfile.projects='Self-reported practical exposure: '+(g.projectTypes.join(', ')||'not specified');cProfile.certificationId=String(data.get('certificationId')||'');cProfile.certifications=data.getAll('priorCertifications').join(', ')
 }
 if(cStep>=3){oldCareerCapture();if(cStep===4){cProfile.additionalInfo=String(data.get('additionalInfo')||'').slice(0,1500);g.customGoal=String(data.get('customGoal')||'').trim().slice(0,300);if(g.customGoal)cProfile.goals[cProfile.primary].text=g.customGoal}}
 cLocalSave()
}
const oldCareerDraw=cDrawGoal
cDrawGoal=function(){
 if(!tData){oldCareerDraw();return}gSetup()
 if(cStep>=3){oldCareerDraw();if(cStep===3){$('#goal-form').querySelector('h2').insertAdjacentHTML('afterend','<div class="planning-horizon"><span>Choose a learning target, or set your own date</span><div class="tag-row">'+[3,6,9,12].map(n=>'<button type="button" class="text-button" onclick="gHorizon('+n+')">'+n+' months</button>').join('')+'<p class="storage-note">These are learner-selected planning horizons, not placement timelines or promises.</p></div>')}if(cStep===4){const form=$('#goal-form');form.querySelector('h2').insertAdjacentHTML('afterend','<label>A custom aspiration, if the role profiles do not fit · optional<input name="customGoal" type="text" maxlength="300" value="'+cEscape(cProfile.guided.customGoal||'')+'"></label><label>Additional information · optional<textarea name="additionalInfo" rows="4" maxlength="1500" placeholder="Anything else about your goals or experience? Avoid private employer details.">'+cEscape(cProfile.additionalInfo||'')+'</textarea></label>');const result=cProfile.guided.practice;if(result)form.querySelector('h2').insertAdjacentHTML('afterend','<p class="storage-note">You have a role practice attempt. Its answers are included as unverified practice evidence, separate from saved account assessment results.</p>')}return}
 const role=tData.roles.find(r=>r.id===cProfile.roleId),g=cProfile.guided,anchor=tData.roles.find(r=>r.id===g.anchorRole)||role,labels=['Your destination','Your background','Your role questions','Your schedule','Review & create']
 let content=''
 if(cStep===0)content='<label>Which role are you aiming for?<select name="targetRole">'+cOptions(tData.roles.map(r=>[r.id,r.name]),anchor.id)+'</select></label><label>What would achieving this mean for you?<select name="goalKind">'+cOptions([['first-role','Prepare for my first job'],['switch','Switch jobs or technology'],['senior','Develop toward a senior role'],['internal','Progress within my organisation'],['strengthen','Strengthen skills in my current work'],['certification','Prepare for a relevant certification'],['other','Explore a direction']],cProfile.goals[0]?.kind)+'</select></label><details class="secondary-role-picker"><summary>Other roles to explore <span id="secondary-role-count">'+g.secondaryRoles.length+' / 4 selected</span></summary><fieldset><legend>Choose up to four additional roles</legend><div class="secondary-role-options">'+tData.roles.filter(r=>r.id!==anchor.id).map(r=>'<label><input type="checkbox" name="secondaryRoles" value="'+r.id+'" '+(g.secondaryRoles.includes(r.id)?'checked':'')+'>'+cEscape(r.name)+'</label>').join('')+'</div><p id="secondary-role-status" class="storage-note" role="status"></p></fieldset></details><label>Primary priority<select name="primary">'+cProfile.goals.map((item,i)=>'<option value="'+i+'" '+(cProfile.primary===i?'selected':'')+'>'+cEscape(item.text||role.name)+'</option>').join('')+'</select></label><p class="storage-note">Your priority choices update as you select roles. You can add additional context at the final step.</p><div class="tag-row">'+[...new Set([role.area,...g.secondaryRoles.map(id=>tData.roles.find(r=>r.id===id)?.area).filter(i=>i!==undefined)])].map(i=>pTag(topics[i][0])).join('')+'</div>'
 if(cStep===1)content='<div class="career-form-grid"><label>What is your current background?<select name="currentFamily" required><option value="">Choose a background</option>'+cOptions([['fresher','Fresher / not yet working in technology'],['operations','Infrastructure / cloud operations'],['development','Software development'],['data','Data / analytics'],['security','Security'],['other','Another background']],g.contextAnswered?g.currentFamily:'')+'</select></label><label>How much relevant work experience do you have?<select name="experienceBand" required><option value="">Choose experience</option>'+cOptions([['new','No professional experience'],['under-1','Under one year'],['1-3','One to three years'],['3-5','Three to five years'],['5-plus','More than five years']],g.contextAnswered?g.experienceBand:'')+'</select></label></div><label>Education or learning background · optional<select name="education">'+cOptions([['not-shared','Prefer not to share'],['secondary','Secondary education'],['diploma','Diploma / vocational learning'],['bachelor','Undergraduate degree'],['postgraduate','Postgraduate study'],['self-taught','Self-directed learning']],g.education)+'</select></label><p class="storage-note">Education helps tailor learning support. It is not used to score or rank you and is not shared with employers.</p><fieldset><legend>Which foundations would you like help with?</legend><div class="interest-options">'+['programming','networking','systems','mathematics','data','security'].map(v=>'<label><input type="checkbox" name="foundations" value="'+v+'" '+(g.foundations.includes(v)?'checked':'')+'>'+v+'</label>').join('')+'</div></fieldset>'
 if(cStep===2)content='<div class="demo-banner"><strong>Questions for '+cEscape(role.name)+'</strong><span>These answers are self-reported. Questions adapt to your role and experience. A separate knowledge quiz provides limited assessment evidence.</span></div>'+(g.experienceBand==='new'||g.experienceBand==='under-1'?role.skills.map(skill=>'Have you explored '+skill.toLowerCase()+' in a class, tutorial or personal exercise?'):role.questions).map((q,i)=>'<label>'+cEscape(q)+'<select name="technical'+i+'" required><option value="">Choose your experience</option>'+cOptions([['new','Not yet'],['guided','With a guide or tutorial'],['independent','Independently'],['explain','I can explain and review it with others']],g.technical[role.id+':'+i]||'')+'</select></label>').join('')+'<fieldset><legend>What practical work have you tried?</legend><div class="interest-options">'+[['none','Not yet'],['classroom','Classroom exercise'],['personal','Personal project'],['lab','Guided lab'],['work','Workplace project']].map(([id,label])=>'<label><input name="projectTypes" type="checkbox" value="'+id+'" '+(g.projectTypes.includes(id)?'checked':'')+'>'+label+'</label>').join('')+'</div></fieldset><label>Certification target · optional<select name="certificationId"><option value="">None / another certification</option>'+cCerts.map(c=>'<option value="'+c.id+'" '+(c.id===cProfile.certificationId?'selected':'')+'>'+cEscape(c.name)+'</option>').join('')+'</select></label><fieldset><legend>Previous certifications · optional</legend><div class="interest-options">'+cCerts.map(c=>'<label><input type="checkbox" name="priorCertifications" value="'+c.id+'" '+(cProfile.certifications.includes(c.id)?'checked':'')+'>'+cEscape(c.name)+'</label>').join('')+'</div></fieldset>'+pLink('self-assessment/'+role.id,'Take the role knowledge check','btn')+'<p class="storage-note">Your draft is saved before you leave. Unlisted certifications or project details can be added at the final step.</p>'
 main.innerHTML=cShell(cHeader('MY CAREER GOAL & LEARNING PLAN','A few questions. A clearer starting point.','Choose a target and answer questions about your experience. Optional free text comes at the final review.')+'<ol class="goal-stepper" aria-label="Goal-setting progress">'+labels.map((label,i)=>'<li '+(i===cStep?'aria-current="step"':'')+'><span>'+(i+1)+'</span>'+label+'</li>').join('')+'</ol><div class="career-flow-layout"><form id="goal-form" class="panel career-form"><div class="eyebrow">STEP '+(cStep+1)+' OF 5</div><h2>'+labels[cStep]+'</h2>'+content+'<div class="actions"><button type="button" class="text-button" onclick="cStepMove(-1)" '+(cStep===0?'disabled':'')+'>← Back</button><button class="btn" type="submit">Save & continue →</button><button type="button" class="text-button" onclick="cSaveStep()">Save draft</button></div><p id="draft-status" class="storage-note">Changes save to your account automatically.</p></form><aside class="panel career-flow-aside"><h3>'+cEscape(role.name)+'</h3><p>Role-specific questions adapt to your destination. Experience and education are context for learning, not a hiring score.</p><p>Free text is optional at the final step. Do not share sensitive employer information.</p>'+pLink('self-assessment/'+role.id,'Check my introductory knowledge')+pLink('sample-plan','Inspect the sample plan')+'<button data-career-action class="text-button" onclick="cSaveAccountDraft()">Save draft to my account</button><button data-career-action class="text-button" onclick="cLoadAccountDraft()">Resume account draft</button></aside></div>')
 main.classList.add('platform-page')
 $('#goal-form').onsubmit=e=>{e.preventDefault();if(!cValidStep())return;cCapture();cStep++;cLocalSave();cDrawGoal();cAutoSave();window.scrollTo(0,0)}
 $('#goal-form').oninput=e=>{cCapture();if(e.target.name==='secondaryRoles'||e.target.name==='goalKind')gUpdateRoleChoices()};$('#goal-form').onchange=e=>{cCapture();if(e.target.name==='targetRole')cDrawGoal()}
 if(cStep===0)gUpdateRoleChoices()
}
function tMessage(text,error=false){let el=$('#talent-message');if(el){el.textContent=text;el.className='career-message '+(error?'error':'')}}
function tShell(content){return content+'<p id="talent-message" class="career-message" role="status"></p>'}
function tError(e){return tShell('<section class="panel career-unavailable"><h2>This service is not available yet.</h2><p>'+cEscape(e.message)+'</p><p>No publication, account save or contact action has been completed.</p>'+pLink('goal','Continue my draft')+'</section>')}
function tAssess(roleId){
 const epoch=tEpoch;main.innerHTML=tShell(cHeader('ROLE SELF-ASSESSMENT','Check a few foundations.','Loading the questions…'))
 tApi('assessment?role='+encodeURIComponent(roleId)).then(d=>{if(epoch!==tEpoch)return;tAttempt=d;tResult=null
 main.innerHTML=tShell(cHeader('ROLE SELF-ASSESSMENT',cEscape(d.role.name),'Answer three questions to identify foundations to revisit. Roles in the same technology area share a question set.')+'<section class="panel"><label class="target-picker">Target role<select id="check-role">'+cOptions(tData.roles.map(r=>[r.id,r.name]),d.role.id)+'</select></label><div class="row"><strong id="assessment-progress-label">0 / '+d.questions.length+' answered</strong><span class="catalog-tag">'+d.version+'</span></div><progress id="assessment-progress" value="0" max="'+d.questions.length+'" aria-label="Questions answered"></progress><form id="role-assessment-form">'+d.questions.map(q=>'<fieldset class="baseline-question"><legend>'+cEscape(q.text)+'</legend>'+q.options.map((o,i)=>'<label><input type="radio" name="'+q.id+'" value="'+i+'" required> '+cEscape(o)+'</label>').join('')+'</fieldset>').join('')+'<button class="btn" type="submit">Check my answers</button>'+pLink('goal','Return to my guided questions')+'</form></section><div id="role-result" aria-live="polite"></div>')
 $('#check-role').onchange=e=>{location.hash='self-assessment/'+e.target.value}
 $('#role-assessment-form').onchange=()=>{const count=Array.from(new FormData($('#role-assessment-form')).keys()).length;$('#assessment-progress').value=count;$('#assessment-progress-label').textContent=count+' / '+d.questions.length+' answered'}
 try{const saved=JSON.parse(localStorage['tcm-role-practice:'+learner.uid+':'+roleId]||'null');if(saved?.answers){for(const q of d.questions){const el=document.querySelector('input[name="'+q.id+'"][value="'+saved.answers[q.id]+'"]');if(el)el.checked=true}tApi('practice','POST',{roleId,answers:saved.answers}).then(fresh=>{if(epoch===tEpoch){tResult={roleId,answers:saved.answers,result:fresh.result};tShowResult(!!saved.saved)}})}}catch{}
 $('#role-assessment-form').onsubmit=async e=>{e.preventDefault();const answers=Object.fromEntries(Array.from(new FormData(e.target).entries()).map(([k,v])=>[k,Number(v)]))
 try{const body={roleId,answers},result=await tApi('assessment','POST',body,true).catch(()=>tApi('practice','POST',body));if(epoch!==tEpoch)return;tResult={roleId,answers,result:result.result,saved:!!result.saved};try{localStorage['tcm-role-practice:'+learner.uid+':'+roleId]=JSON.stringify(tResult)}catch{}aMark('check:'+roleId);streak(true);tShowResult(tResult.saved)}catch(error){tMessage(error.message,true)}}
 }).catch(e=>{if(epoch===tEpoch)main.innerHTML=tError(e)})
}
function tShowResult(saved){
 const r=tResult.result
 $('#role-result').innerHTML='<section class="panel"><div class="eyebrow">KNOWLEDGE-CHECK RESULT</div><h2>'+r.correct+' / '+r.total+' correct</h2><progress value="'+r.correct+'" max="'+r.total+'" aria-label="Correct answers"></progress><p>'+cEscape(r.evidence)+' · '+cEscape(r.takenAt.slice(0,10))+'</p><p>'+ (saved?'Saved to your authenticated account.':'This result has not reached your account yet. Use the button below to try again.')+'</p>'+r.items.map(i=>'<p><strong>'+cEscape(i.skill)+'</strong> · '+(i.passed?'Correct':'Practice suggested')+'<br>'+cEscape(i.explanation)+'</p>').join('')+'<div class="actions">'+(saved?'':'<button class="btn" onclick="tSaveAssessment()">Save result to my account</button>')+pLink('goal/check-'+r.roleId,'Use this in my learning plan')+'</div><p class="storage-note">This result does not certify competence or predict employment.</p></section>'
}
async function tSaveAssessment(){if(!learner){pLogin('self-assessment/'+tResult.roleId);return}try{const r=await tApi('assessment','POST',{roleId:tResult.roleId,answers:tResult.answers},true);tResult.result=r.result;tResult.saved=true;try{localStorage['tcm-role-practice:'+learner.uid+':'+tResult.roleId]=JSON.stringify(tResult)}catch{}aMark('check:'+tResult.roleId);tShowResult(true);tMessage('Knowledge-check result saved. Future plans can use this evidence.')}catch(e){tMessage(e.message,true)}}
const oldGrowth=cDrawGrowth
cDrawGrowth=function(s,sample){
 oldGrowth(s,sample)
 const container=$('#career-root .learner-content');if(!container)return
 const results=Object.values(s.roleAssessments||{})
 container.insertAdjacentHTML('beforeend','<section class="panel"><h2>Role self-assessment scores</h2><p>Scores reflect only the questions answered. They are not a job-readiness measure.</p>'+results.map(r=>'<div class="role-score"><strong>'+cEscape(tData?.roles.find(role=>role.id===r.roleId)?.name||r.roleId)+'</strong><span>'+r.correct+' / '+r.total+' correct</span><progress value="'+r.correct+'" max="'+r.total+'" aria-label="Correct answers"></progress><small>'+cEscape(r.version)+' · '+cEscape(r.takenAt.slice(0,10))+' · unproctored</small></div>').join('')+(results.length?'':'<p>No account-saved role checks yet.</p>')+pLink('self-assessment/'+(s.active?.profile.roleId||'cloud-engineer'),'Take a role knowledge check')+'</section><section class="panel"><h2>AI CV review</h2><p>Get role-specific feedback on how you describe projects, contributions and results. Feedback stays separate from your learning score.</p>'+pLink('cv-review','Review my CV')+' '+pLink('discovery','Manage employer discovery')+'</section>')
 experienceGrowth()
}
function tFeed(){
 const epoch=tEpoch
 main.innerHTML=tShell(cHeader('INDUSTRY UPDATES','Read from the original sources.','Publisher headlines are retrieved on demand and cached for up to 20 minutes. A source outage is shown explicitly.')+'<div class="catalog-filters">'+pSelect('feed-area','Technology',topics.map(t=>t[0]))+'</div><p id="feed-status" class="storage-note">Retrieving official publisher feeds…</p><div id="feed-results" class="catalog-grid"></div><div id="feed-sources"></div>')
 tApi('feed').then(d=>{if(epoch!==tEpoch)return
  const draw=()=>{const i=topics.findIndex(t=>t[0]===$('#feed-area').value),items=d.items.filter(item=>i<0||item.areas.includes(i));$('#feed-status').textContent='Retrieved '+d.fetchedAt+(d.cached?' · cached snapshot':'')+'. '+d.items.length+' linked headlines.'
   $('#feed-results').innerHTML=items.map(item=>'<article class="catalog-card"><span class="catalog-tag">'+cEscape(item.source)+'</span><h3>'+cEscape(item.title)+'</h3><p>'+(item.publishedAt?cEscape(item.publishedAt.slice(0,10)):'Publisher date unavailable')+'</p><a class="text-button" href="'+cEscape(item.link)+'" target="_blank" rel="noopener noreferrer">Read at the publisher ↗</a></article>').join('')||pEmpty('No matching headlines right now','Change the topic filter or open an official source below. No substitute updates have been invented.','paths','Explore learning paths')
   $('#feed-sources').innerHTML='<section class="panel"><h2>Source availability</h2>'+d.sources.map(s=>'<p><a href="'+cEscape(s.page)+'" class="text-button" target="_blank" rel="noopener noreferrer">'+cEscape(s.name)+' ↗</a> · '+cEscape(s.status)+'</p>').join('')+'<p class="storage-note">'+cEscape(d.note)+'</p></section>'
  };$('#feed-area').onchange=draw;draw()
 }).catch(e=>{if(epoch===tEpoch)$('#feed-status').textContent='The feed is currently unavailable. Please retry later. No headlines have been fabricated.'})
}
function tMarket(){
 const source=tData.marketSource
 main.innerHTML=cHeader('2027 CAREER RESEARCH','Research the direction. Verify the opportunity.','Explore illustrative role-to-company-type mappings. These are planning examples, not vacancy counts, salary forecasts or hiring promises.')+
 '<section class="market-source"><div><strong>'+source.skillChangePercent+'%</strong><span>Existing skills expected to change during 2025–2030 in WEF’s 2025 employer survey.</span></div><p>This forecast has a 2030 horizon. It is not a 2027 company-segment forecast.</p><a class="text-button" href="'+source.url+'" target="_blank" rel="noopener noreferrer">Official report · checked '+source.checkedAt+' ↗</a></section>'+
 '<div class="catalog-filters">'+pSelect('market-area','Technology',topics.map(t=>t[0]))+pSelect('market-segment','Company type',tData.segments)+'</div><div id="market-results" class="catalog-grid"></div><section class="panel"><h2>2027 numbers that still need a verified source</h2><table class="simple-table"><thead><tr><th>Measure</th><th>Status</th></tr></thead><tbody><tr><td>Open roles by company segment</td><td>No verified data feed connected</td></tr><tr><td>Placement or promotion within a fixed number of months</td><td>No measured platform outcomes available</td></tr><tr><td>Salary or hiring-growth forecasts for 2027</td><td>Not verified</td></tr></tbody></table><p>Choose a learning target that fits your time and review real job requirements. No course or checklist can guarantee placement.</p>'+pLink('goal','Set my own learning timeline','btn')+'</section>'+
 '<section class="panel"><h2>Research employer requirements at the source</h2><p>These are official career research destinations. No partnership, specific vacancy or hiring commitment is implied.</p><div class="tag-row">'+[['Microsoft','https://careers.microsoft.com/'],['Amazon','https://www.amazon.jobs/'],['Google','https://www.google.com/about/careers/applications/'],['Infosys','https://www.infosys.com/careers/']].map(([label,url])=>'<a class="text-button" href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+' careers ↗</a>').join('')+'</div><p class="storage-note">Career-source links checked 2026-12-27. Use the employer’s live search to verify the role, location and requirements.</p></section>'
 const draw=()=>{const i=topics.findIndex(t=>t[0]===$('#market-area').value),segment=$('#market-segment').value||'Various company types',list=tData.roles.filter(r=>(i<0||r.area===i)&&(!$('#market-segment').value||tSegmentRoles[segment].includes(r.id)))
 $('#market-results').innerHTML=list.map(r=>'<article class="catalog-card"><span class="catalog-tag">'+cEscape(segment)+' · illustrative fit</span><h3>'+cEscape(r.name)+'</h3><p>Example contribution · '+cEscape(r.skills.join(', '))+'.</p><p class="storage-note">Actual responsibilities and hiring requirements vary. This is not a ranking of employers or a forecast.</p>'+pLink('self-assessment/'+r.id,'Explore a knowledge check')+'</article>').join('')}
 $('#market-area').onchange=draw;$('#market-segment').onchange=draw;draw()
}
function tCV(){
 const intro=cHeader('CAREER HUB · AI CV REVIEW','Make your experience easier to see.','Choose a target role and get feedback on the evidence in your CV, with specific edits to try.')
 if(!learner){
  main.innerHTML=intro+'<section class="panel"><h2>Private feedback for you</h2><p>The reviewer checks ten writing and evidence criteria. It does not rank candidates or send your CV to employers.</p><button class="btn" id="cv-login">Sign in to review my CV</button></section>'
  $('#cv-login').onclick=()=>pLogin('cv-review');return
 }
 const epoch=tEpoch
 main.innerHTML=intro+`<section class="panel cv-agent"><p role="status" id="cv-status">Checking AI availability…</p>
 <form id="cv-form" hidden>
 <label>Target role<select name="roleId">${cOptions(tData.roles.map(r=>[r.id,r.name]),cReadDraft().roleId)}</select></label>
 <label>CV text<textarea rows="9" name="cv" required minlength="100" maxlength="12000" placeholder="Paste your skills, experience and projects here. Remove your name, contact details and confidential information."></textarea></label>
 <details><summary>Add a job description (optional)</summary><textarea name="job" aria-label="Job description" rows="5" maxlength="3000"></textarea></details>
 <label class="check-label"><input required type="checkbox" name="consent">Send this text and role to Google Gemini for feedback. TechCuriousMinds does not save your CV or results. Leaving this page clears them.</label>
 <button class="btn" type="submit">Review my CV</button>
 </form><div id="cv-result" tabindex="-1"></div></section>`
 const form=$('#cv-form'),status=$('#cv-status'),output=$('#cv-result')
 async function availability(){
  status.textContent='Checking AI availability…'
  try{
   const config=await cApi('status')
   if(config.aiConfigured){
    form.hidden=false
    status.textContent='Remove identifying or confidential details before sharing. Paste 100 to 12,000 characters.'
    return
   }
   status.textContent='AI CV review is not configured. No CV text has been collected.'
  }catch{status.textContent='Could not check AI availability.'}
  const retry=document.createElement('button')
  retry.className='text-button';retry.textContent='Check again';retry.onclick=availability;status.append(' ',retry)
 }
 availability()
 form.onsubmit=async event=>{
  event.preventDefault()
  const fields=new FormData(form)
  const body={cv:fields.get('cv').trim(),job:fields.get('job'),roleId:fields.get('roleId'),consent:fields.has('consent')}
  if(body.cv.length<100){status.textContent='Include at least 100 characters of CV text.';return}
  output.replaceChildren();status.textContent='Reviewing your CV against the selected role…'
  const controls=[...form.elements];controls.forEach(el=>el.disabled=true)
  try{
   const result=await tApi('cv','POST',body,true)
   if(tEpoch!==epoch)return
   const group=(key,label)=>{
    const items=result.findings.filter(f=>f.status===key)
    return items.length?`<h3>${label}</h3>`+items.map(f=>`<details><summary>${cEscape(tData.cvCriteria[f.criterion-1])}</summary>${f.evidence?'<blockquote>'+cEscape(f.evidence)+'</blockquote>':''}<p>${cEscape(f.advice)}</p></details>`).join(''):''
   }
   output.innerHTML='<h2>Feedback for '+cEscape(tData.roles.find(r=>r.id===body.roleId).name)+'</h2><p>'+cEscape(result.summary)+'</p>'+group('improve','Strengthen these examples')+group('missing','Evidence to consider adding')+group('supported','What already works')+'<button class="text-button" id="cv-clear">Clear text and feedback</button>'
   $('#cv-clear').onclick=()=>{form.reset();output.replaceChildren();status.textContent='Review cleared.';form.elements.cv.focus()}
   status.textContent='AI feedback can be wrong. Check each suggestion against your actual experience.'
   output.focus()
  }catch(e){status.textContent=e.message+' Your input is still here. Retry when ready.'}
  finally{controls.forEach(el=>el.disabled=false)}
 }
}
function tDiscovery(){
 const epoch=tEpoch
 main.innerHTML=tShell(cHeader('LEARNER VISIBILITY','Choose what employers can discover.','Nothing is published by default. Education, private goals, job descriptions and contact details are never included in the directory.')+'<p>Loading your discovery settings…</p>')
 tApi('me','GET',undefined,true).then(data=>{if(epoch!==tEpoch)return
 const profile=data.discovery||{}
 main.innerHTML=tShell(cHeader('LEARNER VISIBILITY','Your profile. Your decision.','Published profiles are visible to verified employer accounts only.')+'<form id="discovery-form" class="panel">'+cInput('displayName','Name you choose to display',profile.displayName||'','text','maxlength="80" required minlength="2"')+cInput('headline','Short professional headline',profile.headline||'','text','maxlength="160"')+'<label>Roles to be discoverable for · up to three<select name="roleIds" multiple size="5" required>'+tData.roles.map(r=>'<option value="'+r.id+'" '+(profile.roleIds?.includes(r.id)?'selected':'')+'>'+cEscape(r.name)+'</option>').join('')+'</select></label><label class="check-label"><input name="visible" type="checkbox" '+(profile.visible?'checked':'')+'> Publish my selected profile fields in employer discovery</label><label class="check-label"><input name="shareAssessment" type="checkbox" '+(profile.shareAssessment?'checked':'')+'> Share account-saved introductory role-quiz scores for these roles, including their date and limited scope</label><label class="check-label"><input name="consent" type="checkbox" required> I approve these visibility settings. Only verified employers can browse. My contact details remain private unless I accept an individual request.</label><button class="btn" type="submit">Save my visibility settings</button><p class="storage-note">Uncheck publication to withdraw your directory listing. Previous in-platform contact requests remain in your private inbox.</p></form>'+pLink('contacts','Review my contact requests'))
 $('#discovery-form').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),roleIds=f.getAll('roleIds');if(roleIds.length>3){tMessage('Choose up to three roles.',true);return}
 try{const r=await tApi('profile','PUT',{displayName:String(f.get('displayName')),headline:String(f.get('headline')),roleIds,visible:f.get('visible')==='on',shareAssessment:f.get('shareAssessment')==='on',consent:true},true);tMessage(r.visible?'Your selected profile fields are published. No contact details were shared.':'Your profile is not listed for employer discovery.')}catch(error){tMessage(error.message,true)}}
 }).catch(e=>{if(epoch===tEpoch)main.innerHTML=tError(e)})
}
function tEmployers(){
 main.innerHTML=tShell(cHeader('FOR EMPLOYERS','Discover learners who choose to be visible.','Review opted-in profile information and narrowly scoped learning evidence. Make your own role-relevant assessment; the platform does not rank or shortlist candidates.')+'<div class="platform-two"><section class="panel"><h2>Research opportunities</h2><p>Browse role families and official employer career sources in your workspace.</p>'+pLink('market','Explore 2027 career research')+'</section><section class="panel"><h2>Request an introduction</h2><p>Register and verify a company profile, then browse opted-in learners. No public contact details or automatic outreach are provided.</p><div class="actions">'+pLink('employers/directory','Open learner discovery','btn')+pLink('contacts','My contact requests')+'</div></section></div>'+pLink('discovery','I am a learner · manage my visibility'))
}
function tDirectory(){
 const epoch=tEpoch
 main.innerHTML=tShell(cHeader('EMPLOYER DISCOVERY','Start with transparent expectations.','Organisation approval is required. Learners decide what to publish and whether to accept each contact request.')+'<p>Loading account settings…</p>')
 tApi('me','GET',undefined,true).then(me=>{if(epoch!==tEpoch)return
 if(!me.employer){main.innerHTML=tShell(cHeader('EMPLOYER PROFILE','Introduce your organisation.','Registration requires manual verification before access. Do not imply an affiliation or position you are not authorised to represent.')+'<form id="employer-form" class="panel">'+cInput('company','Company or organisation name','','text','required minlength="2" maxlength="120"')+cInput('website','Official website · optional','','url','placeholder="https://" maxlength="300"')+'<label class="check-label"><input type="checkbox" name="consent" required> I am authorised to represent this organisation, will use learner information only for legitimate role discussions, and understand that quiz scores are not hiring recommendations.</label><button class="btn" type="submit">Create employer profile</button></form>')
 $('#employer-form').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);try{await tApi('employer','PUT',{company:String(f.get('company')),website:String(f.get('website')),consent:true},true);tDirectory()}catch(error){tMessage(error.message,true)}};return}
 if(me.employer.verified!==true){main.innerHTML=tShell(cHeader('EMPLOYER PORTAL','Verification pending','An administrator must verify your organisation before you can view profiles or request introductions.'));return}
 tApi('candidates','GET',undefined,true).then(data=>{if(epoch!==tEpoch)return
 main.innerHTML=tShell(cHeader('OPT-IN LEARNER DISCOVERY','Review evidence. Start a conversation.','Profiles are listed alphabetically, with no automated ranking or hiring recommendation.')+'<p class="storage-note">'+cEscape(data.note)+'</p><div class="catalog-filters">'+pSelect('candidate-role','Role',tData.roles.map(r=>r.name))+pSelect('candidate-skill','Skill',Array.from(new Set(tData.roles.flatMap(r=>r.skills))).sort())+'</div><p>Skills filter the target roles learners selected. They are not proof of individual skill.</p><div id="candidate-results" class="catalog-grid"></div>'+pLink('contacts','View my contact requests'))
 const draw=()=>{const role=tData.roles.find(r=>r.name===$('#candidate-role').value),profiles=data.profiles.filter(p=>p.roleIds.some(id=>(!role||id===role.id)&&(!$('#candidate-skill').value||tData.roles.find(r=>r.id===id)?.skills.includes($('#candidate-skill').value))))
 $('#candidate-results').innerHTML=profiles.map(p=>'<article class="catalog-card"><h3>'+cEscape(p.displayName)+'</h3><p>'+cEscape(p.headline)+'</p><div class="tag-row">'+p.roleIds.map(id=>pTag(tData.roles.find(r=>r.id===id)?.name||id)).join('')+'</div>'+p.scores.map(s=>'<div class="role-score"><strong>'+cEscape(tData.roles.find(r=>r.id===s.roleId)?.name||s.roleId)+'</strong><span>'+s.correct+' / '+s.total+' introductory questions correct</span><small>'+cEscape(s.takenAt.slice(0,10))+' · '+cEscape(s.evidence)+'</small></div>').join('')+(p.scores.length?'':'<p>No assessment score shared.</p>')+'<p class="storage-note">Shared '+cEscape(p.updatedAt.slice(0,10))+'. No contact details are public.</p>'+pLink('employers/contact/'+encodeURIComponent(p.id),'Request an introduction')+'</article>').join('')||pEmpty('No matching opted-in profiles','Profiles appear only after a learner explicitly publishes them. No sample candidates or scores are fabricated.','market','Research role families')
 };$('#candidate-skill').onchange=$('#candidate-role').onchange=draw;draw()
 }).catch(e=>{if(epoch===tEpoch)main.innerHTML=tError(e)})
 }).catch(e=>{if(epoch===tEpoch)main.innerHTML=tError(e)})
}
function tContactForm(candidateId){
 main.innerHTML=tShell(cHeader('REQUEST AN INTRODUCTION','Describe the opportunity clearly.','This creates an in-platform request. It sends no external message and reveals no learner email address.')+'<form id="contact-form" class="panel">'+cInput('jobTitle','Position or project title','','text','required minlength="3" maxlength="120"')+'<label>Role-relevant context<textarea name="message" required minlength="10" maxlength="1000" rows="5" placeholder="Describe responsibilities and the evidence you would like to discuss. Do not request sensitive personal information."></textarea></label><button class="btn" type="submit">Create in-platform contact request</button></form>')
 $('#contact-form').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);try{const r=await tApi('contact','POST',{candidateId,jobTitle:String(f.get('jobTitle')),message:String(f.get('message'))},true);tMessage(r.note)}catch(error){tMessage(error.message,true)}}
}
function tContacts(){
 const epoch=tEpoch;main.innerHTML=tShell(cHeader('PRIVATE CONTACT REQUESTS','You control the next step.','Only the learner and the requester can view each request.')+'<p>Loading contact requests…</p>')
 tApi('contacts','GET',undefined,true).then(data=>{if(epoch!==tEpoch)return
 main.innerHTML=tShell(cHeader('PRIVATE CONTACT REQUESTS','You control the next step.','Accepting a request shares only the email you enter with that requester. No email is sent by this platform.')+'<h2 class="section-title">Requests to me</h2><div class="catalog-grid">'+(data.incoming.map(r=>'<article class="catalog-card"><span class="catalog-tag">'+cEscape(r.status)+'</span><h3>'+cEscape(r.jobTitle)+'</h3><p>'+cEscape(r.company)+' · '+cEscape(r.companyIdentity)+'</p><p>'+cEscape(r.message)+'</p><form onsubmit="tRespond(event,\''+r.id+'\')"><label>Email to share with this requester only<input name="email" type="email" value="'+cEscape(r.approvedEmail||'')+'"></label><label>My decision<select name="decision">'+cOptions([['declined','Decline or withdraw contact sharing'],['accepted','Accept and share the email above']],r.status==='accepted'?'accepted':'declined')+'</select></label><label class="check-label"><input name="consent" type="checkbox" required> I approve this decision and understand its effect on email sharing.</label><button class="text-button" type="submit">Save my decision →</button></form></article>').join('')||pEmpty('No incoming requests','No recruiter messages have been fabricated.','discovery','Manage discovery settings'))+'</div><h2 class="section-title">Requests I made</h2><div class="catalog-grid">'+(data.outgoing.map(r=>'<article class="catalog-card"><span class="catalog-tag">'+cEscape(r.status)+'</span><h3>'+cEscape(r.jobTitle)+'</h3><p>'+cEscape(r.message)+'</p>'+(r.status==='accepted'?'<p><strong>Contact explicitly shared by the learner</strong><br>'+cEscape(r.approvedEmail)+'</p>':'<p>No contact email is available.</p>')+'</article>').join('')||pEmpty('No outgoing requests','A request appears after you contact an opted-in learner.','employers','Explore employer discovery'))+'</div>')
 }).catch(e=>{if(epoch===tEpoch)main.innerHTML=tError(e)})
}
async function tRespond(event,id){event.preventDefault();const f=new FormData(event.target);try{const r=await tApi('respond','POST',{id,decision:String(f.get('decision')),email:String(f.get('email')||''),consent:true},true);tMessage(r.note)}catch(error){tMessage(error.message,true)}}
function aspireRender(page,parts){
 tEpoch++
 if(!['self-assessment','industry','market','cv-review','discovery','employers','contacts'].includes(page))return false
 const privatePage=['discovery','contacts'].includes(page)||(page==='employers'&&parts[1])
 if(privatePage&&!learner){pLogin(page==='employers'?'employers':'discovery');return true}
 main.classList.add('platform-page');const epoch=tEpoch
 main.innerHTML=cHeader('TECHCURIOUSMINDS','Preparing your next step.','Loading role profiles…')
 tEnsure().then(()=>{if(epoch!==tEpoch)return
  if(page==='self-assessment')tAssess(parts[1]||cReadDraft().roleId||'cloud-engineer')
  if(page==='industry')tFeed()
  if(page==='market')tMarket()
  if(page==='cv-review')tCV()
  if(page==='discovery')tDiscovery()
  if(page==='contacts')tContacts()
  if(page==='employers'){if(parts[1]==='directory')tDirectory();else if(parts[1]==='contact')tContactForm(decodeURIComponent(parts[2]||''));else tEmployers()}
 }).catch(e=>{if(epoch===tEpoch)main.innerHTML=tError(e)})
 window.scrollTo(0,0);return true
}

const tSegmentRoles={
 'Global enterprises':['cloud-architect','senior-cloud-engineer','data-platform-engineer','ml-platform-engineer','distributed-systems-engineer','security-architect','quantum-applications-researcher','quantum-platform-engineer'],
 'Product companies':['backend-engineer','api-platform-engineer','ai-engineer','analytics-engineer','cloud-security-engineer','distributed-systems-engineer','quantum-software-developer'],
 'IT services':['cloud-engineer','cloud-architect','data-engineer','ai-engineer','security-analyst','api-platform-engineer'],
 'Mid-market teams':['cloud-engineer','analytics-engineer','backend-engineer','security-analyst','data-engineer'],
 'Start-ups':['cloud-engineer','backend-engineer','ai-engineer','agentic-ai-developer','data-engineer','api-platform-engineer','quantum-software-developer']}
function gHorizon(months){const date=new Date();date.setMonth(date.getMonth()+months);const input=document.querySelector('#goal-form input[name=targetDate]');if(input){input.value=date.toISOString().slice(0,10);cCapture()}}
function gUpdateRoleChoices(){
 const form=$('#goal-form');if(!form)return
 const choices=[...form.querySelectorAll('input[name=secondaryRoles]')],count=choices.filter(e=>e.checked).length
 choices.forEach(e=>e.disabled=count>=4&&!e.checked)
 const counter=$('#secondary-role-count');if(counter)counter.textContent=count+' / 4 selected'
 const status=$('#secondary-role-status');if(status)status.textContent=count>=4?'Four roles selected. Uncheck one to choose another.':'Choose the other roles you would like to explore.'
 const priority=form.querySelector('select[name=primary]');if(priority)priority.innerHTML=cProfile.goals.map((item,i)=>'<option value="'+i+'" '+(cProfile.primary===i?'selected':'')+'>'+cEscape(item.text)+'</option>').join('')
}
