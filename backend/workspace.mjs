import {z} from 'zod'
import {createHash} from 'node:crypto'
import {roles,gradeRole} from './role-assessment.mjs'

const fail=(status,message)=>Object.assign(Error(message),{status})
const specialties={
 career:'Map career goals to a practical sequence of study.',
 learning:'Explain a concept with an analogy and a worked example.',
 practice:'Suggest a small safe exercise with success criteria.',
 skills:'Identify gaps from supplied evidence without assigning a score.',
 interview:'Ask one interview question or give feedback on a proposed answer.',
 profile:'Improve a CV bullet without inventing credentials or results.',
 industry:'Explain role trends. Distinguish general patterns from claims needing current sources.'
}
export async function coach(body,request=fetch){
 const {agent,question}=z.object({agent:z.enum(Object.keys(specialties)),question:z.string().trim().min(3).max(1500)}).strict().parse(body)
 const {GEMINI_API_KEY:key,GEMINI_MODEL:model}=process.env
 if(!key||!model)throw fail(503,'AI replies are unavailable right now. Use the suggested activity instead.')
 const response=await request('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(model)+':generateContent',{
  method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},signal:AbortSignal.timeout(25000),
  body:JSON.stringify({systemInstruction:{parts:[{text:specialties[agent]+' Reply in concise plain text. Do not claim access to accounts, tools or live data. Do not invent links, job outcomes, scores or exam requirements.'}]},contents:[{role:'user',parts:[{text:question}]}],generationConfig:{maxOutputTokens:1200}})
 })
 if(!response.ok)throw fail(503,'Coach unavailable. Please retry.')
 const answer=(await response.json()).candidates?.[0]?.content?.parts?.map(p=>p.text).join('').trim()
 if(!answer)throw fail(503,'No response available. Try a different question.')
 return {answer}
}
export async function league(db,uid,body){
 const week=Math.floor((Date.now()-4*86400000)/604800000)
 const role=roles[week%roles.length],id=createHash('sha256').update(week+':'+uid).digest('hex')
 const board=db.collection('weeklyScores'),entry=board.doc(id)
 if(body){
  const input=z.discriminatedUnion('action',[
   z.object({action:z.literal('withdraw')}).strict(),
   z.object({action:z.literal('join'),consent:z.literal(true),roleId:z.literal(role.id),answers:z.record(z.string(),z.number().int().min(0).max(2))}).strict()
  ]).parse(body)
  if(input.action==='withdraw')await entry.delete()
  else{
   const result=gradeRole(role.id,input.answers)
   await entry.set({week,alias:'Explorer '+id.slice(0,7),correct:result.correct,total:result.total})
  }
 }
 const mine=(await entry.get()).data()||null
 const rows=(await board.where('week','==',week).get()).docs.map(d=>d.data()).sort((a,b)=>b.correct-a.correct).slice(0,20)
 return {role:role.id,mine,rows}
}
