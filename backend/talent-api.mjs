import {coach,league} from './workspace.mjs'
import {reviewCV} from './cv-review.mjs'
import {z} from 'zod'
import {createHash} from 'node:crypto'
import {verifyToken,respond,readBody,accountRefs} from './career-api.mjs'
import {roles,areaQuestions,roleQuestions,gradeRole,cvCriteria} from './role-assessment.mjs'
import {industryFeed} from './industry.mjs'
const roleId=z.string().refine(id=>roles.some(r=>r.id===id),'Choose a registered role.')
const roleAnswers=z.object({roleId,answers:z.record(z.string(),z.number().int().min(0).max(2))}).strict()
const fail=(status,message)=>Object.assign(Error(message),{status})
const stamp=()=>new Date().toISOString()
export function publishView(uid,input,state){
 const scores=input.shareAssessment?Object.values(state.roleAssessments||{}).filter(a=>input.roleIds.includes(a.roleId)).map(a=>({roleId:a.roleId,correct:a.correct,total:a.total,version:a.version,takenAt:a.takenAt,evidence:'Introductory knowledge quiz · unproctored'})):[]
 return {learnerUid:uid,visible:input.visible,displayName:input.displayName,headline:input.headline,roleIds:input.roleIds,scores,updatedAt:stamp(),consentVersion:'recruiter-directory-v1',notice:'Opt-in profile. Scores are narrow learning evidence, not a hiring recommendation or readiness score.'}
}
export function directoryView(doc){const d=doc.data();return {id:doc.id,displayName:d.displayName,headline:d.headline,roleIds:d.roleIds,scores:d.scores,updatedAt:d.updatedAt,notice:d.notice}}
export function contactView(doc,uid){const d=doc.data();if(d.learnerUid!==uid&&d.employerUid!==uid)throw fail(403,'This contact request is private.');return {id:doc.id,...d}}
export async function talentApi(req,res,{authenticate=verifyToken,storeFactory=accountRefs,feedLoader=industryFeed,cvFetch=fetch}={}){
 const url=new URL(req.url,'http://localhost'),path=url.pathname
 if(!path.startsWith('/api/talent/'))return false
 try{
  if(req.method==='GET'&&path==='/api/talent/catalog'){respond(res,200,{roles,cvCriteria,questionCount:areaQuestions.flat().length,segments:['Global enterprises','Product companies','IT services','Mid-market teams','Start-ups'],marketSource:{name:'WEF Future of Jobs Report 2025',url:'https://www.weforum.org/publications/the-future-of-jobs-report-2025',checkedAt:'2026-12-27',horizon:'2025–2030',skillChangePercent:39,note:'Employer-survey forecast for 2025–2030. Not a 2027 vacancy count or a company-segment forecast.'}});return true}
  const uid=await authenticate(req)
  if(path==='/api/talent/coach'&&req.method==='POST'){
   if(!req.headers['content-type']?.includes('application/json'))throw fail(415,'Send JSON.')
   respond(res,200,await coach(await readBody(req),cvFetch));return true
  }
  if(path==='/api/talent/league'&&['POST','GET'].includes(req.method)){
   respond(res,200,await league(storeFactory(uid).db,uid,req.method==='POST'?await readBody(req):null));return true
  }
  if(req.method==='GET'&&path==='/api/talent/assessment'){const {role,version,questions}=roleQuestions(url.searchParams.get('role'));respond(res,200,{role,version,questions:questions.map(({answer,...q})=>q)});return true}
  if(req.method==='POST'&&path==='/api/talent/practice'){const p=roleAnswers.parse(await readBody(req));respond(res,200,{result:gradeRole(p.roleId,p.answers),saved:false});return true}
  if(req.method==='GET'&&path==='/api/talent/feed'){respond(res,200,await feedLoader());return true}
  if(path==='/api/talent/cv'){
   if(req.method!=='POST')throw fail(405,'Submit CV text for AI review.')
   if(!req.headers['content-type']?.includes('application/json'))throw fail(415,'Send JSON.')
   const result=await reviewCV(await readBody(req),cvFetch)
   respond(res,200,result);return true
  }
  const {db,state}=storeFactory(uid)
  if(req.method==='GET'&&path==='/api/talent/me'){
   const s=(await state.get()).data()||{},profile=(await db.collection('talentCandidates').doc(encodeURIComponent(uid)).get()).data()
   respond(res,200,{roleAssessments:s.roleAssessments||{},employer:s.employer||null,discovery:profile?{visible:profile.visible,displayName:profile.displayName,headline:profile.headline,roleIds:profile.roleIds,shareAssessment:!!profile.scores?.length}:null});return true
  }
  if(req.method==='GET'&&path==='/api/talent/candidates'){
   const s=(await state.get()).data()||{};if(s.employer?.verified!==true)throw fail(403,'Employer approval required.')
   const snapshot=await db.collection('talentCandidates').where('visible','==',true).limit(50).get()
   const profiles=snapshot.docs.map(directoryView).sort((a,b)=>a.displayName.localeCompare(b.displayName))
   respond(res,200,{profiles,note:'Up to 50 opted-in profiles, sorted by name. Scores are not used to rank or select candidates. Only verified employer accounts can browse.'});return true
  }
  if(req.method==='GET'&&path==='/api/talent/contacts'){
   const incoming=await db.collection('talentContacts').where('learnerUid','==',uid).limit(50).get(),outgoing=await db.collection('talentContacts').where('employerUid','==',uid).limit(50).get()
   respond(res,200,{incoming:incoming.docs.map(d=>contactView(d,uid)),outgoing:outgoing.docs.map(d=>contactView(d,uid))});return true
  }
  if(!['POST','PUT'].includes(req.method))throw fail(405,'This operation is not supported.')
  if(!(req.headers['content-type']||'').includes('application/json'))throw fail(415,'Send this request as JSON.')
  const body=await readBody(req)
  if(req.method==='POST'&&path==='/api/talent/assessment'){
   const p=roleAnswers.parse(body),result=gradeRole(p.roleId,p.answers)
   await db.runTransaction(async tx=>{const s=(await tx.get(state)).data()||{};tx.set(state,{...s,roleAssessments:{...(s.roleAssessments||{}),[p.roleId]:result}})})
   respond(res,200,{result,saved:true});return true
  }
  if(req.method==='PUT'&&path==='/api/talent/employer'){
   const p=z.object({company:z.string().trim().min(2).max(120),website:z.string().max(300).refine(s=>{try{return !s||new URL(s).protocol==='https:'}catch{return false}},'Use an HTTPS website URL.'),consent:z.literal(true)}).strict().parse(body)
   await db.runTransaction(async tx=>{const s=(await tx.get(state)).data()||{};tx.set(state,{...s,employer:{company:p.company,website:p.website,verified:false,updatedAt:stamp()}})})
   respond(res,200,{saved:true});return true
  }
  if(req.method==='PUT'&&path==='/api/talent/profile'){
   const p=z.object({visible:z.boolean(),displayName:z.string().trim().min(2).max(80),headline:z.string().max(160),roleIds:z.array(roleId).min(1).max(3),shareAssessment:z.boolean(),consent:z.literal(true)}).strict().parse(body)
   const ref=db.collection('talentCandidates').doc(encodeURIComponent(uid))
   await db.runTransaction(async tx=>{const s=(await tx.get(state)).data()||{};tx.set(ref,publishView(uid,p,s))})
   respond(res,200,{saved:true,visible:p.visible});return true
  }
  if(req.method==='POST'&&path==='/api/talent/contact'){
   const p=z.object({candidateId:z.string().regex(/^[A-Za-z0-9%._-]{1,200}$/),jobTitle:z.string().trim().min(3).max(120),message:z.string().trim().min(10).max(1000)}).strict().parse(body)
   const candidateRef=db.collection('talentCandidates').doc(p.candidateId),contactId=createHash('sha256').update(JSON.stringify([uid,p.candidateId])).digest('hex'),contact=db.collection('talentContacts').doc(contactId)
   await db.runTransaction(async tx=>{
    const s=(await tx.get(state)).data()||{},candidate=(await tx.get(candidateRef)).data(),existing=await tx.get(contact)
    if(s.employer?.verified!==true)throw fail(403,'Employer approval required.')
    if(!candidate?.visible)throw fail(404,'This learner is not available for discovery.')
    if(candidate.learnerUid===uid)throw fail(400,'You cannot request contact with yourself.')
    if(existing.exists)throw fail(409,'A request already exists for this learner. View its status in your contact requests.')
    const times=(s.contactRequestTimes||[]).filter(t=>Date.now()-t<3600000);if(times.length>=5)throw fail(429,'Contact-request limit reached. Try again later.')
    tx.set(contact,{learnerUid:candidate.learnerUid,employerUid:uid,company:s.employer.company,companyWebsite:s.employer.website,companyIdentity:'Verified organisation',jobTitle:p.jobTitle,message:p.message,status:'pending',createdAt:stamp(),approvedEmail:null})
    tx.set(state,{...s,contactRequestTimes:[...times,Date.now()]})
   })
   respond(res,200,{saved:true,note:'In-platform request created. No email or external message was sent.'});return true
  }
  if(req.method==='POST'&&path==='/api/talent/respond'){
   const p=z.object({id:z.string().regex(/^[a-f0-9]{64}$/),decision:z.enum(['accepted','declined']),email:z.string().max(200),consent:z.literal(true)}).strict().parse(body),ref=db.collection('talentContacts').doc(p.id)
   if(p.decision==='accepted'&&!z.email().safeParse(p.email).success)throw fail(400,'Enter the email you explicitly want to share with this requester.')
   await db.runTransaction(async tx=>{const d=(await tx.get(ref)).data();if(!d||d.learnerUid!==uid)throw fail(403,'Only the learner can respond to this request.');tx.update(ref,{status:p.decision,approvedEmail:p.decision==='accepted'?p.email:null,respondedAt:stamp()})})
   respond(res,200,{saved:true,note:p.decision==='accepted'?'Your chosen email is visible only to you and this requester.':'Contact declined. No email is shared.'});return true
  }
  throw fail(404,'Talent API route not found.')
 }catch(e){respond(res,e instanceof z.ZodError?400:e.status||503,{error:e instanceof z.ZodError?'Check the form fields.':e.status?e.message:'Account storage is unavailable. No publication or contact action was completed.'});return true}
}
