// Practice terminal for the labs, part 3: a small simulated Azure. It keeps resources in memory only.
const labSubscription='00000000-1111-2222-3333-444444444444'
const labPlaces=['westeurope','northeurope','germanywestcentral','francecentral','swedencentral','uksouth','switzerlandnorth','italynorth','spaincentral','polandcentral','norwayeast','eastus','eastus2','westus2','westus3','centralus','canadacentral','brazilsouth','centralindia','southeastasia','japaneast','australiaeast']
const labHash=text=>{let a=7,b=11,s='';for(const c of text){a=(a*31+c.charCodeAt(0))%2147483647;b=(b*37+c.charCodeAt(0))%2147483629}for(let i=0;i<13;i++){s+='abcdefghijklmnopqrstuvwxyz234567'[(i%2?a:b)%32];a=(a*48271+i)%2147483647;b=(b*69621+i)%2147483629}return s}
// Reads the part of the Bicep language that the lab uses.
function labBicep(text,group){
 const bad=(m,at=0)=>labFail('main.bicep('+(text.slice(0,at).split('\n').length)+') : Error BCP: '+m,'Look at this line for a missing quotation mark, bracket or name.')
 let i=0;const scope={},out={params:{},resources:[],outputs:{}}
 const gap=lines=>{for(;;){const m=(lines?/^(?:\s+|\/\/[^\n]*|,)/:/^(?:[ \t]+|\/\/[^\n]*)/).exec(text.slice(i));if(!m)return;i+=m[0].length}}
 const word=()=>{const m=/^[A-Za-z_]\w*/.exec(text.slice(i));if(!m)bad('Expected a name at this location.',i);i+=m[0].length;return m[0]}
 const sign=s=>{gap();if(!text.startsWith(s,i))bad('Expected the "'+s+'" character at this location.',i);i+=s.length;gap()}
 const string=()=>{
  const from=i++;let s=''
  for(;;){
   if(i>=text.length||text[i]==='\n')bad('The string at this location is not terminated.',from)
   if(text[i]==="'"){i++;return s}
   if(text.startsWith('${',i)){i+=2;s+=value();if(text[i]!=='}')bad('Expected the "}" character at this location.',i);i++}else s+=text[i++]
  }
 }
 const value=()=>{
  gap()
  if(text[i]==="'")return string()
  if(text[i]==='{'){i++;const o={};for(gap(true);text[i]!=='}';gap(true)){if(i>=text.length)bad('Expected the "}" character at this location.',i);const k=text[i]==="'"?string():word();sign(':');o[k]=value()}i++;return o}
  if(text[i]==='['){i++;const a=[];for(gap(true);text[i]!==']';gap(true)){if(i>=text.length)bad('Expected the "]" character at this location.',i);a.push(value())}i++;return a}
  const n=/^\d+/.exec(text.slice(i));if(n){i+=n[0].length;return Number(n[0])}
  const at=i,name=word();if(name==='true'||name==='false')return name==='true'
  let v
  if(text[i]==='('){
   i++;const args=[];for(gap(true);text[i]!==')';gap(true)){if(i>=text.length)bad('Expected the ")" character at this location.',i);args.push(value())}i++
   if(name==='resourceGroup')v={id:group?.id||'group',location:group?.location||'westeurope',name:group?.name||'group'}
   else if(name==='uniqueString')v=labHash(args.join('-'))
   else if(name==='toLower')v=String(args[0]).toLowerCase()
   else bad('The name "'+name+'" does not exist in the current context.',at)
  }else v=Object.hasOwn(scope,name)?scope[name]:bad('The name "'+name+'" does not exist in the current context.',at)
  while(text[i]==='.'){i++;const k=word();v=v?.[k]??bad('The type does not contain property "'+k+'".',i)}
  return v
 }
 for(gap(true);i<text.length;gap(true)){
  const at=i,kind=word();gap()
  if(kind==='param'||kind==='var'){const n=word();gap();if(kind==='param')word();gap();if(text[i]==='='){i++;scope[n]=value();if(kind==='param')out.params[n]=scope[n]}else if(kind==='var')bad('Expected the "=" character at this location.',i);else scope[n]=undefined}
  else if(kind==='resource'){
   const n=word();gap();if(text[i]!=="'")bad('Expected a resource type string.',i);const type=string();sign('=');const body=value()
   if(!/^Microsoft\.Storage\/storageAccounts@\d{4}-\d\d-\d\d$/.test(type))bad('This practice terminal knows only Microsoft.Storage/storageAccounts.',at)
   for(const k of ['name','location','sku','kind'])if(body[k]===undefined)bad('The specified "resource" declaration is missing the following required properties: "'+k+'".',at)
   scope[n]=body;out.resources.push({type,...body})
  }else if(kind==='output'){const n=word();gap();word();sign('=');out.outputs[n]=value()}
  else bad('This declaration type is not recognized. Specify a parameter, variable, resource, or output declaration.',at)
 }
 return out
}
class LabAzure{
 constructor(cloud){this.cloud=cloud;this.groups={};this.items=[];this.roles=[];this.policies=[];this.deployments={};this.me=labUuid()}
 fail(code,text,hint){labFail('ERROR: ('+code+') '+text+'\nCode: '+code+'\nMessage: '+text,hint)}
 group(name){const g=this.groups[name];return g||this.fail('ResourceGroupNotFound',"Resource group '"+name+"' could not be found.",'Create the group first, or check its name with az group list.')}
 place(text,fallback){if(!text)return fallback;const p=text.toLowerCase().replace(/ /g,'');return labPlaces.includes(p)?p:this.fail('LocationNotAvailableForResourceGroup',"The provided location '"+text+"' is not available.",'Use the short name of a region, for example westeurope.')}
 id(type,name,group){return this.group(group).id+'/providers/'+type+'/'+name}
 all(type,group){return this.items.filter(x=>x.type===type&&(!group||x.group===group))}
 get(type,name,group,what){this.group(group);return this.items.find(x=>x.type===type&&x.name===name&&x.group===group)||this.fail('ResourceNotFound',"The Resource '"+type+'/'+name+"' under resource group '"+group+"' was not found.",'Check the name of the '+what+'.')}
 add(type,name,group,place,more){
  const g=this.group(group),location=this.place(place,g.location)
  if(g.deleting)this.fail('ResourceGroupBeingDeleted',"The resource group '"+group+"' is in deprovisioning state and cannot perform this operation.")
  const scope=this.id(type,name,group),rule=this.policies.find(p=>(scope.startsWith(p.scope+'/')||p.scope===scope)&&!p.allowed.includes(location))
  if(rule)this.fail('RequestDisallowedByPolicy',"Resource '"+name+"' was disallowed by policy. Policy identifiers: '[{\"policyAssignment\":{\"name\":\""+rule.name+"\"}}]'.",'The policy allows only: '+rule.allowed.join(', ')+'. Your role does not change that.')
  const old=this.items.find(x=>x.type===type&&x.name===name&&x.group===group),item=old||{type,name,group,id:scope}
  Object.assign(item,{location,...more});if(!old)this.items.push(item);return item
 }
 // Finishes work that Azure does in the background, such as deleting a group.
 settle(sh){for(const g of Object.values(this.groups))if(g.deleting&&g.deleting<=sh.now())this.drop(g.name)}
 drop(name){const id=this.groups[name].id;this.items=this.items.filter(x=>x.group!==name);this.roles=this.roles.filter(r=>!(r.scope+'/').startsWith(id+'/'));this.policies=this.policies.filter(r=>!(r.scope+'/').startsWith(id+'/'));delete this.groups[name];delete this.deployments[name]}
 scope(id){const ok=id==='/subscriptions/'+labSubscription||Object.values(this.groups).some(g=>g.id===id)||this.items.some(x=>x.id===id);return ok?id:this.fail('MissingSubscription','The request did not have a subscription or a valid tenant level resource provider.','The scope is not a known address. Check the variable that holds it.')}
 storage(name,hint){return this.items.find(x=>x.type==='Microsoft.Storage/storageAccounts'&&x.name===name)||labFail("ERROR: The storage account '"+name+"' was not found.",hint||'Check the name of the account.')}
 // Data in a storage account needs a data role. Owner is not enough.
 data(a,sh,write){
  const s=this.storage(a('account-name'))
  if(a('auth-mode')!=='login')labFail(s.keys===false?'ERROR: Key based authentication is not permitted on this storage account.':'ERROR: Credentials are missing for this storage account.','Add --auth-mode login to use your own sign-in.')
  const roles=this.roles.filter(r=>(s.id+'/').startsWith(r.scope+'/')&&r.who===this.me&&(write?/^Storage Blob Data (Contributor|Owner)$/:/^Storage Blob Data /).test(r.role))
  if(!roles.some(r=>r.from<=sh.now()))labFail('ERROR: You do not have the required permissions needed to perform this operation.\nDepending on your operation, you may need to be assigned one of the following roles:\n    "Storage Blob Data Owner"\n    "Storage Blob Data Contributor"\n    "Storage Blob Data Reader"',roles.length?'You have the role now, but a new role needs time. Type sleep 60 and try again.':'Owner lets you manage the account. Using the data needs a data role.')
  return s
 }
 blobs(a,sh,write){const s=this.data(a,sh,write);return s.containers[a('container-name')]||labFail('ERROR: The specified container does not exist.\nErrorCode:ContainerNotFound','Create the container first.')}
 rules(nsg,all){
  const own=[...nsg.rules].sort((x,y)=>x.priority-y.priority),base=(name,priority,direction,access,sourceAddressPrefix,destinationAddressPrefix)=>({name,priority,direction,access,protocol:'*',sourceAddressPrefix,destinationAddressPrefix,destinationPortRange:'*'})
  return all?[...own,base('AllowVnetInBound',65000,'Inbound','Allow','VirtualNetwork','VirtualNetwork'),base('AllowAzureLoadBalancerInBound',65001,'Inbound','Allow','AzureLoadBalancer','*'),base('DenyAllInBound',65500,'Inbound','Deny','*','*'),base('AllowVnetOutBound',65000,'Outbound','Allow','VirtualNetwork','VirtualNetwork'),base('AllowInternetOutBound',65001,'Outbound','Allow','*','Internet'),base('DenyAllOutBound',65500,'Outbound','Deny','*','*')]:own
 }
 // from: {asg} for a server in the network, or {internet:true}
 decide(nsg,from,port){
  return this.rules(nsg,true).filter(r=>r.direction==='Inbound').sort((x,y)=>x.priority-y.priority).find(r=>{
   const p=[].concat(r.destinationPortRange).some(t=>t==='*'||String(t).split(',').some(x=>{const [a,b=a]=x.split('-').map(Number);return port>=a&&port<=b}))
   const s=r.sourceAsgs?.length?!!from.asg&&r.sourceAsgs.includes(from.asg):from.internet?['*','Internet','0.0.0.0/0'].includes(r.sourceAddressPrefix):['*','VirtualNetwork'].includes(r.sourceAddressPrefix)||!!labCidr(r.sourceAddressPrefix)
   return p&&s&&/^(\*|tcp)$/i.test(r.protocol)
  })
 }
 setRule(rule,a){
  if(a.has('priority')){const p=Number(a('priority'));if(!(p>=100&&p<=4096))this.fail('SecurityRuleInvalidPriority','Security rule has invalid Priority. Value provided: '+a('priority')+' Allowed range 100-4096.','Your own rules use numbers from 100 to 4096.');rule.priority=p}
  if(a.has('access')){const v=a('access').toLowerCase();if(!['allow','deny'].includes(v))labFail("ERROR: argument --access: invalid choice: '"+a('access')+"' (choose from 'Allow', 'Deny')");rule.access=v==='allow'?'Allow':'Deny'}
  if(a.has('direction'))rule.direction=a('direction')
  if(a.has('protocol')){if(!/^(tcp|udp|icmp|esp|ah|\*)$/i.test(a('protocol')))labFail("ERROR: argument --protocol: invalid choice: '"+a('protocol')+"'",'Use Tcp, Udp or "*" in quotation marks.');rule.protocol=a('protocol')}
  if(a.has('source-asgs')){for(const x of a.list('source-asgs'))this.get('Microsoft.Network/applicationSecurityGroups',x,a('resource-group'),'application security group');rule.sourceAsgs=a.list('source-asgs');rule.sourceAddressPrefix=''}
  if(a.has('source-address-prefixes')){const v=a('source-address-prefixes');if(!/^(\*|Internet|VirtualNetwork|AzureLoadBalancer)$/.test(v)&&!labCidr(v.includes('/')?v:v+'/32'))this.fail('SecurityRuleInvalidAddressPrefix','Security rule has invalid Address prefix. Value provided: '+v);rule.sourceAddressPrefix=v;rule.sourceAsgs=[]}
  if(a.has('destination-port-ranges')){const v=a.list('destination-port-ranges');if(!v.every(x=>/^(\*|\d+(-\d+)?)$/.test(x)))this.fail('SecurityRuleInvalidPortRange','Security rule has invalid Port range. Value provided: '+v.join(' ')+'. Value should be an integer OR integer range with \'-\' delimiter.','Write a number, or "*" in quotation marks.');rule.destinationPortRange=v.length>1?v:v[0]}
  return rule
 }
 checkRule(nsg,rule){const same=nsg.rules.find(r=>r.name!==rule.name&&r.direction===rule.direction&&r.priority===rule.priority);if(same)this.fail('SecurityRuleConflict','Security rule '+rule.name+' conflicts with rule '+same.name+'. Rules cannot have the same Priority and Direction.','Choose another number.')}
 net(text){return labCidr(text)||this.fail('InvalidAddressPrefixFormat',"Address prefix '"+text+"' is not formatted correctly. It should follow CIDR notation, for example 10.0.0.0/24.")}
 addSubnet(v,name,cidr,more={}){
  const c=this.net(cidr);if(!labInside(c,labCidr(v.prefix)))this.fail('NetcfgSubnetRangeOutsideVnet',"Subnet '"+name+"' is not valid because its IP address range is outside the IP address range of virtual network '"+v.name+"'.",'Use a range inside '+v.prefix+'.')
  const other=v.subnets.find(s=>s.name!==name&&labOverlap(labCidr(s.prefix),c));if(other)this.fail('NetcfgSubnetRangesOverlap',"Subnet '"+name+"' is not valid because its IP address range overlaps with that of an existing subnet '"+other.name+"'.")
  const old=v.subnets.find(s=>s.name===name),s=old||{name};Object.assign(s,{prefix:cidr,...more});if(!old)v.subnets.push(s);return s
 }
 showSubnet(v,s){return {name:s.name,addressPrefix:s.prefix,defaultOutboundAccess:s.outbound,id:v.id+'/subnets/'+s.name,networkSecurityGroup:s.nsg?{id:this.id('Microsoft.Network/networkSecurityGroups',s.nsg,v.group)}:null,provisioningState:'Succeeded',resourceGroup:v.group}}
 showStorage(s){return {name:s.name,id:s.id,location:s.location,resourceGroup:s.group,kind:'StorageV2',sku:{name:s.sku,tier:'Standard'},allowBlobPublicAccess:!!s.public,allowSharedKeyAccess:s.keys??null,minimumTlsVersion:s.tls,tags:s.tags||{},provisioningState:'Succeeded',type:s.type}}
 template(a,sh){const f=a('template-file');if(!Object.hasOwn(sh.files,f))labFail("ERROR: [Errno 2] No such file or directory: '"+f+"'",'Create the file first. Type ls to see your files.');return labBicep(sh.files[f],this.group(a('resource-group')))}
 differences(r,s){return [...new Set([...Object.keys(r.tags||{}),...Object.keys(s.tags||{})])].filter(k=>r.tags?.[k]!==s.tags?.[k]).map(k=>['tags.'+k,s.tags?.[k],r.tags?.[k]]).concat(r.properties?.minimumTlsVersion&&r.properties.minimumTlsVersion!==s.tls?[['properties.minimumTlsVersion',s.tls,r.properties.minimumTlsVersion]]:[],r.properties?.allowBlobPublicAccess!==undefined&&r.properties.allowBlobPublicAccess!==!!s.public?[['properties.allowBlobPublicAccess',!!s.public,r.properties.allowBlobPublicAccess]]:[])}
 app(a){return this.get('Microsoft.App/containerApps',a('name'),a('resource-group'),'container app')}
 showApp(x){const last=x.revisions.at(-1);return {name:x.name,id:x.id,location:x.location,resourceGroup:x.group,properties:{provisioningState:'Succeeded',runningStatus:'Running',latestRevisionName:last.name,configuration:{activeRevisionsMode:x.mode,ingress:x.port?{external:x.external,fqdn:x.fqdn,targetPort:x.port,traffic:this.traffic(x)}:null},template:{containers:[{image:last.image,name:x.name,env:Object.entries(last.env).map(([name,value])=>({name,value}))}],revisionSuffix:last.suffix,scale:{minReplicas:x.min,maxReplicas:x.max}}}}}
 weight(x,r){return x.pinned?x.pinned[r.name]??(x.pinned.latest&&r===x.revisions.at(-1)?x.pinned.latest:0):r===x.revisions.at(-1)?100:0}
 traffic(x){return x.pinned?Object.entries(x.pinned).map(([k,weight])=>k==='latest'?{latestRevision:true,weight}:{revisionName:k,weight}):[{latestRevision:true,weight:100}]}
 revision(x,suffix,change,sh){
  const s=suffix||labHash(x.name+x.revisions.length+sh.now()).slice(0,7);if(!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(s))this.fail('ContainerAppInvalidRevisionSuffix','Invalid RevisionSuffix '+s+'.','Use small letters and numbers, for example v2.')
  const name=x.name+'--'+s;if(x.revisions.some(r=>r.name===name))this.fail('ContainerAppRevisionSuffixInUse',"The revision suffix '"+s+"' is already in use.",'Every version needs its own suffix.')
  x.revisions.push({name,suffix:s,time:sh.stamp(),...change});if(x.mode==='single')x.revisions=x.revisions.slice(-1)
 }
 host(name){return this.items.some(x=>x.fqdn===name)}
 http(sh,q,page){
  const app=this.items.find(x=>x.fqdn===q.host)
  if(app){
   if(!app.external)return {status:404,head:'HTTP/2 404\n',body:'Not found\n'}
   const port=app.change&&app.change.t+15000>sh.now()?app.change.old:app.port
   if(port!==80)return {status:503,head:'HTTP/2 503\ncontent-type: text/plain\n',body:'upstream connect error or disconnect/reset before headers\n'}
   return {status:200,head:'HTTP/2 200\ncontent-type: text/html\n',body:'<!doctype html><title>Welcome to Azure Container Apps</title><h1>Your app is running</h1>\n'}
  }
  const vm=this.items.find(x=>x.ip===q.host);if(!vm)return /[a-z]/i.test(q.host)?'dns':'timeout'
  const nsg=this.items.find(x=>x.type==='Microsoft.Network/networkSecurityGroups'&&x.name===vm.nsg&&x.group===vm.group),rule=nsg&&this.decide(nsg,{internet:true},q.port)
  if(rule?.access!=='Allow')return 'timeout'
  const text=/echo "([^"]*)" > \/var\/www\/html\/index\.html/.exec(vm.script)
  return q.port===80&&q.scheme==='http'&&/^#cloud-config/.test(vm.script)&&/- nginx/.test(vm.script)&&sh.now()>vm.start+60000?page(text?text[1]:'Welcome to nginx!'):'refused'
 }
 run(sh,args){
  this.settle(sh)
  const stop=args.findIndex(x=>x.startsWith('-')),names=(stop<0?args:args.slice(0,stop)),keys=Object.keys(labAzCommands)
  if(!args.length||args.includes('help')||args.includes('--help')||args.includes('-h')){const p=names.filter(x=>x!=='help').join(' ');return 'Azure commands in this practice terminal:\n'+keys.filter(k=>k.startsWith(p)).map(k=>'  az '+k).join('\n')}
  if(args[0]==='--version')return 'azure-cli (practice)'
  let n=names.length;while(n&&!Object.hasOwn(labAzCommands,names.slice(0,n).join(' ')))n--
  if(!n){const text=names.join(' '),near=labNear(text,keys);labFail("ERROR: '"+text+"' is misspelled or not recognized by the system.",(near?'Did you mean “az '+near+'”? ':'')+'This terminal knows the commands of the labs. Type az help for the list.')}
  const [spec,work]=labAzCommands[names.slice(0,n).join(' ')]
  if(n<names.length)labFail('ERROR: unrecognized arguments: '+names.slice(n).join(' '),'A value stands without an option in front of it.')
  const a=this.cloud.options(args.slice(n),spec,true,'output query subscription only-show-errors? verbose?')
  const result=work.call(this,a,sh);if(typeof result==='string'||result===undefined)return result
  return labPrint(a.has('query')?labQuery(a('query'),result):result,a('output'),true)
 }
}
const labShowGroup=(g)=>({id:g.id,location:g.location,managedBy:null,name:g.name,properties:{provisioningState:g.deleting?'Deleting':'Succeeded'},tags:g.tags||null,type:'Microsoft.Resources/resourceGroups'})
const labShowVnet=(z,v)=>({name:v.name,id:v.id,location:v.location,resourceGroup:v.group,addressSpace:{addressPrefixes:[v.prefix]},subnets:v.subnets.map(s=>z.showSubnet(v,s)),provisioningState:'Succeeded'})
const labPairs=l=>Object.fromEntries(l.map(x=>{const k=x.indexOf('=');return k<0?[x,'']:[x.slice(0,k),x.slice(k+1)]}))
const labVnet='Microsoft.Network/virtualNetworks',labNsg='Microsoft.Network/networkSecurityGroups',labVm='Microsoft.Compute/virtualMachines',labStorage='Microsoft.Storage/storageAccounts'
const labAzCommands={
 'account show':['',()=>({id:labSubscription,name:'Practice subscription',state:'Enabled',user:{name:'learner@example.com',type:'user'}})],
 'ad signed-in-user show':['',function(){return {displayName:'Learner',id:this.me,userPrincipalName:'learner@example.com'}}],
 'group create':['name! location! tags',function(a){
  const name=a('name'),location=this.place(a('location')),old=this.groups[name]
  if(!/^[\w().-]{1,90}$/.test(name)||name.endsWith('.'))this.fail('InvalidResourceGroup','The provided resource group name \''+name+'\' has invalid characters.','Use letters, numbers, dashes and underscores.')
  if(old?.deleting)this.fail('ResourceGroupBeingDeleted',"The resource group '"+name+"' is in deprovisioning state and cannot perform this operation.",'Wait until az group exists prints false. Type sleep 120.')
  if(old&&old.location!==location)this.fail('InvalidResourceGroupLocation',"Invalid resource group location '"+location+"'. The Resource group already exists in location '"+old.location+"'.")
  return labShowGroup(this.groups[name]??={name,location,id:'/subscriptions/'+labSubscription+'/resourceGroups/'+name,tags:a.has('tags')?labPairs(a.list('tags')):null})
 }],
 'group show':['name!',function(a){return labShowGroup(this.group(a('name')))}],
 'group list':['',function(){return Object.values(this.groups).map(labShowGroup)}],
 'group exists':['name!',function(a){return !!this.groups[a('name')]}],
 'group delete':['name! yes? no-wait?',function(a,sh){
  const g=this.group(a('name'));if(!a.has('yes'))labFail('Are you sure you want to perform this operation? (y/n): n\nOperation cancelled.','In this terminal, add --yes to confirm the delete.')
  if(a.has('no-wait'))g.deleting??=sh.now()+90000;else{this.drop(g.name);sh.skip+=90000}
 }],
 'resource list':['resource-group',function(a){if(a.has('resource-group'))this.group(a('resource-group'));return this.items.filter(x=>!a.has('resource-group')||x.group===a('resource-group')).map(x=>({name:x.name,type:x.type,location:x.location,id:x.id}))}],
 'provider register':['namespace! wait?',function(a){if(!/^Microsoft\.\w+$/.test(a('namespace')))this.fail('InvalidResourceNamespace',"The resource namespace '"+a('namespace')+"' is invalid.")}],
 'provider show':['namespace!',function(a){return {namespace:a('namespace'),registrationState:'Registered'}}],
 'storage account create':['name! resource-group! location sku kind allow-blob-public-access allow-shared-key-access min-tls-version tags https-only access-tier',function(a){
  const name=a('name');if(!/^[a-z0-9]{3,24}$/.test(name))this.fail('AccountNameInvalid',name+' is not a valid storage account name. Storage account name must be between 3 and 24 characters in length and use numbers and lower-case letters only.','No dashes and no capital letters.')
  if(this.items.some(x=>x.type===labStorage&&x.name===name&&x.group!==a('resource-group'))||/^(storage|test|mystorage|clinic|letters)$/.test(name))this.fail('StorageAccountAlreadyTaken','The storage account named '+name+' is already taken.','Names are shared by all customers. Add random numbers.')
  if(a.has('sku')&&!/^(Standard|Premium)_(LRS|ZRS|GRS|RAGRS|GZRS|RAGZRS)$/.test(a('sku')))labFail("ERROR: argument --sku: invalid choice: '"+a('sku')+"'",'For practice, use Standard_LRS.')
  const old=this.items.find(x=>x.type===labStorage&&x.name===name);return this.showStorage(this.add(labStorage,name,a('resource-group'),a('location'),{sku:a('sku')||'Standard_RAGRS',public:a('allow-blob-public-access')==='true',keys:a.has('allow-shared-key-access')?a('allow-shared-key-access')==='true':null,tls:a('min-tls-version')||'TLS1_0',tags:labPairs(a.list('tags')),containers:old?.containers||{},retention:old?.retention||null}))
 }],
 'storage account show':['name! resource-group',function(a){if(a.has('resource-group'))this.group(a('resource-group'));return this.showStorage(this.storage(a('name')))}],
 'storage account list':['resource-group',function(a){return this.all(labStorage,a('resource-group')).map(x=>this.showStorage(x))}],
 'storage account update':['name! resource-group tags allow-blob-public-access allow-shared-key-access min-tls-version',function(a){const s=this.storage(a('name'));if(a.has('tags'))s.tags=labPairs(a.list('tags'));if(a.has('allow-blob-public-access'))s.public=a('allow-blob-public-access')==='true';if(a.has('allow-shared-key-access'))s.keys=a('allow-shared-key-access')==='true';if(a.has('min-tls-version'))s.tls=a('min-tls-version');return this.showStorage(s)}],
 'storage account blob-service-properties update':['account-name! resource-group enable-delete-retention delete-retention-days enable-versioning',function(a){
  const s=this.storage(a('account-name'))
  if(a('enable-delete-retention')==='true'){const d=Number(a('delete-retention-days'));if(!(Number.isInteger(d)&&d>=1&&d<=365))labFail('ERROR: incorrect usage: you have to provide value for \'--delete-retention-days\' when \'--enable-delete-retention\' is set to true','Add --delete-retention-days with a number from 1 to 365.');s.retention=d}
  if(a('enable-delete-retention')==='false')s.retention=null
  return {deleteRetentionPolicy:{allowPermanentDelete:false,days:s.retention,enabled:!!s.retention},isVersioningEnabled:a('enable-versioning')==='true'||null,name:'default',resourceGroup:s.group}
 }],
 'storage account blob-service-properties show':['account-name! resource-group',function(a){const s=this.storage(a('account-name'));return {deleteRetentionPolicy:{days:s.retention,enabled:!!s.retention},name:'default'}}],
 'storage container create':['name! account-name! auth-mode',function(a,sh){
  const s=this.data(a,sh,true),n=a('name');if(!/^[a-z0-9](?!.*--)[a-z0-9-]{1,61}[a-z0-9]$/.test(n))labFail('ERROR: The specified resource name contains invalid characters.\nErrorCode:InvalidResourceName','Use 3 to 63 small letters, numbers and single dashes.')
  const created=!s.containers[n];s.containers[n]??=[];return {created}
 }],
 'storage container list':['account-name! auth-mode',function(a,sh){return Object.keys(this.data(a,sh).containers).map(name=>({name}))}],
 'storage blob upload':['account-name! container-name! name file! auth-mode overwrite',function(a,sh){
  const l=this.blobs(a,sh,true),f=a('file'),name=a('name')||f;if(!Object.hasOwn(sh.files,f))labFail("ERROR: [Errno 2] No such file or directory: '"+f+"'",'Create the file first. Type ls to see your files.')
  const old=l.find(b=>b.name===name);if(old&&!old.deleted&&a('overwrite')!=='true'&&!a.has('overwrite'))labFail('ERROR: The specified blob already exists.\nErrorCode:BlobAlreadyExists\nIf you want to overwrite the existing one, please add --overwrite in your command.')
  if(old)Object.assign(old,{body:sh.files[f],deleted:false});else l.push({name,body:sh.files[f]});return {etag:'"0x'+labHex(15).toUpperCase()+'"',lastModified:sh.stamp()}
 }],
 'storage blob list':['account-name! container-name! auth-mode include prefix',function(a,sh){return this.blobs(a,sh).filter(b=>(!b.deleted||(a('include')||'').includes('d'))&&b.name.startsWith(a('prefix')||'')).map(b=>({name:b.name,deleted:!!b.deleted,properties:{contentLength:b.body.length}}))}],
 'storage blob delete':['account-name! container-name! name! auth-mode',function(a,sh){const l=this.blobs(a,sh,true),b=l.find(x=>x.name===a('name')&&!x.deleted)||labFail('ERROR: The specified blob does not exist.\nErrorCode:BlobNotFound');if(this.storage(a('account-name')).retention)b.deleted=true;else l.splice(l.indexOf(b),1)}],
 'storage blob undelete':['account-name! container-name! name! auth-mode',function(a,sh){const b=this.blobs(a,sh,true).find(x=>x.name===a('name'))||labFail('ERROR: The specified blob does not exist.\nErrorCode:BlobNotFound','Soft delete keeps only files that you delete after you turn it on.');b.deleted=false;return {undeleted:null}}],
 'role assignment create':['assignee assignee-object-id assignee-principal-type role! scope!',function(a,sh){
  const who=a('assignee-object-id')||a('assignee');if(!who)labFail('ERROR: usage error: --assignee STRING | --assignee-object-id GUID','Say who gets the role.')
  if(who!==this.me&&who!=='learner@example.com')this.fail('PrincipalNotFound','Principal '+who.replaceAll('-','')+' does not exist in the directory.','Read your own ID with az ad signed-in-user show.')
  const known=['Owner','Contributor','Reader','Storage Blob Data Contributor','Storage Blob Data Reader','Storage Blob Data Owner'],role=known.find(r=>r.toLowerCase()===a('role').toLowerCase());if(!role)labFail("ERROR: Role '"+a('role')+"' doesn't exist.",'Did you mean “'+(labNear(a('role'),known)||'Storage Blob Data Contributor')+'”? Use quotation marks around the name.')
  const scope=this.scope(a('scope'));if(!this.roles.some(r=>r.role===role&&r.scope===scope))this.roles.push({role,scope,who:this.me,from:sh.now()+45000})
  return {principalId:this.me,principalType:'User',roleDefinitionName:role,scope}
 }],
 'role assignment list':['assignee scope resource-group all?',function(a){return this.roles.filter(r=>!a.has('scope')||r.scope===a('scope')).map(r=>({principalId:r.who,roleDefinitionName:r.role,scope:r.scope}))}],
 'role assignment delete':['assignee role! scope!',function(a){this.roles=this.roles.filter(r=>!(r.role===a('role')&&r.scope===a('scope')))}],
 'network vnet create':['resource-group! name! address-prefixes subnet-name subnet-prefixes location',function(a){
  const prefix=a('address-prefixes')||'10.0.0.0/16';this.net(prefix);const old=this.items.find(x=>x.type===labVnet&&x.name===a('name')&&x.group===a('resource-group'))
  const v=this.add(labVnet,a('name'),a('resource-group'),a('location'),{prefix,subnets:old?.subnets||[]})
  if(a.has('subnet-name'))try{this.addSubnet(v,a('subnet-name'),a('subnet-prefixes')||prefix.replace(/\/\d+$/,'/24'))}catch(e){if(!old)this.items=this.items.filter(x=>x!==v);throw e}
  return {newVNet:labShowVnet(this,v)}
 }],
 'network vnet show':['resource-group! name!',function(a){return labShowVnet(this,this.get(labVnet,a('name'),a('resource-group'),'network'))}],
 'network vnet list':['resource-group',function(a){return this.all(labVnet,a('resource-group')).map(v=>labShowVnet(this,v))}],
 'network vnet delete':['resource-group! name!',function(a){this.group(a('resource-group'));this.items=this.items.filter(x=>!(x.type===labVnet&&x.name===a('name')&&x.group===a('resource-group')))}],
 'network vnet subnet create':['resource-group! vnet-name! name! address-prefixes! default-outbound-access network-security-group',function(a){const v=this.get(labVnet,a('vnet-name'),a('resource-group'),'network');if(a.has('network-security-group'))this.get(labNsg,a('network-security-group'),a('resource-group'),'network security group');return this.showSubnet(v,this.addSubnet(v,a('name'),a('address-prefixes'),{outbound:a.has('default-outbound-access')?a('default-outbound-access')==='true':undefined,nsg:a('network-security-group')}))}],
 'network vnet subnet list':['resource-group! vnet-name!',function(a){const v=this.get(labVnet,a('vnet-name'),a('resource-group'),'network');return v.subnets.map(s=>this.showSubnet(v,s))}],
 'network vnet subnet show':['resource-group! vnet-name! name!',function(a){const v=this.get(labVnet,a('vnet-name'),a('resource-group'),'network');return this.showSubnet(v,v.subnets.find(s=>s.name===a('name'))||this.fail('NotFound','Resource '+a('name')+' not found.'))}],
 'network vnet subnet update':['resource-group! vnet-name! name! network-security-group default-outbound-access',function(a){const v=this.get(labVnet,a('vnet-name'),a('resource-group'),'network'),s=v.subnets.find(x=>x.name===a('name'))||this.fail('NotFound','Resource '+a('name')+' not found.','Subnets here: '+v.subnets.map(x=>x.name).join(', '));if(a.has('network-security-group')){this.get(labNsg,a('network-security-group'),a('resource-group'),'network security group');s.nsg=a('network-security-group')}if(a.has('default-outbound-access'))s.outbound=a('default-outbound-access')==='true';return this.showSubnet(v,s)}],
 'network asg create':['resource-group! name! location',function(a){const x=this.add('Microsoft.Network/applicationSecurityGroups',a('name'),a('resource-group'),a('location'));return {name:x.name,id:x.id,location:x.location,provisioningState:'Succeeded'}}],
 'network nsg create':['resource-group! name! location',function(a){const old=this.items.find(x=>x.type===labNsg&&x.name===a('name')&&x.group===a('resource-group')),x=this.add(labNsg,a('name'),a('resource-group'),a('location'),{rules:old?.rules||[]});return {NewNSG:{name:x.name,id:x.id,location:x.location,securityRules:x.rules,defaultSecurityRules:this.rules(x,true).slice(x.rules.length),provisioningState:'Succeeded'}}}],
 'network nsg rule create':['resource-group! nsg-name! name! priority! access direction protocol source-asgs source-address-prefixes source-port-ranges destination-address-prefixes destination-port-ranges description',function(a){const n=this.get(labNsg,a('nsg-name'),a('resource-group'),'network security group'),r=this.setRule({name:a('name'),direction:'Inbound',access:'Allow',protocol:'*',sourceAddressPrefix:'*',sourceAsgs:[],destinationAddressPrefix:'*',destinationPortRange:'80'},a);this.checkRule(n,r);n.rules=[...n.rules.filter(x=>x.name!==r.name),r];return {...r,provisioningState:'Succeeded'}}],
 'network nsg rule update':['resource-group! nsg-name! name! priority access direction protocol source-asgs source-address-prefixes destination-port-ranges',function(a){const n=this.get(labNsg,a('nsg-name'),a('resource-group'),'network security group'),old=n.rules.find(r=>r.name===a('name'))||this.fail('NotFound','Security rule '+a('name')+' not found.','Your rules: '+n.rules.map(r=>r.name).join(', ')),r=this.setRule({...old},a);this.checkRule(n,r);Object.assign(old,r);return {...r,provisioningState:'Succeeded'}}],
 'network nsg rule list':['resource-group! nsg-name! include-default?',function(a){return this.rules(this.get(labNsg,a('nsg-name'),a('resource-group'),'network security group'),a.has('include-default'))}],
 'network nsg rule delete':['resource-group! nsg-name! name!',function(a){const n=this.get(labNsg,a('nsg-name'),a('resource-group'),'network security group');n.rules=n.rules.filter(r=>r.name!==a('name'))}],
 'vm create':['resource-group! name! image! size admin-username generate-ssh-keys? public-ip-sku nsg-rule custom-data location',function(a,sh){
  if(!/^(Ubuntu2204|Ubuntu2404|Debian12|RHELRaw8LVMGen2|.+:.+:.+:.+)$/.test(a('image')))labFail("ERROR: Invalid image \""+a('image')+'". Use a valid image URN, custom image name, or an alias.','In this lab, use Ubuntu2404.')
  if(a.has('size')&&!/^Standard_[BD]\d+\w*(_v\d)?$/.test(a('size')))this.fail('InvalidParameter','The value '+a('size')+' provided for the VM size is not valid.','In this lab, use Standard_B2ats_v2.')
  if(!a.has('generate-ssh-keys'))labFail('ERROR: An RSA key file or key value must be supplied to SSH Key Value.','Add --generate-ssh-keys.')
  const g=a('resource-group'),name=a('name'),f=a('custom-data');if(f&&!Object.hasOwn(sh.files,f))labFail("ERROR: Failed to decode file '"+f+"'",'Create the file first. Type ls to see your files.')
  if(this.items.some(x=>x.type===labVm&&x.name===name&&x.group===g))this.fail('PropertyChangeNotAllowed',"Changing property 'osProfile.customData' is not allowed.",'A server with this name exists.')
  const x=this.add(labVm,name,g,a('location'),{size:a('size')||'Standard_D2s_v3',script:f?sh.files[f]:'',nsg:name+'NSG',start:sh.now(),ip:'20.79.'+(10+Math.floor(Math.random()*200))+'.'+(10+Math.floor(Math.random()*200))})
  this.add(labNsg,x.nsg,g,x.location,{rules:(a('nsg-rule')||'SSH').toUpperCase()==='NONE'?[]:[{name:'default-allow-ssh',priority:1000,direction:'Inbound',access:'Allow',protocol:'Tcp',sourceAddressPrefix:'*',destinationPortRange:'22'}]});this.add(labVnet,name+'VNET',g,x.location,{prefix:'10.0.0.0/16',subnets:[{name:name+'Subnet',prefix:'10.0.0.0/24'}]});sh.skip+=90000
  return {fqdns:'',id:x.id,location:x.location,powerState:'VM running',privateIpAddress:'10.0.0.4',publicIpAddress:x.ip,resourceGroup:g}
 }],
 'vm show':['resource-group! name! show-details?',function(a){const x=this.get(labVm,a('name'),a('resource-group'),'virtual machine');return {name:x.name,id:x.id,location:x.location,hardwareProfile:{vmSize:x.size},...(a.has('show-details')?{powerState:'VM running',publicIps:x.ip,privateIps:'10.0.0.4'}:{}),resourceGroup:x.group}}],
 'vm list':['resource-group show-details?',function(a){return this.all(labVm,a('resource-group')).map(x=>({name:x.name,location:x.location,resourceGroup:x.group}))}],
 'vm open-port':['resource-group! name! port! priority',function(a){const x=this.get(labVm,a('name'),a('resource-group'),'virtual machine'),n=this.get(labNsg,x.nsg,x.group,'network security group'),p=a('port');if(!/^(\*|\d+(-\d+)?)$/.test(p))this.fail('SecurityRuleInvalidPortRange','Security rule has invalid Port range. Value provided: '+p);const r={name:'open-port-'+p,priority:Number(a('priority')||900),direction:'Inbound',access:'Allow',protocol:'*',sourceAddressPrefix:'*',destinationPortRange:p};this.checkRule(n,r);n.rules=[...n.rules.filter(q=>q.name!==r.name),r];return {name:n.name,securityRules:n.rules,provisioningState:'Succeeded'}}],
 'bicep build':['file!',function(a,sh){const f=a('file');if(!Object.hasOwn(sh.files,f))labFail("ERROR: Could not find file '"+f+"'",'Create the file first. Type ls to see your files.');const b=labBicep(sh.files[f]);sh.files[f.replace(/\.bicep$/,'')+'.json']=JSON.stringify({$schema:'https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#',resources:b.resources.map(r=>r.type)},null,2)+'\n'}],
 'deployment group what-if':['resource-group! template-file! parameters',function(a,sh){
  const t=this.template(a,sh),g=this.group(a('resource-group')),count={create:0,modify:0,same:0},lines=[]
  for(const r of t.resources){const s=this.items.find(x=>x.type===labStorage&&x.name===r.name&&x.group===g.name),d=s&&this.differences(r,s),title=labStorage+'/'+r.name+' ['+r.type.split('@')[1]+']';if(!s){count.create++;lines.push('  + '+title,'','      kind:      "'+r.kind+'"','      location:  "'+r.location+'"','      sku.name:  "'+r.sku.name+'"',...Object.entries(r.tags||{}).map(([k,v])=>'      tags.'+k+':  "'+v+'"'))}else if(d.length){count.modify++;lines.push('  ~ '+title,...d.map(([k,x,y])=>x===undefined?'    + '+k+': '+JSON.stringify(y):y===undefined?'    - '+k+': '+JSON.stringify(x):'    ~ '+k+': '+JSON.stringify(x)+' => '+JSON.stringify(y)))}else{count.same++;lines.push('  = '+title)}}
  return 'Resource and property changes are indicated with these symbols:\n  + Create\n  ~ Modify\n  = Nochange\n\nThe deployment will update the following scope:\n\nScope: '+g.id+'\n\n'+lines.join('\n')+'\n\nResource changes: '+([count.create&&count.create+' to create',count.modify&&count.modify+' to modify',count.same&&count.same+' no change'].filter(Boolean).join(', ')||'no change')+'.'
 }],
 'deployment group create':['resource-group! template-file! name parameters mode',function(a,sh){
  const t=this.template(a,sh),g=a('resource-group')
  for(const r of t.resources){if(!/^[a-z0-9]{3,24}$/.test(r.name))this.fail('AccountNameInvalid',r.name+' is not a valid storage account name.');const old=this.items.find(x=>x.type===labStorage&&x.name===r.name);this.add(labStorage,r.name,g,r.location,{sku:r.sku.name,public:!!r.properties?.allowBlobPublicAccess,keys:old?.keys??null,tls:r.properties?.minimumTlsVersion||'TLS1_0',tags:{...r.tags},containers:old?.containers||{},retention:old?.retention||null})}
  const name=a('name')||a('template-file').replace(/\.\w+$/,'');sh.skip+=25000;return (this.deployments[g]??={})[name]={name,resourceGroup:g,properties:{provisioningState:'Succeeded',mode:'Incremental',outputs:Object.fromEntries(Object.entries(t.outputs).map(([k,value])=>[k,{type:'String',value}])),timestamp:sh.stamp()}}
 }],
 'deployment group show':['resource-group! name!',function(a){this.group(a('resource-group'));return this.deployments[a('resource-group')]?.[a('name')]||this.fail('DeploymentNotFound',"Deployment '"+a('name')+"' could not be found.")}],
 'policy assignment create':['name! scope resource-group policy! params display-name',function(a,sh){
  const scope=a.has('scope')?this.scope(a('scope')):this.group(a('resource-group')).id;if(!/(^|\/)e56962a6-4747-49cd-b67b-bf8b01975c4c$/.test(a('policy')))this.fail('PolicyDefinitionNotFound',"The policy definition '"+a('policy')+"' could not be found.",'In this lab, use the number of the policy “Allowed locations” exactly as it is written.')
  let p;try{p=JSON.parse(this.cloud.param(sh,'params',a('params')?.startsWith('@')?'file://'+a('params').slice(1):a('params')||'{}'))}catch(e){if(e instanceof LabError)throw e;labFail('ERROR: Failed to parse JSON: '+a('params'),'Check the quotation marks and brackets after --params.')}
  const allowed=p?.listOfAllowedLocations?.value;if(!Array.isArray(allowed)||!allowed.length)this.fail('MissingPolicyParameter',"The policy assignment '"+a('name')+"' is missing the parameter(s) 'listOfAllowedLocations'.");for(const x of allowed)this.place(x)
  this.policies=[...this.policies.filter(x=>x.name!==a('name')||x.scope!==scope),{name:a('name'),scope,allowed}];return {name:a('name'),id:scope+'/providers/Microsoft.Authorization/policyAssignments/'+a('name'),scope,parameters:p,enforcementMode:'Default'}
 }],
 'policy assignment list':['scope resource-group',function(a){const s=a.has('scope')?a('scope'):a.has('resource-group')?this.group(a('resource-group')).id:null;return this.policies.filter(p=>!s||p.scope===s).map(p=>({name:p.name,scope:p.scope,enforcementMode:'Default'}))}],
 'policy assignment delete':['name! scope resource-group',function(a){const s=a.has('scope')?a('scope'):this.group(a('resource-group')).id;this.policies=this.policies.filter(p=>p.name!==a('name')||p.scope!==s)}],
 'containerapp env create':['name! resource-group! location logs-destination',function(a,sh){const x=this.add('Microsoft.App/managedEnvironments',a('name'),a('resource-group'),a('location'),{});x.domain??=['calm','green','quiet','bright'][Math.floor(Math.random()*4)]+'river-'+labHex(8)+'.'+x.location+'.azurecontainerapps.io';sh.skip+=60000;return {name:x.name,id:x.id,location:x.location,properties:{defaultDomain:x.domain,provisioningState:'Succeeded'}}}],
 'containerapp env show':['name! resource-group!',function(a){const x=this.get('Microsoft.App/managedEnvironments',a('name'),a('resource-group'),'environment');return {name:x.name,location:x.location,properties:{defaultDomain:x.domain,provisioningState:'Succeeded'}}}],
 'containerapp create':['name! resource-group! environment! image target-port ingress min-replicas max-replicas revisions-mode revision-suffix env-vars cpu memory',function(a,sh){
  const e=this.get('Microsoft.App/managedEnvironments',a('environment'),a('resource-group'),'environment'),n=a('name');if(!/^[a-z]([a-z0-9-]{0,30}[a-z0-9])?$/.test(n)||n.includes('--'))this.fail('ContainerAppInvalidName',"Invalid ContainerApp name '"+n+"'.",'Use small letters, numbers and single dashes.')
  if(a.has('image')&&a('image')!=='mcr.microsoft.com/k8se/quickstart:latest')this.fail('InvalidParameterValueInContainerTemplate',"The following field(s) are either invalid or missing. Field 'template.containers."+n+".image' is invalid with details: 'Invalid value: \""+a('image')+"\"'",'The practice terminal has only the image mcr.microsoft.com/k8se/quickstart:latest.')
  if(a.has('ingress')&&!['external','internal'].includes(a('ingress')))labFail("ERROR: argument --ingress: invalid choice: '"+a('ingress')+"' (choose from 'internal', 'external')");if(a.has('ingress')&&!a.has('target-port'))labFail('ERROR: Usage error: must specify --target-port with --ingress')
  const mode=(a('revisions-mode')||'single').toLowerCase();if(!['single','multiple'].includes(mode))labFail("ERROR: argument --revisions-mode: invalid choice: '"+a('revisions-mode')+"'")
  if(this.items.some(x=>x.type==='Microsoft.App/containerApps'&&x.name===n))labFail('ERROR: The container app '+n+' already exists.','Use az containerapp update to change it.')
  const x={revisions:[],name:n,mode};this.revision(x,a('revision-suffix'),{image:a('image')||'mcr.microsoft.com/k8se/quickstart:latest',env:labPairs(a.list('env-vars'))},sh)
  return this.showApp(this.add('Microsoft.App/containerApps',n,a('resource-group'),null,{revisions:x.revisions,mode,external:a('ingress')==='external',port:Number(a('target-port'))||0,min:Number(a('min-replicas')||0),max:Number(a('max-replicas')||10),fqdn:a.has('ingress')?n+'.'+e.domain:undefined,location:e.location}))
 }],
 'containerapp show':['name! resource-group!',function(a){return this.showApp(this.app(a))}],
 'containerapp list':['resource-group',function(a){return this.all('Microsoft.App/containerApps',a('resource-group')).map(x=>this.showApp(x))}],
 'containerapp update':['name! resource-group! revision-suffix set-env-vars image min-replicas max-replicas',function(a,sh){const x=this.app(a),last=x.revisions.at(-1);this.revision(x,a('revision-suffix'),{image:a('image')||last.image,env:{...last.env,...labPairs(a.list('set-env-vars'))}},sh);if(a.has('min-replicas'))x.min=Number(a('min-replicas'));if(a.has('max-replicas'))x.max=Number(a('max-replicas'));return this.showApp(x)}],
 'containerapp revision list':['name! resource-group! all?',function(a){const x=this.app(a);return x.revisions.map(r=>({name:r.name,properties:{active:true,createdTime:r.time,healthState:'Healthy',provisioningState:'Provisioned',replicas:1,trafficWeight:this.weight(x,r)}}))}],
 'containerapp ingress traffic set':['name! resource-group! revision-weight!',function(a){
  const x=this.app(a),w=labPairs(a.list('revision-weight'));if(x.mode!=='multiple')labFail('ERROR: Containerapp \''+x.name+'\' is configured for single revision. Set revision mode to multiple in order to set revision traffic.')
  for(const [k,v] of Object.entries(w)){if(k!=='latest'&&!x.revisions.some(r=>r.name===k))this.fail('RevisionNotFound',"The revision '"+k+"' was not found.",'Versions here: '+x.revisions.map(r=>r.name).join(', '));if(!/^\d+$/.test(v))labFail('ERROR: Validation failed: weight must be an integer');w[k]=Number(v)}
  if(Object.values(w).reduce((s,v)=>s+v,0)!==100)this.fail('ContainerAppInvalidTrafficWeight','The sum of the traffic weights must equal 100.','All shares together must be 100.');x.pinned=w;return this.traffic(x)
 }],
 'containerapp ingress traffic show':['name! resource-group!',function(a){return this.traffic(this.app(a))}],
 'containerapp ingress update':['name! resource-group! target-port type transport',function(a,sh){const x=this.app(a);if(a.has('target-port')){const p=Number(a('target-port'));if(!(p>=1&&p<=65535))this.fail('ContainerAppInvalidIngressTargetPort','Invalid target port '+a('target-port')+'.');x.change={old:x.change&&x.change.t+15000>sh.now()?x.change.old:x.port,t:sh.now()};x.port=p}if(a.has('type'))x.external=a('type')==='external';return {external:x.external,fqdn:x.fqdn,targetPort:x.port,traffic:this.traffic(x)}}],
 'containerapp ingress show':['name! resource-group!',function(a){const x=this.app(a);return {external:x.external,fqdn:x.fqdn,targetPort:x.port,traffic:this.traffic(x)}}]
}
