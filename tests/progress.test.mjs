import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {catalog} from '../backend/planning.mjs'
import {finishedWork} from '../backend/progress.mjs'
// The browser scripts are not modules, so load the one shared function from its file.
const source=readFileSync(new URL('../public/platform.js',import.meta.url),'utf8').replace(/\r\n/g,'\n')
const start=source.indexOf('function activityProgress('),end=source.indexOf('\n}\n',start)
const activityProgress=vm.runInNewContext('('+source.slice(start,end+2)+')')
const ids=catalog.map(a=>a.id)
const finished=state=>activityProgress(catalog,ids,state).filter(r=>r.complete).map(r=>r.id).sort()
const course=(id,n,total=4)=>({id,n,core:Array(total).fill({}),count:10,available:true})

test('platform activity and the learner’s own records both count as finished',()=>{
 assert.deepEqual([...finished({markers:['cloud.quiz'],records:{'cloud.theory':{status:'complete'}}})],['cloud.quiz','cloud.theory'])
})
test('an unticked note never undoes recorded work',()=>{
 assert.deepEqual([...finished({markers:['cloud.quiz'],records:{'cloud.quiz':{status:'pending'}}})],['cloud.quiz'])
})
test('a course counts once, when every core part is done',()=>{
 const row=n=>activityProgress(catalog,['cloud.study'],{courses:[course('cloud',n)]})[0]
 assert.equal(row(3).complete,false);assert.equal(row(3).fraction,.75);assert.equal(row(3).detail,'3 of 4 parts done')
 assert.equal(row(4).complete,true);assert.equal(row(4).fraction,1)
 assert.equal(activityProgress(catalog,['cloud.study'],{courses:[course('cloud',0,0)]})[0].complete,false)
})
test('repeated and unknown plan activities do not change the count',()=>{
 assert.equal(activityProgress(catalog,['cloud.quiz','cloud.quiz','retired.item']).length,1)
})
test('the server schedule and the pages agree on what is finished',()=>{
 const check={correct:1,total:3}
 for(const [progress,markers,portfolio,checks,studies] of [
  [{},[],[],{},{}],
  [{'data.theory':{status:'complete'},'cloud.lab':{status:'pending'}},[0,'lab','cloud.quiz','ai.policy-workshop'],[2],{'cloud-engineer':check},{cloud:true,data:false}],
  [{'ai.study':{status:'complete'}},[1,2,3,4,5,'game','quantum.theory'],[0,5],{'security-analyst':check},{ai:false,security:true}]
 ]){
  const server=finishedWork(catalog,{progress,roleAssessments:checks,workspace:{progress:{done:markers},platform:{portfolio}},studies})
  const browser=finished({records:progress,markers,portfolio,checks,courses:Object.entries(studies).map(([id,done])=>course(id,done?4:1))})
  assert.deepEqual(Object.keys(server).filter(id=>server[id].status==='complete').sort(),[...browser])
 }
})
