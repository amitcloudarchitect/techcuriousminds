import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Readable} from 'node:stream'
import {courses,validKeys} from '../backend/study.mjs'
import {careerApi,sampleProfile} from '../backend/career-api.mjs'
function memoryStore(){
 const data=new Map()
 const doc=path=>({path,collection:name=>({doc:key=>doc(path+'/'+name+'/'+key),async get(){const at=path+'/'+name+'/';return {docs:[...data].filter(([k])=>k.startsWith(at)).map(([k,v])=>({id:k.slice(at.length),data:()=>structuredClone(v)}))}}}),async get(){const value=data.get(path);return {exists:!!value,data:()=>value?structuredClone(value):undefined}}})
 const db={async runTransaction(fn){const writes=[];const result=await fn({get:ref=>ref.get(),set:(ref,value)=>writes.push([ref.path,structuredClone(value)]),update:(ref,value)=>writes.push([ref.path,{...structuredClone(data.get(ref.path)),...value}])});for(const [path,value]of writes)data.set(path,value);return result}}
 return {data,forUser:uid=>({db,state:doc(uid+'/state'),plans:{doc:id=>doc(uid+'/plans/'+id)}})}
}
async function request(path,{uid='alice',method='GET',body,auth=true,store,options={}}={}){
 const req=Readable.from(body===undefined?[]:[JSON.stringify(body)]);req.url='/api/career/'+path;req.method=method;req.headers=body===undefined?{}:{'content-type':'application/json'}
 let status,result
 const res={writeHead(code){status=code},end(text){result=JSON.parse(text)}}
 await careerApi(req,res,{...(auth?{authenticate:async()=>uid}:{}),...(store?{storeFactory:store.forUser}:{}),...options})
 return {status,body:result}
}
test('authentication is required; caller UID fields cannot select another account',async()=>{
 const r=await request('state',{auth:false});assert.equal(r.status,401)
 const store=memoryStore()
 const injected=await request('draft',{method:'PUT',body:{profile:sampleProfile(),expectedRevision:0,uid:'bob'},store})
 assert.equal(injected.status,400);assert.equal(store.data.size,0)
})
test('private drafts and graded assessment records are isolated by verified user identity',async()=>{
 const store=memoryStore()
 let r=await request('draft',{method:'PUT',body:{profile:sampleProfile(),expectedRevision:0},store});assert.equal(r.status,200)
 assert.equal((await request('state',{store})).body.draft.goals[0].kind,'switch')
 assert.equal((await request('state',{store,uid:'bob'})).body.draft,null)
 r=await request('assessment',{method:'POST',body:{answers:{capacity:1}},store});assert.equal(r.body.results[0].passed,true)
 assert.equal((await request('state',{store,uid:'bob'})).body.assessments.length,0)
 r=await request('draft',{method:'PUT',body:{profile:sampleProfile(),expectedRevision:0},store});assert.equal(r.status,409)
})
test('review, activation, updates and new versions preserve evidence and enforce conflicts',async()=>{
 const store=memoryStore(),version='11111111-1111-4111-8111-111111111111',version2='22222222-2222-4222-8222-222222222222'
 const created=await request('generate',{method:'POST',body:{profile:sampleProfile(),mode:'catalogue',requestId:version},store})
 assert.equal(created.status,200);assert.match(created.body.candidate.origin,/not AI/)
 assert.equal((await request('state',{store})).body.active,null)
 const confirm=await request('activate',{method:'POST',body:{version,revision:1,expectedActive:null,confirm:true},store})
 assert.equal(confirm.status,200)
 let progress=await request('progress',{method:'POST',body:{version,contentId:'cloud.theory',status:'complete',difficulty:'hard',morePractice:true,feedback:'Need more examples',reportedMinutes:20},store})
 assert.equal(progress.status,200)
 assert.equal((await request('state',{store,uid:'bob'})).body.activeVersion,null)
 const attack=await request('activate',{method:'POST',body:{version,revision:1,expectedActive:null,confirm:true},store,uid:'bob'})
 assert.equal(attack.status,409)
 const proposal=await request('generate',{method:'POST',body:{profile:sampleProfile(),mode:'catalogue',requestId:version2},store})
 assert.equal(proposal.status,200)
 assert.equal((await request('state',{store})).body.activeVersion,version)
 const refused=await request('activate',{method:'POST',body:{version:version2,revision:1,expectedActive:null,confirm:true},store});assert.equal(refused.status,409)
 const activation=await request('activate',{method:'POST',body:{version:version2,revision:1,expectedActive:version,confirm:true},store})
 assert.equal(activation.status,200);assert.equal(activation.body.progress['cloud.theory'].status,'complete');assert.equal(activation.body.history.length,2)
 assert.equal(store.data.get('alice/plans/'+version).status,'archived')
 const stale=await request('progress',{method:'POST',body:{version,contentId:'cloud.theory',status:'pending',difficulty:'easy',morePractice:false,feedback:'',reportedMinutes:0},store})
 assert.equal(stale.status,409)
})
test('candidate editing retains prerequisites and requires a realistic timeline choice',async()=>{
 const store=memoryStore(),version='33333333-3333-4333-8333-333333333333',profile={...sampleProfile(),targetDate:'2000-01-01',hours:.5}
 const generated=await request('generate',{method:'POST',body:{profile,mode:'catalogue',requestId:version},store})
 assert.equal(generated.body.candidate.schedule.fitsTarget,false)
 assert.equal((await request('activate',{method:'POST',body:{version,revision:1,expectedActive:null,confirm:true},store})).status,400)
 const edited=await request('candidate',{method:'PUT',body:{version,revision:1,selected:['cloud.project'],hours:.5,targetDate:'2000-01-01',tradeoff:'extend'},store})
 assert.equal(edited.status,200);assert.equal(edited.body.candidate.schedule.fitsTarget,true)
 assert.ok(edited.body.candidate.plan.phases.flatMap(p=>p.activities).some(a=>a.contentId==='cloud.theory'))
 const restored=await request('candidate',{method:'PUT',body:{version,revision:2,selected:['cloud.game','cloud.project'],hours:3,targetDate:'',tradeoff:'extend'},store})
 assert.equal(restored.status,200);assert.ok(restored.body.candidate.plan.phases.flatMap(p=>p.activities).some(a=>a.contentId==='cloud.game'))
})
test('public sample endpoints expose no personal data or answer keys',async()=>{
 const sample=await request('sample',{auth:false});assert.equal(sample.status,200);assert.match(sample.body.origin,/not AI/)
 assert.equal((await request('catalog',{auth:false})).status,401)
 const cat=await request('catalog');assert.equal(cat.status,200);assert.ok(cat.body.baselines.every(q=>q.answer===undefined))
})
test('an in-flight proposal preserves a newer account draft',async()=>{
 const store=memoryStore(),version='44444444-4444-4444-8444-444444444444',oldKey=process.env.GEMINI_API_KEY,oldModel=process.env.GEMINI_MODEL
 process.env.GEMINI_API_KEY='test-only';process.env.GEMINI_MODEL='test-only'
 let release,started
 const waiting=new Promise(resolve=>started=resolve),hold=new Promise(resolve=>release=resolve)
 try{
  const profile={...sampleProfile(),consent:true}
  const generating=request('generate',{method:'POST',body:{profile,mode:'ai',requestId:version},store,options:{model:async p=>{started();await hold;return (await import('../backend/planning.mjs')).starter(p)}}})
  await waiting
  const newer={...profile,goals:[{text:'A newer goal while the earlier request runs',kind:'other'}]}
  assert.equal((await request('draft',{method:'PUT',body:{profile:newer,expectedRevision:0},store})).status,200)
  release();assert.equal((await generating).status,200)
  const state=(await request('state',{store})).body
  assert.equal(state.draft.goals[0].text,newer.goals[0].text)
  assert.equal(state.review.profile.goals[0].text,profile.goals[0].text)
  assert.equal(state.activeVersion,null)
 }finally{release?.();if(oldKey===undefined)delete process.env.GEMINI_API_KEY;else process.env.GEMINI_API_KEY=oldKey;if(oldModel===undefined)delete process.env.GEMINI_MODEL;else process.env.GEMINI_MODEL=oldModel}
})

test('public AI samples use registered introductory activities without accessing learner accounts',async()=>{
 const sample=await request('sample?area=2',{auth:false});assert.equal(sample.status,200);assert.deepEqual(sample.body.profile.areas,[2]);assert.equal(sample.body.profile.roleId,'ai-engineer');assert.match(sample.body.origin,/not AI/)
 const ids=sample.body.plan.phases.flatMap(p=>p.activities.map(a=>a.contentId));assert.ok(ids.includes('ai.policy-workshop'));assert.ok(!ids.includes('cloud.theory'))
})

test('studio validates catalogue, lessons, media and grades across accounts',async()=>{
 const {courses,validKeys}=await import('../backend/study.mjs')
 const {statSync}=await import('node:fs')
 const store=memoryStore()
 const questions=new Set()
 for(const c of courses){
  const path='study/'+c.id
  assert.equal((await request(path,{auth:false})).status,401)
  for(const m of c.modules){
   if(!['foundations','aws','azure'].includes(c.id))assert.equal(m.lessons.length,3)
   assert.ok(m.lessons.every(l=>[...l.text,...(l.slides||[]).flatMap(s=>[...s.items,...s.text])].join(' ').split(/\s+/).length>=120))
   if(m.film)for(const ext of ['webm','vtt','png']){
    assert.ok(statSync('public/media/'+m.film+'.'+ext).size>500)
    assert.equal((await request('media/'+m.film+'.'+ext,{auth:false})).status,401)
   }
  }
  assert.equal(c.questions.length,['foundations','aws','azure'].includes(c.id)?30:c.labs.length?10:c.modules.length*5)
  assert.equal(validKeys(c).length,new Set(validKeys(c)).size)
  const view=(await request(path,{store})).body.course
  const solve=(list,shown)=>list.map(([q,...rest],i)=>{
   const why=rest.at(-1),options=rest.slice(0,-1)
   assert.ok(why&&options.length>1&&new Set(options).size===options.length&&!questions.has(q),q);questions.add(q)
   assert.deepEqual([...shown[i].slice(1)].sort(),[...options].sort())
   return shown[i].slice(1).indexOf(options[0])
  })
  const answers=solve(c.questions,view.questions)
  const put=body=>request(path,{method:'PUT',body,store})
  assert.equal((await put({key:'final',answers,uid:'bob'})).status,400)
  assert.equal((await put({key:'bogus'})).status,400)
  await put({key:'read-0-0',note:'my evidence',marked:true})
  const result=await put({key:'final',answers})
  assert.equal(result.body.saved.items.final.best,answers.length)
  const retry=await put({key:'final',answers:answers.map((n,i)=>(n+1)%(view.questions[i].length-1))})
  assert.ok(retry.body.saved.items.final.result.every(v=>!v))
  assert.equal(retry.body.saved.items.final.best,answers.length)
  for(const [i,m] of c.modules.entries())if(m.quiz.length){
   const right=solve(m.quiz,view.modules[i].quiz),checked=await put({key:'quiz-'+i,answers:right})
   assert.equal(checked.body.saved.items['quiz-'+i].best,right.length);assert.equal(checked.body.saved.items['quiz-'+i].done,true)
   assert.equal(checked.body.feedback.length,right.length)
   assert.equal((await put({key:'quiz-'+i,answers:right.slice(1)})).status,400)
  }
  for(const [i,lab] of c.labs.entries()){
   const all=lab.steps.map((_,n)=>n)
   assert.ok(lab.minutes&&lab.cost&&lab.before&&lab.steps.length>4&&lab.steps.every(x=>x.title&&x.text&&x.check))
   if(lab.steps.some(x=>x.commands.length))assert.equal(lab.steps.at(-1).title,'Clean up')
   assert.equal((await put({key:'lab-'+i,steps:all.slice(1)})).body.saved.items['lab-'+i].done,false)
   assert.equal((await put({key:'lab-'+i,steps:all})).body.saved.items['lab-'+i].done,true)
   assert.equal((await put({key:'lab-'+i,steps:[all.length]})).status,400)
  }
  assert.equal((await put({key:'read-0-0',steps:[0]})).status,400)
  assert.ok(c.stories.every(x=>x.length===8)&&c.games.every(x=>x.length===6)&&c.project.length>=8&&c.glossary.every(x=>x.length===2))
  assert.equal((await request(path,{store})).body.saved.items['read-0-0'].note,'my evidence')
  assert.deepEqual((await request(path,{store,uid:'bob'})).body.saved,{})
 }
})
test('learner activity is stored per account and devices merge without losing completed work',async()=>{
 const store=memoryStore()
 const put=(items,initial=false,uid='alice')=>request('workspace',{method:'PUT',body:{initial,items},store,uid})
 assert.equal((await request('workspace',{auth:false})).status,401)
 let r=await put({progress:{saved:[1],done:[0,'cloud.theory']},platform:{profile:{goal:'switch',role:0},events:['a'],portfolio:[0]},days:[20001],welcomed:true},true)
 assert.equal(r.status,200)
 // A second browser joins with its own history.
 r=await put({progress:{saved:[2],done:['lab']},platform:{profile:{goal:'other'},events:['b'],portfolio:[]},days:[20000]},true)
 assert.deepEqual(r.body.items.progress,{saved:[1,2],done:[0,'cloud.theory','lab']})
 assert.deepEqual(r.body.items.platform,{profile:{goal:'switch',role:0},events:['a','b'],portfolio:[0]})
 assert.deepEqual(r.body.items.days,[20000,20001])
 // Later edits can remove bookmarks and events, while a stale device cannot remove completed work.
 r=await put({progress:{saved:[],done:['game']},platform:{profile:{},events:[],portfolio:[]}})
 assert.deepEqual(r.body.items.progress,{saved:[],done:[0,'cloud.theory','lab','game']})
 assert.deepEqual(r.body.items.platform.events,[])
 assert.equal(r.body.items.welcomed,true)
 assert.deepEqual((await request('workspace',{store,uid:'bob'})).body.items,{})
 assert.equal((await put({progress:{saved:[9],done:[]}})).status,400)
 assert.equal((await put({unknown:true})).status,400)
})
test('role check answers are regraded by the server and the newest attempt is kept',async()=>{
 const store=memoryStore()
 const put=(answers,takenAt,role='cloud-engineer')=>request('workspace',{method:'PUT',body:{initial:false,items:{checks:{[role]:{answers,takenAt}}}},store})
 const {roleQuestions}=await import('../backend/role-assessment.mjs')
 const right=Object.fromEntries(roleQuestions('cloud-engineer').questions.map(q=>[q.id,q.answer]))
 const wrong=Object.fromEntries(Object.entries(right).map(([id,a])=>[id,(a+1)%3]))
 let r=await put(right,'2026-12-02T00:00:00.000Z')
 assert.equal(r.body.items.checks['cloud-engineer'].result.correct,3)
 r=await put(wrong,'2026-12-01T00:00:00.000Z')
 assert.equal(r.body.items.checks['cloud-engineer'].result.correct,3)
 r=await put(wrong,'2999-01-01T00:00:00.000Z')
 assert.equal(r.body.items.checks['cloud-engineer'].result.correct,0)
 assert.ok(Date.parse(r.body.items.checks['cloud-engineer'].result.takenAt)<=Date.now())
 r=await put({retired:1},'2999-01-01T00:00:00.000Z','cloud-architect')
 assert.equal(r.status,200);assert.equal(r.body.items.checks['cloud-architect'],undefined)
})
test('the account reports when its goal draft was last saved',async()=>{
 const store=memoryStore()
 assert.equal((await request('workspace',{store})).body.draft,null)
 const saved=await request('draft',{method:'PUT',body:{profile:sampleProfile(),expectedRevision:0},store})
 const r=await request('workspace',{store})
 assert.equal(r.body.draftAt,saved.body.savedAt);assert.equal(r.body.draft.hours,3)
})
test('a new schedule leaves out work already finished anywhere on the platform',async()=>{
 const store=memoryStore(),scheduled=async requestId=>{
  const r=await request('generate',{method:'POST',body:{profile:sampleProfile(),mode:'catalogue',requestId},store})
  assert.equal(r.status,200)
  return new Set(r.body.candidate.schedule.weeks.flatMap(w=>w.activities.map(a=>a.contentId)))
 }
 const before=await scheduled('44444444-4444-4444-8444-444444444441')
 for(const id of ['cloud.quiz','foundations.study','cloud.study','cloud.theory'])assert.ok(before.has(id),id)
 await request('workspace',{method:'PUT',body:{initial:false,items:{progress:{saved:[],done:['cloud.quiz']}}},store})
 const cloud=courses.find(c=>c.id==='cloud'),core=validKeys(cloud).filter(k=>!k.startsWith('watch-'))
 const finish=key=>request('study/cloud',{method:'PUT',body:key==='final'?{key,answers:cloud.questions.map(()=>0)}:{key,done:true},store})
 for(const key of core.slice(1))assert.equal((await finish(key)).status,200)
 const partly=await scheduled('44444444-4444-4444-8444-444444444442')
 assert.ok(!partly.has('cloud.quiz'));assert.ok(partly.has('cloud.study'),'a part-finished course stays scheduled')
 await finish(core[0])
 const after=await scheduled('44444444-4444-4444-8444-444444444443')
 assert.ok(!after.has('cloud.study'));assert.ok(after.has('cloud.theory'))
})
test('the place in a slide lesson is saved and completing the older course does not touch the new one',async()=>{
 const store=memoryStore(),put=(course,body)=>request('study/'+course,{method:'PUT',body,store})
 const saved=await put('foundations',{key:'read-0-0',slide:3})
 assert.equal(saved.body.saved.items['read-0-0'].slide,3);assert.ok(!saved.body.saved.items['read-0-0'].done)
 assert.equal((await put('foundations',{key:'read-0-0',done:true})).body.saved.items['read-0-0'].slide,3)
 const slides=courses.find(c=>c.id==='foundations').modules[0].lessons[0].slides.length
 assert.equal((await put('foundations',{key:'read-0-0',slide:slides})).status,400)
 assert.equal((await put('foundations',{key:'quiz-0',slide:0})).status,400)
 assert.equal((await put('cloud',{key:'read-0-0',slide:0})).status,400)
 await put('cloud',{key:'read-0-1',done:true})
 assert.ok(!(await request('study/foundations',{store})).body.saved.items['read-0-1'])
})
test('video names outside the course list are refused',async()=>{
 const store=memoryStore()
 assert.equal((await request('media/aws9.webm',{store})).status,404)
})
test('AWS and Azure courses join a starter plan only when the goal names them',async()=>{
 const {starter,activityIds}=await import('../backend/planning.mjs')
 const ids=(text,roleId)=>activityIds(starter({...sampleProfile(),goals:[{text,kind:'switch'}],...(roleId?{roleId}:{})})).filter(id=>['aws.study','azure.study','multicloud.study'].includes(id))
 assert.deepEqual(ids('Become a Cloud Engineer'),[])
 assert.deepEqual(ids('Become an AWS engineer'),['aws.study'])
 assert.deepEqual(ids('Pass the AZ-104 exam'),['azure.study'])
 assert.deepEqual(ids('Design for AWS and Azure'),['aws.study','azure.study','multicloud.study'])
})
