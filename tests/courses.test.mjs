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
 for(const id of ['aws','azure','multicloud']){
  const c=courses.find(x=>x.id===id)
  assert.equal(c.modules.length,4);assert.ok(c.modules.every(m=>m.quiz.length===3&&m.film))
  assert.equal(c.labs.length,2);assert.equal(c.sims.length,2);assert.equal(c.stories.length,2);assert.equal(c.games.length,3)
 }
})
