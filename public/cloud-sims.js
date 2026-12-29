// Teaching simulators for the cloud courses. Nothing here connects to AWS or Azure.
// Each run() returns tests as [question, passed, explanation]. All tests must pass to finish.
const cloudSims={
 'cf-service':{
  note:'The hours are rough examples for learning. Real work depends on the system and the team.',
  controls:[
   ['web','The web shop runs on',['Virtual machines','Managed web platform','Email software from a provider (SaaS)'],0],
   ['db','The database runs on',['A virtual machine, installed by the team','A managed database service'],0],
   ['photo','Small photo copies are made by',['A server that is always on','A function that starts on upload'],0],
   ['label','The old label printer program needs its own Windows driver. It runs on',['Managed web platform','A virtual machine','A function'],0]],
  run:s=>{
   const hours=[6,1,0][s.web]+[6,1][s.db]+[3,0][s.photo]+[1,3,0][s.label]
   return [
    ['Can the team run its own shop code?',s.web!==2,s.web===2?'SaaS is a finished product. You cannot put your own shop into it.':'Your own code can run here.'],
    ['Does the label printer program work?',s.label===1,s.label===1?'You control the operating system, so you can install the driver.':'You cannot install a Windows driver here. This program needs a virtual machine.'],
    ['Do you pay nothing for photos when nobody uploads one?',s.photo===1,s.photo===1?'The function runs only when a photo arrives.':'The server costs money all night, even without a single photo.'],
    ['Is the care of the servers possible in 10 hours per month?',hours<=10,'The parts need about '+hours+' hours per month.']]
  }
 },
 'cf-address':{
  note:'The model counts addresses only. AWS and Azure each keep 5 addresses in every subnet. On Azure, one subnet can cover all zones, so you could use fewer subnets there.',
  controls:[
   ['net','Range of the whole network',['10.0.0.0/16','10.20.0.0/22','10.20.0.0/16'],0],
   ['sub','Size of each subnet',['/26','/24','/18'],0],
   ['zones','Zones',['1','2','3'],0]],
  run:s=>{
   const prefix=[26,24,18][s.sub],size=2**(32-prefix),count=(s.zones+1)*3,total=s.net===1?1024:65536,used=count*size,n=x=>x.toLocaleString('en')
   return [
    ['Can the network be connected to the office later?',s.net!==0,s.net===0?'The office uses the same range. A packet could not know which side is meant.':'The range is different from the range of the office.'],
    ['Does each subnet have room for 200 servers?',size-5>=200,'A /'+prefix+' has '+n(size)+' addresses, and '+n(size-5)+' of them are free for you.'],
    ['Do all subnets fit, with half of the network left for growth?',used<=total/2,'You need '+count+' subnets with '+n(used)+' addresses. The network has '+n(total)+'.'],
    ['Does the shop survive the loss of one zone?',s.zones>0,s.zones?'The subnets are spread over '+(s.zones+1)+' zones.':'Everything is in one zone.']]
  }
 },
 'cf-access':{
  note:'A simplified model. A real check also covers updates, backups, records and alerts.',
  controls:[
   ['admin','Remote control of the servers',['Port 22 is open to everyone','Port 22 is open to the office only','Session service, no open port'],0],
   ['mfa','People sign in with',['Password only','Password and second factor'],0],
   ['secret','The application opens the storage with',['A key in the code','A role or managed identity'],0],
   ['rights','The application may',['Do everything in the account','Read and write orders','Only read orders'],0],
   ['db','The database accepts connections from',['Everyone','All servers in the network','The application only'],0]],
  run:s=>[
   ['Are strangers kept away from remote control?',s.admin!==0,s.admin===0?'Programs on the internet will try passwords all day.':'There is no open port for strangers.'],
   ['Can an administrator help from home at night?',s.admin!==1,s.admin===1?'Port 22 is open to the office only, and the administrator is at home.':s.admin===0?'Yes, but strangers can try as well. See the first test.':'The session service checks the person, not the place.'],
   ['Is a stolen password useless on its own?',s.mfa===1,s.mfa===1?'The thief does not have the second factor.':'The password alone opens the account.'],
   ['Is it harmless for the storage if the code becomes public?',s.secret===1,s.secret===1?'The code contains no secret.':'Anyone who reads the code can use the key.'],
   ['Can customers place orders?',s.rights!==2,s.rights===2?'The application cannot save an order. You removed too much.':'The application can save orders.'],
   ['Is the damage small if the application is attacked?',s.rights!==0&&s.db===2,s.rights===0?'The attacker could delete the whole account.':s.db!==2?'Other systems can also reach the database, so an attacker has more ways in.':'The attacker reaches only what the application needs.']]
 },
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
 'aws-queue':{
  note:'A simplified model. The function needs up to 40 seconds for a group of 10 order emails. A standard queue delivers each message at least once.',
  controls:[
   ['hidden','Visibility timeout of the queue',['30 seconds','4 minutes','12 hours'],0],
   ['batch','When 1 of 10 messages fails, the function',['Reports the whole group as failed','Reports only the failed message','Reports success for all'],0],
   ['twice','Before it sends an email, the function',['Sends without a check','Checks for an earlier email'],0],
   ['dead','A message that fails 3 times',['Is tried until it expires','Moves to a second queue','Second queue with an alarm'],0]],
  run:s=>[
   ['Can the function finish before the message appears again?',s.hidden>0,s.hidden?'The message stays hidden for longer than the 40 seconds of work.':'After 30 seconds the message is visible again, although the function is still working.'],
   ['Is a message tried again soon after a crash?',s.hidden<2,s.hidden===2?'After a crash, the message stays hidden for up to 12 hours. The customer waits.':'The message comes back after a short time.'],
   ['Do nine good emails stay finished when one fails?',s.batch!==0,s.batch===0?'All ten messages come back to the queue because of one bad address.':'The good messages are deleted from the queue.'],
   ['Is a failed email tried again?',s.batch!==2,s.batch===2?'The queue deletes the message, so the failed email is lost.':'The failed message returns to the queue.'],
   ['Does a customer get only one email if a message arrives twice?',s.twice===1,s.twice===1?'The function finds the order number and skips the second email.':'Each delivery sends an email. A standard queue can deliver twice, even with good settings.'],
   ['Does a person hear about a message that never works?',s.dead===2,['It is tried again and again, and then it disappears without a word.','It waits in the second queue, but nobody knows.','The alarm rings at the first message.'][s.dead]]]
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
 'azure-release':{
  note:'A simplified model of a release with App Service deployment slots. Version 2 needs a new column in the database.',
  controls:[
   ['way','How version 2 goes live',['Directly over production','Staging slot, then swap'],0],
   ['db','The name of the test database is',['A normal setting of the slot','Marked as a slot setting'],0],
   ['column','The change of the database',['Add new, delete old column','Only add the new column'],0],
   ['old','After the release, version 1',['Is deleted at once','Stays ready in the slot'],0],
   ['watch','After the release you look at',['The processor of the server','Bookings and errors'],0]],
  run:s=>[
   ['Is the page available during the release?',s.way===1,s.way===1?'Azure warms up the new version before the change.':'The application restarts, and patients see errors for a moment.'],
   ['Do patients see only real data?',s.way===0||s.db===1,s.way===0?'No slot is used, so no test setting can move. The first test shows the price of this.':s.db===1?'The test database stays with the staging slot.':'The setting moves with the swap. Patients see names from the test system.'],
   ['Can version 1 still work with the database?',s.column===1,s.column===1?'Version 1 ignores the new column.':'Version 1 looks for the column that you deleted.'],
   ['Can you go back in two minutes?',s.way===1&&s.old===1&&s.column===1,s.way===0?'You have to find and copy the old version again.':s.old===0?'Version 1 is gone, so you cannot swap back.':s.column===0?'You can swap, but version 1 fails without the old column.':'A second swap brings back version 1.'],
   ['Do you notice when patients cannot book?',s.watch===1,s.watch===1?'The number that matters to patients is on the screen.':'A calm processor can also mean that nobody is able to book.']]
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
