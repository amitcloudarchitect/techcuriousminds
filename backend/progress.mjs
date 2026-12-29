import {z} from 'zod'
import {roles,gradeRole} from './role-assessment.mjs'

const area=z.number().int().min(0).max(5)
const activity=z.union([area,z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/)])
const day=z.number().int().min(0).max(100000)
const input=z.object({
 initial:z.boolean(),
 items:z.object({
  progress:z.object({saved:z.array(area).max(6),done:z.array(activity).max(500)}).strict(),
  platform:z.object({
   profile:z.object({goal:z.string().max(80),experience:z.string().max(80),role:area,time:z.string().max(40),interests:z.array(area).max(6)}).partial().strict(),
   events:z.array(z.string().max(80)).max(200),
   portfolio:z.array(area).max(6)
  }).strict(),
  days:z.array(day).max(1000),
  welcomed:z.boolean(),
  learningArea:area,
  checks:z.record(z.string(),z.object({answers:z.record(z.string(),z.number().int().min(0).max(2)),takenAt:z.string().max(40)}).strict())
 }).partial().strict()
}).strict()
const union=(a=[],b=[])=>[...new Set([...a,...b])]

// The browser uses the same completion rule in activityProgress (public/platform.js).
export function finishedWork(catalog,{progress={},roleAssessments={},workspace={},studies={}}={}){
 const markers=workspace.progress?.done||[],portfolio=workspace.platform?.portfolio||[],result={...progress}
 for(const a of catalog){
  const recorded=a.id.endsWith('.study')?!!studies[a.id.slice(0,-6)]:
   a.type==='assessment'?!!roleAssessments[a.route.split('/')[1]]?.total:
   a.type==='project'?portfolio.includes(a.area):
   a.type==='challenge'&&a.id!=='ai.policy-workshop'?markers.includes(a.area):
   markers.includes(a.id)||(['lab','game'].includes(a.type)&&markers.includes(a.type))
  if(recorded)result[a.id]={...result[a.id],status:'complete'}
 }
 return result
}

// Completed work and active days only grow, so two devices cannot erase each other's records.
// The first upload from a browser also merges lists that can otherwise be edited.
export function mergeWorkspace(old={},body,time=new Date()){
 const {initial,items}=input.parse(body),next={...old}
 if(items.progress)next.progress={
  saved:initial?union(old.progress?.saved,items.progress.saved):items.progress.saved,
  done:union(old.progress?.done,items.progress.done).slice(-1000)
 }
 if(items.platform){
  const before=old.platform||{},now=items.platform
  next.platform=initial?{
   profile:Object.keys(before.profile||{}).length?before.profile:now.profile,
   events:union(before.events,now.events),portfolio:union(before.portfolio,now.portfolio)
  }:now
 }
 if(items.days)next.days=union(old.days,items.days).sort((a,b)=>a-b).slice(-1000)
 if(items.welcomed)next.welcomed=true
 if(items.learningArea!==undefined&&!(initial&&old.learningArea!==undefined))next.learningArea=items.learningArea
 for(const [id,check] of Object.entries(items.checks||{})){
  const stamp=Date.parse(check.takenAt)
  if(!roles.some(r=>r.id===id)||!Number.isFinite(stamp))continue
  const takenAt=new Date(Math.min(stamp,time.getTime())).toISOString()
  if(next.checks?.[id]?.result.takenAt>=takenAt)continue
  try{next.checks={...next.checks,[id]:{answers:check.answers,result:{...gradeRole(id,check.answers),takenAt}}}}catch{} // Skip attempts at retired questions.
 }
 return next
}
