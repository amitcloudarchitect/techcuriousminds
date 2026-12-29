// Practice simulator for the labs: what each step must achieve, and the screen that shows it.
// A goal is [text, test, hint]. A step can also have a question (ask), a form, extra commands for tests (solve) and a tip.
const labSome=(o,f)=>Object.values(o).some(f)
const labOwnVpc=x=>Object.values(x.r.vpc).find(v=>!v.isDefault)
const labQueues=x=>Object.values(x.r.queue)
const labFirst=(z,type)=>z.items.find(i=>i.type===type)
const labGone=what=>[['Your practice '+what+' and everything in it are gone',x=>!Object.keys(x.z.groups).length,'Delete the group with az group delete, --name and --yes. With --no-wait it needs about two minutes: type sleep 120.'],['Azure confirms that the group no longer exists',x=>x.ran(/^az group exists/).some(e=>e.out.trim()==='false')||x.ran(/^az group list/).some(e=>e.out.trim()==='[]'),'Ask with az group exists --name and the name of the group.']]
const labWeb=x=>x.z.decide(labFirst(x.z,labNsg)||{rules:[]},{asg:'web-servers'},8080)
const labOther=x=>x.z.decide(labFirst(x.z,labNsg)||{rules:[]},{},8080)
const labApp=x=>labFirst(x.z,'Microsoft.App/containerApps')
const labShare=(x,a,b)=>{const p=labApp(x);return !!p&&p.revisions.length>1&&x.z.weight(p,p.revisions[0])===a&&x.z.weight(p,p.revisions[1])===b}
const labEmpty=v=>v===undefined||v===''||v===false
const labNeed=(v,keys)=>keys.filter(k=>labEmpty(v[k])).map(k=>[k,'Fill in this field.'])
const labMoney=n=>'$'+n.toFixed(2)
const labPrices={
 aws:{server:{'m7i.large · 2 processors · 8 GB':74,'c7i.large · 2 processors · 4 GB':65,'m7i.xlarge · 4 processors · 16 GB':147},db:{'RDS PostgreSQL · one zone':68,'RDS PostgreSQL · standby in another zone':136},disk:.23,files:.024,out:.09},
 azure:{server:{'Standard_D2s_v5 · 2 processors · 8 GB':84,'Standard_F2s_v2 · 2 processors · 4 GB':71,'Standard_D4s_v5 · 4 processors · 16 GB':168},db:{'Azure Database for PostgreSQL · one zone':73,'Azure Database for PostgreSQL · standby in another zone':146},disk:.24,files:.021,out:.087}
}
const labBill=(cloud,v)=>{const p=labPrices[cloud];return [['Two web servers',2*p.server[v.server]],['Database',p.db[v.db]],['Database storage',v.disk*p.disk*2],['Files',v.files*p.files],['Data sent to customers',v.out*p.out]]}
const labBillTable=(cloud,v)=>{const b=labBill(cloud,v);return '<table class="ls-table"><tbody>'+b.map(([n,c])=>'<tr><td>'+n+'</td><td>'+labMoney(c)+'</td></tr>').join('')+'<tr><th>Month</th><th>'+labMoney(b.reduce((s,x)=>s+x[1],0))+'</th></tr></tbody></table><small>Practice prices. Look up real prices in the official calculator.</small>'}
const labPriceStep=(cloud,name)=>({form:[['server','Server type for the two web servers','select',Object.keys(labPrices[cloud].server)],['db','Database','select',Object.keys(labPrices[cloud].db)],['disk','Database storage in GB','number'],['files','Files in GB','number'],['out','Data sent to customers in GB each month','number']],
 check:v=>[...(/· 2 processors · 8 GB/.test(v.server)?[]:[['server','Your list asks for 2 processors and 8 GB of memory.']]),...(/standby/.test(v.db)?[]:[['db','Your list asks for a standby in another zone.']]),...[['disk',100],['files',200],['out',300]].filter(([k,n])=>Number(v[k])!==n).map(([k])=>[k,'Compare this number with your list.'])],
 result:v=>'<p>'+name+' for one month:</p>'+labBillTable(cloud,v),
 solve:{server:Object.keys(labPrices[cloud].server)[0],db:Object.keys(labPrices[cloud].db)[1],disk:'100',files:'200',out:'300'}})
const labPlans={
 'foundations-0':[
  {solve:['nslookup example.com'],goals:[['DNS answered with an address for example.com',x=>x.ran(/^nslookup (www\.)?example\.com/).length,'Type nslookup, a space and the name.']]},
  {solve:['curl -I https://example.com'],goals:[['The web server answered with the code 200',x=>x.ran(/^curl(\.exe)? .*(-I|--head)/).some(e=>/ 200/.test(e.out)),'The letter in -I is a capital i. It asks only for the header.']]},
  {solve:['curl -I https://example.com/no-such-page'],goals:[['The server answered with a code that starts with 4',x=>x.ran(/^curl/).some(e=>/\b404\b/.test(e.out)),'Add a page name that does not exist to the address.']]},
  {panel:'<div class="ls-card"><strong>🔒 Certificate</strong><dl><dt>Issued to</dt><dd>example.com, *.example.com</dd><dt>Issued by</dt><dd>Practice Trust CA</dd><dt>Valid from</dt><dd>1 December 2026</dd><dt>Valid until</dt><dd>1 March 2027</dd></dl></div>',
   ask:['What happens on 2 March 2027 if nobody renews this certificate?','Browsers show a warning, because the certificate is no longer valid','Nothing, because the name is still correct','DNS stops giving the address','The end date has passed, so browsers warn the visitor. Most teams renew certificates automatically.']},
  {panel:'<table class="ls-table"><thead><tr><th>Name</th><th>Status</th><th>Size</th><th>DNS</th><th>Connect</th><th>Wait</th><th>Download</th></tr></thead><tbody><tr><td>example.com</td><td>200</td><td>1.3 kB</td><td>12 ms</td><td>38 ms</td><td>141 ms</td><td>2 ms</td></tr><tr><td>favicon.ico</td><td>404</td><td>1.3 kB</td><td>0 ms</td><td>0 ms</td><td>96 ms</td><td>1 ms</td></tr></tbody></table>',
   ask:['How long did the browser wait for the server when it asked for the page?','141 ms','2 ms','38 ms','“Wait” is the time in which the server prepares the answer. Here it is the largest part.']},
  {ask:['Which text describes the way of a request correctly?','DNS gives the IP address. The browser connects to port 443, checks the certificate, asks for the page and gets a status code.','The browser checks the certificate, then DNS gives the status code, and port 443 sends the IP address.','The browser gets a status code from DNS and then looks for the certificate on port 80.','Name, address, connection, certificate, request, status code: this order helps you to find any fault.']}],
 'foundations-1':[
  {intro:'Practice sign-in for the first user. Never use a real password here.',panel:x=>'<div class="ls-card"><strong>📱 Practice authenticator app</strong><p class="ls-code">'+x.code.slice(0,3)+' '+x.code.slice(3)+'</p></div>',form:[['device','Name of the device','text'],['code','Code from the authenticator app','text']],
   check:(v,x)=>[...labNeed(v,['device']),...(v.code.replace(/\s/g,'')===x.code?[]:[['code','This is not the code that the app shows now.']])],result:v=>'<p>The device is registered. At the next sign-in, the system asks for the second factor.</p>',solve:x=>({device:'my-phone',code:x.code})},
  {form:[['name','Name for daily work','text'],['mfa','This person also uses a second factor','check'],['rights','Rights','select',['The same sign-in as the first user','A separate person with the rights for daily work','No second person, to keep it simple']]],
   check:v=>[...(v.name&&!/root/i.test(v.name)?[]:[['name','Choose a name that is not the root user.']]),...(v.mfa?[]:[['mfa','Daily access also needs a second factor.']]),...(/separate/.test(v.rights)?[]:[['rights','The first user can do everything. Keep it for emergencies.']])],result:v=>'<p>The person is ready. Keep the first user for emergencies only.</p>',solve:{name:'learner',mfa:true,rights:'A separate person with the rights for daily work'}},
  {form:[['amount','Budget for one month in dollars','number'],['first','First alert at percent','number'],['second','Second alert at percent','number'],['email','Email address for the alerts (use an invented one here)','email']],
   check:v=>[...(v.amount>0&&v.amount<=50?[]:[['amount','For practice, choose a small amount from 1 to 50.']]),...(Number(v.first)===50?[]:[['first','The lab asks for 50.']]),...(Number(v.second)===100?[]:[['second','The lab asks for 100.']]),...(/^\S+@\S+\.\S+$/.test(v.email)?[]:[['email','Write an address such as me@example.com.']])],
   result:v=>'<div class="ls-card"><strong>Practice test</strong><p>Imagine the costs reach '+labMoney(v.amount*1.2)+'. You got two messages. The resources still run, because a budget sends messages and stops nothing.</p></div>',solve:{amount:'10',first:'50',second:'100',email:'me@example.com'}},
  {form:[['region','Your region for practice','select',['Europe (Frankfurt)','Europe (Ireland)','West Europe','Germany West Central','US East','India (Mumbai)','Southeast Asia']],['why','Main reason','select',['It is the first one in the list','It is near my users and fits the rules for the data','A friend uses it']]],check:v=>[...labNeed(v,['region']),...(/near/.test(v.why)?[]:[['why','Use the questions from the lesson: law, distance, services, price.']])],result:v=>'<p>Remember this region. Resources in another region are easy to forget.</p>',solve:{region:'West Europe',why:'It is near my users and fits the rules for the data'}},
  {panel:'<table class="ls-table"><thead><tr><th>Service</th><th>This month</th></tr></thead><tbody><tr><td>Virtual machines</td><td>$3.10</td></tr><tr><td>Public addresses</td><td>$3.72</td></tr><tr><td>Storage</td><td>$0.21</td></tr><tr><th>Total</th><th>$7.03</th></tr></tbody></table><small>Example figures</small>',
   ask:['Which service cost the most, and what do you check first?','Public addresses. I look for addresses that nobody uses any more.','Storage. I delete all files.','Virtual machines. I close the account.','Sort by cost and begin with the largest line. A forgotten address costs money every hour.']},
  {form:[['azure','Clean-up on Azure','select',['Close the browser','Delete the resource group','Stop the virtual machine']],['aws','Clean-up on AWS','select',['Delete each resource and check the region','Sign out','Wait for the budget']],['day','When','select',['On the same day','At the end of the month']]],
   check:v=>[...(/group/.test(v.azure)?[]:[['azure','What removes everything at once?']]),...(/each/.test(v.aws)?[]:[['aws','AWS keeps a resource until you delete it.']]),...(/same/.test(v.day)?[]:[['day','A resource costs money until it is deleted.']])],result:()=>'<p>Copy this rule into your notes and follow it after each real lab.</p>',solve:{azure:'Delete the resource group',aws:'Delete each resource and check the region',day:'On the same day'}}],
 'foundations-2':[
  {goals:[['You found your default network and its ID',x=>x.r.vpc[x.sh.vars.MYVPC]?.isDefault||x.ran(/^aws ec2 describe-vpcs/).some(e=>/"IsDefault": true/.test(e.out)),'Run the first command, then echo $MYVPC. The filter is Name=is-default,Values=true.']]},
  {goals:[['There is a new security group without rules for incoming traffic',x=>labSome(x.r.sg,g=>!g.isDefault&&!g.rules.length),'Use aws ec2 create-security-group with a name, a description and --vpc-id.']]},
  {goals:[['The file start.sh installs httpd and creates a page',x=>/^#!\/bin\/bash\n/.test(x.sh.files['start.sh']||'')&&/httpd/.test(x.sh.files['start.sh'])&&/index\.html/.test(x.sh.files['start.sh']),'Copy the printf line exactly, with the single quotation marks.']]},
  {goals:[['A small server runs with your group and your start script',x=>labSome(x.r.instance,i=>i.state==='running'&&!x.r.sg[i.sg].isDefault&&/httpd/.test(i.script)),'Check --security-group-ids and --user-data file://start.sh.'],['You waited until the server was ready',x=>x.ran(/^aws ec2 wait instance-status-ok/).length,'Run the wait command with --instance-ids $ID.']]},
  {goals:[['The request ended with a timeout',x=>x.failed(/^curl/).some(e=>/timed out/.test(e.err)),'Store the address in IP. Then run curl with --max-time 5.']]},
  {goals:[['The group allows port 80',x=>labSome(x.r.sg,g=>g.rules.some(r=>r.from<=80&&r.to>=80&&r.cidr)),'Use authorize-security-group-ingress with --port 80 and --cidr 0.0.0.0/0.'],['The page opens',x=>x.ran(/^curl/).some(e=>e.out.trim()),'Run the curl command again.']]},
  {goals:[['The server is terminated',x=>Object.keys(x.r.instance).length&&!labSome(x.r.instance,i=>i.state!=='terminated'),'Terminate it and then use the wait command.'],['The security group is deleted',x=>!labSome(x.r.sg,g=>!g.isDefault),'This works only after the server is gone.']]}],
 'foundations-3':[
  {goals:[['A resource group exists',x=>Object.keys(x.z.groups).length,'Use az group create with --name and --location.']]},
  {goals:[['The file start.yml installs nginx and creates a page',x=>/^#cloud-config\n/.test(x.sh.files['start.yml']||'')&&/nginx/.test(x.sh.files['start.yml'])&&/index\.html/.test(x.sh.files['start.yml']),'Copy the printf line exactly. The first line of the file must be #cloud-config.']]},
  {goals:[['A server runs with your start file',x=>/nginx/.test(labFirst(x.z,labVm)?.script||''),'Check --custom-data start.yml.'],['No port is open',x=>{const v=labFirst(x.z,labVm);return v&&!x.z.items.find(i=>i.name===v.nsg)?.rules.length},'Create the server with --nsg-rule NONE.']]},
  {goals:[['The request ended with a timeout',x=>x.failed(/^curl/).some(e=>/timed out/.test(e.err)),'Store the address in IP. Then run curl with --max-time 5.']]},
  {goals:[['Port 80 is open',x=>x.z.items.some(i=>i.type===labNsg&&x.z.decide(i,{internet:true},80).access==='Allow'),'Use az vm open-port with --port 80.'],['The page opens',x=>x.ran(/^curl/).some(e=>e.out.trim()),'Run the curl command again.']]},
  {ask:['Which pair means the same thing on both platforms?','Security group on AWS and network security group on Azure','Image on AWS and resource group on Azure','User data on AWS and public address on Azure','Both guard the traffic to a server. The clean-up differs: Azure deletes the group, AWS deletes each part.']},
  {goals:labGone('group')}],
 'aws-0':[
  {goals:[['A bucket with your unique name exists',x=>Object.keys(x.r.bucket).length,'Set BUCKET first. Then use aws s3 mb s3://$BUCKET.']]},
  {goals:[['You looked at the four settings that block public access',x=>x.ran(/^aws s3api get-public-access-block/).length,'Use aws s3api get-public-access-block with --bucket $BUCKET.']]},
  {goals:[['Versioning is on',x=>labSome(x.r.bucket,b=>b.versioning==='Enabled'),'Use put-bucket-versioning with Status=Enabled.'],['Two versions of prices.txt are saved',x=>labSome(x.r.bucket,b=>b.versions.filter(v=>v.key==='prices.txt'&&!v.marker).length>1),'Turn versioning on first. Then save the file, change it and save it again.'],['You looked at the list of versions',x=>x.ran(/^aws s3api list-object-versions/).some(e=>(e.out.match(/"VersionId"/g)||[]).length>1),'Use list-object-versions with --prefix prices.txt.']]},
  {goals:[['prices.txt is hidden by a delete marker',x=>labSome(x.r.bucket,b=>b.versions[0]?.marker),'Use aws s3 rm with the full address of the file.'],['You saw the delete marker in the list of versions',x=>x.ran(/^aws s3api list-object-versions/).some(e=>/DeleteMarkers/.test(e.out)),'List the versions again.']]},
  {goals:[['The file is back and no data is lost',x=>labSome(x.r.bucket,b=>x.c.latest(b,'prices.txt')&&b.versions.filter(v=>!v.marker).length>1&&!b.versions.some(v=>v.marker)),'Delete only the version with the ID in MARKER.'],['You read the file from the bucket',x=>x.ran(/^aws s3 cp s3:/).length,'A single - at the end prints the file on the screen.']]},
  {goals:[['The bucket is deleted',x=>!Object.keys(x.r.bucket).length,'Delete all versions first, then use aws s3 rb.'],['You checked the list of buckets',x=>x.ran(/^aws s3 ls$/).length,'Type aws s3 ls.']]}],
 'aws-1':[
  {goals:[['Your own network exists',labOwnVpc,'Use create-vpc with --cidr-block 10.20.0.0/16.'],['It has two subnets that do not overlap',x=>Object.values(x.r.subnet).filter(s=>s.vpc===labOwnVpc(x)?.id).length>1,'Each subnet needs its own range inside the network.'],['You saw 251 free addresses for a subnet',x=>x.ran(/^aws ec2 describe-subnets/).some(e=>/251/.test(e.out)),'Use describe-subnets. A /24 has 256 addresses, and AWS keeps 5.']]},
  {goals:[['An internet gateway is attached to your network',x=>labSome(x.r.igw,g=>g.vpc&&g.vpc===labOwnVpc(x)?.id),'Create it and attach it.'],['Exactly one subnet uses a route to the internet',x=>Object.values(x.r.rt).filter(t=>t.routes.some(r=>/^igw-/.test(r.GatewayId))).flatMap(t=>t.assoc).length===1,'The route goes to 0.0.0.0/0. Connect the table only to the public subnet.'],['You compared the route tables',x=>x.ran(/^aws ec2 describe-route-tables/).some(e=>/igw-/.test(e.out)),'Use describe-route-tables.']]},
  {goals:[['The web group accepts port 443 from everywhere',x=>labSome(x.r.sg,g=>g.rules.some(r=>r.from===443&&r.cidr==='0.0.0.0/0')),'Use --port 443 and --cidr 0.0.0.0/0 for the group WEB.'],['The application group accepts port 8080 only from the web group',x=>labSome(x.r.sg,g=>g.rules.length&&g.rules.every(r=>r.from===8080&&r.group&&x.r.sg[r.group]?.rules.some(q=>q.from===443))),'Use --source-group $WEB and not an address range.']]},
  {ask:['Someone connects the public route table to the private subnet. What changes?','The subnet gets a route to the internet gateway, so it is no longer private','Nothing, because the subnet has the name PRIV','The application accepts port 443 from everyone','The route decides, not the name. The security group still protects the server, but one of two protections is gone.']},
  {goals:[['The groups, subnets and gateway are deleted',x=>!labSome(x.r.sg,g=>!g.isDefault)&&!Object.keys(x.r.subnet).length&&!Object.keys(x.r.igw).length,'Begin with the group APP, because it names the group WEB.'],['Your network is deleted',x=>!labOwnVpc(x),'The error message says what is still inside.']]}],
 'aws-2':[
  {goals:[['A role exists that only Lambda can use',x=>labSome(x.r.role,r=>r.trust.join()==='lambda.amazonaws.com'),'The trust policy names lambda.amazonaws.com.'],['It may read from queues and write logs, and nothing else',x=>labSome(x.r.role,r=>r.policies.length===1&&/AWSLambdaSQSQueueExecutionRole$/.test(r.policies[0])),'Attach only the policy AWSLambdaSQSQueueExecutionRole.']]},
  {goals:[['Two queues exist, and the first sends failed messages to the second',x=>labQueues(x).some(q=>q.redrive?.max===2&&labQueues(x).some(d=>d.arn===q.redrive.arn&&d!==q)),'Look at queue.json with cat. The ARN of the second queue must be in it.'],['The visibility timeout is 30 seconds',x=>labQueues(x).some(q=>q.redrive&&q.timeout===30),'Set VisibilityTimeout to 30 in queue.json.']]},
  {goals:[['The function reports failed messages',x=>labSome(x.r.fn,f=>f.works&&f.reports),'The code must return batchItemFailures. Check --handler app.handler too.'],['The function is Active',x=>labSome(x.r.fn,f=>f.state==='Active'),'Use the wait command.']]},
  {goals:[['The queue is connected to the function',x=>Object.keys(x.r.map).length,'Use create-event-source-mapping with the ARN of the queue.'],['The function processed the orders 1001 and 1002',x=>{const t=labSome(x.r.log,l=>l.some(e=>/1001/.test(e.text))&&l.some(e=>/1002/.test(e.text)));return t},'Send both messages to $QUEUE.'],['You saw it in the log',x=>x.ran(/^aws logs tail/).some(e=>/1002/.test(e.out)),'Use aws logs tail.']]},
  {solve:["aws sqs send-message --queue-url $QUEUE --message-body 'this is not an order'",'sleep 120','aws logs tail /aws/lambda/tcm-orders --since 5m','aws sqs get-queue-attributes --queue-url $DLQ --attribute-names ApproximateNumberOfMessages'],tip:'You do not have to wait: sleep 120 moves the practice clock forward by two minutes.',goals:[['The broken message failed two times and moved to the second queue',x=>labQueues(x).some(q=>!q.redrive&&q.messages.length),'Send a text that is not JSON. Then type sleep 120.'],['You saw 1 message in the second queue',x=>x.ran(/^aws sqs get-queue-attributes/).some(e=>/"ApproximateNumberOfMessages": "1"/.test(e.out)),'Ask for ApproximateNumberOfMessages of $DLQ.']]},
  {ask:['A repeated order must not send two emails. What do you add?','Save the order number and check it before the email is sent','Make the visibility timeout shorter','Delete the second queue','Queues can deliver a message more than once. A check with the order number makes a repeat harmless. An alarm on the second queue tells you about failures.']},
  {goals:[['The connection, the function and the role are deleted',x=>!Object.keys(x.r.map).length&&!Object.keys(x.r.fn).length&&!Object.keys(x.r.role).length,'Detach the policy before you delete the role.'],['Both queues are deleted',x=>!labQueues(x).length,'Use delete-queue for $QUEUE and $DLQ.']]}],
 'aws-3':[
  {goals:[['The template is valid and has two parameters',x=>x.ran(/^aws cloudformation validate-template/).some(e=>(e.out.match(/"[^"]+"/g)||[]).length>=2),'The spaces at the start of each line are important.']]},
  {goals:[['The stack created a bucket and a queue',x=>labSome(x.r.stack,s=>labSome(s.resources,r=>/Bucket/.test(r.type))&&labSome(s.resources,r=>/Queue/.test(r.type))),'Use aws cloudformation deploy.'],['You looked at the resources of the stack',x=>x.ran(/^aws cloudformation describe-stack-resources/).length,'Use describe-stack-resources.']]},
  {goals:[['You read the plan: Photos changes and is not replaced',x=>x.ran(/^aws cloudformation describe-change-set/).some(e=>/Photos/.test(e.out)&&/False/i.test(e.out)),'Create the change set and describe it.'],['Old versions are now kept for 14 days',x=>labSome(x.r.bucket,b=>b.days===14),'Execute the change set.']]},
  {goals:[['You read the plan: Orders would be replaced',x=>x.ran(/^aws cloudformation describe-change-set/).some(e=>/Orders/.test(e.out)&&/True/i.test(e.out)),'Change only the parameter QueueName.'],['The dangerous plan is deleted and the queue is still there',x=>labSome(x.r.stack,s=>!Object.keys(s.sets).length&&s.values.QueueName==='tcm-stack-orders')&&x.ran(/describe-change-set/).length,'Use delete-change-set. Do not execute it.']]},
  {goals:[['The queue was changed by hand',x=>labSome(x.r.stack,s=>x.c.driftOf(s).some(d=>d.StackResourceDriftStatus==='MODIFIED')),'Use set-queue-attributes with VisibilityTimeout=99.'],['CloudFormation found the difference',x=>x.ran(/^aws cloudformation describe-stack-resource-drifts/).some(e=>/MODIFIED/.test(e.out)),'Run detect-stack-drift first. Then ask for the drifts.']]},
  {goals:[['The stack and both resources are gone',x=>!Object.keys(x.r.stack).length&&!Object.keys(x.r.bucket).length&&!labQueues(x).length,'Use delete-stack.'],['AWS says that the stack does not exist',x=>x.failed(/^aws cloudformation describe-stacks/).length||x.ran(/^aws cloudformation describe-stacks$/).some(e=>/"Stacks": \[\]/.test(e.out)),'Ask for the stack once more.']]}],
 'azure-0':[
  {goals:[['A resource group and a storage account exist',x=>labFirst(x.z,labStorage),'Set RG and SA first.'],['The account allows no public files and no shared keys',x=>{const s=labFirst(x.z,labStorage);return s&&!s.public&&s.keys===false},'Both options need the value false.']]},
  {goals:[['Deleted files are kept for 7 days',x=>labFirst(x.z,labStorage)?.retention===7,'Use --enable-delete-retention true and --delete-retention-days 7.']]},
  {goals:[['You tried to create a container as owner and saw the result',x=>x.failed(/^az storage container create/).some(e=>/permissions/.test(e.err)),'Use --auth-mode login. An error is the right result here.']]},
  {solve:['ME=$(az ad signed-in-user show --query id --output tsv)','SCOPE=$(az storage account show --name $SA --resource-group $RG --query id --output tsv)','az role assignment create --assignee-object-id $ME --assignee-principal-type User --role "Storage Blob Data Contributor" --scope $SCOPE','sleep 60','az storage container create --name letters --account-name $SA --auth-mode login --query created'],tip:'A new role needs time. Here, sleep 60 is enough. In a real account, it can take up to ten minutes.',
   goals:[['You have a data role for this one account only',x=>x.z.roles.some(r=>/Storage Blob Data (Contributor|Owner)/.test(r.role)&&r.scope===labFirst(x.z,labStorage)?.id),'The scope is the ID of the storage account.'],['The container letters exists',x=>labFirst(x.z,labStorage)?.containers.letters,'Type sleep 60 and create the container again.']]},
  {goals:[['The file was deleted, and the list was empty',x=>x.ran(/^az storage blob list/).some(e=>e.out.trim()==='[]'),'Upload note.txt, delete it and then list the files.'],['The file is back',x=>x.ran(/^az storage blob undelete/).length&&labFirst(x.z,labStorage)?.containers.letters?.some(b=>b.name==='note.txt'&&!b.deleted),'Use az storage blob undelete.']]},
  {tip:'With --no-wait, the delete runs in the background. Type sleep 120 and ask again.',goals:labGone('group')}],
 'azure-1':[
  {goals:[['The network has the subnets web and app',x=>['web','app'].every(n=>labFirst(x.z,labVnet)?.subnets.some(s=>s.name===n)),'The first command creates web, the second creates app.'],['The subnet app has no default way to the internet',x=>labFirst(x.z,labVnet)?.subnets.find(s=>s.name==='app')?.outbound===false,'Use --default-outbound-access false.']]},
  {goals:[['Web servers reach port 8080, and all others in the network do not',x=>labWeb(x)?.access==='Allow'&&labWeb(x).priority<65000&&labOther(x)?.access==='Deny','The allow rule needs the smaller number.'],['The rules protect the subnet app',x=>labFirst(x.z,labVnet)?.subnets.find(s=>s.name==='app')?.nsg,'Use az network vnet subnet update with --network-security-group.'],['You looked at the rules, with the default rules',x=>x.ran(/^az network nsg rule list/).some(e=>/65000/.test(e.out)),'Add --include-default to the list command.']]},
  {goals:[['Web servers are now blocked',x=>labWeb(x)?.access==='Deny','Give the deny rule the priority 100.'],['You saw the new order',x=>labWeb(x)?.access==='Deny'&&x.ran(/^az network nsg rule list/).length,'List the rules again.']]},
  {goals:[['Web servers reach port 8080 again',x=>labWeb(x)?.access==='Allow'&&labOther(x)?.access==='Deny','Give the deny rule the priority 300 again.']],ask:['Who could reach the application if you deleted the deny rule?','Everyone in the virtual network, because of the default rule AllowVnetInBound','Nobody, because Azure blocks everything by default','Only the web servers, because of the rule allow-web','The default rule 65000 allows traffic inside the network. Your deny rule comes before it.']},
  {tip:'With --no-wait, the delete runs in the background. Type sleep 120 and ask again.',goals:labGone('group')}],
 'azure-2':[
  {goals:[['Bicep accepted your file and created main.json',x=>x.sh.files['main.json'],'An error message shows the line. Then write the file again.']]},
  {goals:[['You read the preview: one resource to create',x=>x.ran(/^az deployment group what-if/).some(e=>/1 to create/.test(e.out)),'Run what-if before you deploy.'],['The storage account exists',x=>labFirst(x.z,labStorage),'Use az deployment group create.']]},
  {goals:[['The preview found the change made by hand',x=>x.ran(/^az deployment group what-if/).some(e=>/tags\.env: .*=>/.test(e.out)),'Change the tag first, and then run what-if.'],['The deployment repaired the tag',x=>labFirst(x.z,labStorage)?.tags.env==='test'&&x.ran(/^az deployment group create/).length,'Deploy the same file again.']]},
  {goals:[['A policy allows only West Europe in your group',x=>x.z.policies.some(p=>p.allowed.join()==='westeurope'&&labSome(x.z.groups,g=>g.id===p.scope)),'Check the scope and the JSON text after --params.'],['You looked at the list of policies',x=>x.ran(/^az policy assignment list/).some(e=>e.out.trim()!=='[]'),'Use az policy assignment list with --scope.']]},
  {goals:[['Azure refused the network in another region',x=>x.failed(/^az network vnet create/).some(e=>/RequestDisallowedByPolicy/.test(e.err)),'Create the network with --location eastus. An error is the right result here.']]},
  {ask:['Why could the Owner not create the network?','A role decides who may act, and a policy decides which settings are allowed','The Owner role has no rights for networks','The policy removed the Owner role','Both must agree. The policy also applies to Owners.']},
  {tip:'With --no-wait, the delete runs in the background. Type sleep 120 and ask again.',goals:[['The policy is removed',x=>!x.z.policies.length,'Use az policy assignment delete with the same scope.'],...labGone('group')]}],
 'azure-3':[
  {goals:[['The environment for container apps is ready',x=>labFirst(x.z,'Microsoft.App/managedEnvironments'),'Create the group first and then the environment.']]},
  {goals:[['Version 1 runs and can be reached from the internet',x=>labApp(x)?.external&&labApp(x).port===80,'Use --ingress external and --target-port 80.'],['The page answers with 200',x=>x.ran(/^curl/).some(e=>e.out.trim()==='200'||/ 200/.test(e.out)),'Store the address in URL. Then run the curl command.']]},
  {goals:[['Version 2 exists and gets no visitors yet',x=>labShare(x,100,0),'First fix the weight of version 1 to 100. Then create version 2.'],['You looked at the list of versions',x=>x.ran(/^az containerapp revision list/).some(e=>e.out.includes('--v2')),'Use az containerapp revision list.']]},
  {goals:[['Some visitors went to version 2',x=>x.ran(/^az containerapp ingress traffic set/).some(e=>/\b10\b/.test(e.out)&&/\b90\b/.test(e.out)),'The weights 90 and 10 together are 100.'],['All visitors are back on version 1',x=>labShare(x,100,0)&&x.ran(/traffic set/).length>1,'Set the weights 100 and 0.']]},
  {goals:[['With the wrong port, the page no longer works',x=>x.ran(/^curl/).some(e=>e.out.trim()==='503'),'Set the port 9999, type sleep 30 and check the page.'],['After the repair, the page answers with 200',x=>labApp(x)?.port===80&&x.ran(/^curl/).at(-1)?.out.trim()==='200'&&x.ran(/^curl/).length>1,'Set the port 80, type sleep 30 and check again.']]},
  {tip:'With --no-wait, the delete runs in the background. Type sleep 120 and ask again.',goals:labGone('group')}],
 'multicloud-0':[
  {goals:[['Two queues exist, and the first sends failed messages to the second',x=>labQueues(x).some(q=>q.redrive?.max===2),'Look at queue.json with cat.'],['A message stays hidden for only 15 seconds',x=>labQueues(x).some(q=>q.redrive&&q.timeout===15),'Set VisibilityTimeout to 15.']]},
  {goals:[['One order waits in the queue',x=>labQueues(x).some(q=>q.redrive&&q.messages.length),'Use send-message with $QUEUE.']]},
  {solve:[0,0,'sleep 20',0],tip:'You do not have to wait: sleep 20 moves the practice clock forward by 20 seconds.',goals:[['You received the order',x=>x.ran(/^aws sqs receive-message/).some(e=>/"Body"/.test(e.out)),'Use receive-message with $QUEUE.'],['Right after that, the order was hidden',x=>x.ran(/^aws sqs receive-message/).some(e=>!e.out.trim()),'Run the same command again at once.'],['The order came back with the receive count 2',x=>x.ran(/^aws sqs receive-message/).some(e=>/"ApproximateReceiveCount": "2"/.test(e.out)),'Type sleep 20. Then receive once more.']]},
  {solve:['sleep 20',0,1],tip:'Type sleep 20 first, so that the message is no longer hidden.',goals:[['The order moved to the queue for failed messages',x=>labQueues(x).some(q=>!q.redrive&&q.messages.length),'Type sleep 20 and receive once more from $QUEUE.'],['You found it there',x=>x.ran(/^aws sqs receive-message .*failed/).some(e=>/"Body"/.test(e.out)),'Receive from $DLQ.']]},
  {ask:['A simple receiver charged the customer and crashed before it deleted the message. How often would it charge in this lab, and what prevents that?','Two times. It must save the order number together with the result and check it first.','Once, because a queue delivers each message only once.','Never, because the message moved to the second queue.','The queue delivered the order two times. The saved order number makes the second delivery harmless.']},
  {goals:[['Both queues are deleted',x=>!labQueues(x).length,'Use delete-queue for $QUEUE and $DLQ.']]}],
 'multicloud-1':[
  {form:[['servers','Number of web servers','number'],['cpu','Processors for each server','number'],['memory','Memory for each server in GB','number'],['standby','The database has a standby in another zone','check'],['disk','Database storage in GB','number'],['files','Files in GB','number'],['out','Data sent to customers in GB each month','number']],
   check:v=>[...[['servers',2],['cpu',2],['memory',8],['disk',100],['files',200],['out',300]].filter(([k,n])=>Number(v[k])!==n).map(([k])=>[k,'Read the task once more.']),...(v.standby?[]:[['standby','The task asks for a standby.']])],result:()=>'<p>You will use the same list for both clouds. Only then can you compare the prices.</p>',solve:{servers:'2',cpu:'2',memory:'8',standby:true,disk:'100',files:'200',out:'300'}},
  labPriceStep('aws','AWS'),labPriceStep('azure','Azure'),
  {panel:'<p>Practice prices for one month:</p><table class="ls-table"><thead><tr><th>Part</th><th>AWS</th><th>Azure</th></tr></thead><tbody>'+(()=>{const v={disk:100,files:200,out:300},a=labBill('aws',{...v,server:Object.keys(labPrices.aws.server)[0],db:Object.keys(labPrices.aws.db)[1]}),b=labBill('azure',{...v,server:Object.keys(labPrices.azure.server)[0],db:Object.keys(labPrices.azure.db)[1]});return a.map(([n,c],i)=>'<tr><td>'+n+'</td><td>'+labMoney(c)+'</td><td>'+labMoney(b[i][1])+'</td></tr>').join('')})()+'</tbody></table>',
   ask:['The number of customers doubles. Which part grows in direct proportion?','Data sent to customers','The standby database','The files','Twice as many visitors download twice as much. The servers grow in steps, and the standby stays the same.']},
  {intro:'In this practice price list, two servers cost $148 a month in AWS. With a one-year commitment, they cost $104.',form:[['saving','Saving for the servers in percent, without decimals','number'],['risk','What happens if you do not need the servers after six months?','select',['The commitment ends with the servers','You still pay until the end of the year','You get the money back']]],check:v=>[...(Number(v.saving)>=29&&Number(v.saving)<=30?[]:[['saving','Divide the difference by the old price: 44 of 148.']]),...(/still pay/.test(v.risk)?[]:[['risk','A commitment is a promise for the whole time.']])],result:()=>'<p>Commit only to the part that you will need for the whole year.</p>',solve:{saving:'30',risk:'You still pay until the end of the year'}},
  {ask:['Which recommendation helps a manager most?','“AWS costs about 9% less for this system. Servers and the database are the largest costs. The support plan and the time of the team are not included.”','“AWS is always cheaper than Azure.”','“Both clouds have many services, so the price is not important.”','A good recommendation names the result, the largest costs and what is missing. It does not make a general claim.']}]
}

class LabRun{
 constructor(course,index,lab){this.key=course+'-'+index;this.lab=lab;this.plan=labPlans[this.key];this.lines=[];this.typed=[];this.ui=null;this.start(0)}
 commands(n){const s=this.plan[n].solve;return Array.isArray(s)?s.map(c=>typeof c==='number'?labChunks(this.lab.steps[n].commands)[c]:c):labChunks(this.lab.steps[n].commands)}
 // Opens the lab at a step. Earlier steps run in the background, so the cloud and the names are ready.
 start(at){
  this.ui=null;this.cloud=new LabCloud();this.sh=new LabShell(this.cloud);this.code=String(100000+Math.floor(Math.random()*900000));this.at=0;this.view=at;this.begin()
  for(let n=0;n<at;n++){this.sh.run(this.commands(n).join('\n'));this.sh.skip+=120000}
  this.sh.events=[];this.at=at;this.begin();this.lines=at?[{kind:'hint',text:'The steps before this one are done for you. Your resources and names are ready.'}]:[]
 }
 begin(){this.from=this.sh.events.length;this.met=new Set();this.answered=false;this.wrong=null;this.form=null}
 get x(){
  const ev=this.sh.events.slice(this.from)
  return {c:this.cloud,r:this.cloud.r,z:this.cloud.azure,sh:this.sh,code:this.code,ran:re=>ev.filter(e=>e.ok&&re.test(e.cmd)),failed:re=>ev.filter(e=>!e.ok&&re.test(e.cmd))}
 }
 // Marks goals and moves on when the step is complete. Returns the steps that were finished.
 check(){
  const done=[]
  while(this.at<this.plan.length){
   const p=this.plan[this.at],x=this.x
   // A clean-up goal is true before the work starts, so every goal counts only after an action in this step.
   if(p.goals&&this.sh.events.length>this.from)p.goals.forEach(([,test],i)=>{if(test(x))this.met.add(i)})
   if((p.goals&&this.met.size<p.goals.length)||((p.ask||p.form)&&!this.answered))break
   done.push(this.at);this.at++;this.begin()
  }
  if(this.at>this.view+1)this.view=this.at-1
  return done
 }
 type(text){
  const done=[]
  this.typed.push(text);this.lines.push({kind:'cmd',text})
  const list=labChunks(text.split('\n'))
  for(const c of list){this.lines.push(...this.sh.run(c));done.push(...this.check())}
  this.lines=this.lines.slice(-300);return done
 }
 answer(right){this.answered=right;this.wrong=!right;return right?this.check():[]}
 submit(values){const p=this.plan[this.at],errors=p.check(values,this.x);this.form={values,errors};if(errors.length)return [];this.answered=true;this.result={at:this.at,html:p.result(values)};return this.check()}
}
// Groups lines into complete commands, for example a << block with its text.
function labChunks(lines){const list=[];let part='';for(const l of lines){part+=(part?'\n':'')+l;let open;try{open=labSplit(part)===null}catch{open=false}if(!open){if(part.trim())list.push(part);part=''}}if(part.trim())list.push(part);return list}

// What exists in the practice cloud now: [icon, type, name, state, good, details]
function labResources({cloud:c,sh}){
 const list=[],add=(...x)=>list.push(x),r=c.r,z=c.azure,now=sh.now()
 for(const v of Object.values(r.vpc)){
  add('🌐',v.isDefault?'Default network':'Network',v.cidr,v.isDefault?'Ready-made':'Available',!v.isDefault,[],v.id)
  for(const s of Object.values(r.subnet).filter(s=>s.vpc===v.id)){const open=labSome(r.rt,t=>t.assoc.some(a=>a.subnet===s.id)&&t.routes.some(q=>/^igw-/.test(q.GatewayId)));add('▫️','Subnet',s.cidr,open?'Public: route to the internet':'Private: no route to the internet',!open,[s.zone],s.id)}
 }
 for(const g of Object.values(r.igw))add('🚪','Internet gateway',g.id.slice(0,12)+'…',g.vpc?'Attached':'Not attached',!!g.vpc,[],g.id)
 for(const g of Object.values(r.sg))if(!g.isDefault)add('🛡️','Security group',g.name,g.rules.length?g.rules.length+(g.rules.length>1?' rules':' rule'):'Nobody can get in',true,g.rules.map(q=>'Port '+q.from+' from '+(q.cidr==='0.0.0.0/0'?'everywhere':q.cidr||'the group '+(r.sg[q.group]?.name||q.group))),g.id)
 for(const i of Object.values(r.instance))add('🖥️','Server',i.tags.Name||i.id.slice(0,10),i.state,i.state==='running',[i.type,...(i.ip?[i.ip]:[])],i.id)
 for(const b of Object.values(r.bucket))add('🪣','Bucket',b.name,b.versioning==='Enabled'?'Versioning on':'Versioning off',b.versioning==='Enabled',[...new Set(b.versions.map(v=>v.key))].map(k=>k+': '+b.versions.filter(v=>v.key===k&&!v.marker).length+' version(s)'+(c.latest(b,k)?'':', hidden by a delete marker')).concat(b.days?['Old versions kept for '+b.days+' days']:[]))
 for(const x of Object.values(r.role))add('🪪','Role',x.name,x.policies.length?'Has rights':'No rights yet',!!x.policies.length,x.policies.map(p=>p.split('/').at(-1)))
 for(const q of Object.values(r.queue)){const w=q.messages.filter(m=>m.visible<=now).length,h=q.messages.length-w;add('📬','Queue',q.name,w+' waiting, '+h+' hidden',q.redrive||!q.messages.length,['Hides a message for '+q.timeout+' s',...(q.redrive?['After '+q.redrive.max+' tries to '+q.redrive.arn.split(':').at(-1)]:[])],q.url)}
 for(const f of Object.values(r.fn))add('ƒ','Function',f.name,f.state,f.state==='Active',[f.runtime,labSome(r.map,m=>m.fn===f.name)?'Reads from the queue':'Not connected'])
 for(const s of Object.values(r.stack))add('📚','Stack',s.name,s.status,!/FAILED/.test(s.status),[...Object.entries(s.values).map(([k,v])=>k+' = '+v),...Object.keys(s.sets).map(k=>'Open plan: '+k)])
 for(const g of Object.values(z.groups)){
  add('📦','Resource group',g.name,g.deleting?'Deleting…':'Ready',!g.deleting,[g.location,...z.policies.filter(p=>p.scope===g.id).map(p=>'Policy: only '+p.allowed.join(', '))])
  for(const i of z.items.filter(x=>x.group===g.name)){
   if(i.type===labStorage)add('🗄️','Storage account',i.name,i.public?'Public files allowed':'No public files',!i.public,[...Object.entries(i.tags||{}).map(([k,v])=>'Tag '+k+' = '+v),i.retention?'Keeps deleted files for '+i.retention+' days':'No soft delete',...z.roles.filter(q=>q.scope===i.id).map(q=>'You: '+q.role+(q.from>now?' (not active yet)':'')),...Object.entries(i.containers).flatMap(([k,l])=>[k+': '+(l.filter(b=>!b.deleted).map(b=>b.name).join(', ')||'empty')+(l.some(b=>b.deleted)?' · deleted: '+l.filter(b=>b.deleted).map(b=>b.name).join(', '):'')])])
   else if(i.type===labVnet)add('🌐','Network',i.name,i.location,true,i.subnets.map(s=>s.name+' '+s.prefix+(s.nsg?' · guarded by '+s.nsg:'')))
   else if(i.type===labNsg){const web=z.all('Microsoft.Network/applicationSecurityGroups',g.name).length;add('🛡️','Network security group',i.name,i.rules.length+' own rule(s)',true,[...z.rules(i).map(q=>q.priority+' '+q.name+': '+q.access),...(web?[['web servers',{asg:'web-servers'}],['other servers',{}]].map(([n,f])=>{const q=z.decide(i,f,8080);return (q.access==='Allow'?'✅ ':'⛔ ')+n+' to port 8080 ('+q.name+')'}):[])],i.id)}
   else if(i.type===labVm)add('🖥️','Server',i.name,'VM running',true,[i.size,i.ip],i.id)
   else if(i.type==='Microsoft.App/managedEnvironments')add('🏠','Container environment',i.name,'Succeeded',true,[])
   else if(i.type==='Microsoft.App/containerApps')add('🚢','Container app',i.name,'Port '+i.port,i.port===80,i.revisions.map(v=>v.name+': '+z.weight(i,v)+'% of visitors'),i.id)
  }
 }
 return list
}

const labRuns={}
function renderLabSim(host,course,index,lab,saved,store){
 const key=course+'-'+index,run=labRuns[key]??=(()=>{const r=new LabRun(course,index,lab),first=lab.steps.findIndex((_,i)=>!saved().includes(i));if(first>0)r.start(first);return r})()
 const e=cEscape,terminal=lab.steps.some((s,i)=>run.plan[i].goals)
 let past=run.typed.length,shown=true,mode='console'
 try{mode=localStorage.getItem('lab-mode')==='terminal'?'terminal':'console'}catch{}
 const clicks=()=>terminal&&mode==='console'
 const save=done=>{if(done.length)store([...new Set([...saved(),...done])].sort((a,b)=>a-b))}
 host.innerHTML='<p class="ls-note"><strong>Practice cloud.</strong> Everything here is simulated in your browser. You need no account, nothing is created and nothing costs money. '+(terminal?'Work with pages and buttons, or type the commands. Both use the same practice cloud, so you can change at any time. Wrong input gives an error, as in the real cloud. ':'')+'Do not enter real passwords or keys.</p><nav class="ls-steps" aria-label="Lab steps"></nav><div class="ls-grid'+(terminal?'':' ls-one')+'"><section class="ls-task" aria-live="polite"></section>'+(terminal?'<section class="ls-side"><div class="ls-tabs ls-mode" role="group" aria-label="How do you want to work?"><button type="button" data-mode="console">🖱 Console · click</button><button type="button" data-mode="terminal">⌨ Terminal · type</button></div><div class="lc"></div><div class="ls-term"><div class="ls-log" role="log" aria-label="Terminal output" tabindex="0"></div><form><label for="ls-in">Command</label><div><span aria-hidden="true">$</span><textarea id="ls-in" rows="1" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea><button class="btn">Run</button></div><small>Enter runs the command. Shift and Enter starts a new line. The up arrow shows earlier commands. Type help for more.</small></form></div><div class="ls-cloud"><h3>What exists now</h3><ul></ul></div></section>':'')+'</div>'
 const q=s=>host.querySelector(s),input=q('textarea')
 const size=()=>{input.style.height='auto';input.style.height=Math.min(input.scrollHeight+2,260)+'px'}
 const go=n=>{if(n>run.at){run.start(n);draw()}else{run.view=n;head();task()}q('.ls-task h3')?.focus()}
 const task=()=>{
  const n=run.view,box=q('.ls-task')
  if(n>=lab.steps.length){box.innerHTML='<h3 tabindex="-1">🎉 Lab complete</h3><p>You finished all '+lab.steps.length+' steps in the practice cloud, and nothing is left to clean up.</p><p>If you have a practice account, repeat the lab there. The commands are the same, but a real cloud needs more time and can cost money.</p><button type="button" class="btn" data-again>Start again</button>';box.querySelector('[data-again]').onclick=()=>go2(0);return}
  const s=lab.steps[n],p=run.plan[n],way=labWay[key]?.[n]||[],now=n===run.at,done=n<run.at
  const parts=['<p class="eyebrow">Step '+(n+1)+' of '+lab.steps.length+'</p><h3 tabindex="-1">'+s.title+'</h3><p>'+(p.form||p.panel?p.intro||(p.ask?'':s.text):p.goals&&clicks()?way[0]:s.text)+'</p>']
  if(p.panel)parts.push(typeof p.panel==='function'?p.panel(run.x):p.panel)
  if(p.goals)parts.push('<h4>Your goals</h4><ul class="ls-goals">'+p.goals.map(([t,,h],i)=>{const ok=done||run.met.has(i);return '<li class="'+(ok?'ok':'')+'"><span aria-hidden="true">'+(ok?'✓':'○')+'</span><div>'+t+'<span class="ls-hide">'+(ok?' (done)':' (open)')+'</span>'+(ok||clicks()?'':'<details><summary>Hint</summary>'+e(h)+'</details>')+'</div></li>'}).join('')+'</ul>')
  if(p.goals&&clicks())parts.push('<details class="ls-commands" '+(shown?'open':'')+'><summary>How to do it</summary><ol class="lc-way">'+way.slice(1).map((c,i,l)=>'<li>'+labSay(c,l.slice(0,i).filter(o=>o[0]!=='wait').at(-1)?.[0])+'</li>').join('')+'</ol></details>')
  else if(p.goals&&s.commands.length)parts.push('<details class="ls-commands" '+(shown?'open':'')+'><summary>Commands for this step</summary>'+labChunks(s.commands).map((c,i)=>'<div><pre>'+e(c)+'</pre><button type="button" data-use="'+i+'" aria-label="Put command '+(i+1)+' in the terminal">Use</button></div>').join('')+'</details>')
  if(p.goals&&!clicks())parts.push('<p><strong>You should see:</strong> '+s.check+'</p>')
  if(p.tip&&!clicks())parts.push('<p class="ls-tip">⏱ '+p.tip+'</p>')
  if(p.form){
   const f=now?run.form:null
   if(!done)parts.push('<form class="ls-form" novalidate>'+p.form.map(([k,label,type,options])=>{const v=f?.values[k],er=f?.errors.find(x=>x[0]===k)?.[1],at='name="'+k+'" id="ls-f-'+k+'"'+(er?' aria-invalid="true" aria-describedby="ls-e-'+k+'"':'');return '<div>'+(type==='check'?'<label><input type="checkbox" '+at+(v?' checked':'')+'> '+label+'</label>':'<label for="ls-f-'+k+'">'+label+'</label>'+(type==='select'?'<select '+at+'><option value="">Choose…</option>'+options.map(o=>'<option'+(o===v?' selected':'')+'>'+o+'</option>').join('')+'</select>':'<input type="'+(type==='number'?'number':'text')+'" step="any" autocomplete="off" '+at+' value="'+e(v||'')+'">'))+(er?'<p class="ls-error" id="ls-e-'+k+'">'+er+'</p>':'')+'</div>'}).join('')+'<button class="btn">Apply</button></form>')
   if(done&&run.result?.at===n)parts.push(run.result.html)
  }
  if(p.ask&&(!p.goals||run.met.size===p.goals.length||done)){
   const [ask,...o]=p.ask,why=o.pop(),turn=(n+ask.length)%3
   parts.push('<fieldset class="ls-ask"><legend>'+ask+'</legend>'+(done?'<p>✓ '+o[0]+'</p><p>'+why+'</p>':[0,1,2].map(i=>(i+turn)%3).map(i=>'<button type="button" data-answer="'+i+'">'+o[i]+'</button>').join('')+(run.wrong?'<p class="ls-error" role="status">Not quite. Think about it once more.</p>':''))+'</fieldset>')
  }
  if(done)parts.push('<p class="ls-ok" role="status">✓ Step complete</p><button type="button" class="btn" data-next>'+(n+1<lab.steps.length?'Next step →':'Finish →')+'</button>')
  box.innerHTML=parts.join('')
  const next=box.querySelector('[data-next]');if(next)next.onclick=()=>go(n+1)
  const d=box.querySelector('.ls-commands');if(d)d.ontoggle=()=>{shown=d.open}
  for(const b of box.querySelectorAll('[data-use]'))b.onclick=()=>{input.value=labChunks(s.commands)[b.dataset.use];size();input.focus()}
  for(const b of box.querySelectorAll('[data-answer]'))b.onclick=()=>{save(run.answer(b.dataset.answer==='0'));draw();q('[data-next]')?.focus()}
  const form=box.querySelector('form');if(form)form.onsubmit=ev=>{ev.preventDefault();const v=Object.fromEntries(p.form.map(([k,,t])=>[k,t==='check'?form.elements[k].checked:form.elements[k].value.trim()]));save(run.submit(v));draw();(q('[aria-invalid]')||q('[data-next]'))?.focus()}
 }
 const go2=n=>{run.start(n);run.typed=[];past=0;draw();q('.ls-task h3')?.focus()}
 const head=()=>{
  q('.ls-steps').innerHTML='<ol>'+lab.steps.map((s,i)=>'<li><button type="button" data-step="'+i+'" title="'+s.title+'" aria-label="Step '+(i+1)+': '+s.title+(i<run.at?', done here':'')+'" '+(i===run.view?'aria-current="step"':'')+' class="'+(i<run.at?'ok':'')+'">'+(i<run.at?'✓':i+1)+'</button></li>').join('')+'</ol><button type="button" data-restart>↺ Start again</button>'
  for(const b of host.querySelectorAll('[data-step]'))b.onclick=()=>go(Number(b.dataset.step))
  q('[data-restart]').onclick=()=>go2(0)
 }
 const draw=()=>{
  head();task()
  if(!terminal)return
  for(const b of host.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',b.dataset.mode===mode)
  q('.lc').hidden=!clicks();q('.ls-term').hidden=q('.ls-cloud').hidden=clicks()
  if(clicks())return renderConsole(q('.lc'),run,done=>{save(done);head();task()})
  past=run.typed.length
  const log=q('.ls-log');log.innerHTML=run.lines.map(l=>'<pre class="ls-'+l.kind+'">'+(l.kind==='cmd'?'$ ':l.kind==='hint'?'💡 ':'')+e(l.text)+'</pre>').join('')||'<pre class="ls-hint">Type a command, or choose Use next to a command.</pre>';log.scrollTop=log.scrollHeight
  const items=labResources(run);q('.ls-cloud ul').innerHTML=items.map(([icon,type,name,state,good,more])=>'<li><span aria-hidden="true">'+icon+'</span><div><small>'+type+'</small><strong>'+e(name)+'</strong>'+more.map(m=>'<div>'+e(m)+'</div>').join('')+'</div><em class="'+(good?'ok':'')+'">'+e(state)+'</em></li>').join('')||'<li><div>Nothing yet. Your resources appear here.</div></li>'
 }
 if(terminal){
  for(const b of host.querySelectorAll('[data-mode]'))b.onclick=()=>{mode=b.dataset.mode;try{localStorage.setItem('lab-mode',mode)}catch{}draw()}
  input.oninput=size
  input.onkeydown=ev=>{
   if(ev.key==='Enter'&&!ev.shiftKey&&!ev.isComposing){let open=false;try{open=labSplit(input.value)===null}catch{}if(!open){ev.preventDefault();q('.ls-term form').requestSubmit()}}
   else if((ev.key==='ArrowUp'||ev.key==='ArrowDown')&&(!input.value.includes('\n')||run.typed[past]===input.value)){const t=past+(ev.key==='ArrowUp'?-1:1);if(t<0||t>run.typed.length)return;ev.preventDefault();past=t;input.value=run.typed[past]??'';size()}
  }
  q('.ls-term form').onsubmit=ev=>{
   ev.preventDefault();const text=input.value.trim();if(!text)return
   if(text==='clear')run.lines=[];else save(run.type(text))
   input.value='';size();past=run.typed.length;draw();input.focus()
  }
 }
 draw()
}
