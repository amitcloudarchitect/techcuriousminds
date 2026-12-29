import {readFileSync} from 'node:fs'
import {courses,directory,content,update,validKeys,questionsFor,mediaFiles} from './study.mjs'
import {getApps,initializeApp,applicationDefault} from 'firebase-admin/app'
import {getAuth} from 'firebase-admin/auth'
import {getFirestore} from 'firebase-admin/firestore'
import {z} from 'zod'
import {randomUUID} from 'node:crypto'
import {mergeWorkspace,finishedWork} from './progress.mjs'
import {catalog,byId,certifications,baselines,dateSchema,profileSchema,planSchema,starter,validatePlan,schedule,activityIds,grade,generateAI} from './planning.mjs'
const id=z.string().uuid(),text=z.string().max(800)
const now=()=>new Date().toISOString()
const fail=(status,message)=>Object.assign(Error(message),{status})
function app(){return getApps()[0]||initializeApp({credential:applicationDefault(),projectId:process.env.FIREBASE_PROJECT_ID||process.env.GOOGLE_CLOUD_PROJECT})}
export async function verifyToken(req){
 const header=req.headers.authorization||''
 if(!header.startsWith('Bearer ')||!/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(header.slice(7)))throw fail(401,'Sign in to access your career plans.')
 try{return (await getAuth(app()).verifyIdToken(header.slice(7),true)).uid}catch(error){if(['auth/id-token-expired','auth/id-token-revoked','auth/argument-error','auth/invalid-id-token','auth/user-disabled','auth/user-not-found'].includes(error.code))throw fail(401,'Your sign-in session could not be verified. Sign in again.');throw fail(503,'We cannot confirm your sign-in right now. Your work is safe on this device. Please try again shortly.')}
}
export function accountRefs(uid){
 if(process.env.CAREER_STORE!=='firestore')throw fail(503,'We cannot reach your account right now. Your work is safe on this device. Please try again shortly.')
 const db=getFirestore(app(),process.env.FIRESTORE_DATABASE_ID||'(default)'),user=db.collection('careerLearners').doc(encodeURIComponent(uid))
 return {db,state:user.collection('private').doc('state'),plans:user.collection('plans')}
}
const defaultState=()=>({revision:0,draft:null,profile:null,assessments:[],progress:{},activeVersion:null,reviewVersion:null,history:[]})
async function readState(uid,storeFactory=accountRefs){
 const {state,plans}=storeFactory(uid),snap=await state.get(),s={...defaultState(),...(snap.data()||{})}
 s.active=s.activeVersion?(await plans.doc(s.activeVersion).get()).data()||null:null
 s.review=s.reviewVersion?(await plans.doc(s.reviewVersion).get()).data()||null:null
 return s
}
// Finished work from every part of the account, so a new schedule leaves it out.
async function finished(state,s){
 const [workspace,study]=await Promise.all([state.collection('data').doc('workspace').get(),state.collection('study').get()])
 const items=workspace.data()||{},studies={}
 for(const d of study.docs){
  const course=courses.find(c=>c.id===d.id),saved=d.data().items||{}
  if(course)studies[d.id]=validKeys(course).filter(k=>!k.startsWith('watch-')).every(k=>saved[k]?.done)
 }
 const checks=Object.fromEntries(Object.entries(items.checks||{}).map(([id,c])=>[id,c.result]))
 return finishedWork(catalog,{progress:s.progress,roleAssessments:{...checks,...s.roleAssessments},workspace:items,studies})
}
async function accountDraft(state){const s=(await state.get()).data()||{};return {draft:s.draft||null,draftAt:s.draftAt||s.updatedAt||''}}
export async function readBody(req){
 let n=0;const chunks=[]
 for await(const chunk of req){n+=chunk.length;if(n>40000)throw fail(413,'This request is too large. Shorten the job description or notes.');chunks.push(Buffer.from(chunk))}
 try{return JSON.parse(Buffer.concat(chunks).toString('utf8')||'{}')}catch{throw fail(400,'The request must contain valid JSON.')}
}
export function respond(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data))}
export async function careerApi(req,res,{authenticate=verifyToken,storeFactory=accountRefs,model=generateAI}={}){
 const path=new URL(req.url,'http://localhost').pathname
 if(!path.startsWith('/api/career/'))return false
 try{
  if(req.method==='GET'&&path==='/api/career/directory'){respond(res,200,directory);return true}
  const media=path.match(/^\/api\/career\/media\/([a-z]+\d\.(webm|png|vtt))$/)
  if(req.method==='GET'&&media){
   await authenticate(req)
   if(!mediaFiles.has(media[1]))throw fail(404,'Video unavailable.')
   const bytes=readFileSync(new URL('../public/media/'+media[1],import.meta.url))
   res.writeHead(200,{'Content-Type':{webm:'video/webm',png:'image/png',vtt:'text/vtt'}[media[2]],'Cache-Control':'private, no-store'})
   res.end(bytes);return true
  }
  if(path.startsWith('/api/career/study/')){
   const uid=await authenticate(req),course=courses.find(c=>path==='/api/career/study/'+c.id)
   if(!course)throw fail(404,'Course unavailable.')
   const ref=storeFactory(uid).state.collection('study').doc(course.id)
   if(req.method==='GET'){
    const saved=(await ref.get()).data()||{}
    respond(res,200,{course:content(course),saved});return true
   }
   if(req.method!=='PUT'||!req.headers['content-type']?.includes('application/json'))throw fail(400,'Expected a JSON update.')
   const input=await readBody(req)
   const saved=await storeFactory(uid).db.runTransaction(async tx=>{
    const state=(await tx.get(ref)).data()||{}
    const item=update(course,input,state.items?.[input.key])
    const next={items:{...state.items,[input.key]:item},last:input.key,version:course.version,time:Date.now()}
    tx.set(ref,next)
    return next
   })
   respond(res,200,{saved,feedback:input.answers?questionsFor(course,input.key).map(q=>q[1]+' — '+q.at(-1)):[]});return true
  }
  if(req.method==='GET'&&path==='/api/career/enrolments'){
   const uid=await authenticate(req),snap=await storeFactory(uid).state.collection('study').get()
   respond(res,200,snap.docs.map(d=>({id:d.id,...d.data()})));return true
  }
  if(req.method==='GET'&&path==='/api/career/status'){respond(res,200,{aiConfigured:!!(process.env.GEMINI_API_KEY&&process.env.GEMINI_MODEL),storageConfigured:process.env.CAREER_STORE==='firestore',provider:'Gemini',scope:'Introductory catalogue only; gaps are explicit.'});return true}
  if(req.method==='GET'&&path==='/api/career/catalog'){await authenticate(req);respond(res,200,{catalog,certifications,baselines:baselines.map(({answer,...q})=>q)});return true}
  if(req.method==='GET'&&path==='/api/career/sample'){const profile=sampleProfile(new URL(req.url,'http://localhost').searchParams.get('area')==='2'?2:0);respond(res,200,{profile,plan:starter(profile),schedule:schedule(starter(profile),profile.hours,''),origin:'Example plan · not AI-generated',certification:null});return true}
  const uid=await authenticate(req)
  if(req.method==='GET'&&path==='/api/career/state'){respond(res,200,await readState(uid,storeFactory));return true}
  if(req.method==='GET'&&path==='/api/career/workspace'){
   const {state}=storeFactory(uid),items=(await state.collection('data').doc('workspace').get()).data()||{}
   respond(res,200,{items,...await accountDraft(state)});return true
  }
  if(!['POST','PUT'].includes(req.method))throw fail(405,'This operation is not supported.')
  if(!(req.headers['content-type']||'').includes('application/json'))throw fail(415,'Send this request as JSON.')
  const body=await readBody(req),{db,state,plans}=storeFactory(uid)
  if(req.method==='PUT'&&path==='/api/career/workspace'){
   const ref=state.collection('data').doc('workspace')
   const items=await db.runTransaction(async tx=>{const next=mergeWorkspace((await tx.get(ref)).data(),body);tx.set(ref,next);return next})
   respond(res,200,{items,...await accountDraft(state)});return true
  }
  if(req.method==='PUT'&&path==='/api/career/draft'){
   const {profile,expectedRevision}=z.object({profile:profileSchema,expectedRevision:z.number().int().min(0)}).strict().parse(body)
   const savedAt=now(),revision=await db.runTransaction(async tx=>{const s={...defaultState(),...(await tx.get(state)).data()};if(s.revision!==expectedRevision)throw fail(409,'The account draft changed in another tab. Reload your account draft before saving.');tx.set(state,{...s,draft:profile,draftAt:savedAt,revision:s.revision+1,updatedAt:savedAt});return s.revision+1})
   respond(res,200,{revision,savedAt});return true
  }
  if(req.method==='POST'&&path==='/api/career/assessment'){
   const results=grade(z.object({answers:z.record(z.string(),z.number())}).strict().parse(body).answers)
   await db.runTransaction(async tx=>{const s={...defaultState(),...(await tx.get(state)).data()},ids=new Set(results.map(q=>q.id));tx.set(state,{...s,assessments:[...s.assessments.filter(a=>!ids.has(a.id)),...results]})})
   respond(res,200,{results});return true
  }
  if(req.method==='POST'&&path==='/api/career/generate'){
   const input=z.object({profile:profileSchema,mode:z.enum(['ai','catalogue']),requestId:id,reviewNote:text.optional()}).strict().parse(body)
   if(input.mode==='ai'&&!input.profile.consent)throw fail(400,'Confirm what information will be sent to AI before generating.')
   if(input.mode==='ai'&&(!process.env.GEMINI_API_KEY||!process.env.GEMINI_MODEL))throw fail(503,'AI plans are unavailable right now. Your draft is safe, and you can create a starter plan instead.')
   const prior=await readState(uid,storeFactory)
   const duplicate=await plans.doc(input.requestId).get()
   if(duplicate.exists){respond(res,200,{candidate:duplicate.data()});return true}
   await db.runTransaction(async tx=>{const s={...defaultState(),...(await tx.get(state)).data()},ms=Date.now(),recent=(s.generations||[]).filter(t=>ms-t<3600000);if((s.lockUntil||0)>ms)throw fail(409,'Another plan request is in progress. Wait, then reload to check the saved review.');if(recent.length>=10)throw fail(429,'Plan-generation limit reached. Your draft is safe; try again later.');tx.set(state,{...s,lockId:input.requestId,lockUntil:ms+120000,generations:[...recent,ms]})})
   try{
    const used={},plan=validatePlan(input.mode==='ai'?await model(input.profile,prior,input.reviewNote,undefined,undefined,used):starter(input.profile,prior))
    const candidate={id:input.requestId,revision:1,origin:input.mode==='ai'?'AI-generated proposal':'Starter plan · not AI-generated',plan,offeredPlan:plan,model:input.mode==='ai'?used.model||process.env.GEMINI_MODEL:null,profile:input.profile,baseActiveVersion:prior.activeVersion,status:'review',createdAt:now(),schedule:schedule(plan,input.profile.hours,input.profile.targetDate,new Date(),await finished(state,prior)),certification:certifications.find(c=>c.id===input.profile.certificationId)||null,reviewNote:input.reviewNote||''}
    await db.runTransaction(async tx=>{const s={...defaultState(),...(await tx.get(state)).data()};if(s.lockId!==input.requestId||s.activeVersion!==prior.activeVersion)throw fail(409,'The active plan changed during generation. Retry after reviewing the current plan.');tx.set(plans.doc(candidate.id),candidate);tx.set(state,{...s,draft:s.revision===prior.revision?input.profile:s.draft,reviewVersion:candidate.id,lockUntil:0,lockId:null,revision:s.revision+1})})
    respond(res,200,{candidate});return true
   }finally{await db.runTransaction(async tx=>{const snap=await tx.get(state),s=snap.data();if(s?.lockId===input.requestId)tx.update(state,{lockUntil:0,lockId:null})})}
  }
  if(req.method==='PUT'&&path==='/api/career/candidate'){
   const input=z.object({version:id,revision:z.number().int(),selected:z.array(z.string()).min(1).max(30),hours:z.number().min(.5).max(40),targetDate:dateSchema,tradeoff:z.enum(['extend','hours','foundation'])}).strict().parse(body)
   const completed=await finished(state,await readState(uid,storeFactory))
   const candidate=await db.runTransaction(async tx=>{
    const ref=plans.doc(input.version),snap=await tx.get(ref),c=snap.data(),s={...defaultState(),...(await tx.get(state)).data()};if(!c||c.status!=='review'||c.revision!==input.revision)throw fail(409,'This review changed. Reload before editing.')
    const allowed=activityIds(c.offeredPlan||c.plan);if(input.selected.some(i=>!allowed.includes(i)))throw fail(400,'Only existing activities in this proposal can be selected.')
    const selected=new Set(input.selected),add=id=>{for(const p of byId.get(id).prerequisites){selected.add(p);add(p)}};input.selected.forEach(add)
    const plan=structuredClone(c.offeredPlan||c.plan);plan.phases=plan.phases.map(p=>({...p,activities:p.activities.filter(a=>selected.has(a.contentId))})).filter(p=>p.activities.length)
    c.plan=validatePlan(plan);c.profile.hours=input.hours;c.profile.targetDate=input.targetDate;c.tradeoff=input.tradeoff;
    c.schedule=schedule(c.plan,input.hours,input.targetDate,new Date(),completed);
    if(input.tradeoff==='extend'&&!c.schedule.fitsTarget){c.profile.targetDate=c.schedule.estimatedEnd;c.schedule=schedule(c.plan,input.hours,c.profile.targetDate,new Date(),completed)}
    if(input.tradeoff==='foundation'){c.profile.targetDate='';c.scopeChoice='Narrow introductory foundation without a firm deadline.';c.schedule=schedule(c.plan,input.hours,'',new Date(),completed)}
    if(input.tradeoff==='hours'&&!c.schedule.fitsTarget)throw fail(400,'The selected hours still do not fit the date. Increase availability, extend the timeline or choose a foundation without a firm deadline.');c.revision++;c.updatedAt=now();tx.set(ref,c);return c
   })
   respond(res,200,{candidate});return true
  }
  if(req.method==='POST'&&path==='/api/career/activate'){
   const input=z.object({version:id,revision:z.number().int(),expectedActive:id.nullable(),confirm:z.literal(true)}).strict().parse(body)
   await db.runTransaction(async tx=>{
    const planRef=plans.doc(input.version),c=(await tx.get(planRef)).data(),s={...defaultState(),...(await tx.get(state)).data()}
    if(!c||c.status!=='review'||c.revision!==input.revision||s.activeVersion!==input.expectedActive||c.baseActiveVersion!==s.activeVersion)throw fail(409,'The plan or review changed. Reload and approve the current version.')
    if(!c.schedule.fitsTarget)throw fail(400,'Choose and save a timeline trade-off before activation.')
    c.status='active';c.activatedAt=now()
    tx.set(planRef,c);if(s.activeVersion)tx.update(plans.doc(s.activeVersion),{status:'archived',archivedAt:now()})
    tx.set(state,{...s,activeVersion:c.id,reviewVersion:null,profile:c.profile,history:[...s.history,c.id].slice(-30),updatedAt:now()})
   })
   respond(res,200,await readState(uid,storeFactory));return true
  }
  if(req.method==='POST'&&path==='/api/career/progress'){
   const input=z.object({contentId:z.string(),version:id,status:z.enum(['complete','pending']),difficulty:z.enum(['not-rated','easy','manageable','hard']),morePractice:z.boolean(),feedback:z.string().max(500),reportedMinutes:z.number().int().min(0).max(1200)}).strict().parse(body)
   await db.runTransaction(async tx=>{
    const s={...defaultState(),...(await tx.get(state)).data()};if(s.activeVersion!==input.version)throw fail(409,'The active plan changed. Reload before recording progress.')
    const plan=(await tx.get(plans.doc(s.activeVersion))).data();if(!plan||!activityIds(plan.plan).includes(input.contentId))throw fail(400,'This activity is not in the active plan.')
    tx.set(state,{...s,progress:{...s.progress,[input.contentId]:{...input,updatedAt:now(),evidence:'self-reported'}},updatedAt:now()})
   })
   respond(res,200,{saved:true});return true
  }
  throw fail(404,'Career API route not found.')
 }catch(error){
  if(error instanceof z.ZodError)respond(res,400,{error:'Check the goal details and response fields.',fields:error.issues.map(i=>({field:i.path.join('.'),message:i.message}))})
  else{const status=error.status||503;if(!error.status)console.error('Career API unavailable',error.code||error.name);respond(res,status,{error:error.status?error.message:'We cannot reach your account right now. Your work is safe on this device. Please try again shortly.'})}
  return true
 }
}
export function sampleProfile(area=0){const profile={goals:[{text:'Build a foundation toward a Cloud Architect role',kind:'switch'}],primary:0,areas:[0],currentRole:'Example learner',experience:'Some technical experience',skills:[{name:'Capacity planning',confidence:'some'}],projects:'Example practice only',certifications:'',certificationId:'',targetDate:'',hours:3,methods:['theory','labs','challenges','projects'],budget:'free',access:['none'],jobDescription:'',consent:false};if(area===2)Object.assign(profile,{goals:[{text:'Build a foundation toward an AI Engineer role',kind:'switch'}],areas:[2],roleId:'ai-engineer',skills:[{name:'Evidence grounding',confidence:'new'}]});return profile}
