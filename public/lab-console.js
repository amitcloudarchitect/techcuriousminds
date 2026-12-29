// Practice console for the labs: the same simulated cloud with pages, buttons and forms.
// Every click becomes one or more commands, so the console and the terminal always agree.
const labQuote=v=>/^[\w@%+=:,./-]+$/.test(v)?String(v):"'"+String(v).replace(/'/g,"'\\''")+"'"
const labWrite=(name,text)=>'cat > '+labQuote(name)+" <<'PRACTICE_END'\n"+text.replace(/\r\n/g,'\n').replace(/\n?$/,'\n')+'PRACTICE_END'
const labOf=(x,...types)=>labResources(x.run).filter(i=>types.includes(i[1])).map(([,,name,state,good,facts,id])=>({id:id||name,name,state,good,facts}))
const labPick=(x,type)=>labOf(x,type).map(i=>[i.id,i.name])
const labFilesOf=x=>Object.keys(x.sh.files).filter(f=>f!=='page.html').map(f=>[f,f])
const labAzRegions=()=>[['westeurope','West Europe'],['germanywestcentral','Germany West Central'],['northeurope','North Europe'],['eastus','East US'],['centralindia','Central India']]
const labSameGroup=(x,type)=>x.z.items.filter(i=>i.type===type)
const labSource=(x,g)=>[['all','Everywhere (0.0.0.0/0)'],...labOf(x,'Security group').filter(i=>i.id!==g?.id).map(i=>[i.id,'Members of the group '+i.name])]
// Field: [key, label, type, options or example, help]. A key with ? may stay empty.
const labPages={
 files:{name:'Files',icon:'📄',about:'Text files that you prepare for a lab, for example a start script or a template.',items:x=>labFilesOf(x).map(([f])=>({id:f,name:f,state:x.sh.files[f].split('\n').length-1+' lines',good:true,facts:[]})),
  create:{new:{label:'Create file',fields:()=>[['name','File name','text'],['text','Text','area','example']],run:v=>[labWrite(v.name,v.text)]}},
  actions:{open:{label:'Read',run:(v,x,i)=>['cat '+labQuote(i.id)]},remove:{label:'Delete',danger:true,run:(v,x,i)=>['rm '+labQuote(i.id)]}}},
 browser:{name:'Web browser',icon:'🧭',about:'Open an address like a visitor on the internet.',items:()=>[],
  create:{visit:{label:'Open address',fields:()=>[['url','Address','text',null,'For example http://203.0.113.10 or https://example.com']],run:v=>['curl -s -o page.html -w "%{http_code}\\n" --max-time 5 '+labQuote(v.url)],show:(out,x)=>{const code=out.trim(),body=(x.sh.files['page.html']||'').replace(/<title>.*?<\/title>/s,'').replace(/<[^>]+>/g,' ').trim();return '<div class="lc-page"><small>Status '+cEscape(code)+'</small><p>'+cEscape(body)+'</p></div>'}},
   header:{label:'Look at the header only',fields:()=>[['url','Address','text']],run:v=>['curl -I --max-time 5 '+labQuote(v.url)]},
   dns:{label:'Ask DNS for an address',fields:()=>[['name','Name','text',null,'For example example.com, without https://']],run:v=>['nslookup '+labQuote(v.name)]}}},
 networks:{name:'Networks',icon:'🌐',items:x=>labOf(x,'Default network','Network'),look:()=>['aws ec2 describe-vpcs'],
  create:{new:{label:'Create network',fields:()=>[['cidr','Address range','text',null,'For example 10.0.0.0/16'],['name?','Name','text']],run:v=>['aws ec2 create-vpc --cidr-block '+labQuote(v.cidr)+(v.name?' --tag-specifications '+labQuote('ResourceType=vpc,Tags=[{Key=Name,Value='+v.name+'}]'):'')]}},
  actions:{remove:{label:'Delete',danger:true,run:(v,x,i)=>['aws ec2 delete-vpc --vpc-id '+i.id]}}},
 subnets:{name:'Subnets',icon:'▫️',items:x=>labOf(x,'Subnet').map(i=>({...i,facts:[...i.facts,labCidr(i.name).size-5+' free addresses']})),look:()=>['aws ec2 describe-subnets'],
  create:{new:{label:'Create subnet',fields:x=>[['vpc','Network','select',labPick(x,'Network')],['cidr','Address range','text'],['zone','Zone','select',['a','b','c'].map(z=>[labRegion+z,labRegion+z])]],run:v=>['aws ec2 create-subnet --vpc-id '+v.vpc+' --cidr-block '+labQuote(v.cidr)+' --availability-zone '+v.zone]}},
  actions:{remove:{label:'Delete',danger:true,run:(v,x,i)=>['aws ec2 delete-subnet --subnet-id '+i.id]}}},
 gateways:{name:'Internet gateways',icon:'🚪',items:x=>labOf(x,'Internet gateway'),
  create:{new:{label:'Create gateway',fields:()=>[],run:()=>['aws ec2 create-internet-gateway']}},
  actions:{attach:{label:'Attach to a network',fields:x=>[['vpc','Network','select',labPick(x,'Network')]],run:(v,x,i)=>['aws ec2 attach-internet-gateway --internet-gateway-id '+i.id+' --vpc-id '+v.vpc]},
   detach:{label:'Detach',run:(v,x,i)=>['aws ec2 detach-internet-gateway --internet-gateway-id '+i.id+' --vpc-id '+x.r.igw[i.id].vpc]},remove:{label:'Delete',danger:true,run:(v,x,i)=>['aws ec2 delete-internet-gateway --internet-gateway-id '+i.id]}}},
 routes:{name:'Route tables',icon:'🧷',look:()=>['aws ec2 describe-route-tables'],
  items:x=>Object.values(x.r.rt).filter(t=>!x.r.vpc[t.vpc].isDefault).map(t=>({id:t.id,name:t.main?'Main table':'Own table '+t.id.slice(4,10),state:t.assoc.length?t.assoc.length+' subnet(s)':t.main?'All other subnets':'Not used yet',good:true,facts:[...t.routes.map(q=>q.DestinationCidrBlock+' → '+(q.GatewayId==='local'?'inside the network':'internet gateway')),...t.assoc.map(a=>'Used by '+x.r.subnet[a.subnet]?.cidr)]})),
  create:{new:{label:'Create route table',fields:x=>[['vpc','Network','select',labPick(x,'Network')]],run:v=>['aws ec2 create-route-table --vpc-id '+v.vpc]}},
  actions:{route:{label:'Add route',fields:x=>[['to','Destination','text',null,'0.0.0.0/0 means the whole internet'],['via','Send through','select',labPick(x,'Internet gateway').map(([a])=>[a,'Internet gateway'])]],run:(v,x,i)=>['aws ec2 create-route --route-table-id '+i.id+' --destination-cidr-block '+labQuote(v.to)+' --gateway-id '+v.via]},
   connect:{label:'Connect a subnet',fields:x=>[['subnet','Subnet','select',labPick(x,'Subnet')]],run:(v,x,i)=>['aws ec2 associate-route-table --route-table-id '+i.id+' --subnet-id '+v.subnet]},remove:{label:'Delete',danger:true,run:(v,x,i)=>['aws ec2 delete-route-table --route-table-id '+i.id]}}},
 firewall:{name:'Security groups',icon:'🛡️',items:x=>labOf(x,'Security group'),look:()=>['aws ec2 describe-security-groups'],
  create:{new:{label:'Create security group',fields:x=>[['name','Name','text'],['about','Description','text'],['vpc','Network','select',[...labPick(x,'Default network').map(([a])=>[a,'Default network']),...labPick(x,'Network')]]],run:v=>['aws ec2 create-security-group --group-name '+labQuote(v.name)+' --description '+labQuote(v.about)+' --vpc-id '+v.vpc]}},
  actions:{rule:{label:'Allow traffic',fields:(x,i)=>[['port','Port','number'],['from','Who may connect','select',labSource(x,i)]],run:(v,x,i)=>['aws ec2 authorize-security-group-ingress --group-id '+i.id+' --protocol tcp --port '+v.port+(v.from==='all'?' --cidr 0.0.0.0/0':' --source-group '+v.from)]},
   unrule:{label:'Remove a rule',fields:(x,i)=>[['rule','Rule','select',x.r.sg[i.id].rules.map(q=>[q.id,'Port '+q.from])]],run:(v,x,i)=>['aws ec2 revoke-security-group-ingress --group-id '+i.id+' --security-group-rule-ids '+v.rule]},remove:{label:'Delete',danger:true,run:(v,x,i)=>['aws ec2 delete-security-group --group-id '+i.id]}}},
 servers:{name:'Servers',icon:'🖥️',items:x=>labOf(x,'Server'),look:()=>['aws ec2 describe-instances'],
  create:{new:{label:'Start server',fields:x=>[['name','Name','text'],['image','Image','select',[['al2023','Amazon Linux, newest version']]],['type','Size','select',[['t3.micro','t3.micro · small and cheap'],['m7i.large','m7i.large · for real work'],['m7i.8xlarge','m7i.8xlarge · very large']]],['group','Security group','select',labPick(x,'Security group')],['script','Start script','select',labFilesOf(x)]],
   run:v=>["AMI=$(aws ssm get-parameter --name /aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64 --query Parameter.Value --output text)",'ID=$(aws ec2 run-instances --image-id $AMI --instance-type '+v.type+' --security-group-ids '+v.group+' --metadata-options HttpTokens=required --user-data file://'+labQuote(v.script)+' --tag-specifications '+labQuote('ResourceType=instance,Tags=[{Key=Name,Value='+v.name+'}]')+" --query 'Instances[0].InstanceId' --output text)",'aws ec2 wait instance-status-ok --instance-ids $ID']}},
  actions:{remove:{label:'Terminate',danger:true,run:(v,x,i)=>['aws ec2 terminate-instances --instance-ids '+i.id,'aws ec2 wait instance-terminated --instance-ids '+i.id]}}},
 buckets:{name:'Buckets',icon:'🪣',items:x=>labOf(x,'Bucket'),look:x=>['aws s3 ls',...Object.keys(x.r.bucket).map(b=>'aws s3api list-object-versions --bucket '+b)],
  create:{new:{label:'Create bucket',fields:()=>[['name','Bucket name','text',null,'Small letters, numbers and dashes. The name must be unique, so add some numbers.']],run:v=>['aws s3 mb '+labQuote('s3://'+v.name)]}},
  actions:{access:{label:'Public access settings',run:(v,x,i)=>['aws s3api get-public-access-block --bucket '+i.id]},
   versions:{label:'Set versioning',fields:()=>[['status','Versioning','select',[['Enabled','On'],['Suspended','Paused']]]],run:(v,x,i)=>['aws s3api put-bucket-versioning --bucket '+i.id+' --versioning-configuration Status='+v.status]},
   upload:{label:'Upload file',fields:()=>[['name','File name','text'],['text','Text in the file','area']],run:(v,x,i)=>[labWrite(v.name,v.text),'aws s3 cp '+labQuote(v.name)+' '+labQuote('s3://'+i.id+'/'+v.name)]},
   list:{label:'Show all versions',run:(v,x,i)=>['aws s3api list-object-versions --bucket '+i.id]},
   read:{label:'Read file',fields:(x,i)=>[['key','File','select',[...new Set(x.r.bucket[i.id].versions.map(q=>q.key))].filter(k=>x.c.latest(x.r.bucket[i.id],k)).map(k=>[k,k])]],run:(v,x,i)=>['aws s3 cp '+labQuote('s3://'+i.id+'/'+v.key)+' -']},
   erase:{label:'Delete file',danger:true,fields:(x,i)=>[['key','File','select',[...new Set(x.r.bucket[i.id].versions.map(q=>q.key))].filter(k=>x.c.latest(x.r.bucket[i.id],k)).map(k=>[k,k])]],run:(v,x,i)=>['aws s3 rm '+labQuote('s3://'+i.id+'/'+v.key)]},
   version:{label:'Delete one version',danger:true,fields:(x,i)=>[['version','Version','select',x.r.bucket[i.id].versions.map(q=>[q.id,q.key+(q.marker?' · delete marker':' · '+q.body.trim().slice(0,30))])]],run:(v,x,i)=>['aws s3api delete-object --bucket '+i.id+' --key '+labQuote(x.r.bucket[i.id].versions.find(q=>q.id===v.version).key)+' --version-id '+v.version]},
   empty:{label:'Empty bucket',danger:true,run:(v,x,i)=>['aws s3api delete-objects --bucket '+i.id+' --delete '+labQuote(JSON.stringify({Objects:x.r.bucket[i.id].versions.map(q=>({Key:q.key,VersionId:q.id}))}))]},
   remove:{label:'Delete bucket',danger:true,run:(v,x,i)=>['aws s3 rb s3://'+i.id]}}},
 roles:{name:'Roles',icon:'🪪',items:x=>labOf(x,'Role'),
  create:{new:{label:'Create role',fields:()=>[['name','Name','text'],['who','Who may use the role','select',[['lambda.amazonaws.com','The Lambda service'],['ec2.amazonaws.com','Servers']]]],run:v=>['aws iam create-role --role-name '+labQuote(v.name)+' --assume-role-policy-document '+labQuote(JSON.stringify({Version:'2012-10-17',Statement:[{Effect:'Allow',Principal:{Service:v.who},Action:'sts:AssumeRole'}]}))]}},
  actions:{attach:{label:'Attach policy',fields:()=>[['policy','Policy','select',[['arn:aws:iam::aws:policy/service-role/AWSLambdaSQSQueueExecutionRole','AWSLambdaSQSQueueExecutionRole · read queues, write logs'],['arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole','AWSLambdaBasicExecutionRole · write logs'],['arn:aws:iam::aws:policy/AdministratorAccess','AdministratorAccess · everything']]]],run:(v,x,i)=>['aws iam attach-role-policy --role-name '+i.id+' --policy-arn '+v.policy]},
   detach:{label:'Detach policy',fields:(x,i)=>[['policy','Policy','select',x.r.role[i.id].policies.map(p=>[p,p.split('/').at(-1)])]],run:(v,x,i)=>['aws iam detach-role-policy --role-name '+i.id+' --policy-arn '+v.policy]},remove:{label:'Delete',danger:true,run:(v,x,i)=>['aws iam delete-role --role-name '+i.id]}}},
 queues:{name:'Queues',icon:'📬',items:x=>labOf(x,'Queue'),look:x=>['aws sqs list-queues',...Object.keys(x.r.queue).map(u=>'aws sqs get-queue-attributes --queue-url '+u+' --attribute-names All')],
  create:{new:{label:'Create queue',fields:x=>[['name','Name','text'],['timeout','Visibility timeout in seconds','number',null,'How long a received message stays hidden'],['failed','Queue for failed messages','select',[['none','None'],...labPick(x,'Queue').map(([a,n])=>[x.r.queue[a].arn,n])]],['tries?','Tries before a message counts as failed','number']],
   run:v=>['aws sqs create-queue --queue-name '+labQuote(v.name)+' --attributes '+labQuote(JSON.stringify({VisibilityTimeout:v.timeout,...(v.failed==='none'?{}:{RedrivePolicy:JSON.stringify({deadLetterTargetArn:v.failed,maxReceiveCount:v.tries||'10'})})}))]}},
  actions:{send:{label:'Send message',fields:()=>[['text','Message','area']],run:(v,x,i)=>['aws sqs send-message --queue-url '+i.id+' --message-body '+labQuote(v.text)]},
   receive:{label:'Receive message',run:(v,x,i)=>['aws sqs receive-message --queue-url '+i.id+' --attribute-names ApproximateReceiveCount'],show:out=>{const m=out.trim()&&JSON.parse(out).Messages[0];return m?'<div class="lc-page"><small>Received '+m.Attributes.ApproximateReceiveCount+' time(s)</small><p>'+cEscape(m.Body)+'</p></div><p>You did not delete the message, so it comes back later.</p>':'<p>No message is visible now.</p>'}},
   timeout:{label:'Change timeout',fields:()=>[['timeout','Visibility timeout in seconds','number']],run:(v,x,i)=>['aws sqs set-queue-attributes --queue-url '+i.id+' --attributes VisibilityTimeout='+v.timeout]},remove:{label:'Delete',danger:true,run:(v,x,i)=>['aws sqs delete-queue --queue-url '+i.id]}}},
 functions:{name:'Functions',icon:'ƒ',items:x=>labOf(x,'Function'),
  create:{new:{label:'Create function',fields:x=>[['name','Name','text'],['runtime','Language','select',[['python3.13','Python 3.13']]],['role','Role','select',labPick(x,'Role').map(([,n])=>[x.r.role[n].arn,n])],['timeout','Timeout in seconds','number'],['code','Code','area','example']],
   run:v=>[labWrite('app.py',v.code),'zip app.zip app.py','aws lambda create-function --function-name '+labQuote(v.name)+' --runtime '+v.runtime+' --role '+v.role+' --handler app.handler --timeout '+v.timeout+' --zip-file fileb://app.zip','aws lambda wait function-active-v2 --function-name '+labQuote(v.name)]}},
  actions:{connect:{label:'Connect a queue',fields:x=>[['queue','Queue','select',labPick(x,'Queue').map(([a,n])=>[x.r.queue[a].arn,n])],['report?','Report failed messages one by one','check']],run:(v,x,i)=>['aws lambda create-event-source-mapping --function-name '+i.id+' --event-source-arn '+v.queue+(v.report?' --function-response-types ReportBatchItemFailures':'')]},
   detach:{label:'Disconnect the queue',run:(v,x,i)=>['aws lambda delete-event-source-mapping --uuid '+(Object.values(x.r.map).find(m=>m.fn===i.id)?.id||'none')]},remove:{label:'Delete',danger:true,run:(v,x,i)=>['aws lambda delete-function --function-name '+i.id]}}},
 logs:{name:'Logs',icon:'🧾',items:x=>Object.entries(x.r.log).map(([k,l])=>({id:k,name:k,state:l.length+' lines',good:true,facts:[]})),actions:{open:{label:'Read last hour',run:(v,x,i)=>['aws logs tail '+i.id+' --since 1h']},remove:{label:'Delete',danger:true,run:(v,x,i)=>['aws logs delete-log-group --log-group-name '+i.id]}}},
 stacks:{name:'Stacks',icon:'📚',items:x=>labOf(x,'Stack'),look:()=>['aws cloudformation describe-stacks'],
  create:{check:{label:'Check a template',fields:x=>[['file','Template file','select',labFilesOf(x)]],run:v=>['aws cloudformation validate-template --template-body file://'+labQuote(v.file)]},new:{label:'Create stack',fields:x=>[['name','Stack name','text'],['file','Template file','select',labFilesOf(x)]],run:v=>['aws cloudformation deploy --stack-name '+labQuote(v.name)+' --template-file '+labQuote(v.file)]}},
  actions:{open:{label:'Show resources',run:(v,x,i)=>['aws cloudformation describe-stack-resources --stack-name '+i.id]},
   plan:{label:'Plan a change',fields:(x,i)=>[['plan','Name of the plan','text'],...Object.entries(x.r.stack[i.id].values).map(([k,v])=>[k,k,'text',null,'Now: '+v])],run:(v,x,i)=>['aws cloudformation create-change-set --stack-name '+i.id+' --change-set-name '+labQuote(v.plan)+' --use-previous-template --parameters '+Object.keys(x.r.stack[i.id].values).map(k=>labQuote('ParameterKey='+k+',ParameterValue='+v[k])).join(' '),'aws cloudformation wait change-set-create-complete --stack-name '+i.id+' --change-set-name '+labQuote(v.plan),'aws cloudformation describe-change-set --stack-name '+i.id+' --change-set-name '+labQuote(v.plan)],show:out=>labTableHtml(JSON.parse(out).Changes.map(c=>({Action:c.ResourceChange.Action,Resource:c.ResourceChange.LogicalResourceId,Replaced:c.ResourceChange.Replacement==='True'?'Yes, True: a new empty resource':'No, False'})))},
   apply:{label:'Apply a plan',fields:(x,i)=>[['plan','Plan','select',Object.keys(x.r.stack[i.id].sets).map(k=>[k,k])]],run:(v,x,i)=>['aws cloudformation execute-change-set --stack-name '+i.id+' --change-set-name '+v.plan,'aws cloudformation wait stack-update-complete --stack-name '+i.id]},
   drop:{label:'Delete a plan',fields:(x,i)=>[['plan','Plan','select',Object.keys(x.r.stack[i.id].sets).map(k=>[k,k])]],run:(v,x,i)=>['aws cloudformation delete-change-set --stack-name '+i.id+' --change-set-name '+v.plan]},
   drift:{label:'Find changes made by hand',run:(v,x,i)=>['aws cloudformation detect-stack-drift --stack-name '+i.id,'sleep 20','aws cloudformation describe-stack-resource-drifts --stack-name '+i.id],show:out=>labTableHtml(JSON.parse(out).StackResourceDrifts.map(d=>({Resource:d.LogicalResourceId,State:d.StackResourceDriftStatus,Expected:d.PropertyDifferences[0]?.ExpectedValue??'',Actual:d.PropertyDifferences[0]?.ActualValue??''})))},
   remove:{label:'Delete stack',danger:true,run:(v,x,i)=>['aws cloudformation delete-stack --stack-name '+i.id,'aws cloudformation wait stack-delete-complete --stack-name '+i.id]}}},
 zgroups:{name:'Resource groups',icon:'📦',items:x=>labOf(x,'Resource group'),look:()=>['az group list'],
  create:{new:{label:'Create group',fields:()=>[['name','Name','text'],['place','Region','select',labAzRegions()]],run:v=>['az group create --name '+labQuote(v.name)+' --location '+v.place]}},
  actions:{open:{label:'Show content',run:(v,x,i)=>['az resource list --resource-group '+i.id+' --query "[].{name:name,type:type,location:location}"']},remove:{label:'Delete group and content',danger:true,run:(v,x,i)=>['az group delete --name '+i.id+' --yes --no-wait']}}},
 zstorage:{name:'Storage accounts',icon:'🗄️',items:x=>labOf(x,'Storage account'),look:()=>['az storage account list'],
  create:{new:{label:'Create storage account',fields:x=>[['group','Resource group','select',labPick(x,'Resource group')],['name','Name','text',null,'3 to 24 small letters and numbers, unique in all of Azure'],['place','Region','select',labAzRegions()],['public?','Allow public access to files','check'],['keys?','Allow access with shared keys','check']],run:v=>['az storage account create --name '+labQuote(v.name)+' --resource-group '+v.group+' --location '+v.place+' --sku Standard_LRS --allow-blob-public-access '+!!v.public+' --allow-shared-key-access '+!!v.keys+' --min-tls-version TLS1_2']}},
  actions:{soft:{label:'Set soft delete',fields:()=>[['days','Keep deleted files for how many days','number']],run:(v,x,i)=>['az storage account blob-service-properties update --account-name '+i.id+' --enable-delete-retention true --delete-retention-days '+v.days]},
   container:{label:'Create container',fields:()=>[['name','Container name','text']],run:(v,x,i)=>['az storage container create --name '+labQuote(v.name)+' --account-name '+i.id+' --auth-mode login']},
   role:{label:'Give yourself a role',fields:(x,i)=>[['role','Role','select',['Storage Blob Data Contributor','Storage Blob Data Reader','Contributor','Reader'].map(q=>[q,q])],['scope','Where it is valid','select',[[x.z.storage(i.id).id,'Only this storage account'],[x.z.groups[x.z.storage(i.id).group].id,'The whole resource group'],['/subscriptions/'+labSubscription,'The whole subscription']]]],run:(v,x)=>['az role assignment create --assignee-object-id '+x.z.me+' --assignee-principal-type User --role '+labQuote(v.role)+' --scope '+v.scope]},
   upload:{label:'Upload file',fields:(x,i)=>[['box','Container','select',Object.keys(x.z.storage(i.id).containers).map(k=>[k,k])],['name','File name','text'],['text','Text in the file','area']],run:(v,x,i)=>[labWrite(v.name,v.text),'az storage blob upload --account-name '+i.id+' --container-name '+v.box+' --name '+labQuote(v.name)+' --file '+labQuote(v.name)+' --auth-mode login --overwrite true']},
   erase:{label:'Delete file',danger:true,fields:(x,i)=>[['file','File','select',labBlobs(x,i,b=>!b.deleted)]],run:(v,x,i)=>{const [c,n]=JSON.parse(v.file);return ['az storage blob delete --account-name '+i.id+' --container-name '+c+' --name '+labQuote(n)+' --auth-mode login','az storage blob list --account-name '+i.id+' --container-name '+c+' --auth-mode login']}},
   restore:{label:'Restore file',fields:(x,i)=>[['file','Deleted file','select',labBlobs(x,i,b=>b.deleted)]],run:(v,x,i)=>{const [c,n]=JSON.parse(v.file);return ['az storage blob undelete --account-name '+i.id+' --container-name '+c+' --name '+labQuote(n)+' --auth-mode login','az storage blob list --account-name '+i.id+' --container-name '+c+' --auth-mode login']}},
   tag:{label:'Set tag',fields:()=>[['key','Tag','text'],['value','Value','text']],run:(v,x,i)=>['az storage account update --name '+i.id+' --tags '+labQuote(v.key+'='+v.value)+' --query tags']}}},
 znetworks:{name:'Virtual networks',icon:'🌐',items:x=>labSameGroup(x,labVnet).map(v=>({id:v.id,name:v.name,state:v.location,good:true,facts:[v.prefix,...v.subnets.map(s=>s.name+' '+s.prefix+(s.outbound===false?' · no default internet':'')+(s.nsg?' · guarded by '+s.nsg:''))]})),look:()=>['az network vnet list'],
  create:{new:{label:'Create network',fields:x=>[['group','Resource group','select',labPick(x,'Resource group')],['name','Name','text'],['place','Region','select',labAzRegions()],['range','Address range','text'],['sub?','Name of the first subnet','text'],['subrange?','Range of the first subnet','text']],run:v=>['az network vnet create --resource-group '+v.group+' --name '+labQuote(v.name)+' --location '+v.place+' --address-prefixes '+labQuote(v.range)+(v.sub?' --subnet-name '+labQuote(v.sub)+' --subnet-prefixes '+labQuote(v.subrange||v.range):'')]}},
  actions:{subnet:{label:'Add subnet',fields:()=>[['name','Name','text'],['range','Address range','text'],['out?','Default way to the internet','check']],run:(v,x,i)=>['az network vnet subnet create '+labIn(x,i,'--vnet-name')+' --name '+labQuote(v.name)+' --address-prefixes '+labQuote(v.range)+' --default-outbound-access '+!!v.out]},
   guard:{label:'Protect a subnet',fields:(x,i)=>[['sub','Subnet','select',x.z.items.find(q=>q.id===i.id).subnets.map(s=>[s.name,s.name])],['nsg','Network security group','select',labSameGroup(x,labNsg).map(n=>[n.name,n.name])]],run:(v,x,i)=>['az network vnet subnet update '+labIn(x,i,'--vnet-name')+' --name '+v.sub+' --network-security-group '+v.nsg]},remove:{label:'Delete',danger:true,run:(v,x,i)=>['az network vnet delete '+labIn(x,i,'--name')]}}},
 znsg:{name:'Network security groups',icon:'🛡️',items:x=>labOf(x,'Network security group'),look:x=>labSameGroup(x,labNsg).map(n=>'az network nsg rule list --resource-group '+n.group+' --nsg-name '+n.name+' --include-default'),
  create:{new:{label:'Create security group',fields:x=>[['group','Resource group','select',labPick(x,'Resource group')],['name','Name','text']],run:v=>['az network nsg create --resource-group '+v.group+' --name '+labQuote(v.name)]},servers:{label:'Create a group of servers',fields:x=>[['group','Resource group','select',labPick(x,'Resource group')],['name','Name','text',null,'Rules can use this name instead of addresses']],run:v=>['az network asg create --resource-group '+v.group+' --name '+labQuote(v.name)]}},
  actions:{rule:{label:'Add rule',fields:x=>[['name','Name','text'],['priority','Priority (a smaller number comes first)','number'],['access','Decision','select',[['Allow','Allow'],['Deny','Deny']]],['from','Source','select',[['*','Everywhere'],['VirtualNetwork','The virtual network'],...labSameGroup(x,'Microsoft.Network/applicationSecurityGroups').map(a=>['asg:'+a.name,'Servers in '+a.name])]],['port','Port (* means all)','text']],run:(v,x,i)=>['az network nsg rule create '+labIn(x,i,'--nsg-name')+' --name '+labQuote(v.name)+' --priority '+v.priority+' --access '+v.access+' --protocol '+(v.port==='*'?"'*'":'Tcp')+(v.from.startsWith('asg:')?' --source-asgs '+v.from.slice(4):' --source-address-prefixes '+labQuote(v.from))+' --destination-port-ranges '+labQuote(v.port)]},
   move:{label:'Change priority',fields:(x,i)=>[['rule','Rule','select',x.z.items.find(q=>q.id===i.id).rules.map(q=>[q.name,q.name])],['priority','New priority','number']],run:(v,x,i)=>['az network nsg rule update '+labIn(x,i,'--nsg-name')+' --name '+v.rule+' --priority '+v.priority]},
   unrule:{label:'Delete rule',danger:true,fields:(x,i)=>[['rule','Rule','select',x.z.items.find(q=>q.id===i.id).rules.map(q=>[q.name,q.name])]],run:(v,x,i)=>['az network nsg rule delete '+labIn(x,i,'--nsg-name')+' --name '+v.rule]}}},
 zservers:{name:'Virtual machines',icon:'🖥️',items:x=>labOf(x,'Server'),
  create:{new:{label:'Create virtual machine',fields:x=>[['group','Resource group','select',labPick(x,'Resource group')],['name','Name','text'],['size','Size','select',[['Standard_B2ats_v2','Standard_B2ats_v2 · small and cheap'],['Standard_D4s_v5','Standard_D4s_v5 · for real work']]],['ports','Open ports','select',[['NONE','None'],['SSH','SSH (22) from everywhere']]],['script','Start file','select',labFilesOf(x)]],run:v=>['az vm create --resource-group '+v.group+' --name '+labQuote(v.name)+' --image Ubuntu2404 --size '+v.size+' --admin-username learner --generate-ssh-keys --public-ip-sku Standard --nsg-rule '+v.ports+' --custom-data '+labQuote(v.script)]}},
  actions:{port:{label:'Open a port',fields:()=>[['port','Port','number']],run:(v,x,i)=>['az vm open-port '+labIn(x,i,'--name')+' --port '+v.port]}}},
 zdeploy:{name:'Deployments',icon:'🧱',items:x=>Object.entries(x.z.deployments).flatMap(([g,l])=>Object.values(l).map(d=>({id:d.name,name:d.name,state:'Succeeded',good:true,facts:['In the group '+g]}))),
  create:{check:{label:'Check a Bicep file',fields:x=>[['file','File','select',labFilesOf(x)]],run:v=>['az bicep build --file '+labQuote(v.file)]},preview:{label:'Preview changes',fields:x=>[['group','Resource group','select',labPick(x,'Resource group')],['file','File','select',labFilesOf(x)]],run:v=>['az deployment group what-if --resource-group '+v.group+' --template-file '+labQuote(v.file)]},new:{label:'Deploy',fields:x=>[['group','Resource group','select',labPick(x,'Resource group')],['file','File','select',labFilesOf(x)]],run:v=>['az deployment group create --resource-group '+v.group+' --name lab --template-file '+labQuote(v.file)+' --query properties.provisioningState']}}},
 zpolicy:{name:'Policies',icon:'📏',items:x=>x.z.policies.map(p=>({id:p.name,name:p.name,state:'Active',good:true,facts:['Group '+p.scope.split('/').at(-1),'Only '+p.allowed.join(', ')]})),look:x=>Object.values(x.z.groups).map(g=>'az policy assignment list --scope '+g.id),
  create:{new:{label:'Assign “Allowed locations”',fields:x=>[['name','Name','text'],['group','Valid in the group','select',labOf(x,'Resource group').map(g=>[x.z.groups[g.id].id,g.name])],['place','Allowed region','select',labAzRegions()]],run:v=>['az policy assignment create --name '+labQuote(v.name)+' --scope '+v.group+' --policy e56962a6-4747-49cd-b67b-bf8b01975c4c --params '+labQuote(JSON.stringify({listOfAllowedLocations:{value:[v.place]}}))]}},
  actions:{remove:{label:'Remove',danger:true,run:(v,x,i)=>['az policy assignment delete --name '+i.id+' --scope '+x.z.policies.find(p=>p.name===i.id).scope]}}},
 zapps:{name:'Container apps',icon:'🚢',items:x=>[...labOf(x,'Container environment').map(i=>({...i,plain:true,facts:['Environment: the common home of the apps']})),...labOf(x,'Container app').map(i=>({...i,facts:['https://'+x.z.items.find(q=>q.id===i.id).fqdn,...i.facts]}))],look:x=>labSameGroup(x,'Microsoft.App/containerApps').map(a=>'az containerapp revision list --name '+a.name+' --resource-group '+a.group),
  create:{env:{label:'Create environment',fields:x=>[['group','Resource group','select',labPick(x,'Resource group')],['name','Name','text']],run:(v,x)=>['az provider register --namespace Microsoft.App --wait','az containerapp env create --name '+labQuote(v.name)+' --resource-group '+v.group+' --location '+x.z.groups[v.group].location+' --logs-destination none']},
   new:{label:'Create app',fields:x=>[['group','Resource group','select',labPick(x,'Resource group')],['env','Environment','select',labSameGroup(x,'Microsoft.App/managedEnvironments').map(e=>[e.name,e.name])],['name','Name','text'],['port','Port of the program','number'],['open?','Visitors from the internet','check'],['suffix','Name of this version','text']],run:v=>['az containerapp create --name '+labQuote(v.name)+' --resource-group '+v.group+' --environment '+v.env+' --image mcr.microsoft.com/k8se/quickstart:latest --target-port '+v.port+' --ingress '+(v.open?'external':'internal')+' --min-replicas 0 --max-replicas 3 --revisions-mode multiple --revision-suffix '+labQuote(v.suffix)+' --env-vars VERSION=1']}},
  actions:{version:{label:'Create new version',fields:()=>[['suffix','Name of this version','text'],['value','Value of the setting VERSION','text']],run:(v,x,i)=>['az containerapp update '+labIn(x,i,'--name')+' --revision-suffix '+labQuote(v.suffix)+' --set-env-vars '+labQuote('VERSION='+v.value)]},
   traffic:{label:'Share the visitors',fields:(x,i)=>x.z.items.find(q=>q.id===i.id).revisions.map(q=>[q.name,'Percent for '+q.name,'number']),run:(v,x,i)=>['az containerapp ingress traffic set '+labIn(x,i,'--name')+' --revision-weight '+Object.entries(v).map(([k,n])=>k+'='+n).join(' ')]},
   port:{label:'Change port',fields:()=>[['port','Port of the program','number']],run:(v,x,i)=>['az containerapp ingress update '+labIn(x,i,'--name')+' --target-port '+v.port]}}}
}
const labIn=(x,i,option)=>{const q=x.z.items.find(r=>r.id===i.id);return '--resource-group '+q.group+' '+option+' '+q.name}
const labBlobs=(x,i,f)=>Object.entries(x.z.storage(i.id).containers).flatMap(([c,l])=>l.filter(f).map(b=>[JSON.stringify([c,b.name]),c+' / '+b.name]))
const labMenus={aws:['buckets','servers','networks','subnets','gateways','routes','firewall','roles','queues','functions','logs','stacks'],azure:['zgroups','zstorage','zservers','znetworks','znsg','zapps','zdeploy','zpolicy'],none:[]}
const labProvider=key=>({'foundations-0':'none','foundations-3':'azure','foundations-2':'aws','multicloud-0':'aws'})[key]||key.split('-')[0]

// The way through each step: [text, ...clicks]. A click is [page, action, resource or null, values], [page] or ['wait', seconds].
// A value written as [shown text, function] depends on what the learner created.
const labIpOf=['the public address of the server, with http:// in front',x=>'http://'+(Object.values(x.r.instance).find(i=>i.ip)||labFirst(x.z,labVm)).ip]
const labUrlOf=['the address of the app from its card',x=>'https://'+labApp(x).fqdn]
const labUnique=(start,text)=>[text,()=>start+labHex(6)]
const labEnd=(...before)=>['Everything is in one group. Delete it, and all resources go with it. This takes a little time.',...before,['zgroups','remove','*'],['wait',120]]
const labWay={
 'foundations-0':[
  ['Your computer needs an address before it can open a page. DNS translates the name.',['browser','dns',null,{name:'example.com'}]],
  ['Ask the server only for the header of the page. The first line has the status code.',['browser','header',null,{url:'https://example.com'}]],
  ['Now ask for a page that does not exist and compare the code.',['browser','visit',null,{url:'https://example.com/no-such-page'}]]],
 'foundations-2':[
  ['Every new account has a small ready-made network. Find it.',['networks']],
  ['Create a security group without rules, so at first nobody can get in.',['firewall','new',null,{name:'tcm-web',about:'Practice web server',vpc:'Default network'}]],
  ['The server runs this script once at its first start. It installs a web server and creates a page.',['files','new',null,{name:'start.sh',text:'example'}]],
  ['Start a small server with your group and your script. The console waits until it is ready.',['servers','new',null,{name:'tcm-web',image:'Amazon Linux, newest version',type:'t3.micro · small and cheap',group:'tcm-web',script:'start.sh'}]],
  ['Open the page as a visitor. Predict what happens before you click.',['browser','visit',null,{url:labIpOf}]],
  ['Allow port 80 from everywhere and open the page again. You change nothing on the server.',['firewall','rule','tcm-web',{port:'80',from:'Everywhere (0.0.0.0/0)'}],['browser','visit',null,{url:labIpOf}]],
  ['First the server, then the security group, because the server uses the group.',['servers','remove','*'],['firewall','remove','tcm-web']]],
 'foundations-3':[
  ['On Azure, every resource belongs to a group. It makes the clean-up easy.',['zgroups','new',null,{name:'tcm-foundations',place:'Germany West Central'}]],
  ['Azure gives this file to the server at its first start.',['files','new',null,{name:'start.yml',text:'example'}]],
  ['Create a small server and open no port yet.',['zservers','new',null,{group:'tcm-foundations',name:'tcm-web',size:'Standard_B2ats_v2 · small and cheap',ports:'None',script:'start.yml'}]],
  ['Open the page as a visitor. Predict what happens before you click.',['browser','visit',null,{url:labIpOf}]],
  ['Open port 80 and try again.',['zservers','port','tcm-web',{port:'80'}],['browser','visit',null,{url:labIpOf}]],
  ['Compare the two providers.'],labEnd()],
 'aws-0':[
  ['Bucket names are shared by all customers. Choose a name with some numbers.',['buckets','new',null,{name:labUnique('tcm-lab-','tcm-lab- and some numbers')}]],
  ['You did not set anything yet. Look at what AWS did by default.',['buckets','access','*']],
  ['Turn versioning on. Then upload the price list two times with a different price.',['buckets','versions','*',{status:'On'}],['buckets','upload','*',{name:'prices.txt',text:'mug=10'}],['buckets','upload','*',{name:'prices.txt',text:'mug=12'}],['buckets','list','*']],
  ['Delete the file. Predict what the list of versions will show.',['buckets','erase','*',{key:'prices.txt'}],['buckets','list','*']],
  ['Remove only the delete marker. The data below it is still there.',['buckets','version','*',{version:'prices.txt · delete marker'}],['buckets','read','*',{key:'prices.txt'}]],
  ['A bucket must be empty before you can delete it. Old versions count too.',['buckets','empty','*'],['buckets','remove','*']]],
 'aws-1':[
  ['Create a network and two subnets inside it. AWS keeps 5 addresses in each subnet.',['networks','new',null,{cidr:'10.20.0.0/16'}],['subnets','new',null,{vpc:'10.20.0.0/16',cidr:'10.20.1.0/24',zone:'eu-central-1a'}],['subnets','new',null,{vpc:'10.20.0.0/16',cidr:'10.20.11.0/24',zone:'eu-central-1a'}]],
  ['A route to an internet gateway makes a subnet public. Give this route only to the first subnet.',['gateways','new',null,{}],['gateways','attach','*',{vpc:'10.20.0.0/16'}],['routes','new',null,{vpc:'10.20.0.0/16'}],['routes','route','Own table',{to:'0.0.0.0/0',via:'Internet gateway'}],['routes','connect','Own table',{subnet:'10.20.1.0/24'}]],
  ['The application accepts port 8080 only from members of the web group.',['firewall','new',null,{name:'web',about:'Web tier',vpc:'10.20.0.0/16'}],['firewall','new',null,{name:'app',about:'Application tier',vpc:'10.20.0.0/16'}],['firewall','rule','web',{port:'443',from:'Everywhere (0.0.0.0/0)'}],['firewall','rule','app',{port:'8080',from:'Members of the group web'}]],
  ['Review your own work.'],
  ['Delete in this order, because AWS refuses to delete a resource that something else still uses.',['firewall','remove','app'],['firewall','remove','web'],['subnets','remove','10.20.1.0/24'],['subnets','remove','10.20.11.0/24'],['routes','remove','Own table'],['gateways','detach','*'],['gateways','remove','*'],['networks','remove','10.20.0.0/16']]],
 'aws-2':[
  ['The function needs a role. Give it only the rights that it needs.',['roles','new',null,{name:'tcm-order-lab',who:'The Lambda service'}],['roles','attach','tcm-order-lab',{policy:'AWSLambdaSQSQueueExecutionRole · read queues, write logs'}]],
  ['Create the queue for failed messages first. Then create the main queue and connect it.',['queues','new',null,{name:'tcm-orders-failed',timeout:'30',failed:'None'}],['queues','new',null,{name:'tcm-orders',timeout:'30',failed:'tcm-orders-failed',tries:'2'}]],
  ['Read the example code before you use it. Find the line that reports a failed message.',['functions','new',null,{name:'tcm-orders',runtime:'Python 3.13',role:'tcm-order-lab',timeout:'5',code:'example'}]],
  ['Connect the queue. After that, Lambda looks for messages by itself.',['functions','connect','tcm-orders',{queue:'tcm-orders',report:true}],['queues','send','tcm-orders',{text:'{"id": 1001}'}],['queues','send','tcm-orders',{text:'{"id": 1002}'}],['logs','open','*']],
  ['Send a text that is not an order. Predict where it will be after two minutes.',['queues','send','tcm-orders',{text:'this is not an order'}],['wait',120],['queues']],
  ['Explain what you saw.'],
  ['Delete everything that you created.',['functions','detach','tcm-orders'],['functions','remove','tcm-orders'],['queues','remove','tcm-orders'],['queues','remove','tcm-orders-failed'],['roles','detach','tcm-order-lab',{policy:'AWSLambdaSQSQueueExecutionRole'}],['roles','remove','tcm-order-lab'],['logs','remove','*']]],
 'aws-3':[
  ['The template describes one bucket and one queue. Read the example and find the two parameters.',['files','new',null,{name:'shop.yaml',text:'example'}],['stacks','check',null,{file:'shop.yaml'}]],
  ['Create the stack. CloudFormation creates both resources for you.',['stacks','new',null,{name:'tcm-shop-lab',file:'shop.yaml'}],['stacks','open','tcm-shop-lab']],
  ['Keep old versions for only 14 days. Read the plan before you apply it.',['stacks','plan','tcm-shop-lab',{plan:'shorter',KeepDays:'14',QueueName:'tcm-stack-orders'}],['stacks','apply','tcm-shop-lab',{plan:'shorter'}]],
  ['Now plan a new name for the queue. What would happen to waiting messages? Delete this plan and do not apply it.',['stacks','plan','tcm-shop-lab',{plan:'rename',KeepDays:'14',QueueName:'tcm-stack-orders-new'}],['stacks','drop','tcm-shop-lab',{plan:'rename'}]],
  ['Change the queue directly, as a tired colleague might do at night. Then let CloudFormation compare.',['queues','timeout','tcm-stack-orders',{timeout:'99'}],['stacks','drift','tcm-shop-lab']],
  ['One click deletes everything in the stack.',['stacks','remove','tcm-shop-lab']]],
 'azure-0':[
  ['Create a group and a storage account. Leave both access options off.',['zgroups','new',null,{name:'tcm-storage-lab',place:'West Europe'}],['zstorage','new',null,{group:'tcm-storage-lab',name:labUnique('tcmlab','tcmlab and some numbers'),place:'West Europe',public:false,keys:false}]],
  ['Do this before you need it. It protects only files that are deleted afterwards.',['zstorage','soft','*',{days:'7'}]],
  ['You created the account, so you might expect full access. Predict the result.',['zstorage','container','*',{name:'letters'}]],
  ['Give yourself a data role, but only for this account. A new role needs a moment.',['zstorage','role','*',{role:'Storage Blob Data Contributor',scope:'Only this storage account'}],['wait',120],['zstorage','container','*',{name:'letters'}]],
  ['Save a file, delete it and bring it back.',['zstorage','upload','*',{box:'letters',name:'note.txt',text:'Practice file, no real data'}],['zstorage','erase','*',{file:'letters / note.txt'}],['zstorage','restore','*',{file:'letters / note.txt'}]],labEnd()],
 'azure-1':[
  ['Create a network with a subnet for web servers. Then add a subnet for the application without the default way to the internet.',['zgroups','new',null,{name:'tcm-network-lab',place:'West Europe'}],['znetworks','new',null,{group:'tcm-network-lab',name:'clinic',place:'West Europe',range:'10.30.0.0/16',sub:'web',subrange:'10.30.1.0/24'}],['znetworks','subnet','clinic',{name:'app',range:'10.30.2.0/24',out:false}]],
  ['Allow port 8080 from web servers. Then deny the rest of the virtual network.',['znsg','servers',null,{group:'tcm-network-lab',name:'web-servers'}],['znsg','new',null,{group:'tcm-network-lab',name:'app-rules'}],['znsg','rule','app-rules',{name:'allow-web',priority:'200',access:'Allow',from:'Servers in web-servers',port:'8080'}],['znsg','rule','app-rules',{name:'deny-network',priority:'300',access:'Deny',from:'The virtual network',port:'*'}],['znetworks','guard','clinic',{sub:'app',nsg:'app-rules'}],['znsg']],
  ['Move the deny rule before the allow rule. Look at the traffic test on the card.',['znsg','move','app-rules',{rule:'deny-network',priority:'100'}]],
  ['Put the deny rule back. The traffic test shows the result.',['znsg','move','app-rules',{rule:'deny-network',priority:'300'}]],labEnd()],
 'azure-2':[
  ['The file describes one storage account. Read the example before you save it.',['files','new',null,{name:'main.bicep',text:'example'}],['zdeploy','check',null,{file:'main.bicep'}]],
  ['Read the preview before you deploy. Nothing exists yet.',['zgroups','new',null,{name:'tcm-bicep-lab',place:'West Europe'}],['zdeploy','preview',null,{group:'tcm-bicep-lab',file:'main.bicep'}],['zdeploy','new',null,{group:'tcm-bicep-lab',file:'main.bicep'}]],
  ['Change the tag by hand. Then compare the file with reality and repair it.',['zstorage','tag','*',{key:'env',value:'by-hand'}],['zdeploy','preview',null,{group:'tcm-bicep-lab',file:'main.bicep'}],['zdeploy','new',null,{group:'tcm-bicep-lab',file:'main.bicep'}]],
  ['Allow only one region, and only in the practice group.',['zpolicy','new',null,{name:'only-west-europe',group:'tcm-bicep-lab',place:'West Europe'}]],
  ['Ask for a network in another region. You are Owner. Predict what will happen.',['znetworks','new',null,{group:'tcm-bicep-lab',name:'wrong-place',place:'East US',range:'10.99.0.0/16'}]],
  ['Explain what you saw.'],labEnd(['zpolicy','remove','only-west-europe'])],
 'azure-3':[
  ['An environment is the common home of container apps.',['zgroups','new',null,{name:'tcm-container-lab',place:'West Europe'}],['zapps','env',null,{group:'tcm-container-lab',name:'tcm-env'}]],
  ['Start version 1 with an example page. The page listens on port 80.',['zapps','new',null,{group:'tcm-container-lab',env:'tcm-env',name:'booking',port:'80',open:true,suffix:'v1'}],['browser','visit',null,{url:labUrlOf}]],
  ['First fix all visitors to version 1. Then create version 2.',['zapps','traffic','booking',{'booking--v1':'100'}],['zapps','version','booking',{suffix:'v2',value:'2'}]],
  ['Send a few visitors to version 2, and then go back.',['zapps','traffic','booking',{'booking--v1':'90','booking--v2':'10'}],['zapps','traffic','booking',{'booking--v1':'100','booking--v2':'0'}]],
  ['Tell Azure a wrong port and look at the page. Then repair it.',['zapps','port','booking',{port:'9999'}],['wait',20],['browser','visit',null,{url:labUrlOf}],['zapps','port','booking',{port:'80'}],['wait',20],['browser','visit',null,{url:labUrlOf}]],labEnd()],
 'multicloud-0':[
  ['Create the queue for failed messages first. The main queue hides a message for only 15 seconds.',['queues','new',null,{name:'tcm-lab-failed',timeout:'30',failed:'None'}],['queues','new',null,{name:'tcm-lab-orders',timeout:'15',failed:'tcm-lab-failed',tries:'2'}]],
  ['The order number is what a careful receiver would check.',['queues','send','tcm-lab-orders',{text:'order=1042 amount=25'}]],
  ['You play a receiver that crashes: receive the order and do not delete it. Try again at once, and then after 20 seconds.',['queues','receive','tcm-lab-orders'],['queues','receive','tcm-lab-orders'],['wait',20],['queues','receive','tcm-lab-orders']],
  ['After two tries, the message has reached its limit. Find out where it goes.',['wait',20],['queues','receive','tcm-lab-orders'],['queues','receive','tcm-lab-failed']],
  ['Explain what you saw.'],
  ['Delete both practice queues.',['queues','remove','tcm-lab-orders'],['queues','remove','tcm-lab-failed']]]
}
const labWaitName=s=>s<60?'Wait '+s+' seconds':s===60?'Wait 1 minute':'Wait '+s/60+' minutes'
// Writes a click as an instruction, so the text on the page and the tests come from the same list.
function labSay([page,act,item,values],before){
 if(page==='wait')return 'Choose <b>'+labWaitName(act)+'</b>.'
 const p=labPages[page],go=page===before?'':'Open <b>'+p.name+'</b>'
 if(!act)return (go||'Look at <b>'+p.name+'</b>')+'.'
 const a=p.create?.[act]||p.actions[act],e=cEscape
 const shown=Object.entries(values||{}).map(([k,v])=>{const f=act==='traffic'?[k,'Percent for '+k]:act==='plan'&&k!=='plan'?[k,k]:labFieldNames(a).find(f=>f[0].replace('?','')===k);return '<li>'+e(f[1])+': '+(Array.isArray(v)?e(v[0]):v===true?'<b>on</b>':v===false?'<b>off</b>':v==='example'?'choose <b>Use the example</b>':'<code>'+e(v)+'</code>')+'</li>'})
 return (go?go+' and choose':'Choose')+' <b>'+a.label+'</b>'+(item&&item!=='*'?' at <code>'+e(item)+'</code>':'')+'.'+(shown.length?'<ul>'+shown.join('')+'</ul>':'')
}
// Field labels do not depend on the resources, so an empty cloud is enough to read them.
const labFieldNames=a=>{const any=new Proxy({},{get:(_,k)=>k==='rules'||k==='policies'||k==='versions'||k==='revisions'||k==='subnets'?[]:k==='containers'||k==='sets'||k==='values'?{}:k==='group'||k==='id'?'x':any});if(!a.fields)return [];const x={r:any,z:{items:{find:()=>any,filter:()=>[]},storage:()=>any,groups:any,policies:[]},sh:{files:{}},c:{},run:new LabRunStub()};return a.fields(x,{id:'x'})}
class LabRunStub{constructor(){this.cloud=new LabCloud();this.sh=new LabShell(this.cloud)}}

// Turns command output into a table or a list that is easier to read.
function labTableHtml(v){
 const e=cEscape,cell=c=>c==null?'':typeof c==='object'?(Array.isArray(c)&&c.some(q=>typeof q==='object')||!Array.isArray(c)?labTableHtml(c):e(c.join(', '))):e(String(c))
 if(Array.isArray(v)){if(!v.length)return '<p>The list is empty.</p>';if(v.every(q=>q&&typeof q==='object'&&!Array.isArray(q))){const keys=[...new Set(v.flatMap(Object.keys))];return '<table class="ls-table"><thead><tr>'+keys.map(k=>'<th>'+e(k)+'</th>').join('')+'</tr></thead><tbody>'+v.map(r=>'<tr>'+keys.map(k=>'<td>'+cell(r[k])+'</td>').join('')+'</tr>').join('')+'</tbody></table>'}return '<ul>'+v.map(q=>'<li>'+cell(q)+'</li>').join('')+'</ul>'}
 if(v&&typeof v==='object')return '<dl class="lc-facts">'+Object.entries(v).map(([k,q])=>'<div><dt>'+e(k)+'</dt><dd>'+cell(q)+'</dd></div>').join('')+'</dl>'
 return '<p>'+cell(v)+'</p>'
}
const labShow=out=>{const t=out.trim();if(!t)return '';if(/^[[{]/.test(t))try{return labTableHtml(JSON.parse(t))}catch{}return '<pre>'+cEscape(t)+'</pre>'}
// Gives the names from the lab text ($BUCKET, $VPC, …) their values, so that the terminal can go on from here.
function labKeepNames(run){
 const {r,z,sh}=run.x,own=Object.values(r.vpc).find(v=>!v.isDefault),subs=Object.values(r.subnet),open=s=>labSome(r.rt,t=>t.assoc.some(a=>a.subnet===s.id)),pub=subs.find(open)||subs[0],q=Object.values(r.queue),main=q.find(i=>i.redrive),dead=q.find(i=>!i.redrive),sg=n=>Object.values(r.sg).find(g=>g.name===n)?.id,server=Object.values(r.instance)[0],bucket=Object.values(r.bucket)[0],store=labFirst(z,labStorage),group=Object.values(z.groups)[0],vm=labFirst(z,labVm),app=labFirst(z,'Microsoft.App/containerApps')
 const names={BUCKET:bucket?.name,MARKER:bucket?.versions.find(v=>v.marker)?.id,VPC:own?.id,MYVPC:Object.values(r.vpc).find(v=>v.isDefault)?.id,PUB:pub?.id,PRIV:subs.find(s=>s!==pub)?.id,IGW:Object.keys(r.igw)[0],RT:Object.values(r.rt).find(t=>!t.main)?.id,WEB:sg('web'),APP:sg('app'),SG:Object.values(r.sg).find(g=>!g.isDefault)?.id,ID:server?.id,IP:server?.ip||vm?.ip,ROLE:Object.values(r.role)[0]?.arn,DLQ:dead?.url,DLQ_ARN:dead?.arn,DLQARN:dead?.arn,QUEUE:main?.url,QUEUE_ARN:main?.arn,MAPPING:Object.keys(r.map)[0],QURL:q[0]?.url,RG:group?.name,SA:store?.name,ME:z.me,SCOPE:run.key==='azure-2'?group?.id:store?.id,URL:app?.fqdn}
 for(const [k,v] of Object.entries(names))if(v)sh.vars[k]=v
 // The terminal steps name the group before it exists.
 const planned=/^RG=(\S+)/m.exec(run.lab.steps.flatMap(s=>s.commands).join('\n'));if(planned)sh.vars.RG||=planned[1]
}
// Runs the commands of one click. The same lines appear in the terminal.
function labClick(run,commands,quiet){
 const done=[];let out='',error=null
 for(const c of commands){
  const lines=run.sh.run(c),bad=lines.find(l=>l.kind==='err')
  if(!quiet){run.typed.push(c);run.lines.push({kind:'cmd',text:c},...lines)}
  done.push(...run.check());out=lines.filter(l=>l.kind==='out').map(l=>l.text).join('\n')
  if(bad){error={text:bad.text.trim(),hint:lines.find(l=>l.kind==='hint')?.text};break}
 }
 run.lines=run.lines.slice(-300);labKeepNames(run);return {done,out,error,commands}
}
const labLook=(run,page)=>{const look=labPages[page]?.look;return look?labClick(run,look({...run.x,run}),true).done:[]}
// Checks a form. Returns [values, errors].
function labForm(fields,read){
 const values={},errors=[]
 for(const [key,,type,options] of fields){
  const k=key.replace('?',''),v=read(k,type);values[k]=v
  if(!key.endsWith('?')&&type!=='check'&&(v===''||v===undefined))errors.push([k,'Fill in this field.'])
  else if(type==='number'&&v!==''&&!/^\d+$/.test(v))errors.push([k,'Write a whole number.'])
  else if(type==='select'&&v&&!options.some(o=>o[0]===v))errors.push([k,'Choose a value from the list.'])
 }
 return [values,errors]
}
function labExample(run,want){
 for(const s of run.lab.steps)for(const c of labChunks(s.commands)){const m=/^(?:cat|printf)[^\n]*> ?([\w.]+)/m.exec(c);if(m&&(want?m[1]===want:/\.py$/.test(m[1]))){const sh=new LabShell(new LabCloud());sh.run(c);return sh.files[m[1]]}}
 return ''
}
// The screen. ui keeps the open page, the open form and the last result while the learner works.
function renderConsole(host,run,after){
 const ui=run.ui??={page:null},e=cEscape,x={...run.x,run},menu=[...labMenus[labProvider(run.key)],...(run.key==='foundations-0'?[]:['files']),'browser']
 const page=ui.page&&labPages[ui.page],items=page?page.items(x):[],item=ui.item&&items.find(i=>i.id===ui.item)
 const act=ui.act&&(page.create?.[ui.act]||item&&page.actions?.[ui.act]),again=()=>renderConsole(host,run,after)
 const button=(k,a,i)=>'<button type="button" data-act="'+k+'"'+(i?' data-item="'+e(i.id)+'"':'')+' class="'+(a.danger?'lc-danger':i?'':'btn')+'"'+(i?' aria-label="'+e(a.label+': '+i.name)+'"':'')+'>'+a.label+'</button>'
 const parts=['<div class="lc-bar"><strong>Practice console</strong><span>'+[20,120].map(s=>'<button type="button" data-wait="'+s+'">⏩ '+labWaitName(s)+'</button>').join('')+'</span></div><nav aria-label="Services"><button type="button" data-page=""'+(page?'':' aria-current="page"')+'>🏠 Overview</button>'+menu.map(k=>'<button type="button" data-page="'+k+'"'+(k===ui.page?' aria-current="page"':'')+'>'+labPages[k].icon+' '+labPages[k].name+'</button>').join('')+'</nav><div class="lc-main">']
 if(ui.result){const r=ui.result;parts.push('<div class="lc-result '+(r.error?'bad':'good')+'" role="status" tabindex="-1"><strong>'+(r.error?'⚠ '+e(r.label)+' did not work':'✓ '+e(r.label))+'</strong>'+(r.error?'<p>'+e(r.error.text).replace(/\n/g,'<br>')+'</p>'+(r.error.hint?'<p>💡 '+e(r.error.hint)+'</p>':''):r.html)+(r.commands.length?'<details><summary>The same work in the terminal</summary><pre>'+e(r.commands.join('\n'))+'</pre></details>':'')+'</div>')}
 if(!page){const all=labResources(run);parts.push('<h3>Overview</h3><p>Choose a service in the menu. Your resources appear here.</p><ul class="lc-all">'+all.map(([icon,type,name,state])=>'<li><span aria-hidden="true">'+icon+'</span> '+type+' <b>'+e(name)+'</b> · '+e(state)+'</li>').join('')+'</ul>')}
 else{
  parts.push('<h3>'+page.icon+' '+page.name+'</h3>'+(page.about?'<p>'+page.about+'</p>':''))
  if(act){
   const fields=act.fields?act.fields(x,item):[]
   parts.push('<form novalidate class="ls-form"><h4>'+act.label+(item?': '+e(item.name):'')+'</h4>'+(act.danger&&!fields.length?'<p>Do you really want to do this? It cannot be undone.</p>':'')+fields.map(([key,label,type,options,help])=>{
    const k=key.replace('?',''),v=ui.values?.[k]??'',er=ui.errors?.find(q=>q[0]===k)?.[1],id='lc-f-'+k,at='id="'+id+'" name="'+e(k)+'" autocomplete="off"'+(er?' aria-invalid="true"':'')+(er||help?' aria-describedby="'+id+'-h"':'')
    const input=type==='check'?'<label><input type="checkbox" '+at+(v?' checked':'')+'> '+e(label)+'</label>':'<label for="'+id+'">'+e(label)+(key.endsWith('?')?' (optional)':'')+'</label>'+(type==='select'?'<select '+at+'><option value="">'+(options.length?'Choose…':'Nothing to choose yet')+'</option>'+options.map(([a,t])=>'<option value="'+e(a)+'"'+(a===v?' selected':'')+'>'+e(t)+'</option>').join('')+'</select>':type==='area'?'<textarea rows="'+(options?9:3)+'" spellcheck="false" '+at+'>'+e(v)+'</textarea>'+(options?'<button type="button" data-example="'+e(k)+'">Use the example</button>':''):'<input type="text" '+(type==='number'?'inputmode="numeric" ':'')+'spellcheck="false" autocapitalize="off" '+at+' value="'+e(v)+'">')
    return '<div>'+input+(er||help?'<p id="'+id+'-h" class="'+(er?'ls-error':'lc-help')+'">'+e(er||help)+'</p>':'')+'</div>'}).join('')+'<div class="lc-buttons"><button class="btn'+(act.danger?' lc-danger':'')+'">'+act.label+'</button><button type="button" data-cancel>Cancel</button></div></form>')
  }
  {
   if(page.create)parts.push('<div class="lc-buttons">'+Object.entries(page.create).map(([k,a])=>button(k,a)).join('')+'</div>')
   if(ui.page!=='browser')parts.push(items.length?'<ul class="lc-items">'+items.map(i=>'<li><div class="lc-head"><strong>'+e(i.name)+'</strong><em class="'+(i.good?'ok':'')+'">'+e(i.state)+'</em></div>'+(i.facts.length?'<ul>'+i.facts.map(f=>'<li>'+e(f)+'</li>').join('')+'</ul>':'')+(page.actions&&!i.plain?'<div class="lc-buttons">'+Object.entries(page.actions).map(([k,a])=>button(k,a,i)).join('')+'</div>':'')+'</li>').join('')+'</ul>':'<p class="lc-empty">Nothing here yet.</p>')
  }
 }
 host.innerHTML=parts.join('')+'</div>'
 const q=s=>host.querySelector(s),all=s=>host.querySelectorAll(s)
 const work=(label,commands,show)=>{const r=labClick(run,commands);r.label=label;r.html=r.error?'':(show?show(r.out,{...run.x,run}):labShow(r.out));ui.result=r;ui.act=null;ui.item=null;ui.values=null;ui.errors=null;const seen=ui.page?labLook(run,ui.page):[];again();after([...r.done,...seen]);host.querySelector('.lc-result')?.focus({preventScroll:true});host.querySelector('.lc-result')?.scrollIntoView({block:'nearest'})}
 for(const b of all('[data-page]'))b.onclick=()=>{Object.assign(ui,{page:b.dataset.page||null,act:null,item:null,result:null,values:null,errors:null});const done=ui.page?labLook(run,ui.page):[];again();after(done);host.querySelector('[aria-current]')?.focus()}
 for(const b of all('[data-wait]'))b.onclick=()=>work(labWaitName(Number(b.dataset.wait))+' of practice time',['sleep '+b.dataset.wait])
 for(const b of all('[data-act]'))b.onclick=()=>{const i=b.dataset.item&&items.find(o=>o.id===b.dataset.item),a=(i?page.actions:page.create)[b.dataset.act];if(!a.fields&&!a.danger||a.fields&&!a.fields(x,i).length)return work(a.label+(i?': '+i.name:''),a.run({},x,i),a.show);Object.assign(ui,{act:b.dataset.act,item:i?.id||null,result:null,values:null,errors:null});again();(q('form input,form select,form textarea')||q('form .btn'))?.focus()}
 const form=q('form')
 if(form){
  q('[data-cancel]').onclick=()=>{ui.act=ui.item=ui.values=ui.errors=null;again()}
  for(const b of all('[data-example]'))b.onclick=()=>{const name=form.elements.name?.value.trim();form.elements[b.dataset.example].value=labExample(run,ui.page==='files'?name||null:null)||labExampleAny(run)}
  form.onsubmit=ev=>{
   ev.preventDefault();const [values,errors]=labForm(act.fields?act.fields(x,item):[],(k,t)=>t==='check'?form.elements[k].checked:t==='area'?form.elements[k].value:form.elements[k].value.trim())
   if(errors.length){ui.values=values;ui.errors=errors;again();host.querySelector('[aria-invalid]')?.focus();return}
   work(act.label+(item?': '+item.name:''),act.run(values,x,item),act.show)
   // After an error, open the form again with the same values.
   if(ui.result.error&&act.fields){Object.assign(ui,{act:Object.keys({...page.create,...page.actions}).find(k=>(page.create?.[k]||page.actions?.[k])===act),item:item?.id||null,values});again()}
  }
 }
}
const labExampleAny=run=>{for(const s of run.lab.steps)for(const c of labChunks(s.commands)){const m=/^(?:cat|printf)[^\n]*> ?([\w.]+)/m.exec(c);if(m&&m[1]!=='queue.json')return labExample(run,m[1])}return ''}
