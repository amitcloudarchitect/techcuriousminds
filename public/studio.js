// Published metadata only. Course text and all account actions require a verified session.
const studyTime=minutes=>minutes<120?minutes+' min':'about '+(minutes/60).toLocaleString('en',{maximumFractionDigits:1})+' hours'
const studio={
 sources:[['AWS Events','Cloud workshops','https://aws.amazon.com/events/'],['Linux Foundation Events','Open source conferences','https://events.linuxfoundation.org/'],['Devpost','Team and solo hackathons','https://devpost.com/hackathons'],['Meetup','Local study groups','https://www.meetup.com/']],
 list:[],
 rows(c){
  const rows=[]
  c.modules.forEach((m,i)=>{
   m.lessons.forEach((l,j)=>rows.push(['read-'+i+'-'+j,'Read',l.title||l]))
   if(m.film)rows.push(['watch-'+i,'Watch',m.name])
   if(m.quiz?.length||m.quiz>0)rows.push(['quiz-'+i,'Check','Module check · '+m.name])
  })
  c.labs.forEach((l,i)=>rows.push(['lab-'+i,'Lab',l.title||l]))
  c.sims.forEach((s,i)=>rows.push(['sim-'+i,'Simulator',s.title||s]))
  c.stories.forEach((s,i)=>rows.push(['case-'+i,'Story',(typeof s==='string'?s:s[0]).split(/(?<=[.?!]) /)[0]]))
  c.games.forEach((g,i)=>rows.push(['game-'+i,'Puzzle',typeof g==='string'?g:g[0]]))
  return [...rows,['project','Project',typeof c.project==='string'?c.project:c.project[0]],['final','Check','Final knowledge check']]
 },
 async directory(){
  if(!this.list.length)this.list=await fetch('/api/career/directory').then(r=>{if(!r.ok)throw Error();return r.json()})
  return this.list
 },
 links(){
  return this.sources.map(([name,topic,url])=>`<a class="st-link" href="${url}" target="_blank" rel="noopener">${name} ↗ <small>${topic}</small></a>`).join('')
 },
 async browse(area){
  main.innerHTML='<section class="studio"><div class="eyebrow">Learning library</div><h1>Find a skill to practise.</h1><p>Browse the syllabus and references freely. Sign in to open activities and save progress.</p><div id="st-results" role="status">Loading courses…</div></section>'
  const host=$('#st-results')
  try{
   const courses=await this.directory()
   if(!host.isConnected)return
   host.innerHTML=`<div class="st-filter"><label>Search courses and activities<input type="search" placeholder="Try routes, precision or security"></label><label>Technology<select><option value="">All streams</option>${topics.map(([name],i)=>`<option value="${i}">${name}</option>`).join('')}</select></label><label>Format<select><option value="">All formats</option>${['Read','Watch','Lab','Simulator','Story','Puzzle','Project','Check','Reference'].map(f=>'<option>'+f+'</option>').join('')}</select></label><label>Role<select><option value="">All roles</option>${[...new Set(courses.map(c=>c.role))].map(r=>'<option>'+r+'</option>').join('')}</select></label><label>Time available<select><option value="">Any duration</option><option value="25">Up to 25 minutes</option><option value="90">Up to 90 minutes</option><option value="240">Up to 4 hours</option></select></label></div><div id="st-hits"></div><section id="outings" class="slate"><h2>Learn with others</h2><p>Find workshops, conferences and meetups through these organisers. Check dates, prices and registration on their websites.</p>${this.links()}<p>Prefer to work on your own? <a href="#challenges">Try a practice brief</a>.</p></section>`
   const [query,stream,format,role,duration]=host.querySelectorAll('input,select')
   if(/^[0-5]$/.test(area))stream.value=area
   const refresh=()=>{
    const q=query.value.trim().toLowerCase()
    $('#st-hits').innerHTML=courses.map(c=>{
     if((stream.value&&+stream.value!==c.area)||(role.value&&role.value!==c.role)||(duration.value&&+duration.value<c.minutes))return ''
     const rows=this.rows(c).concat(c.modules.map(m=>[m.url,'Reference',m.source]))
     const hits=rows.filter(([key,f,label])=>(!format.value||format.value===f)&&[c.title,c.level,c.role,c.summary,topics[c.area][0],label,f,c.modules[key.split('-')[1]]?.name].join(' ').toLowerCase().includes(q))
     if(!hits.length)return ''
     return `<article class="st-course"><div class="st-icon" style="background:${topics[c.area][2]}">${icon(topics[c.area][3],32)}</div><div><div class="eyebrow">${topics[c.area][0]} · ${c.level} · ${c.modules.length>1?c.modules.length+' modules':'Opening unit'} · ${studyTime(c.minutes)}${c.slides?' · '+c.slides+' slides':''}</div><h2>${c.title}</h2><p>${c.summary}</p><small>${c.role} · Before you start — ${c.requires}</small><details ${q||format.value?'open':''}><summary>${hits.length} items · View syllabus</summary>${hits.map(([k,f,t])=>`<a class="st-link" href="${f==='Reference'?k:'#study/'+c.id+'/'+k}"><small>${f}</small> ${t}</a>`).join('')}</details><a class="btn" href="#study/${c.id}">${learner?'Open unit':'Sign in to learn'} →</a>${learner?` <a class="text-button" href="#area/${c.id}">Course outline →</a>`:''}</div></article>`
    }).join('')||'<p>No results. Try another stream or clear the search.</p>'
   }
   host.oninput=refresh;refresh()
  }catch{host.innerHTML='<p>Course list unavailable.</p><button onclick="render()">Retry</button>'}
 },
 async resume(el){
  try{
   const [list,saved]=await Promise.all([this.directory(),cApi('enrolments')])
   if(!el.isConnected)return
   el.innerHTML='<div class="eyebrow">My courses</div>'+saved.sort((a,b)=>b.time-a.time).map(s=>{
    const c=list.find(x=>x.id===s.id)
    if(!c)return ''
    const required=this.rows(c).filter(([,f])=>f!=='Watch'),n=required.filter(([key])=>s.items[key]?.done).length
    return `<a class="st-link" href="#study/${s.id}">Resume · ${c.title} →</a><p>${n} of ${required.length} parts recorded · ${s.items.final?.best!=null?'Best check '+s.items.final.best+'/'+c.count:'Check pending'}</p>`
   }).join('')+'<a class="st-link" href="#library">Explore the learning library →</a>'
  }catch{el.innerHTML='Course history unavailable. <a href="#library">Browse courses</a>'}
 },
 async player(id,requested){
  main.innerHTML='<section class="studio" id="st-player" aria-busy="true">Opening your course…</section>'
  const host=$('#st-player')
  try{
   const data=await cApi('study/'+encodeURIComponent(id)),c=data.course
   if(!host.isConnected)return
   spaceSave('learning-area',c.area)
   let saved=data.saved
   const rows=this.rows(c),pos=Math.max(0,rows.findIndex(r=>r[0]===(requested||saved.last))),[key,kind,title]=rows[pos],idx=+key.split('-')[1]
   const href=k=>'#study/'+id+'/'+k
   const item=()=>saved.items?.[key]||{}
   const get=s=>host.querySelector(s)
   const nav=()=>{get('#st-nav').innerHTML=rows.map(([k,f,t],i)=>`${k.endsWith('-0')&&f==='Read'?'<strong>'+c.modules[k.split('-')[1]].name+'</strong>':i&&rows[i-1][0].match(/^(read|watch|quiz)-/)&&!k.match(/^(read|watch|quiz)-/)?'<strong>Practise and assess</strong>':''}<a href="${href(k)}" ${i===pos?'aria-current="step"':''}>${saved.items?.[k]?.done?'✓ ':''}${saved.items?.[k]?.marked?'★ ':''}${f} · ${t}</a>`).join('')
    const required=rows.filter(([,f])=>f!=='Watch')
    const count=required.filter(([key])=>saved.items?.[key]?.done).length
    get('#st-meter').innerHTML=`<progress aria-label="Recorded activities" value="${count}" max="${required.length}"></progress> ${count} / ${required.length} parts${rows.some(r=>r[1]==='Watch')?' · videos optional':''}`
   }
   host.innerHTML=`<a href="#library">← Library</a> / <a href="#area/${c.id}">Course outline</a><h1>${c.title}</h1><div id="st-meter"></div><div class="st-layout"><details class="st-toc" ${innerWidth>900?'open':''}><summary>Contents & bookmarks</summary><div id="st-nav"></div></details><article><div class="eyebrow">${kind} · ${pos+1} / ${rows.length}</div><h2 tabindex="-1">${kind==='Story'?'Make a workplace decision':title}</h2><div id="st-body"></div><div class="st-actions"></div><p id="st-status" role="status"></p><details><summary>Personal notes</summary><label>Private account note<textarea maxlength="3000" rows="5">${cEscape(item().note)}</textarea></label><button class="btn">Save note</button></details><details><summary>Flashcards & resources</summary><p>Recall the definition, then reveal the answer.</p>${c.glossary.map(([term,def])=>`<details><summary>${term}</summary><p>${def}</p></details>`).join('')}${c.modules.map(m=>`<a class="st-link" href="${m.url}" target="_blank" rel="noopener">${m.source} ↗</a>`).join('')}<small>English · Public reading · Checked ${c.checked}</small></details><div class="st-actions">${pos?'<a href="'+href(rows[pos-1][0])+'">← Previous</a>':''}${rows[pos+1]?'<a class="btn" href="'+href(rows[pos+1][0])+'">Next →</a>':'<a href="#dashboard">My dashboard →</a>'}</div></article></div>`
   host.removeAttribute('aria-busy');nav()
   const toc=get('.st-toc'),current=get('[aria-current]')
   if(toc.open&&current)toc.scrollTop+=current.getBoundingClientRect().top-toc.getBoundingClientRect().top-90;toc.ontoggle=()=>{if(toc.open&&innerWidth<=900)get('[aria-current]')?.scrollIntoView({block:'center'})}
   const body=get('#st-body'),status=get('#st-status'),actions=get('.st-actions')
   const store=async change=>{
    if(!host.isConnected)return
    status.textContent='Saving…'
    try{
     const result=await cApi('study/'+id,'PUT',{key,...change})
     saved=result.saved
     if(host.isConnected){nav();buttons();status.textContent='Saved to your account.'}
     return result
    }catch(e){status.textContent=e.message+' Retry before leaving this page.'}
   }
   const buttons=()=>{
    actions.innerHTML='<button id="st-mark">'+(item().marked?'★ Remove bookmark':'☆ Bookmark')+'</button>'
    get('#st-mark').onclick=()=>store({marked:!item().marked})
    if(['Read','Watch','Project'].includes(kind)){
     actions.insertAdjacentHTML('beforeend','<button class="btn" id="st-done">'+(item().done?'✓ Completed · Undo':'Mark complete')+'</button>')
     get('#st-done').onclick=()=>store({done:!item().done})
    }
    if(!Object.keys(saved.items||{}).length)actions.insertAdjacentHTML('beforeend','<button onclick="this.disabled=true" id="st-join">Enrol in my courses</button>')
    if(get('#st-join'))get('#st-join').onclick=()=>store({})
   }
   buttons()
   get('details textarea').closest('details').querySelector('button').onclick=()=>store({note:get('textarea').value})
   if(saved.items&&saved.last!==key)await store({})
   if(!host.isConnected)return
   const lesson=kind==='Read'&&c.modules[idx].lessons[+key.split('-')[2]]
   if(lesson?.slides){
    const next=rows[pos+1]
    renderDeck(body,lesson,item().slide||0,{
     onSlide:n=>store({slide:n}),
     onEnd:async()=>{if((item().done||await store({done:true}))&&host.isConnected)location.hash=href(next[0]).slice(1)}
    })
   }else if(kind==='Read'){
    body.innerHTML=c.modules[idx].lessons[+key.split('-')[2]].text.map(line=>line.startsWith('> ')?'<pre>'+cEscape(line.slice(2))+'</pre><button class="st-copy">Copy example</button>':'<p>'+cEscape(line)+'</p>').join('')
    for(const b of body.querySelectorAll('.st-copy'))b.onclick=async()=>{try{await navigator.clipboard.writeText(b.previousElementSibling.textContent);b.textContent='Copied'}catch{b.textContent='Select the text to copy manually'}}
   }
   if(kind==='Lab'){
    const lab=c.labs[idx],commands=lab.steps.some(s=>s.commands.length)
    const own=()=>{
     body.innerHTML=head(false)+`${commands?'<p class="lab-warning"><strong>You work in your own cloud account.</strong> Use a practice account, never your employer’s live systems. Do the clean-up step on the same day.</p>':''}<ol class="lab-steps">${lab.steps.map((s,i)=>`<li><h3>${s.title}</h3><p>${s.text}</p>${s.commands.length?'<pre>'+cEscape(s.commands.join('\n'))+'</pre><button type="button" class="st-copy">Copy commands</button>':''}<p><strong>You should see:</strong> ${s.check}</p><label><input type="checkbox" value="${i}" ${item().steps?.includes(i)?'checked':''}> I finished step ${i+1}</label></li>`).join('')}</ol>`
     for(const b of body.querySelectorAll('.st-copy'))b.onclick=async()=>{try{await navigator.clipboard.writeText(b.previousElementSibling.textContent);b.textContent='Copied'}catch{b.textContent='Select the text to copy it'}}
     body.onchange=()=>store({steps:[...body.querySelectorAll('input:checked')].map(x=>Number(x.value))})
     tabs()
    }
    const head=sim=>`<p>${lab.goal}</p><div class="ls-tabs"><button type="button" id="lab-sim" aria-pressed="${sim}">Practise in the simulator</button><button type="button" id="lab-own" aria-pressed="${!sim}">${commands?'Use my own cloud account':'Do it outside the simulator'}</button></div><dl class="lab-facts"><div><dt>Time</dt><dd>About ${lab.minutes} minutes</dd></div><div><dt>Cost</dt><dd>${sim?'None. The simulator creates nothing.':lab.cost}</dd></div>${sim?'':'<div><dt>Before you start</dt><dd>'+lab.before+'</dd></div>'}</dl>`
    // Steps count when they are finished in the simulator or in a real account. Saves run one after the other.
    let steps=[...item().steps||[]],queue=Promise.resolve()
    const simulate=()=>{
     body.onchange=null;body.innerHTML=head(true)+'<div id="lab-host"></div>'
     steps=[...new Set([...steps,...item().steps||[]])]
     renderLabSim(get('#lab-host'),id,idx,lab,()=>steps,done=>{steps=done;queue=queue.then(()=>store({steps:done}))})
     tabs()
    }
    const tabs=()=>{get('#lab-sim').onclick=simulate;get('#lab-own').onclick=own}
    simulate()
   }
   if(kind==='Simulator')renderSim(body,c.sims[idx],!!item().done,()=>store({done:true}))
   if(kind==='Project'){
    const [name,brief,steps,hint,solution,...rubric]=c.project
    body.innerHTML=`<p>${brief}</p><h3>What to deliver</h3><p>${steps} Write your response in personal notes below.</p><h3>Self-review · one point each</h3>${rubric.map(x=>'<label><input type="checkbox"> '+x+'</label>').join('')}<output aria-live="polite"></output><details><summary>Show hint</summary>${hint}</details><details><summary>Compare with a reference solution</summary>${solution}</details>`
    body.onchange=()=>get('output').textContent=body.querySelectorAll(':checked').length+' / '+rubric.length+' · self-review only'
   }
   if(kind==='Story'){
    const s=c.stories[idx]
    const scene=(n,feedback='')=>{
     body.innerHTML=`<p role="status">${feedback}</p><p>${n!==null?s[n]:''}</p>`
     if(n!==null)for(const k of Math.random()<.5?[1,2]:[2,1]){
      const b=document.createElement('button');b.textContent=s[n+k];body.append(b)
      b.onclick=()=>{if(k===2)scene(n,'Reconsider. '+s[n+3]);else if(n===0)scene(4,'Good decision. '+s[n+3]);else{scene(null,'Case resolved. '+s[n+3]);store({done:true})}}
     }else{body.insertAdjacentHTML('beforeend','<button>Retry case</button>');get('#st-body button').onclick=()=>scene(0)}
    }
    scene(0)
   }
   if(kind==='Puzzle'){
    const [,a,b,d,e,why]=c.games[idx],steps=[a,b,d,e]
    const play=(order=[])=>{
     body.innerHTML='<p>Select the steps in working order.</p><ol>'+order.map(i=>'<li>'+steps[i]+'</li>').join('')+'</ol>'
     for(const i of [2,0,3,1].filter(i=>!order.includes(i))){
      const btn=document.createElement('button');btn.textContent=steps[i];btn.onclick=()=>play([...order,i]);body.append(btn)
     }
     if(order.length===4){
      const ok=order.every((v,i)=>v===i)
      body.insertAdjacentHTML('beforeend','<p role="status">'+(ok?'Correct. ':'Review your sequence. ')+why+'</p>')
      if(ok)store({done:true})
     }
     body.insertAdjacentHTML('beforeend','<button id="st-reset">Start over</button>');get('#st-reset').onclick=()=>play()
    };play()
   }
   if(kind==='Check'){
    const questions=key==='final'?c.questions:c.modules[idx].quiz
    const form=()=>{body.innerHTML=`<p>${item().attempts?'Best score '+item().best+' / '+questions.length+' · '+item().attempts+' attempt'+(item().attempts===1?'':'s'):'Take your time. Retry as needed.'}</p><button id="st-clock">Start optional timer</button><output id="st-time"></output><form>${questions.map(([q,...opts],i)=>`<fieldset><legend>${i+1}. ${q}</legend>${opts.map((a,j)=>`<label><input required type="radio" name="q${i}" value="${j}"> ${a}</label>`).join('')}<p></p></fieldset>`).join('')}<button class="btn">Score answers</button></form>`
     const clock=get('#st-clock'),time=get('#st-time')
     let timer
     clock.onclick=()=>{
      if(timer){clearInterval(timer);timer=null;clock.textContent='Restart timer';return}
      const end=Date.now()+questions.length*60000
      clock.textContent='Stop timer'
      const tick=()=>{
       if(!time.isConnected){clearInterval(timer);return}
       const left=Math.ceil((end-Date.now())/1000)
       time.textContent=left>0?Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' remaining':'Time reached. Finish at your own pace.'
       if(left<=0)clock.click()
      }
      timer=setInterval(tick,1000);tick()
     }
     get('form').onsubmit=async e=>{
      clearInterval(timer);clock.hidden=true;clock.remove();time.remove()
      e.preventDefault()
      const values=new FormData(e.target),btn=e.submitter;btn.disabled=true
      const res=await store({answers:questions.map((_,i)=>Number(values.get('q'+i)))})
      if(!res){btn.disabled=false;return}
      const result=res.saved.items[key].result
      body.querySelectorAll('fieldset').forEach((f,i)=>{f.disabled=true;f.querySelector('p').textContent=(result[i]?'Correct. ':'Review. ')+res.feedback[i]})
      btn.textContent='Retry quiz';btn.type='button';btn.disabled=false;btn.onclick=form
      body.firstChild.textContent='Score '+result.filter(Boolean).length+' / '+result.length+' · Review explanations below.'
      body.scrollIntoView()
     }
    };form()
   }
   if(kind==='Watch')await this.watch(body,c,idx)
  }catch(e){host.textContent=e.message;host.insertAdjacentHTML('beforeend',' <button onclick="render()">Retry</button> <a href="#library">Back to library</a>')}
 },
 async watch(el,c,i){
  const [title,scenes]=c.films[i],path='/api/career/media/'+c.modules[i].film
  el.innerHTML='<p>Loading film…</p>'
  const headers={Authorization:'Bearer '+await window.tcmAuth.token()}
  const media=await Promise.all(['webm','vtt','png'].map(async ext=>{
   const r=await fetch(path+'.'+ext,{headers});if(!r.ok)throw Error('Video unavailable. Try again or read the module.');return r.blob()
  }))
  if(!el.isConnected)return
  const [film,vtt,poster,txt]=[...media,new Blob([title+'\n\n'+scenes.map(s=>s[3]).join('\n\n')],{type:'text/plain'})].map(b=>URL.createObjectURL(b))
  const clean=new MutationObserver(()=>{if(!el.isConnected){[film,vtt,poster,txt].forEach(url=>URL.revokeObjectURL(url));clean.disconnect()}})
  clean.observe(main,{childList:true,subtree:true})
  el.innerHTML=`<h3>${title}</h3><video controls playsinline poster="${poster}" src="${film}"><track default kind="captions" label="English" srclang="en" src="${vtt}"></video><label>Speed<select>${[.75,1,1.25,1.5,2].map(x=>'<option '+(x===1?'selected':'')+'>'+x+'</option>').join('')}</select></label><a class="st-link" download="transcript.txt" href="${txt}">Download transcript ↓</a><details><summary>Chapters & transcript</summary>${scenes.map(([a,b,d,t])=>`<button>${a} → ${d}</button><p>${t}</p>`).join('')}</details>`
  const v=el.querySelector('video')
  el.querySelector('select').onchange=e=>v.playbackRate=+e.target.value
  let cue=0
  el.querySelectorAll('details button').forEach((btn,j)=>{const start=cue;cue+=scenes[j][3].split(/(?<=[.?]) /).length;btn.onclick=()=>{v.currentTime=v.textTracks[0].cues?.[start]?.startTime||0;v.focus()}})
 }
}

// Use the same course ID, ordered activities and account evidence on every surface.
function learningProfile(account){
 const draft=cReadDraft()
 return account?.active?.profile||account?.review?.profile||(draft.goals.some(g=>g.text)?draft:account?.draft||account?.profile||draft)
}
async function courseRecords(enabled){
 const [list,records]=await Promise.all([studio.directory().catch(()=>[]),enabled?cApi('enrolments').catch(()=>null):null])
 return list.map(c=>{
  const state=records?.find(s=>s.id===c.id),items=state?.items||{}
  const tasks=studio.rows(c).map(([key,kind,title])=>({key,kind,title,route:'study/'+c.id+'/'+key,done:!!items[key]?.done}))
  const core=tasks.filter(t=>t.kind!=='Watch')
  const n=core.filter(t=>t.done).length
  const next=core.find(t=>!t.done)
  const last=tasks.find(t=>t.key===state?.last&&!t.done)
  return {...c,tasks,core,n,next,resume:last||next,started:!!state,time:state?.time||0,attempt:items.final,available:!!records}
 })
}
function courseLine(c){
 const state=!c.available?'Progress unavailable':!c.next?'Completed':c.started?'In progress':'Not started'
 return `<div class="journey-row"><div><small>${topics[c.area][0]} · ${state}</small><strong>${c.title}</strong>
 ${c.available?`<progress max="${c.core.length}" value="${c.n}" aria-label="${c.title}"></progress><small>${c.n} of ${c.core.length} parts done${c.attempt?.attempts?' · Best check '+c.attempt.best+' / '+c.count:''}</small>`:''}</div>
 <a href="#${c.resume?.route||'study/'+c.id}" class="btn">${!c.next?'Review':c.started?'Continue':'Start course'} →</a></div>`
}
function activityList(tasks,finished){
 const list=tasks.filter(t=>t.done===finished)
 return `<details id="${finished?'finished-work':'pending-work'}" class="task-list" ${!finished?'open':''}><summary>${finished?'Completed':'Pending'} · ${list.length}</summary>${list.map(t=>`<a href="#${t.route}"><small>${finished?'✓ ':''}${cEscape(t.kind)}</small><span>${cEscape(t.title)}${t.detail?' <small>'+cEscape(t.detail)+'</small>':''}</span><b aria-hidden="true">→</b></a>`).join('')||'<p>'+(finished?'Completed activities will appear here.':'All listed activities are complete.')+'</p>'}</details>`
}
function coursePanel(c){
 const complete=c.filter(x=>x.available&&!x.next).length
 return `<section class="slate course-panel"><div class="journey-row"><h2>My courses</h2>${portalLink('library','Browse all courses')}</div>${c.length&&c.every(x=>x.available)?'<p>'+complete+' of '+c.length+' course'+(c.length===1?'':'s')+' finished</p>':''}${c.map(courseLine).join('')||'Course list unavailable. Try again shortly.'}</section>`
}
async function pathView(page,param){
 main.className='showroom'
 const host=document.createElement('div')
 main.replaceChildren(host);host.innerHTML='<p role="status">Opening your course…</p>'
 const [courses,account,roles]=await Promise.all([courseRecords(true),cApi('state').catch(()=>null),tEnsure().catch(()=>null)])
 if(!host.isConnected)return
 if(!courses.length){host.innerHTML='<p>Courses could not load.</p><button class="btn" onclick="render()">Retry</button>';return}
 const profile=learningProfile(account)
 const focus=roles?.roles.find(r=>r.id===profile.roleId)?.area??profile.areas[0]
 const named=courses.find(x=>x.id===param)
 const chosen=named?named.area:/^[0-5]$/.test(param)?Number(param):spaceRead('learning-area',focus)
 const choices=courses.filter(x=>x.area===chosen)
 const c=named||choices[0]||courses[0]
 spaceSave('learning-area',c.area)
 if(page==='scenario'){renderSampleLesson(c.area);return}
 const [name,scope]=topics[c.area]
 const save=`<button class="text-button" onclick="pSavePath(${c.area})">${saved.includes(c.area)?'Remove from saved courses':choices.length>1?'Save '+name+' courses':'Save this course'}</button>`
 const streams=`<label>Technology <select id="track">${[...new Set(courses.map(x=>x.area))].sort().map(a=>`<option value="${a}" ${a===c.area?'selected':''}>${topics[a][0]}</option>`).join('')}</select></label>`
 if(!named&&choices.length>1){
  host.innerHTML=`<div class="journey-row">${portalLink('library','All courses')}${streams}</div><div class="eyebrow">${name} · ${choices.length} courses</div><h1>${scope}</h1><p>Start with the foundations, or go straight to the cloud you use at work.</p>${save}
  ${choices.map(x=>`<section class="slate course-panel">${courseLine(x)}<p>${x.summary}</p><p>${x.level} · ${x.modules.length} modules · ${studyTime(x.minutes)}${x.labs.length?' · '+x.labs.length+' labs · '+x.sims.length+' simulators':''}</p>${portalLink('area/'+x.id,'Course outline')}</section>`).join('')}`
  host.querySelector('#track').onchange=e=>location.hash='area/'+e.target.value
  return
 }
 const lessonLinks=entries=>entries.map(t=>`<a class="lesson-item" href="#${t.route}"><small>${t.done?'✓ ':''}${t.kind}</small><span>${t.title}</span> →</a>`).join('')
 const modules=c.modules.map((m,i)=>{
  const lessons=c.tasks.filter(t=>t.key.startsWith('read-'+i+'-')||['watch-'+i,'quiz-'+i].includes(t.key)),read=lessons.filter(t=>t.kind==='Read')
  return {name:m.name,lessons,total:read.length,done:read.filter(t=>t.done).length}
 })
 const open=Math.max(0,modules.findIndex(m=>m.done<m.total))
 host.innerHTML=`<div class="journey-row">${choices.length>1?portalLink('area/'+c.area,'All '+name+' courses'):portalLink('library','All courses')}${streams}</div>
 <div class="eyebrow">${name} · ${c.role}</div><h1>${choices.length>1?c.title:scope}</h1>
 <p>${c.summary}</p><section class="slate course-panel">${courseLine(c)}<p>${c.level} · ${c.modules.length} module${c.modules.length===1?'':'s'} · ${studyTime(c.minutes)}</p><p>Before you start · ${c.requires}</p>
 ${choices.length>1?'':save}</section>
 <h2>Lessons</h2>${modules.map((m,i)=>`<details class="slate module" ${i===open?'open':''}><summary>0${i+1} · ${m.name} <small>${m.done} / ${m.total} lessons</small></summary>${lessonLinks(m.lessons)}</details>`).join('')}
 <section class="slate"><h2>Practise and assess</h2>${lessonLinks(c.tasks.filter(t=>!/^(read|watch|quiz)-/.test(t.key)))}</section>
 <details class="slate"><summary>Optional workplace practice</summary><p>Use a separate scenario to apply a ${name} concept.</p>${portalLink('scenario/'+c.area,lessonNames[c.area])} ${portalLink('course/'+c.area,'Short introduction')}</details>`
 host.querySelector('select').onchange=e=>location.hash=page+'/'+e.target.value
}
function learnerOverview({courses,profile,account,goal,role,checks,plan,path,next,summary,stats,roadmap,xp}){
 const relevant=courses.filter(c=>c.started||c.area===role.area||path.some(r=>r.id===c.id+'.study')).sort((a,b)=>Number(b.area===role.area)-Number(a.area===role.area)||b.time-a.time)
 const current=relevant.filter(c=>c.started&&c.next&&(!goal||c.area===role.area)).sort((a,b)=>b.time-a.time)[0]
 const selected=current||relevant[0]
 const study=plan?courses.find(c=>'study/'+c.id===next[0]):current
 const action=study?.resume?[study.resume.route,study.resume.title,study.title]:next
 const source=plan?'Active plan':account?.review?'Awaiting review':goal?'Draft goal':'No goal selected'
 const work=path.map(r=>({title:r.title,kind:r.group,detail:r.detail,done:r.complete,route:courses.find(c=>c.id+'.study'===r.id)?.resume?.route||r.route}))
 if(goal&&!plan)work.unshift({kind:'Starting point',title:role.name+' knowledge check',route:'self-assessment/'+role.id,done:!!checks[role.id]})
 if(!plan&&goal)work.push({kind:'Interview',title:role.name+' interview practice',route:'career/interviews',done:done.includes('interview.'+role.id)})
 const now=profile.currentRole||profile.experience||'Add your current role'
 const check=checks[role.id]
 const completed=work.filter(t=>t.done).length
 const jump=(id,n,label)=>`<button onclick="const d=document.getElementById('${id}');d.open=true;d.querySelector('summary').focus();d.scrollIntoView({block:'start'})"><b>${n}</b>${label} ↓</button>`
 const snapshot=`<p class="task-scope">${plan?'Activities in your plan':'Your current activities'}</p><div class="task-totals">${jump('finished-work',completed,'Completed')}${jump('pending-work',work.length-completed,'Pending')}</div>`
 return `<div class="dash-grid learner-overview"><section class="slate"><div class="eyebrow">Where I am</div><h2>${cEscape(now)}</h2>
 <p>${check?cEscape(role.name)+' check · '+check.correct+' / '+check.total+' correct':goal?'Starting skills not assessed yet':'Choose a goal to focus your learning.'}</p>
 <div class="eyebrow">My ambition · ${source}</div><h2>${cEscape(goal||'Choose a career goal')}</h2>
 <p>${goal?profile.hours+' h/week'+(profile.targetDate?' · Target '+cEscape(profile.targetDate):''):''}</p>
 ${portalLink('goal',goal?'Edit goal':'Set goal')} ${account?.review?portalLink('plan','Review proposal'):plan?portalLink('growth','View roadmap'):''}</section>${summary.replace('</section>',snapshot+'</section>')}</div>
 <section class="focus-step"><div class="eyebrow">Next step</div><h2>${cEscape(action[1])}</h2><p>${cEscape(action[2])}</p>${link(action[0],study?.started?'Continue learning':'Start now')} ${portalLink('coach','AI coach')}</section>
 ${coursePanel(relevant)}
 <section class="slate"><h2>My activities</h2><p>${plan?'These are the activities in your plan, the same as on your roadmap':'Foundation activities for '+topics[role.area][0]}. A course counts as one activity. See its lessons under My courses.</p>
 ${!account||!selected?.available?'<p role="status">Account history is unavailable. Some activity may be missing. <button onclick="render()">Retry</button></p>':''}
 ${activityList(work,true)}${activityList(work,false)}</section>
 <details class="slate"><summary>Milestones & achievements · ${xp} XP</summary>${roadmap}${stats}</details>`
}
