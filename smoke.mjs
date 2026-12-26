import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const localStorage={}
function load(){
 const nodes={}
 const document={querySelectorAll:()=>[],querySelector:q=>nodes[q]??={close(){},showModal(){},focus(){},value:''}}
 const context=vm.createContext({document,localStorage,location:{hash:''},window:{scrollTo(){}}})
 for(const file of ['topics','app'])vm.runInContext(readFileSync('public/'+file+'.js','utf8'),context)
 return {nodes,run:s=>vm.runInContext(s,context)}
}
const {nodes,run}=load()
assert.equal(nodes.main.innerHTML.match(/<article/g).length,6)
run("search();$('input').value='cloud architect';$('input').oninput()")
assert.match(nodes['#results'].innerHTML,/topic\/0/)
run("bookmark(0,{classList:{toggle(){}},setAttribute(){}})")
for(let i=0;i<6;i++){
 for(let j=0;j<5;j++)run("location.hash='#topic/"+i+"/"+j+"'; render()")
 run('answer('+i+',topics['+i+'][8])')
 assert.match(nodes['#feedback'].innerHTML,/Correct/)
}
run("location.hash='#topic/0/1';render();$('input').value='4';$('input').oninput();game(0);check(0,0);check(1,0);check(2,0)")
const reload=load()
for(const page of ['career','paths','practice','saved','progress'])reload.run("location.hash='#"+page+"';render()")
assert.match(reload.nodes.main.innerHTML,/6 of 6/)
assert.equal(reload.run("saved.includes(0)&&done.includes('lab')&&done.includes('game')"),true)
console.log('Passed route, challenge, storage and activity logic checks with simulated DOM')
