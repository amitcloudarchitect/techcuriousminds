import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {courses,films} from '../backend/study.mjs'
const sims=vm.runInNewContext(readFileSync(new URL('../public/cloud-sims.js',import.meta.url),'utf8')+';cloudSims')

test('every simulator starts unsolved, can be solved and has no pointless test',()=>{
 for(const {id} of courses.flatMap(c=>c.sims)){
  const model=sims[id];assert.ok(model,id)
  let states=[{}];for(const [key,,options] of model.controls)states=states.flatMap(s=>options.map((_,i)=>({...s,[key]:i})))
  const start=Object.fromEntries(model.controls.map(([key,,,n])=>[key,n]))
  const solved=t=>t.every(x=>x[1]),results=states.map(s=>model.run(s))
  assert.ok(!solved(model.run(start)),id+' starts solved')
  assert.ok(results.some(solved),id+' cannot be solved')
  results[0].forEach((_,i)=>{assert.ok(results.some(r=>r[i][1]),id+' test '+i+' never passes');assert.ok(results.some(r=>!r[i][1]),id+' test '+i+' never fails')})
  for(const r of results)for(const [question,ok,why] of r){assert.equal(typeof ok,'boolean',id+' '+question);assert.ok(why&&!/undefined|NaN|Infinity/.test(why),id+' '+why)}
 }
})
test('film captions match the script line by line',()=>{
 for(const c of courses)for(const [i,m] of c.modules.entries()){
  if(!m.film)continue
  const vtt=readFileSync(new URL('../public/media/'+m.film+'.vtt',import.meta.url),'utf8').replace(/\r\n/g,'\n')
  const cues=vtt.trim().split('\n\n').slice(1).map(x=>x.split('\n')[1].replaceAll('&amp;','&'))
  assert.deepEqual(cues,films[c.id][i][1].flatMap(s=>s[3].split(/(?<=[.?]) /)),m.film)
 }
})
test('new courses contain every kind of activity',()=>{
 for(const [id,modules,quiz,labs,sims,stories,games] of [['aws',10,5,4,3,4,5],['azure',10,5,4,3,4,5],['multicloud',4,3,2,2,2,3]]){
  const c=courses.find(x=>x.id===id)
  assert.equal(c.modules.length,modules);assert.ok(c.modules.every((m,i)=>m.quiz.length===quiz&&!!m.film===i<4))
  assert.equal(c.labs.length,labs);assert.equal(c.sims.length,sims);assert.equal(c.stories.length,stories);assert.equal(c.games.length,games)
 }
})
test('lessons that learners finished before the rebuild keep their place',()=>{
 // Progress is saved by position. Add new lessons and questions at the end only.
 const first={
  aws:[['Choose a Region and use its zones','Give people and programs temporary access','Set a budget before you build'],['Plan addresses and subnets','Make a subnet public or private','Control traffic with groups and lists'],['Choose how the code runs','Store files in Amazon S3','Keep the database available and recoverable'],['Scale out and replace broken servers','See problems before customers call','Release with code, not with clicks']],
  azure:[['Build a structure you can manage','Assign roles at the right level','Remove passwords and set a budget'],['Plan a virtual network','Read network rules in the right order','Reach services privately'],['Choose how the code runs','Choose how storage is copied','Keep the database available and recoverable'],['Release with deployment slots','See what patients see','Describe the system in code']]}
 const questions={aws:['Customer records must stay','How many addresses','A nightly report','You need three servers'],azure:['A person is Contributor','Rule 100 denies','Which option keeps copies','What should you do with the name']}
 for(const id in first){
  const c=courses.find(x=>x.id===id)
  first[id].forEach((titles,i)=>{assert.deepEqual(c.modules[i].lessons.slice(0,3).map(l=>l.title),titles);assert.ok(c.modules[i].quiz[0][0].startsWith(questions[id][i]))})
  assert.deepEqual(c.sims.slice(0,2).map(s=>s.id),id==='aws'?['aws-network','aws-scaling']:['azure-nsg','azure-access'])
 }
})
test('every slide can be drawn and every lesson teaches with slides and text',()=>{
 const {kinds,html}=vm.runInNewContext(readFileSync(new URL('../public/slides.js',import.meta.url),'utf8')+';({kinds:slideKinds,html:slideHtml})')
 for(const [id,count] of [['foundations',12],['aws',10],['azure',10]]){
 const c=courses.find(x=>x.id===id),titles=c.modules.flatMap(m=>m.lessons.map(l=>l.title))
 assert.equal(c.modules.length,count);assert.equal(new Set(titles).size,titles.length)
 for(const m of c.modules){
  assert.ok(m.lessons.length>=4&&m.quiz.length===5,m.name)
  for(const l of m.lessons){
   assert.ok(l.slides.length>=4&&!l.text.length,l.title)
   assert.equal(l.slides.filter(s=>s.kind==='ask').length,1,l.title+' needs one quick check')
   for(const [i,s] of l.slides.entries()){
    assert.ok(kinds[s.kind],s.kind);assert.ok(s.title&&s.text.length&&s.items.length,s.title)
    if(s.kind==='table')for(const row of s.items)assert.equal(row.split(';').length,s.items[0].split(';').length,s.title+': '+row)
    if(s.kind==='flow')assert.ok(s.items.length>=3&&s.items.length<=5,s.title)
    if(s.kind==='code')assert.ok(!/<(?!\/?(section|small|h3|pre|code|div|p)\b)/.test(html(s,i,1)),s.title+' is not escaped')
    if(s.kind==='ask')assert.equal(new Set(s.items).size,4,s.title)
    assert.ok(!/undefined|\[object/.test(html(s,i,l.slides.length)),s.title)
   }
  }
 }
 }
})
test('links to other websites open in a new tab',()=>{
 for(const f of ['app','aspire','career','experience','legal','navigation','platform','portal','studio']){
  let text;try{text=readFileSync(new URL('../public/'+f+'.js',import.meta.url),'utf8')}catch{continue}
  for(const [tag] of text.matchAll(/<a [^>]*href="(?:https?:|\$\{(?:url|m\.url|cEscape\([^)]*\))\}|'\+cEscape\()[^>]*>/g))assert.ok(/target="_blank"/.test(tag),f+': '+tag)
 }
 assert.match(readFileSync(new URL('../public/app.js',import.meta.url),'utf8'),/link\.target='_blank'/)
})
