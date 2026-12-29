import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import {courses} from '../backend/study.mjs'
const code=['shell','aws','azure','console','sim'].map(f=>readFileSync(new URL('../public/lab-'+f+'.js',import.meta.url),'utf8')).join('\n')
const {LabRun,LabShell,LabCloud,labPlans,labResources,labQuery,labPages,labWay,labMenus,labProvider,labSay,labClick,labLook,labForm,labExample,labExampleAny}=vm.runInNewContext(code+';({LabRun,LabShell,LabCloud,labPlans,labResources,labQuery,labPages,labWay,labMenus,labProvider,labSay,labClick,labLook,labForm,labExample,labExampleAny})',{console,cEscape:s=>String(s)})
const labs=courses.flatMap(c=>c.labs.map((lab,i)=>({key:c.id+'-'+i,course:c.id,i,lab})))
const solve=(run,n)=>{
 const p=run.plan[n];let done=[]
 if(p.goals)for(const c of run.commands(n)){assert.ok(!done.length||p.goals,run.key);done.push(...run.type(c))}
 if(p.form)done.push(...run.submit(typeof p.solve==='function'?p.solve(run.x):p.solve))
 if(p.ask)done.push(...run.answer(true))
 return done
}
test('every lab has a simulator with one plan for each step',()=>{
 assert.deepEqual(Object.keys(labPlans).sort(),labs.map(l=>l.key).sort())
 for(const {key,lab} of labs){
  assert.equal(labPlans[key].length,lab.steps.length,key)
  labPlans[key].forEach((p,i)=>{assert.ok(p.goals||p.ask||p.form,key+' '+i);if(lab.steps[i].commands.length)assert.ok(p.goals,key+' '+i);if(p.ask)assert.equal(p.ask.length,5,key+' '+i)})
 }
})
test('the commands of each lab finish every step in order and leave nothing behind',()=>{
 for(const {key,course,i,lab} of labs){
  const run=new LabRun(course,i,lab)
  for(let n=0;n<lab.steps.length;n++){
   assert.equal(run.at,n,key);assert.equal(run.check().length,0,key+' step '+n+' is not done before the learner acts')
   let done=solve(run,n)
   // A group that is deleted in the background needs time.
   if(run.at===n&&/sleep 120/.test(run.plan[n].tip||''))done=[...run.type('sleep 120'),...run.type('az group exists --name $RG')]
   assert.deepEqual([...done],[n],key+' step '+n+' '+[...run.met]+' '+run.lines.slice(-4).map(l=>l.text).join(' / '))
  }
  assert.ok(labResources(run).every(r=>r[1]==='Default network'||r[3]==='terminated'),key+' is clean')
 }
})
test('a learner can open a lab at any step',()=>{
 for(const {key,course,i,lab} of labs)for(let n=1;n<lab.steps.length;n++){
  const run=new LabRun(course,i,lab);run.start(n);let done=solve(run,n)
  if(run.at===n&&/sleep 120/.test(run.plan[n].tip||''))done=[...run.type('sleep 120'),...run.type('az group exists --name $RG')]
  assert.deepEqual([...done],[n],key+' from step '+n+' '+run.lines.slice(-3).map(l=>l.text).join(' / '))
 }
})
test('wrong input does not finish a step, and explains the problem',()=>{
 const bad=[
  ['aws','aws s3 mb s3://My_Bucket',/InvalidBucketName/],['aws','aws s3 mb s3://$NAME',/Invalid argument/],['aws','aws s4 ls',/Invalid choice/],['aws','aws ec2 create-vpc --cidr-block 10.20.0.0/33',/not a valid CIDR/],
  ['aws','aws ec2 create-vpc --cidr-blok 10.20.0.0/16',/Unknown options/],['aws','aws ec2 create-vpc',/arguments are required: --cidr-block/],['aws','aws ec2 delete-vpc --vpc-id vpc-1',/does not exist/],['aws','aws iam create-role --role-name x --assume-role-policy-document "{"',/invalid Json/],
  ['azure','az group create --name x',/required: --location/],['azure','az group create --name x --location moon',/LocationNotAvailable/],['azure','az grop create',/misspelled/],['azure','az storage account create --name Bad-Name --resource-group x',/AccountNameInvalid/],['azure','az vm create --resource-group none --name a --image Ubuntu2404 --generate-ssh-keys',/ResourceGroupNotFound/]]
 for(const [course,command,error] of bad){
  const run=new LabRun(course,0,labs.find(l=>l.key===course+'-0').lab)
  assert.equal(run.type(command).length,0,command)
  assert.ok(run.lines.some(l=>l.kind==='err'&&error.test(l.text)),command+' → '+run.lines.map(l=>l.text));assert.ok(run.lines.some(l=>l.kind==='hint'),command+' has a hint')
 }
 const run=new LabRun('foundations',1,labs.find(l=>l.key==='foundations-1').lab)
 assert.equal(run.submit({device:'x',code:'12'}).length,0);assert.equal(run.form.errors[0][0],'code')
})
test('the simulated cloud follows the real rules',()=>{
 const shell=()=>new LabShell(new LabCloud()),out=(s,c)=>s.run(c).map(l=>l.text).join('\n')
 let s=shell();s.run('V=$(aws ec2 create-vpc --cidr-block 10.0.0.0/16 --query Vpc.VpcId --output text)\naws ec2 create-subnet --vpc-id $V --cidr-block 10.0.1.0/24')
 assert.match(out(s,'aws ec2 create-subnet --vpc-id $V --cidr-block 10.0.1.128/25'),/Conflict/)
 assert.match(out(s,'aws ec2 create-subnet --vpc-id $V --cidr-block 10.9.1.0/24'),/InvalidSubnet\.Range/)
 assert.match(out(s,'aws ec2 delete-vpc --vpc-id $V'),/DependencyViolation/)
 s=shell();s.run('az group create -g g --location westeurope\naz group create --name g --location westeurope\naz network vnet create -g g -n v\naz network nsg create -g g -n n\naz network nsg rule create -g g --nsg-name n -n a --priority 100')
 assert.match(out(s,'az network nsg rule create -g g --nsg-name n -n b --priority 100'),/SecurityRuleConflict/)
 assert.match(out(s,'az network vnet subnet create -g g --vnet-name v -n s --address-prefixes 10.5.0.0/24'),/OutsideVnet/)
 assert.match(out(s,'cat > main.bicep <<EOF\nparam a string = \'x\nEOF\naz bicep build --file main.bicep'),/main\.bicep\(1\).*not terminated/)
 assert.equal(JSON.stringify(labQuery("A[?d=='x'].[n,m.k]",{A:[{d:'x',n:1,m:{k:2}},{d:'y',n:3}]})),'[[1,2]]')
 assert.throws(()=>labQuery('A[',{}),/jmespath/)
})

// Does one click of the console in the same way as the screen does it.
const click=(run,[page,act,item,values])=>{
 if(page==='wait')return [...labClick(run,['sleep '+act]).done,...run.last?labLook(run,run.last):[]]
 const p=labPages[page],where=run.key+' '+page+' '+act;run.last=page
 assert.ok(page==='files'||page==='browser'||labMenus[labProvider(run.key)].includes(page),where+' is in the menu')
 if(!act)return labLook(run,page)
 const x={...run.x,run},a=item===null?p.create[act]:p.actions[act];assert.ok(a,where)
 const i=item===null?null:p.items(x).find(o=>item==='*'||o.name===item||o.name.startsWith(item+' '));assert.ok(item===null||i,where+' finds '+item)
 const fields=a.fields?a.fields(x,i):[],keys=fields.map(f=>f[0].replace('?',''))
 for(const k in values)assert.ok(keys.includes(k),where+' has the field '+k)
 const [v,errors]=labForm(fields,(k,type)=>{
  let w=values?.[k];if(Array.isArray(w))w=w[1](run.x)
  if(type==='check')return !!w
  if(w==='example')return labExample(run,page==='files'?values.name:null)||labExampleAny(run)
  if(type==='select'){const o=fields[keys.indexOf(k)][3].find(o=>o[1]===w);assert.ok(o,where+' offers '+w);return o[0]}
  return w??''
 })
 assert.equal(errors.length,0,where+' '+errors)
 const r=labClick(run,a.run(v,x,i));run.error=r.error
 if(a.show&&!r.error)assert.ok(a.show(r.out,{...run.x,run}),where)
 return [...r.done,...labLook(run,page)]
}
const expected=['foundations-2.4','foundations-3.3','azure-0.2','azure-2.4']
const clickStep=(run,n)=>{let done=[];if(run.plan[n].goals)for(const c of labWay[run.key][n].slice(1)){run.error=null;done.push(...click(run,c));if(run.error)assert.ok(expected.includes(run.key+'.'+n),run.key+'.'+n+' '+run.error.text)}else return solve(run,n);if(run.plan[n].ask)done.push(...run.answer(true));return done}
test('the clicks of each lab finish every step in order and leave nothing behind',()=>{
 for(const {key,course,i,lab} of labs){
  if(!labPlans[key].some(p=>p.goals)){assert.equal(labWay[key],undefined,key);continue}
  const run=new LabRun(course,i,lab)
  for(let n=0;n<lab.steps.length;n++){
   if(run.plan[n].goals)for(const c of labWay[key][n].slice(1))assert.ok(!/undefined/.test(labSay(c)),key+' '+n+' '+labSay(c))
   assert.equal(run.at,n,key);assert.equal(run.check().length,0,key+' step '+n+' is not done before the learner acts')
   assert.deepEqual([...clickStep(run,n)],[n],key+' step '+n+' '+[...run.met])
  }
  assert.ok(labResources(run).every(r=>r[1]==='Default network'||r[3]==='terminated'),key+' is clean')
 }
})
test('a learner can change between console and terminal after every step',()=>{
 for(const first of [0,1])for(const {key,course,i,lab} of labs)if(labWay[key]){
  const run=new LabRun(course,i,lab)
  for(let n=0;n<lab.steps.length;n++){
   let done=(n+first)%2?clickStep(run,n):solve(run,n)
   if(run.at===n&&/sleep 120/.test(run.plan[n].tip||''))done=[...run.type('sleep 120'),...run.type('az group exists --name $RG')]
   assert.deepEqual([...done],[n],key+' step '+n+' '+((n+first)%2?'clicked':'typed')+' '+[...run.met]+' '+run.lines.slice(-3).map(l=>l.text).join(' / '))
  }
 }
})
