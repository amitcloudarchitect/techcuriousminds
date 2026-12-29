import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Readable} from 'node:stream'
import {careerApi,sampleProfile} from '../backend/career-api.mjs'
function memoryStore(){
 const data=new Map()
 const doc=path=>({path,collection:name=>({doc:key=>doc(path+'/'+name+'/'+key)}),async get(){const value=data.get(path);return {exists:!!value,data:()=>value?structuredClone(value):undefined}}})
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
   assert.equal(m.lessons.length,3)
   assert.ok(m.lessons.every(l=>l.text.join(' ').split(/\s+/).length>=120))
   if(m.film)for(const ext of ['webm','vtt','png']){
    assert.ok(statSync('public/media/'+m.film+'.'+ext).size>500)
    assert.equal((await request('media/'+m.film+'.'+ext,{auth:false})).status,401)
   }
  }
  assert.equal(c.questions.length,c.modules.length*5)
  assert.equal(validKeys(c).length,new Set(validKeys(c)).size)
  const view=(await request(path,{store})).body.course
  const answers=c.questions.map(([q,a,b,why],i)=>{
   assert.ok(why&&a!==b&&!questions.has(q));questions.add(q)
   return view.questions[i].slice(1).indexOf(a)
  })
  const put=body=>request(path,{method:'PUT',body,store})
  assert.equal((await put({key:'final',answers,uid:'bob'})).status,400)
  assert.equal((await put({key:'bogus'})).status,400)
  await put({key:'read-0-0',note:'my evidence',marked:true})
  const result=await put({key:'final',answers})
  assert.equal(result.body.saved.items.final.best,answers.length)
  const retry=await put({key:'final',answers:answers.map(n=>1-n)})
  assert.ok(retry.body.saved.items.final.result.every(v=>!v))
  assert.equal(retry.body.saved.items.final.best,answers.length)
  assert.equal((await request(path,{store})).body.saved.items['read-0-0'].note,'my evidence')
  assert.deepEqual((await request(path,{store,uid:'bob'})).body.saved,{})
 }
})
