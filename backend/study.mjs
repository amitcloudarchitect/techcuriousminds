import {readFileSync} from 'node:fs'
import {z} from 'zod'
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8')
export function parseCourse(id,area){
 const [meta,...lines]=read('./study/'+id+'.md').trim().split('\n')
 const [title,role,level,requires,summary]=meta.split('|')
 const modules=[],stories=[],games=[],questions=[],glossary=[]
 let project
 for(const line of lines){
  const fields=line.slice(2).split('|'),m=modules.at(-1)
  if(line.startsWith('# ')){
   const [name,source,url]=fields
   modules.push({name,source,url,lessons:[],film:id==='cloud'?'cloud'+modules.length:null})
  }else if(line.startsWith('## '))m.lessons.push({title:line.slice(3),text:[]})
  else if(line.startsWith('? '))questions.push(fields)
  else if(line.startsWith('! '))stories.push(fields)
  else if(line.startsWith('~ '))games.push(fields)
  else if(line.startsWith('$ '))project=fields
  else if(line.startsWith(': '))glossary.push(fields)
  else if(line.trim())m.lessons.at(-1).text.push(line)
 }
 return {id,area,title,role,level,requires,summary,modules,stories,games,questions,project,glossary,version:1,checked:'2026-12-29'}
}
export const courses=['cloud','data','ai','api','quantum','security'].map(parseCourse)
export const films=JSON.parse(read('./study/films.json'))
export const directory=courses.map(({modules,questions,stories,games,project,glossary,...meta})=>({...meta,modules:modules.map(m=>({...m,lessons:m.lessons.map(l=>l.title)})),stories:stories.map(s=>s[0]),games:games.map(g=>g[0]),project:project[0],count:questions.length}))
export function validKeys(c){
 return [...c.modules.flatMap((m,i)=>m.lessons.map((_,j)=>'read-'+i+'-'+j).concat(m.film?['watch-'+i]:[])),...c.games.map((_,i)=>'game-'+i),...c.stories.map((_,i)=>'case-'+i),'project','final']
}
export const record=z.object({key:z.string(),note:z.string().max(3000).optional(),marked:z.boolean().optional(),done:z.boolean().optional(),answers:z.array(z.number().int().min(0).max(1)).optional()}).strict()
export function update(c,input,old={}){
 const {key,answers,...changes}=record.parse(input)
 if(!validKeys(c).includes(key)||answers&&(key!=='final'||answers.length!==c.questions.length))throw Object.assign(Error('Invalid study activity'),{status:400})
 const item={...old,...changes}
 if(answers){
  item.result=answers.map((v,i)=>v===(i*17+Math.floor(i/3))%2)
  item.attempts=(old.attempts||0)+1
  item.best=Math.max(old.best||0,item.result.filter(Boolean).length)
 }
 if(key==='final')item.done=!!item.result
 return item
}
export function content(c){
 return {...c,films:c.id==='cloud'?films:[],questions:c.questions.map(([q,a,b],i)=>[q,...((i*17+Math.floor(i/3))%2?[b,a]:[a,b])])}
}
