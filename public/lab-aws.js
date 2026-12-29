// Practice terminal for the labs, part 2: a small simulated AWS. It keeps resources in memory only.
const labAccount='123456789012',labRegion='eu-central-1'
const labIp=t=>{const p=t.split('.').map(Number);return p.length===4&&p.every(n=>n>=0&&n<256)?p.reduce((n,x)=>n*256+x,0):NaN}
const labCidr=t=>{const m=/^([\d.]+)\/(\d+)$/.exec(t||''),size=m?2**(32-m[2]):0,start=m?labIp(m[1]):NaN;return m&&m[2]<=32&&start>=0&&start%size===0?{start,end:start+size,prefix:Number(m[2]),size}:null}
const labInside=(a,b)=>a.start>=b.start&&a.end<=b.end,labOverlap=(a,b)=>a.start<b.end&&b.start<a.end
// Key=a,Value=b and [{Key=a,Value=b}] and JSON, as the AWS CLI accepts them.
function labShort(text){
 const t=text.trim();if(/^[[{]\s*["{\]}]/.test(t))try{return JSON.parse(t)}catch{if(/^[[{]\s*"/.test(t))labFail('Error parsing parameter: Invalid JSON received.','Check the quotation marks and commas in the JSON text.')}
 let i=0
 const value=()=>{
  if(t[i]==='['){i++;const a=[];while(i<t.length&&t[i]!==']'){a.push(value());if(t[i]===',')i++}i++;return a}
  if(t[i]==='{'){i++;const o=object('}');i++;return o}
  let s='';while(i<t.length&&!',]}'.includes(t[i]))s+=t[i++];return s
 }
 const object=stop=>{
  const o={};let last
  while(i<t.length&&t[i]!==stop){
   const m=/^([\w:.-]+)=/.exec(t.slice(i))
   if(m){i+=m[0].length;last=m[1];o[last]=value()}else if(last){o[last]=[].concat(o[last],value())}else labFail("Error parsing parameter: Expected: '=', received: 'EOF' for input: "+t,'Write pairs such as Name=x,Values=y.')
   if(t[i]===',')i++
  }
  return o
 }
 return t[0]==='['||t[0]==='{'?value():object('')
}
function labNear(word,list){
 const distance=(a,b)=>{const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]}
 const best=list.map(x=>[distance(word,x),x]).sort((a,b)=>a[0]-b[0])[0]
 return best&&best[0]<=Math.max(2,word.length/3)?best[1]:null
}
// Small readers for the templates in the labs.
function labYaml(text){
 const rows=text.split('\n').map((t,n)=>({n:n+1,text:t.replace(/\s+#.*$|^#.*$/,'').trimEnd()})).filter(r=>r.text.trim()).map(r=>({...r,indent:/^ */.exec(r.text)[0].length,text:r.text.trim()}))
 let i=0
 const bad=r=>labFail('An error occurred (ValidationError) when calling the ValidateTemplate operation: Template format error: YAML not well-formed. (line '+(r?.n||rows.length)+')','Look at the spaces at the beginning of this line and at the colon after the name.')
 for(const r of rows)if(r.text.includes('\t'))bad(r)
 const scalar=s=>{
  let m
  if(m=/^!Ref\s+(\S+)$/.exec(s))return {Ref:m[1]}
  if(m=/^!GetAtt\s+(\S+)$/.exec(s))return {'Fn::GetAtt':m[1].split('.')}
  if(m=/^!Sub\s+(.+)$/.exec(s))return {'Fn::Sub':scalar(m[1])}
  if(m=/^\[(.*)\]$/.exec(s))return m[1].trim()?m[1].split(',').map(x=>scalar(x.trim())):[]
  if(m=/^(['"])(.*)\1$/.exec(s))return m[2]
  return s==='true'?true:s==='false'?false:s==='{}'?{}:/^-?\d+(\.\d+)?$/.test(s)?Number(s):s
 }
 const block=indent=>{
  if(rows[i].text.startsWith('- ')){
   const list=[]
   while(rows[i]?.indent===indent&&rows[i].text.startsWith('- ')){
    const r=rows[i],inner=r.text.slice(2).trim()
    if(/^[\w:]+:(\s|$)/.test(inner)&&!inner.startsWith('!')){r.text=inner;r.indent=indent+r.text.length-r.text.length+2;list.push(block(r.indent))}else{i++;list.push(scalar(inner))}
   }
   return list
  }
  const map={}
  while(rows[i]&&rows[i].indent===indent&&!rows[i].text.startsWith('- ')){
   const r=rows[i],m=/^([\w:.-]+|"[^"]+"):(?:\s+(.*))?$/.exec(r.text);if(!m)bad(r)
   i++
   if(m[2])map[m[1].replace(/"/g,'')]=scalar(m[2])
   else map[m[1]]=rows[i]&&(rows[i].indent>indent||rows[i].indent===indent&&rows[i].text.startsWith('- '))?block(rows[i].indent):null
  }
  if(rows[i]&&rows[i].indent>indent)bad(rows[i])
  return map
 }
 if(!rows.length)bad()
 const value=block(rows[0].indent);if(i<rows.length)bad(rows[i]);return value
}

class LabCloud{
 constructor(){
  const vpc='vpc-0'+labHex(16)
  this.r={vpc:{},subnet:{},igw:{},rt:{},sg:{},instance:{},bucket:{},queue:{},role:{},fn:{},map:{},log:{},stack:{}}
  this.drift={}
  this.addVpc(vpc,'172.31.0.0/16',true)
  this.azure=new LabAzure(this)
 }
 addVpc(id,cidr,isDefault=false){
  this.r.vpc[id]={id,cidr,isDefault,tags:{}}
  const rt='rtb-0'+labHex(16),sg='sg-0'+labHex(16)
  this.r.rt[rt]={id:rt,vpc:id,main:true,routes:[{DestinationCidrBlock:cidr,GatewayId:'local'}],assoc:[]}
  this.r.sg[sg]={id:sg,name:'default',about:'default VPC security group',vpc:id,rules:[],isDefault:true}
 }
 resolve(sh,name){
  if(name==='example.com'||name==='www.example.com')return ['2606:4700::6812:1a78','104.18.26.120']
  return this.azure.host(name)?['20.79.10.24']:null
 }
 http(sh,q){
  if(q.host==='example.com'||q.host==='www.example.com'){
   const ok=q.path==='/',body=ok?'<!doctype html><title>Example Domain</title><h1>Example Domain</h1>\n':'<!doctype html><title>Not found</title>\n'
   return {status:ok?200:404,head:'HTTP/2 '+(ok?200:404)+'\ncontent-type: text/html\ndate: '+new Date(sh.now()).toUTCString()+'\n',body}
  }
  const page=text=>({status:200,head:'HTTP/1.1 200 OK\ncontent-type: text/html\n',body:text+'\n'})
  const server=Object.values(this.r.instance).find(x=>x.ip===q.host)
  if(server){
   if(server.state!=='running')return 'timeout'
   const open=this.r.sg[server.sg]?.rules.some(r=>r.cidr==='0.0.0.0/0'&&(r.proto==='-1'||r.proto==='tcp'&&r.from<=q.port&&r.to>=q.port))
   if(!open||q.scheme==='https')return open?'refused':'timeout'
   const text=/echo "([^"]*)" > \/var\/www\/html\/index\.html/.exec(server.script)
   return q.port===80&&/httpd/.test(server.script)&&/systemctl (enable --now|start) httpd/.test(server.script)&&sh.now()>server.start+60000?page(text?text[1]:'It works!'):'refused'
  }
  return this.azure.http(sh,q,page)
 }
 // Work that the cloud does while time passes: Lambda reads its queues.
 tick(sh){
  this.azure.settle(sh)
  for(const f of Object.values(this.r.fn))if(f.ready<=sh.now())f.state='Active'
  for(const m of Object.values(this.r.map)){
   const q=Object.values(this.r.queue).find(x=>x.arn===m.queue),f=this.r.fn[m.fn];if(!q||!f)continue
   for(let n=0;n<50;n++){
    const msg=q.messages.filter(x=>Math.max(x.visible,m.start)<=sh.now()).sort((a,b)=>a.visible-b.visible)[0];if(!msg)break
    if(this.overLimit(q,msg))continue
    const t=Math.max(msg.visible,m.start)+800,log=this.r.log['/aws/lambda/'+m.fn]??=[],id=labUuid()
    msg.count++
    let order,error;try{order=JSON.parse(msg.body);if(order?.id===undefined)error="'id'"}catch{error='Expecting value: line 1 column 1 (char 0)'}
    log.push({t,text:'START RequestId: '+id+' Version: $LATEST'},{t,text:error?JSON.stringify({message:msg.id,error}):JSON.stringify({orderId:order.id,status:'email queued'})},{t:t+3,text:'END RequestId: '+id})
    if(!error||!f.reports&&f.catches)q.messages.splice(q.messages.indexOf(msg),1)
    else msg.visible=t+q.timeout*1000
   }
  }
 }
 overLimit(q,msg){
  if(!q.redrive||msg.count<q.redrive.max)return false
  const dead=Object.values(this.r.queue).find(x=>x.arn===q.redrive.arn)
  q.messages.splice(q.messages.indexOf(msg),1);dead?.messages.push({...msg,visible:msg.visible,count:msg.count});return true
 }
 param(sh,name,v){
  const m=/^(fileb?):\/\/(.+)$/.exec(v||'')
  if(!m)return v
  if(!Object.hasOwn(sh.files,m[2]))labFail("Error parsing parameter '--"+name+"': Unable to load paramfile "+v+": [Errno 2] No such file or directory: '"+m[2]+"'",'Create the file '+m[2]+' first. Type ls to see your files.')
  return sh.files[m[2]]
 }
 // Reads --options for both command lines. spec: "name! other flag?" (! = needed, ? = without a value)
 options(args,spec,azure,common){
  const rules=Object.fromEntries((spec+' '+common).trim().split(/\s+/).map(x=>[x.replace(/[!?]$/,''),x.slice(-1)])),got={},rest=[]
  let name
  const usage=t=>(azure?'':'\naws: error: ')+t
  for(const x of args){
   const m=/^--([\w-]+)(?:=([^]*))?$/.exec(x)||(azure&&/^-(\w)$/.exec(x)&&[0,{g:'resource-group',n:'name',l:'location',o:'output',y:'yes',p:'policy'}[x[1]]||x[1]])
   if(m){name=m[1];if(!(name in rules)){const near=labNear(name,Object.keys(rules));labFail(azure?'unrecognized arguments: '+x:'Unknown options: '+x,near?'Did you mean --'+near+'?':'The practice terminal does not know this option for this command. Options here: '+Object.keys(rules).map(k=>'--'+k).join(' '))}
    got[name]??=[];if(m[2]!==undefined)got[name].push(m[2]);if(rules[name]==='?')name=undefined}
   else if(name)got[name].push(x)
   else rest.push(x)
  }
  const missing=Object.keys(rules).filter(k=>rules[k]==='!'&&!got[k])
  if(missing.length)labFail(usage('the following arguments are required: '+missing.map(k=>'--'+k).join(', ')),'Add '+missing.map(k=>'--'+k).join(' and ')+' to the command.')
  for(const k in got)if(rules[k]!=='?'&&!got[k].length)labFail(usage('argument --'+k+': expected '+(azure?'at least ':'')+'one argument'),'Write a value after --'+k+'.')
  const a=k=>got[k]?.join(' ');a.list=k=>got[k]||[];a.has=k=>k in got;a.rest=rest
  return a
 }
 aws(sh,args){
  const common='query output region no-cli-pager? profile'
  if(!args.length||args[0]==='help'||args[1]==='help')return 'AWS commands in this practice terminal:\n'+Object.keys(labAwsCommands).filter(k=>!args[1]||args[0]==='help'||k.startsWith(args[0]+' ')).map(k=>'  aws '+k).join('\n')
  if(args[0]==='--version')return 'aws-cli/2 (practice)'
  const size=args[1]==='wait'?3:2,key=args.slice(0,size).join(' '),command=Object.hasOwn(labAwsCommands,key)&&labAwsCommands[key]
  if(!command){const near=labNear(key,Object.keys(labAwsCommands));labFail('aws: error: argument '+(Object.keys(labAwsCommands).some(k=>k.startsWith(args[0]+' '))?'operation':'command')+': Invalid choice: '+key,(near?'Did you mean “aws '+near+'”? ':'')+'This terminal knows the commands of the labs. Type aws help for the list.')}
  const a=this.options(args.slice(size),command[0],false,common)
  if(a.rest.length&&!command[2])labFail('aws: error: unrecognized arguments: '+a.rest.join(' '),'A value stands without an option in front of it. Check for a missing --option or missing quotation marks.')
  if(a.has('region')&&a('region')!==labRegion)labFail('This practice terminal works in '+labRegion+' only.','Leave out --region.')
  this.operation=args[size-1].split('-').map(x=>x[0].toUpperCase()+x.slice(1)).join('')
  const result=command[1].call(this,a,sh)
  if(typeof result==='string'||result===undefined)return result
  return labPrint(a.has('query')?labQuery(a('query'),result):result,a('output'))
 }
 error(code,text,hint){labFail('An error occurred ('+code+') when calling the '+this.operation+' operation: '+text,hint)}
 find(kind,id,what,code){return this.r[kind][id]||this.error(code||'Invalid'+what+'ID.NotFound','The '+what+" ID '"+id+"' does not exist",'Check the ID with a describe or list command.')}
 tags(a){const t=a('tag-specifications');return t?Object.fromEntries([].concat(labShort(t)).flatMap(x=>x.Tags||[]).map(x=>[x.Key,x.Value])):{}}
 filtered(list,a,fields){
  for(const f of a.list('filters').map(labShort).flat()){
   const get=fields[f.Name];if(!get)this.error('InvalidParameterValue',"The filter '"+f.Name+"' is invalid",'Filters here: '+Object.keys(fields).join(', '))
   const values=[].concat(f.Values??[]);list=list.filter(x=>[].concat(get(x)).some(v=>values.includes(String(v))))
  }
  return list
 }
 createQueue(name,attributes,stack){
  if(!/^[\w-]{1,80}(\.fifo)?$/.test(name||''))this.error('InvalidParameterValue','Can only include alphanumeric characters, hyphens, or underscores. 1 to 80 in length')
  const url='https://sqs.'+labRegion+'.amazonaws.com/'+labAccount+'/'+name
  if(this.r.queue[url]&&Object.keys(attributes).length)this.error('QueueNameExists','A queue already exists with the same name and a different value for an attribute','Choose another name, or delete the first queue.')
  this.r.queue[url]??={url,name,arn:'arn:aws:sqs:'+labRegion+':'+labAccount+':'+name,timeout:30,redrive:null,messages:[],stack}
  this.queueAttributes(this.r.queue[url],attributes);return this.r.queue[url]
 }
 queueAttributes(q,values){
  for(const [k,v] of Object.entries(values)){
   if(k==='VisibilityTimeout'){if(!/^\d+$/.test(v)||v>43200)this.error('InvalidAttributeValue','Invalid value for the parameter VisibilityTimeout.','Use a number of seconds from 0 to 43200.');q.timeout=Number(v)}
   else if(k==='RedrivePolicy'){
    let p;try{p=typeof v==='string'?JSON.parse(v):v}catch{this.error('InvalidParameterValue','Value '+v+' for parameter RedrivePolicy is invalid. Reason: Redrive policy is not a valid JSON map.','Check the quotation marks and backslashes in the file.')}
    if(!Object.values(this.r.queue).some(x=>x.arn===p.deadLetterTargetArn))this.error('InvalidParameterValue','Value for parameter RedrivePolicy is invalid. Reason: Dead letter target does not exist.','Create the second queue first and check the variable with its ARN.')
    q.redrive={arn:p.deadLetterTargetArn,max:Number(p.maxReceiveCount)}
   }else if(!['MessageRetentionPeriod','DelaySeconds'].includes(k))this.error('InvalidAttributeName','Unknown Attribute '+k+'.')
  }
 }
 queue(url){return this.r.queue[url]||this.error('AWS.SimpleQueueService.NonExistentQueue','The specified queue does not exist.','Check the address with aws sqs list-queues.')}
 createBucket(name,stack){
  if(!/^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/.test(name||''))labFail('make_bucket failed: s3://'+name+' An error occurred (InvalidBucketName) when calling the CreateBucket operation: The specified bucket is not valid.','Use 3 to 63 small letters, numbers and dashes.')
  if(this.r.bucket[name]||/^(test|my-?bucket|bucket|shop|photos|shop-photos)$/.test(name))labFail('make_bucket failed: s3://'+name+' An error occurred ('+(this.r.bucket[name]?'BucketAlreadyOwnedByYou':'BucketAlreadyExists')+') when calling the CreateBucket operation: The requested bucket name is not available.','Bucket names are shared by all customers. Add numbers that make your name unique.')
  return this.r.bucket[name]={name,versioning:'',versions:[],stack}
 }
 bucket(name){return this.r.bucket[name]||this.error('NoSuchBucket','The specified bucket does not exist','Check the name with aws s3 ls.')}
 putObject(b,key,body,sh){
  if(b.versioning!=='Enabled')b.versions=b.versions.filter(v=>v.key!==key)
  b.versions.unshift({key,body,id:b.versioning==='Enabled'?labHex(32):'null',time:sh.stamp(),marker:false})
 }
 latest(b,key){const v=b.versions.find(x=>x.key===key);return v&&!v.marker?v:null}
 deleteVersion(b,key,id,sh){
  if(id){b.versions=b.versions.filter(v=>!(v.key===key&&v.id===id));return}
  if(b.versioning==='Enabled')b.versions.unshift({key,id:labHex(32),time:sh.stamp(),marker:true})
  else b.versions=b.versions.filter(v=>v.key!==key)
 }
 // CloudFormation, for the two resource types of the lab.
 template(text){
  const t=text.trim().startsWith('{')?JSON.parse(text):labYaml(text)
  const bad=(m,h)=>labFail('An error occurred (ValidationError) when calling the '+this.operation+' operation: '+m,h)
  if(!t.Resources||!Object.keys(t.Resources).length)bad('Template format error: At least one Resources member must be defined.')
  for(const [k,r] of Object.entries(t.Resources))if(!['AWS::S3::Bucket','AWS::SQS::Queue'].includes(r?.Type))bad('Template format error: Unrecognized resource types: ['+r?.Type+'] in '+k,'This practice cloud knows AWS::S3::Bucket and AWS::SQS::Queue.')
  const refs=x=>x&&typeof x==='object'?x.Ref?[x.Ref]:Object.values(x).flatMap(refs):[]
  const unknown=[...refs(t.Resources),...refs(t.Outputs)].filter(x=>!t.Resources[x]&&!t.Parameters?.[x]&&!x.startsWith('AWS::'))
  if(unknown.length)bad('Template format error: Unresolved resource dependencies ['+unknown+'] in the Resources block of the template','A !Ref names something that is not in the template.')
  return t
 }
 stackValues(t,given,old={}){
  return Object.fromEntries(Object.entries(t.Parameters||{}).map(([k,p])=>{const v=given[k]??old[k]??p.Default;if(v===undefined)this.error('ValidationError','Parameters: ['+k+'] must have values');if(p.Type==='Number'&&isNaN(v))this.error('ValidationError',"Parameter '"+k+"' must be a number.");return [k,String(v)]}))
 }
 stackProps(t,values,made={}){
  const see=x=>!x||typeof x!=='object'?x:Array.isArray(x)?x.map(see):x.Ref?values[x.Ref]??made[x.Ref]??x.Ref:x['Fn::Sub']?String(x['Fn::Sub']).replace(/\$\{([\w:]+)\}/g,(_,k)=>values[k]??made[k]??(k==='AWS::AccountId'?labAccount:k==='AWS::Region'?labRegion:k)):x['Fn::GetAtt']?made[x['Fn::GetAtt'][0]]??'':Object.fromEntries(Object.entries(x).map(([k,v])=>[k,see(v)]))
  return see
 }
 stackPlan(stack,t,values){
  const see=this.stackProps(t,values),plan=[]
  for(const [k,r] of Object.entries(t.Resources)){
   const old=stack?.resources[k],next=see(r.Properties||{})
   if(!old)plan.push({Action:'Add',LogicalResourceId:k,ResourceType:r.Type})
   else if(JSON.stringify(old.props)!==JSON.stringify(next)){const nameKey=r.Type==='AWS::S3::Bucket'?'BucketName':'QueueName';plan.push({Action:'Modify',LogicalResourceId:k,PhysicalResourceId:old.id,ResourceType:r.Type,Replacement:old.props[nameKey]!==next[nameKey]?'True':'False'})}
  }
  for(const k in stack?.resources)if(!t.Resources[k])plan.push({Action:'Remove',LogicalResourceId:k,PhysicalResourceId:stack.resources[k].id,ResourceType:stack.resources[k].type})
  return plan
 }
 stackApply(stack,t,values){
  const see=this.stackProps(t,values),made={}
  const drop=r=>{if(r.type==='AWS::SQS::Queue')delete this.r.queue[r.id];else delete this.r.bucket[r.id]}
  for(const c of this.stackPlan(stack,t,values)){
   const k=c.LogicalResourceId,old=stack.resources[k]
   if(c.Action==='Remove'){drop(old);delete stack.resources[k];continue}
   if(c.Action==='Modify'&&c.Replacement==='False'){old.props=see(t.Resources[k].Properties||{});this.stackSet(old);continue}
   const props=see(t.Resources[k].Properties||{}),r={type:c.ResourceType,props}
   r.id=r.type==='AWS::SQS::Queue'?this.createQueue(props.QueueName||stack.name+'-'+k+'-'+labHex(12),{},stack.name).url:this.createBucket(props.BucketName||(stack.name+'-'+k+'-'+labHex(12)).toLowerCase(),stack.name).name
   if(old)drop(old)
   stack.resources[k]=r;this.stackSet(r)
  }
  for(const k in stack.resources)made[k]=stack.resources[k].id
  stack.template=t;stack.values=values
  stack.outputs=Object.entries(t.Outputs||{}).map(([k,o])=>({OutputKey:k,OutputValue:String(this.stackProps(t,values,made)(o.Value))}))
 }
 stackSet(r){
  if(r.type==='AWS::SQS::Queue'){if(r.props.VisibilityTimeout!==undefined)this.r.queue[r.id].timeout=Number(r.props.VisibilityTimeout)}
  else{const b=this.r.bucket[r.id];b.versioning=r.props.VersioningConfiguration?.Status||'';b.days=Number(r.props.LifecycleConfiguration?.Rules?.[0]?.NoncurrentVersionExpiration?.NoncurrentDays)||0}
 }
 stack(name){return this.r.stack[name]||this.error('ValidationError','Stack with id '+name+' does not exist','There is no stack with this name now. After a clean-up, this is what you want to see.')}
 driftOf(s){
  return Object.entries(s.resources).map(([k,r])=>{
   const now=r.type==='AWS::SQS::Queue'?{p:'/VisibilityTimeout',want:r.props.VisibilityTimeout,is:this.r.queue[r.id]?.timeout}:{p:'/VersioningConfiguration/Status',want:r.props.VersioningConfiguration?.Status,is:this.r.bucket[r.id]?.versioning||undefined}
   const gone=r.type==='AWS::SQS::Queue'?!this.r.queue[r.id]:!this.r.bucket[r.id]
   const same=now.want===undefined||String(now.want)===String(now.is)
   return {LogicalResourceId:k,PhysicalResourceId:r.id,ResourceType:r.type,StackResourceDriftStatus:gone?'DELETED':same?'IN_SYNC':'MODIFIED',PropertyDifferences:gone||same?[]:[{PropertyPath:now.p,ExpectedValue:String(now.want),ActualValue:String(now.is),DifferenceType:'NOT_EQUAL'}]}
  })
 }
 az(sh,args){return this.azure.run(sh,args)}
}
const labMessage=(m,q,names)=>({MessageId:m.id,ReceiptHandle:m.handle,Body:m.body,...(names.length?{Attributes:{ApproximateReceiveCount:String(m.count)}}:{})})
const labSgRule=(g,r)=>({SecurityGroupRuleId:r.id,GroupId:g.id,IsEgress:false,IpProtocol:r.proto,FromPort:r.from,ToPort:r.to,...(r.cidr?{CidrIpv4:r.cidr}:{ReferencedGroupInfo:{GroupId:r.group}})})
const labInstance=(x,sh)=>({InstanceId:x.id,ImageId:x.image,InstanceType:x.type,State:{Name:x.state},PublicIpAddress:x.ip,SecurityGroups:[{GroupId:x.sg}],Tags:Object.entries(x.tags).map(([Key,Value])=>({Key,Value}))})
const labS3Path=(t,hint)=>{const m=/^s3:\/\/([^/]*)\/?(.*)$/.exec(t||'');if(!m||!m[1])labFail('\nusage: aws s3 <command> <S3Uri>\nError: Invalid argument type',hint||'Write the bucket as s3://name.');return m}
const labAwsCommands={
 'sts get-caller-identity':['',()=>({UserId:'AROAPRACTICE:learner',Account:labAccount,Arn:'arn:aws:sts::'+labAccount+':assumed-role/Practice/learner'})],
 'ssm get-parameter':['name!',function(a){return a('name').startsWith('/aws/service/ami-amazon-linux-latest/')?{Parameter:{Name:a('name'),Type:'String',Value:'ami-0c1a2b3c4d5e6f708'}}:this.error('ParameterNotFound','','Check the long name of the parameter letter by letter.')}],
 's3 mb':['',function(a){const [,name]=labS3Path(a.rest[0]);this.createBucket(name);return 'make_bucket: '+name},true],
 's3 ls':['',function(a){
  if(!a.rest[0])return Object.values(this.r.bucket).map(b=>'2026-12-29 10:00:00 '+b.name).join('\n')
  const [,name,prefix]=labS3Path(a.rest[0]),b=this.bucket(name)
  return [...new Set(b.versions.map(v=>v.key))].filter(k=>k.startsWith(prefix)&&this.latest(b,k)).map(k=>'2026-12-29 10:00:00 '+String(this.latest(b,k).body.length).padStart(10)+' '+k).join('\n')
 },true],
 's3 cp':['',function(a,sh){
  const [from,to]=a.rest;if(!to)labFail('aws: error: the following arguments are required: paths','Write the source first and then the target.')
  if(to.startsWith('s3://')){
   if(!Object.hasOwn(sh.files,from))labFail('The user-provided path '+from+' does not exist.','Create the file first. Type ls to see your files.')
   const [,name,key]=labS3Path(to),b=this.bucket(name),k=!key||key.endsWith('/')?key+from:key;this.putObject(b,k,sh.files[from],sh);return 'upload: ./'+from+' to s3://'+name+'/'+k
  }
  const [,name,key]=labS3Path(from),v=this.latest(this.bucket(name),key)
  if(!v)labFail('fatal error: An error occurred (404) when calling the HeadObject operation: Key "'+key+'" does not exist','A delete marker can hide the file. Look at the versions.')
  if(to==='-')return v.body
  sh.files[to==='.'?key.split('/').at(-1):to]=v.body;return 'download: '+from+' to ./'+to
 },true],
 's3 rm':['recursive?',function(a,sh){const [,name,key]=labS3Path(a.rest[0]),b=this.bucket(name),keys=a.has('recursive')?[...new Set(b.versions.map(v=>v.key))].filter(k=>k.startsWith(key)&&this.latest(b,k)):[key];for(const k of keys)this.deleteVersion(b,k,null,sh);return keys.map(k=>'delete: s3://'+name+'/'+k).join('\n')},true],
 's3 rb':['force?',function(a){const [,name]=labS3Path(a.rest[0]),b=this.bucket(name);if(b.versions.length)labFail('remove_bucket failed: s3://'+name+' An error occurred (BucketNotEmpty) when calling the DeleteBucket operation: The bucket you tried to delete is not empty. You must delete all versions in the bucket.','Old versions and delete markers also count. Delete them first.');delete this.r.bucket[name];return 'remove_bucket: '+name},true],
 's3api get-public-access-block':['bucket!',function(a){this.bucket(a('bucket'));return {PublicAccessBlockConfiguration:{BlockPublicAcls:true,IgnorePublicAcls:true,BlockPublicPolicy:true,RestrictPublicBuckets:true}}}],
 's3api put-bucket-versioning':['bucket! versioning-configuration!',function(a){const b=this.bucket(a('bucket')),v=labShort(a('versioning-configuration')).Status;if(!['Enabled','Suspended'].includes(v))this.error('MalformedXML','The XML you provided was not well-formed','Use Status=Enabled or Status=Suspended, with a capital letter.');b.versioning=v}],
 's3api get-bucket-versioning':['bucket!',function(a){const b=this.bucket(a('bucket'));return b.versioning?{Status:b.versioning}:undefined}],
 's3api list-object-versions':['bucket! prefix',function(a){
  const b=this.bucket(a('bucket')),seen=new Set(),out={}
  for(const v of b.versions.filter(v=>v.key.startsWith(a('prefix')||''))){(out[v.marker?'DeleteMarkers':'Versions']??=[]).push({...(v.marker?{}:{Size:v.body.length}),Key:v.key,VersionId:v.id,IsLatest:!seen.has(v.key),LastModified:v.time});seen.add(v.key)}
  return out
 }],
 's3api delete-object':['bucket! key! version-id',function(a,sh){
  const b=this.bucket(a('bucket')),id=a('version-id'),v=b.versions.find(x=>x.key===a('key')&&x.id===id)
  if(id&&!v)this.error('NoSuchVersion','The specified version does not exist.','List the versions again and copy the right VersionId.')
  this.deleteVersion(b,a('key'),id,sh);return id?{...(v.marker?{DeleteMarker:true}:{}),VersionId:id}:b.versioning==='Enabled'?{DeleteMarker:true,VersionId:b.versions[0].id}:undefined
 }],
 's3api delete-objects':['bucket! delete!',function(a,sh){
  const b=this.bucket(a('bucket')),d=labShort(this.param(sh,'delete',a('delete')))
  if(!d?.Objects)this.error('MalformedXML','The XML you provided was not well-formed or did not validate against our published schema','The list of objects is empty. Perhaps nothing is left to delete.')
  for(const o of d.Objects)this.deleteVersion(b,o.Key,o.VersionId,sh);return {Deleted:d.Objects}
 }],
 'ec2 create-vpc':['cidr-block! tag-specifications',function(a){
  const c=labCidr(a('cidr-block'));if(!c)this.error('InvalidParameterValue','Value ('+a('cidr-block')+') for parameter cidrBlock is invalid. This is not a valid CIDR block.','Write an address range such as 10.20.0.0/16. The first address must fit the size.')
  if(c.prefix<16||c.prefix>28)this.error('InvalidVpc.Range',"The CIDR '"+a('cidr-block')+"' is invalid.",'A VPC can be between /16 and /28.')
  const id='vpc-0'+labHex(16);this.addVpc(id,a('cidr-block'));this.r.vpc[id].tags=this.tags(a);return {Vpc:{VpcId:id,CidrBlock:a('cidr-block'),State:'pending',IsDefault:false}}
 }],
 'ec2 describe-vpcs':['filters vpc-ids',function(a){let l=Object.values(this.r.vpc);if(a.has('vpc-ids'))l=a.list('vpc-ids').map(x=>this.find('vpc',x,'Vpc'));return {Vpcs:this.filtered(l,a,{cidr:x=>x.cidr,'cidr-block':x=>x.cidr,'is-default':x=>x.isDefault,'vpc-id':x=>x.id,'tag:Name':x=>x.tags.Name}).map(x=>({VpcId:x.id,CidrBlock:x.cidr,IsDefault:x.isDefault,State:'available'}))}}],
 'ec2 delete-vpc':['vpc-id!',function(a){
  const v=this.find('vpc',a('vpc-id'),'Vpc'),of=k=>Object.values(this.r[k]).filter(x=>x.vpc===v.id&&!x.main&&!x.isDefault),left=[...of('subnet').map(()=>'a subnet'),...of('sg').map(x=>'the security group '+x.name),...of('rt').map(()=>'a route table'),...of('igw').map(()=>'an internet gateway')]
  if(left.length)this.error('DependencyViolation',"The vpc '"+v.id+"' has dependencies and cannot be deleted.",'Still in this network: '+[...new Set(left)].join(', ')+'.')
  delete this.r.vpc[v.id];for(const k of ['rt','sg'])for(const x of Object.values(this.r[k]))if(x.vpc===v.id)delete this.r[k][x.id]
 }],
 'ec2 create-subnet':['vpc-id! cidr-block! availability-zone tag-specifications',function(a){
  const v=this.find('vpc',a('vpc-id'),'Vpc'),t=a('cidr-block'),c=labCidr(t)
  if(!c)this.error('InvalidParameterValue','Value ('+t+') for parameter cidrBlock is invalid. This is not a valid CIDR block.','Write a range such as 10.20.1.0/24.')
  if(!labInside(c,labCidr(v.cidr))||c.prefix>28)this.error('InvalidSubnet.Range',"The CIDR '"+t+"' is invalid.",c.prefix>28?'The smallest subnet in AWS is /28.':'The subnet must be inside the network '+v.cidr+'.')
  const other=Object.values(this.r.subnet).find(s=>s.vpc===v.id&&labOverlap(labCidr(s.cidr),c));if(other)this.error('InvalidSubnet.Conflict',"The CIDR '"+t+"' conflicts with another subnet",'It overlaps with '+other.cidr+'.')
  const zone=a('availability-zone')||labRegion+'a';if(!/^eu-central-1[abc]$/.test(zone))this.error('InvalidParameterValue','Value ('+zone+') for parameter availabilityZone is invalid.','Zones here: eu-central-1a, eu-central-1b, eu-central-1c.')
  const id='subnet-0'+labHex(16);this.r.subnet[id]={id,vpc:v.id,cidr:t,zone,tags:this.tags(a)};return {Subnet:{SubnetId:id,VpcId:v.id,CidrBlock:t,AvailabilityZone:zone,AvailableIpAddressCount:c.size-5}}
 }],
 'ec2 describe-subnets':['subnet-ids filters',function(a){let l=Object.values(this.r.subnet);if(a.has('subnet-ids'))l=a.list('subnet-ids').map(x=>this.find('subnet',x,'Subnet'));return {Subnets:this.filtered(l,a,{'vpc-id':x=>x.vpc,'subnet-id':x=>x.id,cidr:x=>x.cidr}).map(x=>({SubnetId:x.id,VpcId:x.vpc,CidrBlock:x.cidr,AvailabilityZone:x.zone,AvailableIpAddressCount:labCidr(x.cidr).size-5}))}}],
 'ec2 delete-subnet':['subnet-id!',function(a){const s=this.find('subnet',a('subnet-id'),'Subnet');delete this.r.subnet[s.id];for(const t of Object.values(this.r.rt))t.assoc=t.assoc.filter(x=>x.subnet!==s.id)}],
 'ec2 describe-availability-zones':['',()=>({AvailabilityZones:['a','b','c'].map((z,i)=>({ZoneName:labRegion+z,ZoneId:'euc1-az'+[2,3,1][i],State:'available'}))})],
 'ec2 create-internet-gateway':['tag-specifications',function(a){const id='igw-0'+labHex(16);this.r.igw[id]={id,vpc:null,tags:this.tags(a)};return {InternetGateway:{InternetGatewayId:id,Attachments:[]}}}],
 'ec2 attach-internet-gateway':['internet-gateway-id! vpc-id!',function(a){const g=this.find('igw',a('internet-gateway-id'),'internetGateway','InvalidInternetGatewayID.NotFound'),v=this.find('vpc',a('vpc-id'),'Vpc');if(g.vpc)this.error('Resource.AlreadyAssociated','resource '+g.id+' is already attached to network '+g.vpc);if(Object.values(this.r.igw).some(x=>x.vpc===v.id))this.error('InvalidParameterValue','Network '+v.id+' already has an internet gateway attached');g.vpc=v.id}],
 'ec2 detach-internet-gateway':['internet-gateway-id! vpc-id!',function(a){const g=this.find('igw',a('internet-gateway-id'),'internetGateway','InvalidInternetGatewayID.NotFound');if(g.vpc!==a('vpc-id'))this.error('Gateway.NotAttached','resource '+g.id+' is not attached to network '+a('vpc-id'));g.vpc=null}],
 'ec2 delete-internet-gateway':['internet-gateway-id!',function(a){const g=this.find('igw',a('internet-gateway-id'),'internetGateway','InvalidInternetGatewayID.NotFound');if(g.vpc)this.error('DependencyViolation',"The internetGateway '"+g.id+"' has dependencies and cannot be deleted.",'Detach it from the network first.');delete this.r.igw[g.id]}],
 'ec2 create-route-table':['vpc-id! tag-specifications',function(a){const v=this.find('vpc',a('vpc-id'),'Vpc'),id='rtb-0'+labHex(16);this.r.rt[id]={id,vpc:v.id,routes:[{DestinationCidrBlock:v.cidr,GatewayId:'local'}],assoc:[],tags:this.tags(a)};return {RouteTable:{RouteTableId:id,VpcId:v.id,Routes:this.r.rt[id].routes}}}],
 'ec2 create-route':['route-table-id! destination-cidr-block! gateway-id!',function(a){
  const t=this.find('rt',a('route-table-id'),'routeTable','InvalidRouteTableID.NotFound'),g=this.find('igw',a('gateway-id'),'gateway','InvalidGatewayID.NotFound'),d=a('destination-cidr-block')
  if(!labCidr(d))this.error('InvalidParameterValue','Value ('+d+') for parameter destinationCidrBlock is invalid.','For the whole internet, write 0.0.0.0/0.')
  if(g.vpc!==t.vpc)this.error('InvalidParameterValue','route table '+t.id+' and network gateway '+g.id+' belong to different networks','Attach the internet gateway to the network first.')
  if(t.routes.some(r=>r.DestinationCidrBlock===d))this.error('RouteAlreadyExists','The route identified by '+d+' already exists.')
  t.routes.push({DestinationCidrBlock:d,GatewayId:g.id});return {Return:true}
 }],
 'ec2 associate-route-table':['route-table-id! subnet-id!',function(a){const t=this.find('rt',a('route-table-id'),'routeTable','InvalidRouteTableID.NotFound'),s=this.find('subnet',a('subnet-id'),'Subnet');for(const x of Object.values(this.r.rt))x.assoc=x.assoc.filter(y=>y.subnet!==s.id);const id='rtbassoc-0'+labHex(16);t.assoc.push({id,subnet:s.id});return {AssociationId:id,AssociationState:{State:'associated'}}}],
 'ec2 disassociate-route-table':['association-id!',function(a){for(const t of Object.values(this.r.rt))t.assoc=t.assoc.filter(x=>x.id!==a('association-id'))}],
 'ec2 describe-route-tables':['filters route-table-ids',function(a){let l=Object.values(this.r.rt);if(a.has('route-table-ids'))l=a.list('route-table-ids').map(x=>this.find('rt',x,'routeTable','InvalidRouteTableID.NotFound'));return {RouteTables:this.filtered(l,a,{'vpc-id':x=>x.vpc,'route-table-id':x=>x.id,'association.main':x=>!!x.main}).map(t=>({RouteTableId:t.id,VpcId:t.vpc,Associations:[...(t.main?[{Main:true}]:[]),...t.assoc.map(x=>({RouteTableAssociationId:x.id,SubnetId:x.subnet,Main:false}))],Routes:t.routes}))}}],
 'ec2 delete-route-table':['route-table-id!',function(a){const t=this.find('rt',a('route-table-id'),'routeTable','InvalidRouteTableID.NotFound');if(t.assoc.length||t.main)this.error('DependencyViolation',"The routeTable '"+t.id+"' has dependencies and cannot be deleted.",t.main?'The main table belongs to the network.':'A subnet still uses it. Delete the subnet first.');delete this.r.rt[t.id]}],
 'ec2 create-security-group':['group-name! description! vpc-id tag-specifications',function(a){
  const v=a.has('vpc-id')?this.find('vpc',a('vpc-id'),'Vpc'):Object.values(this.r.vpc).find(x=>x.isDefault),name=a('group-name')
  if(/^sg-/.test(name))this.error('InvalidParameterValue','Value ('+name+') for parameter groupName is invalid. Names may not begin with sg-')
  if(Object.values(this.r.sg).some(g=>g.vpc===v.id&&g.name===name))this.error('InvalidGroup.Duplicate',"The security group '"+name+"' already exists for VPC '"+v.id+"'",'Use another name, or delete the first group.')
  const id='sg-0'+labHex(16);this.r.sg[id]={id,name,about:a('description'),vpc:v.id,rules:[]};return {GroupId:id}
 }],
 'ec2 authorize-security-group-ingress':['group-id! protocol! port cidr source-group',function(a){
  const g=this.find('sg',a('group-id'),'group','InvalidGroup.NotFound'),p=/^(\d+)(?:-(\d+))?$/.exec(a('port')||'')
  if(!a.has('cidr')&&!a.has('source-group'))this.error('MissingParameter','The request must contain the parameter cidrIp or a source group','Say who may connect: --cidr or --source-group.')
  if(!p||p[1]>65535)this.error('InvalidParameterValue','Invalid value for portRange. Must specify both from and to ports with TCP/UDP.','Add --port with a number, for example --port 80.')
  if(a.has('cidr')&&!labCidr(a('cidr')))this.error('InvalidParameterValue','CIDR block '+a('cidr')+' is malformed','For everyone, write 0.0.0.0/0.')
  if(a.has('source-group'))this.find('sg',a('source-group'),'group','InvalidGroup.NotFound')
  const r={id:'sgr-0'+labHex(16),proto:a('protocol'),from:Number(p[1]),to:Number(p[2]||p[1]),cidr:a('cidr'),group:a('source-group')}
  if(g.rules.some(x=>x.proto===r.proto&&x.from===r.from&&x.to===r.to&&x.cidr===r.cidr&&x.group===r.group))this.error('InvalidPermission.Duplicate','the specified rule already exists')
  g.rules.push(r);return {Return:true,SecurityGroupRules:[labSgRule(g,r)]}
 }],
 'ec2 revoke-security-group-ingress':['group-id! security-group-rule-ids protocol port cidr source-group',function(a){const g=this.find('sg',a('group-id'),'group','InvalidGroup.NotFound'),n=g.rules.length;g.rules=g.rules.filter(r=>a.has('security-group-rule-ids')?!a.list('security-group-rule-ids').includes(r.id):!(r.proto===a('protocol')&&String(r.from)===a('port')&&r.cidr===a('cidr')&&r.group===a('source-group')));if(n===g.rules.length)this.error('InvalidPermission.NotFound','The specified rule does not exist in this security group.');return {Return:true}}],
 'ec2 describe-security-groups':['group-ids filters',function(a){let l=Object.values(this.r.sg);if(a.has('group-ids'))l=a.list('group-ids').map(x=>this.find('sg',x,'group','InvalidGroup.NotFound'));return {SecurityGroups:this.filtered(l,a,{'vpc-id':x=>x.vpc,'group-name':x=>x.name,'group-id':x=>x.id}).map(g=>({GroupId:g.id,GroupName:g.name,Description:g.about,VpcId:g.vpc,IpPermissions:g.rules.map(r=>({IpProtocol:r.proto,FromPort:r.from,ToPort:r.to,IpRanges:r.cidr?[{CidrIp:r.cidr}]:[],UserIdGroupPairs:r.group?[{GroupId:r.group}]:[]}))}))}}],
 'ec2 describe-security-group-rules':['filters',function(a){return {SecurityGroupRules:this.filtered(Object.values(this.r.sg),a,{'group-id':x=>x.id}).flatMap(g=>[...g.rules.map(r=>labSgRule(g,r)),{SecurityGroupRuleId:'sgr-0'+labHex(16),GroupId:g.id,IsEgress:true,IpProtocol:'-1',FromPort:-1,ToPort:-1,CidrIpv4:'0.0.0.0/0'}])}}],
 'ec2 delete-security-group':['group-id!',function(a){
  const g=this.find('sg',a('group-id'),'group','InvalidGroup.NotFound'),user=Object.values(this.r.sg).find(x=>x.id!==g.id&&x.rules.some(r=>r.group===g.id)),server=Object.values(this.r.instance).find(x=>x.sg===g.id&&x.state!=='terminated')
  if(g.isDefault)this.error('CannotDelete','the specified group: "'+g.id+'" name: "default" cannot be deleted by a user')
  if(user||server)this.error('DependencyViolation','resource '+g.id+' has a dependent object',server?'A server still uses this group. Terminate it and wait until it is gone.':'A rule in the group “'+user.name+'” names this group. Delete that group first.')
  delete this.r.sg[g.id];return {Return:true,GroupId:g.id}
 }],
 'ec2 run-instances':['image-id! instance-type security-group-ids subnet-id metadata-options user-data tag-specifications count key-name',function(a,sh){
  if(!/^ami-[0-9a-f]{17}$/.test(a('image-id')))this.error('InvalidAMIID.Malformed','Invalid id: "'+a('image-id')+'"','Read the ID of the image with aws ssm get-parameter first.')
  if(!/^[a-z]\d\w*\.\w+$/.test(a('instance-type')||'t3.micro'))this.error('InvalidParameterValue',"Invalid value '"+a('instance-type')+"' for InstanceType.",'For practice, t3.micro is enough.')
  if(/\.(\d*xlarge|metal)/.test(a('instance-type')))this.error('VcpuLimitExceeded','You have requested more vCPU capacity than your current vCPU limit allows.','For practice, t3.micro is enough. A large server costs much more.')
  const sg=a.has('security-group-ids')?this.find('sg',a.list('security-group-ids')[0],'group','InvalidGroup.NotFound'):Object.values(this.r.sg).find(g=>g.isDefault)
  const id='i-0'+labHex(16);this.r.instance[id]={id,image:a('image-id'),type:a('instance-type')||'t3.micro',sg:sg.id,script:this.param(sh,'user-data',a('user-data'))||'',tags:this.tags(a),state:'running',start:sh.now(),ip:'3.120.'+(10+Math.floor(Math.random()*200))+'.'+(10+Math.floor(Math.random()*200))}
  return {Instances:[{...labInstance(this.r.instance[id]),State:{Name:'pending'},PublicIpAddress:undefined}]}
 }],
 'ec2 describe-instances':['instance-ids filters',function(a){let l=Object.values(this.r.instance);if(a.has('instance-ids'))l=a.list('instance-ids').map(x=>this.find('instance',x,'instance','InvalidInstanceID.NotFound'));return {Reservations:this.filtered(l,a,{'tag:Name':x=>x.tags.Name,'instance-state-name':x=>x.state}).map(x=>({Instances:[labInstance(x)]}))}}],
 'ec2 terminate-instances':['instance-ids!',function(a){return {TerminatingInstances:a.list('instance-ids').map(x=>{const s=this.find('instance',x,'instance','InvalidInstanceID.NotFound');s.state='shutting-down';s.ip=undefined;return {InstanceId:x,CurrentState:{Name:'shutting-down'},PreviousState:{Name:'running'}}})}}],
 'ec2 wait instance-running':['instance-ids!',function(a){for(const x of a.list('instance-ids'))this.find('instance',x,'instance','InvalidInstanceID.NotFound')}],
 'ec2 wait instance-status-ok':['instance-ids!',function(a,sh){for(const x of a.list('instance-ids'))if(this.find('instance',x,'instance','InvalidInstanceID.NotFound').state!=='running')labFail('Waiter InstanceStatusOk failed: Max attempts exceeded');sh.skip+=150000}],
 'ec2 wait instance-terminated':['instance-ids!',function(a,sh){for(const x of a.list('instance-ids')){const s=this.find('instance',x,'instance','InvalidInstanceID.NotFound');if(s.state==='running')labFail('Waiter InstanceTerminated failed: Max attempts exceeded','The server is still running. Terminate it first.');s.state='terminated'}sh.skip+=45000}],
 'iam create-role':['role-name! assume-role-policy-document! description',function(a,sh){
  let p;try{p=JSON.parse(this.param(sh,'assume-role-policy-document',a('assume-role-policy-document')))}catch(e){if(e instanceof LabError)throw e;this.error('MalformedPolicyDocument','This policy contains invalid Json','Check the quotation marks, commas and brackets.')}
  const s=[].concat(p.Statement||[]);if(!s.length||!s.every(x=>x.Principal&&x.Action&&x.Effect))this.error('MalformedPolicyDocument','Missing required field Principal','A trust policy names who may use the role.')
  if(this.r.role[a('role-name')])this.error('EntityAlreadyExists','Role with name '+a('role-name')+' already exists.')
  const r=this.r.role[a('role-name')]={name:a('role-name'),arn:'arn:aws:iam::'+labAccount+':role/'+a('role-name'),trust:s.flatMap(x=>x.Principal.Service||[]),policies:[],doc:p}
  return {Role:{RoleName:r.name,Arn:r.arn,AssumeRolePolicyDocument:p}}
 }],
 'iam get-role':['role-name!',function(a){const r=this.r.role[a('role-name')]||this.error('NoSuchEntity','The role with name '+a('role-name')+' cannot be found.');return {Role:{RoleName:r.name,Arn:r.arn,AssumeRolePolicyDocument:r.doc}}}],
 'iam attach-role-policy':['role-name! policy-arn!',function(a){const r=this.r.role[a('role-name')]||this.error('NoSuchEntity','The role with name '+a('role-name')+' cannot be found.'),p=a('policy-arn');if(!/^arn:aws:iam::(aws|\d{12}):policy\/(service-role\/)?(AWSLambdaSQSQueueExecutionRole|AWSLambdaBasicExecutionRole|AmazonS3ReadOnlyAccess|AmazonSSMManagedInstanceCore|AdministratorAccess)$/.test(p))this.error('NoSuchEntity','Policy '+p+' does not exist or is not attachable.','Check the name of the policy letter by letter.');if(!r.policies.includes(p))r.policies.push(p)}],
 'iam list-attached-role-policies':['role-name!',function(a){const r=this.r.role[a('role-name')]||this.error('NoSuchEntity','The role with name '+a('role-name')+' cannot be found.');return {AttachedPolicies:r.policies.map(p=>({PolicyName:p.split('/').at(-1),PolicyArn:p}))}}],
 'iam detach-role-policy':['role-name! policy-arn!',function(a){const r=this.r.role[a('role-name')];if(!r?.policies.includes(a('policy-arn')))this.error('NoSuchEntity','Policy '+a('policy-arn')+' was not found.');r.policies=r.policies.filter(p=>p!==a('policy-arn'))}],
 'iam delete-role':['role-name!',function(a){const r=this.r.role[a('role-name')]||this.error('NoSuchEntity','The role with name '+a('role-name')+' cannot be found.');if(r.policies.length)this.error('DeleteConflict','Cannot delete entity, must detach all policies first.','Detach the policy with aws iam detach-role-policy.');delete this.r.role[r.name]}],
 'sqs create-queue':['queue-name! attributes',function(a,sh){const t=this.param(sh,'attributes',a('attributes'));return {QueueUrl:this.createQueue(a('queue-name'),t?labShort(t):{}).url}}],
 'sqs get-queue-url':['queue-name!',function(a){return {QueueUrl:(Object.values(this.r.queue).find(q=>q.name===a('queue-name'))||this.queue('')).url}}],
 'sqs list-queues':['queue-name-prefix',function(a){const l=Object.values(this.r.queue).filter(q=>q.name.startsWith(a('queue-name-prefix')||''));return l.length?{QueueUrls:l.map(q=>q.url)}:undefined}],
 'sqs get-queue-attributes':['queue-url! attribute-names',function(a,sh){
  const q=this.queue(a('queue-url')),now=sh.now(),all={QueueArn:q.arn,ApproximateNumberOfMessages:String(q.messages.filter(m=>m.visible<=now).length),ApproximateNumberOfMessagesNotVisible:String(q.messages.filter(m=>m.visible>now).length),VisibilityTimeout:String(q.timeout),...(q.redrive?{RedrivePolicy:JSON.stringify({deadLetterTargetArn:q.redrive.arn,maxReceiveCount:String(q.redrive.max)})}:{})},names=a.list('attribute-names')
  if(!names.length)return undefined
  for(const n of names)if(n!=='All'&&!(n in all)&&n!=='RedrivePolicy')this.error('InvalidAttributeName','Unknown Attribute '+n+'.')
  return {Attributes:Object.fromEntries(Object.entries(all).filter(([k])=>names.includes('All')||names.includes(k)))}
 }],
 'sqs set-queue-attributes':['queue-url! attributes!',function(a,sh){this.queueAttributes(this.queue(a('queue-url')),labShort(this.param(sh,'attributes',a('attributes'))))}],
 'sqs send-message':['queue-url! message-body!',function(a,sh){const q=this.queue(a('queue-url')),m={id:labUuid(),body:a('message-body'),visible:sh.now(),count:0};q.messages.push(m);return {MD5OfMessageBody:labHex(32),MessageId:m.id}}],
 'sqs receive-message':['queue-url! attribute-names max-number-of-messages wait-time-seconds visibility-timeout',function(a,sh){
  const q=this.queue(a('queue-url')),got=[]
  for(const m of q.messages.filter(m=>m.visible<=sh.now())){if(this.overLimit(q,m))continue;if(got.length>=Number(a('max-number-of-messages')||1))break;m.count++;m.visible=sh.now()+q.timeout*1000;m.handle='AQEB'+labHex(24);got.push(labMessage(m,q,a.list('attribute-names')))}
  return got.length?{Messages:got}:undefined
 }],
 'sqs delete-message':['queue-url! receipt-handle!',function(a){const q=this.queue(a('queue-url')),n=q.messages.findIndex(m=>m.handle===a('receipt-handle'));if(n<0)this.error('ReceiptHandleIsInvalid','The input receipt handle is invalid.','Use the ReceiptHandle from the last receive.');q.messages.splice(n,1)}],
 'sqs delete-queue':['queue-url!',function(a){delete this.r.queue[this.queue(a('queue-url')).url]}],
 'lambda create-function':['function-name! runtime! role! handler! zip-file! timeout memory-size',function(a,sh){
  const name=a('function-name'),r=Object.values(this.r.role).find(x=>x.arn===a('role')),zip=this.param(sh,'zip-file',a('zip-file'))
  if(!r||!r.trust.includes('lambda.amazonaws.com'))this.error('InvalidParameterValueException','The role defined for the function cannot be assumed by Lambda.',r?'The trust policy of the role does not name lambda.amazonaws.com.':'Create the role first and check the variable with its ARN.')
  if(!String(zip).startsWith('PK'))this.error('InvalidParameterValueException','Could not unzip uploaded file. Please check your file, then try to upload again.','Use fileb:// and a file that you made with zip.')
  if(!/^python3\.(1[0-4])$/.test(a('runtime')))this.error('InvalidParameterValueException','Value '+a('runtime')+' at \'runtime\' failed to satisfy constraint','In this lab, use python3.13.')
  if(this.r.fn[name])this.error('ResourceConflictException','Function already exist: '+name)
  const files=JSON.parse(zip.slice(2)),[file,entry]=a('handler').split('.'),code=files[file+'.py']||''
  this.r.fn[name]={name,arn:'arn:aws:lambda:'+labRegion+':'+labAccount+':function:'+name,role:r.name,runtime:a('runtime'),handler:a('handler'),timeout:Number(a('timeout')||3),state:'Pending',ready:sh.now()+4000,works:new RegExp('def '+entry+'\\(').test(code),reports:/batchItemFailures/.test(code),catches:/except/.test(code)}
  return {FunctionName:name,FunctionArn:this.r.fn[name].arn,Runtime:a('runtime'),Role:r.arn,Handler:a('handler'),Timeout:this.r.fn[name].timeout,State:'Pending'}
 }],
 'lambda wait function-active-v2':['function-name!',function(a,sh){const f=this.r.fn[a('function-name')]||labFail('Waiter FunctionActiveV2 failed: Function not found: '+a('function-name'));f.state='Active';sh.skip+=4000}],
 'lambda get-function-configuration':['function-name!',function(a){const f=this.r.fn[a('function-name')]||this.error('ResourceNotFoundException','Function not found: '+a('function-name'));return {FunctionName:f.name,Runtime:f.runtime,Handler:f.handler,Timeout:f.timeout,State:f.state}}],
 'lambda create-event-source-mapping':['function-name! event-source-arn! function-response-types batch-size',function(a,sh){
  const f=this.r.fn[a('function-name')]||this.error('ResourceNotFoundException','Function not found: '+a('function-name')),q=Object.values(this.r.queue).find(x=>x.arn===a('event-source-arn'))
  if(!q)this.error('InvalidParameterValueException','Error occurred while ReceiveMessage. SQS Error Code: AWS.SimpleQueueService.NonExistentQueue.','Use the ARN of the queue and not its address.')
  if(!f.works)this.error('InvalidParameterValueException','The handler '+f.handler+' was not found in the package.','The part before the dot is the file, and the part after it is the function.')
  if(!this.r.role[f.role]?.policies.some(p=>/AWSLambdaSQSQueueExecutionRole|AdministratorAccess/.test(p)))this.error('InvalidParameterValueException','The provided execution role does not have permissions to call ReceiveMessage on SQS','Attach the policy AWSLambdaSQSQueueExecutionRole to the role.')
  if(q.timeout<f.timeout)this.error('InvalidParameterValueException','Queue visibility timeout: '+q.timeout+' seconds is less than Function timeout: '+f.timeout+' seconds')
  if(Object.values(this.r.map).some(m=>m.queue===q.arn&&m.fn===f.name))this.error('ResourceConflictException','An event source mapping with SQS arn and function already exists.')
  if(!a.has('function-response-types'))f.reports=false
  const id=labUuid();this.r.map[id]={id,fn:f.name,queue:q.arn,start:sh.now()};return {UUID:id,BatchSize:10,EventSourceArn:q.arn,FunctionArn:f.arn,FunctionResponseTypes:a.list('function-response-types'),State:'Creating'}
 }],
 'lambda list-event-source-mappings':['function-name',function(a){return {EventSourceMappings:Object.values(this.r.map).filter(m=>!a.has('function-name')||m.fn===a('function-name')).map(m=>({UUID:m.id,EventSourceArn:m.queue,State:'Enabled'}))}}],
 'lambda delete-event-source-mapping':['uuid!',function(a){const m=this.r.map[a('uuid')]||this.error('ResourceNotFoundException','The resource you requested does not exist.');delete this.r.map[m.id];return {UUID:m.id,State:'Deleting'}}],
 'lambda delete-function':['function-name!',function(a){if(!this.r.fn[a('function-name')])this.error('ResourceNotFoundException','Function not found: '+a('function-name'));delete this.r.fn[a('function-name')]}],
 'logs tail':['since follow? format',function(a,sh){
  const log=this.r.log[a.rest[0]]||this.error('ResourceNotFoundException','The specified log group does not exist.','The function writes its first log after it has received a message.')
  const m=/^(\d+)([smhd])$/.exec(a('since')||'10m');if(!m)labFail('aws: error: --since: invalid time','Write a time such as 10m or 1h.')
  const from=sh.now()-m[1]*1000*{s:1,m:60,h:3600,d:86400}[m[2]];return log.filter(x=>x.t>=from&&x.t<=sh.now()+1000).map(x=>new Date(x.t).toISOString().replace('Z','000+00:00')+' 2026/12/29/[$LATEST]practice '+x.text).join('\n')
 },true],
 'logs delete-log-group':['log-group-name!',function(a){if(!this.r.log[a('log-group-name')])this.error('ResourceNotFoundException','The specified log group does not exist.');delete this.r.log[a('log-group-name')]}],
 'cloudformation validate-template':['template-body!',function(a,sh){const t=this.template(this.param(sh,'template-body',a('template-body')));return {Parameters:Object.entries(t.Parameters||{}).map(([k,p])=>({ParameterKey:k,DefaultValue:p.Default===undefined?undefined:String(p.Default),NoEcho:false}))}}],
 'cloudformation deploy':['template-file! stack-name! parameter-overrides capabilities no-fail-on-empty-changeset?',function(a,sh){
  if(!Object.hasOwn(sh.files,a('template-file')))labFail('Invalid template path '+a('template-file'),'Create the file first. Type ls to see your files.')
  this.operation='CreateChangeSet';const name=a('stack-name');if(!/^[A-Za-z][A-Za-z0-9-]*$/.test(name))this.error('ValidationError',"1 validation error detected: Value '"+name+"' at 'stackName' failed to satisfy constraint")
  const t=this.template(sh.files[a('template-file')]),old=this.r.stack[name],values=this.stackValues(t,Object.fromEntries(a.list('parameter-overrides').map(x=>x.split('='))),old?.values)
  if(old&&!this.stackPlan(old,t,values).length)return '\nNo changes to deploy. Stack '+name+' is up to date'
  const s=old||{name,resources:{},sets:{},status:''};this.stackApply(s,t,values);s.status=old?'UPDATE_COMPLETE':'CREATE_COMPLETE';this.r.stack[name]=s;sh.skip+=40000
  return '\nWaiting for changeset to be created..\nWaiting for stack create/update to complete\nSuccessfully created/updated stack - '+name
 }],
 'cloudformation describe-stacks':['stack-name',function(a){return {Stacks:(a.has('stack-name')?[this.stack(a('stack-name'))]:Object.values(this.r.stack)).map(s=>({StackName:s.name,StackStatus:s.status,Parameters:Object.entries(s.values).map(([ParameterKey,ParameterValue])=>({ParameterKey,ParameterValue})),Outputs:s.outputs}))}}],
 'cloudformation describe-stack-resources':['stack-name!',function(a){const s=this.stack(a('stack-name'));return {StackResources:Object.entries(s.resources).map(([k,r])=>({StackName:s.name,LogicalResourceId:k,PhysicalResourceId:r.id,ResourceType:r.type,ResourceStatus:'CREATE_COMPLETE'}))}}],
 'cloudformation create-change-set':['stack-name! change-set-name! use-previous-template? template-body parameters change-set-type',function(a,sh){
  const s=this.stack(a('stack-name')),name=a('change-set-name');if(s.sets[name])this.error('AlreadyExistsException','ChangeSet '+name+' already exists')
  if(!a.has('use-previous-template')&&!a.has('template-body'))this.error('ValidationError','Either Template URL or Template Body must be specified.','Add --use-previous-template to keep the template and change only values.')
  const t=a.has('template-body')?this.template(this.param(sh,'template-body',a('template-body'))):s.template,given={}
  for(const p of a.list('parameters').map(labShort)){if(!t.Parameters?.[p.ParameterKey])this.error('ValidationError','Parameters: ['+p.ParameterKey+'] do not exist in the template');given[p.ParameterKey]=p.UsePreviousValue==='true'?s.values[p.ParameterKey]:p.ParameterValue}
  for(const k in t.Parameters)given[k]??=t.Parameters[k].Default
  const values=this.stackValues(t,given),plan=this.stackPlan(s,t,values);s.sets[name]={name,t,values,plan};return {Id:'arn:aws:cloudformation:'+labRegion+':'+labAccount+':changeSet/'+name+'/'+labUuid(),StackId:'arn:aws:cloudformation:'+labRegion+':'+labAccount+':stack/'+s.name}
 }],
 'cloudformation wait change-set-create-complete':['stack-name! change-set-name!',function(a){const c=this.stack(a('stack-name')).sets[a('change-set-name')];if(!c||!c.plan.length)labFail('Waiter ChangeSetCreateComplete failed: Waiter encountered a terminal failure state: For expression "Status" we matched expected path: "FAILED"',c?"The submitted information didn't contain changes.":'There is no change set with this name.')}],
 'cloudformation describe-change-set':['stack-name! change-set-name!',function(a){const c=this.stack(a('stack-name')).sets[a('change-set-name')]||this.error('ChangeSetNotFound','ChangeSet ['+a('change-set-name')+'] does not exist');return {ChangeSetName:c.name,StackName:a('stack-name'),Status:c.plan.length?'CREATE_COMPLETE':'FAILED',Changes:c.plan.map(p=>({Type:'Resource',ResourceChange:p}))}}],
 'cloudformation execute-change-set':['stack-name! change-set-name!',function(a){const s=this.stack(a('stack-name')),c=s.sets[a('change-set-name')]||this.error('ChangeSetNotFound','ChangeSet ['+a('change-set-name')+'] does not exist');if(!c.plan.length)this.error('InvalidChangeSetStatus','ChangeSet ['+c.name+'] cannot be executed in its current status of [FAILED]');this.stackApply(s,c.t,c.values);s.sets={};s.status='UPDATE_COMPLETE'}],
 'cloudformation delete-change-set':['stack-name! change-set-name!',function(a){delete this.stack(a('stack-name')).sets[a('change-set-name')]}],
 'cloudformation wait stack-create-complete':['stack-name!',function(a){this.stack(a('stack-name'))}],
 'cloudformation wait stack-update-complete':['stack-name!',function(a,sh){if(this.stack(a('stack-name')).status!=='UPDATE_COMPLETE')labFail('Waiter StackUpdateComplete failed: Max attempts exceeded','No update is running. Execute the change set first.');sh.skip+=20000}],
 'cloudformation detect-stack-drift':['stack-name!',function(a,sh){const s=this.stack(a('stack-name')),id=labUuid();s.drift=this.driftOf(s);this.drift[id]={ready:sh.now()+8000,status:s.drift.some(x=>x.StackResourceDriftStatus!=='IN_SYNC')?'DRIFTED':'IN_SYNC',count:s.drift.filter(x=>x.StackResourceDriftStatus!=='IN_SYNC').length};return {StackDriftDetectionId:id}}],
 'cloudformation describe-stack-drift-detection-status':['stack-drift-detection-id!',function(a,sh){const d=this.drift[a('stack-drift-detection-id')]||this.error('ValidationError','The drift detection ID does not exist');return d.ready>sh.now()?{StackDriftDetectionId:a('stack-drift-detection-id'),DetectionStatus:'DETECTION_IN_PROGRESS'}:{StackDriftDetectionId:a('stack-drift-detection-id'),DetectionStatus:'DETECTION_COMPLETE',StackDriftStatus:d.status,DriftedStackResourceCount:d.count}}],
 'cloudformation describe-stack-resource-drifts':['stack-name! stack-resource-drift-status-filters',function(a){const s=this.stack(a('stack-name')),f=a.list('stack-resource-drift-status-filters');return {StackResourceDrifts:(s.drift||[]).filter(x=>!f.length||f.includes(x.StackResourceDriftStatus))}}],
 'cloudformation delete-stack':['stack-name!',function(a){
  const s=this.r.stack[a('stack-name')];if(!s)return
  const full=Object.values(s.resources).find(r=>this.r.bucket[r.id]?.versions.length);if(full){s.status='DELETE_FAILED';labFail('Resource handler returned message: "The bucket you tried to delete is not empty"','Delete all versions in the bucket first. Then delete the stack again.')}
  for(const r of Object.values(s.resources)){delete this.r.queue[r.id];delete this.r.bucket[r.id]}delete this.r.stack[s.name]
 }],
 'cloudformation wait stack-delete-complete':['stack-name!',function(a,sh){if(this.r.stack[a('stack-name')])labFail('Waiter StackDeleteComplete failed: Max attempts exceeded','Delete the stack first.');sh.skip+=20000}]
}
