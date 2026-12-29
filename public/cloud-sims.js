// Teaching simulators for the cloud courses. Nothing here connects to AWS or Azure.
// Each run() returns tests as [question, passed, explanation]. All tests must pass to finish.
const cloudSims={
 'aws-network':{
  note:'A simplified model of routes and security groups. Addresses, ports and AWS costs are not calculated.',
  controls:[
   ['web','Default route of the web subnet',['No route','Internet gateway','NAT gateway'],0],
   ['app','Default route of the application subnet',['No route','Internet gateway','NAT gateway'],1],
   ['appFrom','Application accepts port 8080 from',['Anywhere','The whole VPC','The load balancer group'],0],
   ['dbFrom','Database accepts port 5432 from',['Anywhere','The whole VPC','The application group'],1],
   ['reply','Network ACL of the web subnet, outbound',['Port 443 only','Reply ports and port 8080'],0]],
  run:s=>[
   ['Can customers open the shop?',s.web===1&&s.reply===1,s.web!==1?'The web subnet has no route to an internet gateway.':s.reply!==1?'The request arrives, but the network ACL blocks the reply. It does not remember requests.':'Requests arrive and replies can leave.'],
   ['Can the application download updates?',s.app===1||s.app===2&&s.web===1,s.app===0?'The application has no way out to the internet.':s.app===2&&s.web!==1?'The NAT gateway sits in the web subnet, and that subnet has no route to an internet gateway.':s.app===1?'It can go out if it has a public address. That also opens a way in. See the next test.':'The NAT gateway lets connections start from the inside.'],
   ['Is the application closed to the internet?',s.app!==1,s.app===1?'A subnet with a route to an internet gateway is public. Move the application behind a NAT gateway.':'No route leads in from the internet.'],
   ['Is a report server in the VPC kept away from the application?',s.appFrom===2,s.appFrom===2?'Only members of the load balancer group can connect.':'The rule also accepts other servers in the VPC.'],
   ['Can only the application reach the database?',s.dbFrom===2,s.dbFrom===2?'The rule names the application group.':'Other servers in the VPC can connect to the database as well.']]
 },
 'aws-scaling':{
  note:'The shop receives 300 requests per second. One server handles 100. New servers need several minutes to start, so they do not help at once.',
  controls:[
   ['zones','Availability Zones',['1','2','3'],0],
   ['servers','Servers that always run',['2','3','4','5','6','8'],1],
   ['health','Health check of the Auto Scaling group',['EC2 only','EC2 and load balancer'],0]],
  run:s=>{
   const zones=s.zones+1,servers=[2,3,4,5,6,8][s.servers],lost=Math.ceil(servers/zones),left=servers-lost
   return [
    ['Is there enough capacity on a normal day?',servers>=3,servers+' servers handle '+servers*100+' of 300 requests per second.'],
    ['Does the shop survive the loss of one zone?',left>=3,zones===1?'All servers are in one zone, so none are left.':'The fullest zone holds '+lost+'. After the loss, '+left+' servers handle '+left*100+' requests per second.'],
    ['Is a server replaced when its program crashes?',s.health===1,s.health===1?'The load balancer check fails, and the group starts a new server.':'The machine still runs, so the EC2 check sees no problem.'],
    ['Do you pay for no more than 5 servers?',servers<=5,'You pay for '+servers+' servers all the time.']]
  }
 },
 'azure-nsg':{
  note:'A simplified model of incoming rules on the application subnet. The default rules of Azure are always active.',
  controls:[
   ['allow','Priority of “allow port 8080”',['100','200','400'],2],
   ['from','“Allow port 8080” accepts',['Web servers','The whole virtual network','The internet'],1],
   ['deny','“Deny the virtual network”',['No such rule','Priority 300'],1],
   ['admin','Administrators connect by',['Port 22 open to the internet','Azure Bastion with a rule at priority 150','No access'],0]],
  run:s=>{
   const allow=[100,200,400][s.allow],deny=s.deny?300:Infinity,web=s.from<2&&allow<deny||deny===Infinity,other=deny===Infinity||s.from===1&&allow<deny
   return [
    ['Can web servers reach the application?',web,web?(deny===Infinity?'Yes. Without your deny rule, a default rule allows the whole network.':'Rule '+allow+' matches before rule 300.'):s.from===2?'The allow rule covers addresses on the internet, not web servers in the network.':'Rule 300 matches first and blocks them. Rule '+allow+' is never read.'],
    ['Are other servers in the network blocked?',!other,other?(deny===Infinity?'Default rule 65000 allows all traffic inside the network.':'Your allow rule accepts the whole network.'):'They do not match the allow rule, so the deny rule stops them.'],
    ['Is port 8080 closed to the internet?',s.from!==2,s.from===2?'The rule opens the application to everyone.':'No allow rule covers the internet, so default rule 65500 denies it.'],
    ['Can administrators connect safely?',s.admin===1,['Anyone on the internet can try to sign in on port 22.','Bastion connects through the browser, and the server needs no public address.','Nobody can repair the server.'][s.admin]]]
  }
 },
 'azure-access':{
  note:'A simplified model of role assignments. The application must read files in the container “letters”. Payroll files are in another container of the same account.',
  controls:[
   ['identity','How the application signs in',['Password of a user','Secret stored in the settings','Managed identity'],1],
   ['role','Role',['Contributor','Storage Blob Data Contributor','Storage Blob Data Reader'],0],
   ['scope','Scope',['Subscription','Storage account','Container “letters”'],0]],
  run:s=>[
   ['Can it read letters with its own identity?',s.role!==0,s.role===0?'Contributor manages the account. Reading files with an identity needs a data role.':'The data role allows reading in the chosen scope.'],
   ['Is it unable to change or delete letters?',s.role===2,s.role===2?'The reader role has no write action.':s.role===1?'This role can also write and delete files.':'Contributor can list the account keys if key access is on, and a key can change everything.'],
   ['Is it unable to read payroll files?',s.role!==0&&s.scope===2,s.scope===2?(s.role===0?'Contributor is still too broad for an application.':'The role applies to one container only.'):'The role flows down from this scope to every container below it.'],
   ['Is there no password that can leak?',s.identity===2,s.identity===2?'Azure manages the credentials.':'Someone has to protect and replace this secret.']]
 },
 recovery:{
  note:'Times and costs are example values for learning. They are not prices or promises of AWS or Azure. Targets: offline for at most 60 minutes, loss of at most 10 minutes of data, budget of 40 points.',
  controls:[
   ['plan','Strategy for the loss of a region',['Backup and restore','Pilot light','Warm standby','Active-active'],0],
   ['copy','Data is copied to the second region',['Every night','Every hour','Continuously'],0],
   ['test','Recovery test',['Never','Every quarter with a clock'],0]],
  run:s=>{
   const time=[480,45,15,1][s.plan],loss=[1440,60,1][s.copy],cost=[8,22,45,100][s.plan]+[1,3,8][s.copy]+s.test*3
   return [
    ['Is the shop back within 60 minutes?',time<=60,'This strategy needs about '+(time>=60?time/60+' hours':time+' minute'+(time===1?'':'s'))+' in our example.'],
    ['Do you lose 10 minutes of data or less?',loss<=10,['Up to a full day of orders is lost.','Up to an hour of orders is lost.','About one minute of orders is lost.'][s.copy]],
    ['Is the cost within 40 points?',cost<=40,'The design costs '+cost+' points.'],
    ['Do you know that the plan works?',s.test===1,s.test?'You have measured the time and fixed what was missing.':'Without a test, the recovery time is a guess.']]
  }
 },
 cost:{
  note:'Example prices for learning: one server costs 1 point per hour, or 0.65 with a commitment. A commitment is paid all the time, also when the server is off. The shop needs 4 servers always and 10 during 176 busy hours of a 730-hour month. The test system has 2 servers.',
  controls:[
   ['scale','Servers of the shop',['Always 4','Always 10','4, and 10 in busy hours'],1],
   ['commit','Servers with a commitment',['0','4','10'],2],
   ['test','Test system',['Always on','On in busy hours only'],0]],
  run:s=>{
   const base=s.scale===1?10:4,extra=s.scale===2?6*176:0,commit=[0,4,10][s.commit]
   const covered=commit===10&&s.scale===2?4*730+6*176:Math.min(base,commit)*730
   const total=Math.round(commit*730*.65+(base*730+extra-covered)+(s.test?352:1460))
   return [
    ['Is there enough capacity in busy hours?',s.scale!==0,s.scale===0?'You need 10 servers, but only 4 run.':'Ten servers run when customers need them.'],
    ['Is every committed server in use all the time?',commit<=base,commit<=base?(commit?'The commitment covers only servers that always run.':'There is no commitment, so nothing is wasted. You also get no discount.'):'You pay for '+(commit-base)+' committed servers while they are off.'],
    ['Is the month below 3,500 points?',total<3500,'The month costs '+total.toLocaleString('en')+' points.']]
  }
 }
}
function renderSim(host,sim,finished,onDone){
 const model=cloudSims[sim.id]
 if(!model){host.textContent='This simulator is not available. Refresh the page and try again.';return}
 const state=Object.fromEntries(model.controls.map(([key,,,start])=>[key,start]))
 let sent=finished
 host.innerHTML=`<p>${sim.brief}</p><div class="sim-controls">${model.controls.map(([key,label,options])=>`<label>${label}<select data-key="${key}">${options.map((o,i)=>`<option value="${i}" ${i===state[key]?'selected':''}>${o}</option>`).join('')}</select></label>`).join('')}</div>
 <h3>Results</h3><ul class="sim-tests"></ul><p class="sim-summary" role="status"></p><button type="button" class="sim-reset">Start again</button><p><small>${model.note}</small></p>`
 const draw=()=>{
  const tests=model.run(state),passed=tests.filter(t=>t[1]).length
  host.querySelector('.sim-tests').innerHTML=tests.map(([question,ok,why])=>`<li class="${ok?'pass':'fail'}"><strong>${ok?'✓ Yes':'✗ No'} · ${question}</strong><span>${why}</span></li>`).join('')
  host.querySelector('.sim-summary').textContent=passed===tests.length?'All '+tests.length+' tests pass. In your notes, explain which setting mattered most.':passed+' of '+tests.length+' tests pass. Change a setting and look at the reason.'
  if(passed===tests.length&&!sent){sent=true;onDone()}
 }
 host.querySelectorAll('select').forEach(select=>select.onchange=()=>{state[select.dataset.key]=Number(select.value);draw()})
 host.querySelector('.sim-reset').onclick=()=>renderSim(host,sim,sent,onDone)
 draw()
}
