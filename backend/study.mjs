import {readFileSync} from 'node:fs'
import {z} from 'zod'
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8').replace(/\r\n/g,'\n')
export const films=JSON.parse(read('./study/films.json'))
const areas={foundations:0,cloud:0,aws:0,azure:0,multicloud:0,data:1,ai:2,api:3,quantum:4,security:5}
// Line markers are described in DELIVERY.md.
export function parseCourse(id){
 const [meta,...lines]=read('./study/'+id+'.md').trim().split('\n')
 const [title,role,level,requires,summary,minutes]=meta.split('|')
 const modules=[],stories=[],games=[],labs=[],sims=[],questions=[],glossary=[]
 let project,step,slide
 for(const line of lines){
  const fields=line.slice(2).split('|'),m=modules.at(-1)
  if(line.startsWith('# ')){
   const [name,source,url]=fields
   modules.push({name,source,url,lessons:[],quiz:[],film:films[id]?.[modules.length]?id+modules.length:null})
  }else if(line.startsWith('## ')){m.lessons.push({title:line.slice(3),text:[]});slide=null}
  else if(line.startsWith('= ')){
   const [kind,title,...items]=fields,lesson=m.lessons.at(-1)
   ;(lesson.slides??=[]).push(slide={kind,title,items,text:[]})
  }
  else if(line.startsWith('* '))m.quiz.push(fields)
  else if(line.startsWith('? '))questions.push(fields)
  else if(line.startsWith('! '))stories.push(fields)
  else if(line.startsWith('~ '))games.push(fields)
  else if(line.startsWith('@ ')){
   const [title,goal,minutes,cost,before]=fields
   labs.push({title,goal,minutes:Number(minutes),cost,before,steps:[]})
  }else if(line.startsWith('+ ')){
   const [title,text,check]=fields
   labs.at(-1).steps.push(step={title,text,check,commands:[]})
  }else if(line.startsWith('% ')){
   const [id,title,brief]=fields
   sims.push({id,title,brief})
  }else if(line.startsWith('$ '))project=fields
  else if(line.startsWith(': '))glossary.push(fields)
  else if(!labs.length&&slide?.kind==='code'&&/^>( |$)/.test(line))slide.items.push(line.slice(2))
  else if(labs.length&&line.startsWith('> '))step.commands.push(line.slice(2))
  else if(line.trim())(slide||m.lessons.at(-1)).text.push(line)
 }
 return {id,area:areas[id],title,role,level,requires,summary,minutes:Number(minutes)||(id==='cloud'?90:25),modules,stories,games,labs,sims,questions,project,glossary,version:1,checked:'2026-12-29'}
}
export const courses=Object.keys(areas).map(parseCourse)
export const mediaFiles=new Set(courses.flatMap(c=>c.modules.filter(m=>m.film).flatMap(m=>['webm','png','vtt'].map(ext=>m.film+'.'+ext))))
export const directory=courses.map(({modules,questions,stories,games,labs,sims,project,glossary,...meta})=>({...meta,modules:modules.map(m=>({...m,quiz:m.quiz.length,lessons:m.lessons.map(l=>l.title)})),stories:stories.map(s=>s[0]),games:games.map(g=>g[0]),labs:labs.map(l=>l.title),sims:sims.map(s=>s.title),project:project[0],count:questions.length,slides:modules.flatMap(m=>m.lessons).reduce((n,l)=>n+(l.slides?.length||0),0)}))
export function validKeys(c){
 const list=(items,name)=>items.map((_,i)=>name+'-'+i)
 return [...c.modules.flatMap((m,i)=>m.lessons.map((_,j)=>'read-'+i+'-'+j).concat(m.film?['watch-'+i]:[],m.quiz.length?['quiz-'+i]:[])),...list(c.labs,'lab'),...list(c.sims,'sim'),...list(c.games,'game'),...list(c.stories,'case'),'project','final']
}
export const record=z.object({key:z.string(),note:z.string().max(3000).optional(),marked:z.boolean().optional(),done:z.boolean().optional(),slide:z.number().int().min(0).max(19).optional(),steps:z.array(z.number().int().min(0).max(19)).max(20).optional(),answers:z.array(z.number().int().min(0).max(3)).max(60).optional()}).strict()
// Each question lists the correct option first. This decides where learners see it.
const place=(i,size)=>(i*17+Math.floor(i/3))%size
const show=([q,...rest],i)=>{
 const options=rest.slice(0,-1),n=options.length,at=place(i,n)
 return [q,...options.map((_,k)=>options[(k-at+n)%n])]
}
export function questionsFor(c,key){return key==='final'?c.questions:key.startsWith('quiz-')?c.modules[key.slice(5)]?.quiz||[]:[]}
export function update(c,input,old={}){
 const {key,answers,...changes}=record.parse(input)
 const bad=()=>Object.assign(Error('Invalid study activity'),{status:400})
 if(!validKeys(c).includes(key))throw bad()
 const questions=questionsFor(c,key)
 if(answers&&(!questions.length||answers.length!==questions.length))throw bad()
 if(changes.steps){
  const lab=key.startsWith('lab-')&&c.labs[key.slice(4)]
  if(!lab||changes.steps.some(n=>n>=lab.steps.length))throw bad()
  changes.steps=[...new Set(changes.steps)].sort((a,b)=>a-b)
  changes.done=changes.steps.length===lab.steps.length
 }
 if(changes.slide!==undefined){
  const [,i,j]=key.split('-')
  if(!key.startsWith('read-')||changes.slide>=(c.modules[i].lessons[j].slides?.length||0))throw bad()
 }
 const item={...old,...changes}
 if(answers){
  item.result=answers.map((v,i)=>v===place(i,questions[i].length-2))
  item.attempts=(old.attempts||0)+1
  item.best=Math.max(old.best||0,item.result.filter(Boolean).length)
 }
 if(questions.length)item.done=!!item.result
 return item
}
export function content(c){
 return {...c,films:films[c.id]||[],questions:c.questions.map(show),modules:c.modules.map(m=>({...m,quiz:m.quiz.map(show)}))}
}
