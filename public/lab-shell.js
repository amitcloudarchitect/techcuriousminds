// Practice terminal for the labs, part 1: a small shell, --query and output formats.
// Everything runs in the browser. Nothing here connects to AWS, Azure or any other computer.
class LabError extends Error{constructor(text,hint){super(text);this.hint=hint}}
const labFail=(text,hint)=>{throw new LabError(text,hint)}
const labHex=n=>Array.from({length:n},()=>Math.floor(Math.random()*16).toString(16)).join('')
const labUuid=()=>[8,4,4,4,12].map(labHex).join('-')

// The part of JMESPath that --query needs: paths, lists, filters, [a,b], {a:b} and a few functions.
function labQuery(text,data){
 const tokens=[...text.matchAll(/\s*(?:('(?:[^'\\]|\\.)*')|(`[^`]*`)|("[^"]*")|([A-Za-z_][\w-]*)|(-?\d+)|(\[\?|\|\||&&|==|!=|<=|>=|[[\]{}().,:*@!<>|]))/g)].map(m=>({t:m[1]?'raw':m[2]?'json':m[3]||m[4]?'id':m[5]?'num':m[6],v:m[1]?m[1].slice(1,-1).replace(/\\'/g,"'"):m[2]?JSON.parse(m[2].slice(1,-1)):m[3]?m[3].slice(1,-1):m[4]??m[5]}))
 let i=0
 const bad=()=>labFail('Bad value for --query '+text+': invalid jmespath expression','Look for a missing bracket or quotation mark in the text after --query.')
 if(tokens.length===0||text.replace(/\s/g,'').length!==[...text.matchAll(/\s*(?:('(?:[^'\\]|\\.)*')|(`[^`]*`)|("[^"]*")|([A-Za-z_][\w-]*)|(-?\d+)|(\[\?|\|\||&&|==|!=|<=|>=|[[\]{}().,:*@!<>|]))/g)].reduce((n,m)=>n+m[0].replace(/\s/g,'').length,0))bad()
 const is=t=>tokens[i]?.t===t,eat=t=>is(t)?tokens[i++]:bad()
 const truthy=v=>!(v==null||v===false||v===''||Array.isArray(v)&&!v.length||typeof v==='object'&&!Object.keys(v).length)
 const functions={length:v=>v==null?bad():typeof v==='object'&&!Array.isArray(v)?Object.keys(v).length:v.length,contains:(a,b)=>!!a?.includes(b),starts_with:(a,b)=>!!a?.startsWith(b),keys:v=>Object.keys(v),sort:v=>[...v].sort(),join:(a,b)=>b.join(a),to_string:v=>typeof v==='string'?v:JSON.stringify(v)}
 const expression=()=>{let left=or();while(is('|')){i++;const l=left,r=or();left=v=>r(l(v))}return left}
 const or=()=>{let left=and();while(is('||')){i++;const l=left,r=and();left=v=>truthy(l(v))?l(v):r(v)}return left}
 const and=()=>{let left=compare();while(is('&&')){i++;const l=left,r=compare();left=v=>truthy(l(v))?r(v):l(v)}return left}
 const compare=()=>{const l=unary(),op=tokens[i]?.t;if(!['==','!=','<','>','<=','>='].includes(op))return l;i++;const r=unary();return v=>{const a=l(v),b=r(v);return op==='=='?JSON.stringify(a)===JSON.stringify(b):op==='!='?JSON.stringify(a)!==JSON.stringify(b):op==='<'?a<b:op==='>'?a>b:op==='<='?a<=b:a>=b}}
 const unary=()=>{if(is('!')){i++;const e=unary();return v=>!truthy(e(v))}return chain(primary(),false)}
 const primary=()=>{
  const k=tokens[i]
  if(!k)bad()
  if(k.t==='raw'||k.t==='json'){i++;return()=>k.v}
  if(k.t==='@'){i++;return v=>v}
  if(k.t==='('){i++;const e=expression();eat(')');return e}
  if(k.t==='id'){
   i++
   if(is('(')){i++;const args=[];while(!is(')')){args.push(expression());if(!is(')'))eat(',')}i++;const f=functions[k.v]||bad();return v=>f(...args.map(a=>a(v)))}
   return v=>v?.[k.v]??null
  }
  if(k.t==='{')return hash()
  if(k.t==='['&&!['num',']','*'].includes(tokens[i+1]?.t))return list()
  if(k.t==='['||k.t==='[?')return v=>v
  bad()
 }
 const list=()=>{eat('[');const parts=[];while(!is(']')){parts.push(expression());if(!is(']'))eat(',')}i++;return v=>v==null?null:parts.map(p=>p(v))}
 const hash=()=>{eat('{');const parts=[];while(!is('}')){const k=eat('id').v;eat(':');parts.push([k,expression()]);if(!is('}'))eat(',')}i++;return v=>v==null?null:Object.fromEntries(parts.map(([k,p])=>[k,p(v)]))}
 // A projection applies the rest of the path to every element. "[]" ends the inner path and flattens one level.
 const chain=(left,inner)=>{
  for(;;){
   if(is('.')){
    i++
    const l=left,r=is('[')?list():is('{')?hash():(k=>v=>v?.[k]??null)(eat('id').v)
    left=v=>r(l(v))
   }else if(is('[')&&tokens[i+1]?.t==='num'){const l=left,n=Number(tokens[i+1].v);i+=2;eat(']');left=v=>{const a=l(v);return Array.isArray(a)?a.at(n)??null:null}}
   else if(is('[')&&tokens[i+1]?.t===']'){
    if(inner)return left
    i+=2;left=project(left,a=>a.flat(1))
   }else if(is('[')&&tokens[i+1]?.t==='*'){i+=2;eat(']');left=project(left,a=>a)}
   else if(is('[?')){i++;const test=expression();eat(']');left=project(left,a=>a.filter(x=>truthy(test(x))))}
   else return left
  }
 }
 const project=(l,pick)=>{const rest=chain(v=>v,true);return v=>{const a=l(v);return Array.isArray(a)?pick(a).map(rest).filter(x=>x!=null):null}}
 const run=expression();if(i<tokens.length)bad()
 return run(data)
}

function labPrint(value,format,azure){
 const cell=v=>v==null?(azure?'':'None'):typeof v==='boolean'?(azure?String(v):v?'True':'False'):typeof v==='object'?JSON.stringify(v):String(v)
 if(value===undefined||azure&&value==null)return ''
 if(!format||format==='json')return JSON.stringify(value,null,azure?2:4)
 if(!['text','tsv','table'].includes(format)||(azure?format==='text':format==='tsv'))labFail((azure?"argument --output/-o: invalid choice: '"+format+"'":'aws: error: argument --output: Found invalid choice \''+format+"'"),'Use json, table or '+(azure?'tsv':'text')+'.')
 const rows=Array.isArray(value)?value:[value]
 if(format!=='table'){
  if(rows.every(r=>r==null||typeof r!=='object'))return rows.map(cell).join(azure?'\n':'\t')
  return rows.map(r=>(r&&typeof r==='object'?Object.values(r):[r]).map(cell).join('\t')).join('\n')
 }
 if(!rows.length)return ''
 const objects=rows.every(r=>r&&typeof r==='object'&&!Array.isArray(r))
 const lines=rows.map(r=>(r&&typeof r==='object'?Object.values(r):[r]).map(cell))
 const head=objects?Object.keys(rows[0]):azure?rows[0]&&typeof rows[0]==='object'?lines[0].map((_,n)=>'Column'+(n+1)):['Result']:null
 const all=head?[head,...lines]:lines,width=all[0].map((_,n)=>Math.max(...all.map(l=>(l[n]||'').length)))
 const line=l=>l.map((x,n)=>(x||'').padEnd(width[n])).join('  ')
 if(azure)return [line(head),width.map(n=>'-'.repeat(n)).join('  '),...lines.map(line)].join('\n').replace(/ +$/gm,'')
 const rule='+'+width.map(n=>'-'.repeat(n+2)).join('+')+'+'
 return [rule,...(head?['|'+head.map((x,n)=>' '+x.padEnd(width[n])+' ').join('|')+'|',rule]:[]),...lines.map(l=>'|'+l.map((x,n)=>' '+x.padEnd(width[n])+' ').join('|')+'|'),rule].join('\n')
}

// Finds the bracket that closes "$(", and respects quotation marks inside.
function labClosing(raw,at){
 let depth=0
 for(let i=at;i<raw.length;i++){
  const c=raw[i]
  if(c==='\\'){i++;continue}
  if(c==="'"){i=raw.indexOf("'",i+1);if(i<0)return -1;continue}
  if(c==='"'){for(i++;i<raw.length&&raw[i]!=='"';i++){if(raw[i]==='\\')i++;else if(raw[i]==='$'&&raw[i+1]==='('){i=labClosing(raw,i+1);if(i<0)return -1}}if(i>=raw.length)return -1;continue}
  if(c==='(')depth++
  if(c===')'&&!--depth)return i
 }
 return -1
}
// Splits a script into commands. Returns null while a quotation mark, bracket or << block is still open.
function labSplit(script){
 const list=[];let raw='',docs=[],i=0,link='',end=false
 script=script.replace(/\r\n/g,'\n')
 const push=next=>{if(raw.trim())list.push({raw:raw.trim(),docs,link});raw='';docs=[];link=next}
 while(i<script.length){
  const c=script[i]
  if(c==='\\'){if(i+1>=script.length)return null;raw+=script.slice(i,i+2);i+=2;if(raw.endsWith('\\\n')&&i>=script.length)return null;continue}
  if(c==="'"){const j=script.indexOf("'",i+1);if(j<0)return null;raw+=script.slice(i,j+1);i=j+1;continue}
  if(c==='"'){let k=i+1;for(;k<script.length&&script[k]!=='"';k++){if(script[k]==='\\')k++;else if(script[k]==='$'&&script[k+1]==='('){k=labClosing(script,k+1);if(k<0)return null}}if(k>=script.length)return null;raw+=script.slice(i,k+1);i=k+1;continue}
  if(c==='$'&&script[i+1]==='('){const j=labClosing(script,i+1);if(j<0)return null;raw+=script.slice(i,j+1);i=j+1;continue}
  if(c==='#'&&(!raw||/\s$/.test(raw))){while(i<script.length&&script[i]!=='\n')i++;continue}
  if(script.startsWith('<<',i)){
   const m=/^<<\s*(['"]?)(\w+)\1/.exec(script.slice(i));if(!m)labFail('bash: syntax error near unexpected token `newline\'')
   const lineEnd=script.indexOf('\n',i);if(lineEnd<0)return null
   const rest=script.slice(lineEnd+1).split('\n'),stop=rest.findIndex(l=>l===m[2]);if(stop<0)return null
   docs.push({text:rest.slice(0,stop).join('\n')+(stop?'\n':''),plain:!!m[1]})
   raw+=' '+script.slice(i+m[0].length,lineEnd);push('')
   script=rest.slice(stop+1).join('\n');i=0;continue
  }
  if(c==='\n'||c===';'){push('');i++;continue}
  if(script.startsWith('&&',i)){push('&&');i+=2;end=true;continue}
  raw+=c;i++;if(/\S/.test(c))end=false
 }
 push('')
 return end?null:list
}

class LabShell{
 constructor(cloud){this.cloud=cloud;this.files={};this.vars={};this.events=[];this.code=0;this.skip=0}
 now(){return Date.now()+this.skip}
 stamp(t=this.now()){return new Date(t).toISOString()}
 // Runs a script and returns printed lines: [{kind:'out'|'err'|'hint',text}]
 run(script){
  const lines=[],list=labSplit(script)
  if(!list)return [{kind:'err',text:'bash: unexpected end of file'},{kind:'hint',text:'A quotation mark, a bracket or a block that starts with << is still open.'}]
  for(const c of list){if(c.link&&this.code)continue;const out=this.one(c,lines);if(out)lines.push({kind:'out',text:out.replace(/\n$/,'')})}
  return lines
 }
 capture(script,lines){let text='';for(const c of labSplit(script)||[])text+=this.one(c,lines);return text.replace(/\n+$/,'')}
 text(doc,lines){
  // << without quotation marks replaces variables, but keeps other characters.
  if(doc.plain)return doc.text
  return this.quoted(doc.text,lines)
 }
 quoted(raw,lines){
  let out='',i=0
  while(i<raw.length){
   if(raw[i]==='\\'&&'$`\\'.includes(raw[i+1])){out+=raw[i+1];i+=2}
   else if(raw[i]==='$'){const [v,n]=this.dollar(raw,i,lines);out+=v;i=n}
   else out+=raw[i++]
  }
  return out
 }
 dollar(raw,i,lines){
  if(raw[i+1]==='('){const j=labClosing(raw,i+1);return [this.capture(raw.slice(i+2,j),lines),j+1]}
  const m=/^\$(?:\{(\w+)\}|([A-Za-z_]\w*)|(\?))/.exec(raw.slice(i))
  if(!m)return ['$',i+1]
  const name=m[1]||m[2]||m[3]
  let value=name==='RANDOM'?String(Math.floor(Math.random()*32768)):name==='?'?String(this.code):this.vars[name]
  if(!value){this.empty.push(name);value=''}
  return [value,i+m[0].length]
 }
 words(raw,lines){
  const out=[];let cur=null,i=0
  const end=()=>{if(cur!==null)out.push(cur);cur=null}
  while(i<raw.length){
   const c=raw[i]
   if(/\s/.test(c)){end();i++}
   else if(c==='\\'){if(raw[i+1]!=='\n')cur=(cur??'')+(raw[i+1]??'');i+=2}
   else if(c==="'"){const j=raw.indexOf("'",i+1);cur=(cur??'')+raw.slice(i+1,j);i=j+1}
   else if(c==='"'){
    cur??='';i++
    while(raw[i]!=='"'){
     if(raw[i]==='\\'&&'"$`\\\n'.includes(raw[i+1])){if(raw[i+1]!=='\n')cur+=raw[i+1];i+=2}
     else if(raw[i]==='$'){const [v,n]=this.dollar(raw,i,lines);cur+=v;i=n}
     else cur+=raw[i++]
    }
    i++
   }else if(c==='$'){
    const [v,n]=this.dollar(raw,i,lines);i=n
    const parts=v.split(/\s+/);parts.forEach((p,k)=>{if(k)end();if(p)cur=(cur??'')+p})
   }else if(c==='>'||c==='<'||c==='|'||c==='&'){
    const op=(cur==='2'||cur==='1')&&c==='>'?cur:'';if(op)cur=null;end()
    const two=raw[i+1]===c;out.push({op:op+c+(two?c:'')});i+=two?2:1
   }else{cur=(cur??'')+c;i++}
  }
  end();return out
 }
 one({raw,docs},lines){
  this.empty=[];this.cloud.tick(this)
  const event={cmd:raw,ok:true,out:'',err:''};let args=[]
  try{
   const set=/^([A-Za-z_]\w*)=/.exec(raw)
   if(set){
    const outer=this.empty;this.code=0
    const value=this.words(raw.slice(set[0].length),lines).map(x=>x.op||x).join(' ')
    this.vars[set[1]]=value;event.ok=!this.code;event.set=set[1];this.empty=outer
    if(!value&&raw.length>set[0].length&&!this.code)lines.push({kind:'hint',text:'The variable '+set[1]+' is empty now. Check the command between the brackets.'})
    return ''
   }
   const all=this.words(raw,lines);let file,append=false,input=docs.length?this.text(docs.at(-1),lines):''
   for(let i=0;i<all.length;i++){
    const o=all[i].op
    if(!o){args.push(all[i]);continue}
    if(o==='|'||o==='||'||o==='&')labFail('The practice terminal does not support “'+o+'”.','Run the commands one after the other.')
    const name=all[++i];if(typeof name!=='string')labFail('bash: syntax error near unexpected token `newline\'','Write a file name after the arrow.')
    if(o==='<')input=this.read(name)
    else if(!o.startsWith('2')){file=name;append=o.endsWith('>>')}
   }
   if(!args.length){if(file&&!append)this.files[file]='';return ''}
   event.cmd=args.join(' ');this.code=0
   const program=this.programs[args[0]]||labFail(args[0]+': command not found',/^(sudo|cd|vi|nano|git|python3?|docker|kubectl|terraform|ssh)$/.test(args[0])?'You do not need this program in the lab.':'Check the spelling. Type help to see what this practice terminal knows.')
   let out=program.call(this,args.slice(1),input)??''
   if(out&&!out.endsWith('\n'))out+='\n'
   event.out=out
   if(file){if(file!=='/dev/null')this.files[file]=(append?this.files[file]||'':'')+out;return ''}
   return out
  }catch(e){
   if(!(e instanceof LabError))throw e
   this.code=e.code||255;event.ok=false;event.err=e.message
   lines.push({kind:'err',text:e.message})
   const hint=this.empty.length&&!e.keep?'The variable '+[...new Set(this.empty)].map(x=>'$'+x).join(' and ')+' is empty. First run the command that gives it a value.':e.hint
   if(hint)lines.push({kind:'hint',text:hint})
   return e.out||''
  }finally{this.events.push(event)}
 }
 read(name){return Object.hasOwn(this.files,name)?this.files[name]:labFail(name+': No such file or directory','Files in this terminal: '+(Object.keys(this.files).join(', ')||'none yet')+'.')}
 programs={
  echo(a){return a.join(' ')+'\n'},
  printf([f='',...a]){let n=0;return f.replace(/%s/g,()=>a[n++]??'').replace(/%%/g,'%').replace(/\\n/g,'\n').replace(/\\t/g,'\t')},
  cat(a,input){return a.length?a.map(f=>this.read(f)).join(''):input},
  ls(){return Object.keys(this.files).sort().join('\n')},
  rm(a){for(const f of a.filter(x=>!x.startsWith('-'))){this.read(f);delete this.files[f]}},
  pwd(){return '/home/learner'},date(){return this.stamp()},true(){},export(a){for(const x of a){const [k,...v]=x.split('=');if(v.length)this.vars[k]=v.join('=')}},
  sleep([n]){if(!/^\d+(\.\d+)?[smh]?$/.test(n||''))labFail('sleep: invalid time interval ‘'+(n||'')+'’');this.skip+=parseFloat(n)*1000*({m:60,h:3600}[n.slice(-1)]||1);this.cloud.tick(this)},
  zip([target,...files]){
   if(!target||!files.length)labFail('zip error: Nothing to do!','Write the name of the package first and then the files, for example: zip app.zip app.py')
   const body=Object.fromEntries(files.map(f=>[f,this.read(f)]));this.files[target.endsWith('.zip')?target:target+'.zip']='PK'+JSON.stringify(body)
   return files.map(f=>'  adding: '+f+' (deflated 48%)').join('\n')
  },
  help(){return 'Practice terminal. Nothing here reaches a real cloud.\nPrograms: '+Object.keys(this.programs).filter(x=>!['true','export','curl.exe'].includes(x)).join(', ')+'\nType “aws help” or “az help” to see the cloud commands you can practise.\nPress the up arrow for earlier commands. “sleep 60” moves the practice clock forward at once.'},
  nslookup([name]){
   if(!name)labFail('usage: nslookup name')
   const known=this.cloud.resolve(this,name)
   if(!known)labFail("** server can't find "+name+': NXDOMAIN','Check the spelling of the name.')
   return 'Server:  dns.practice\nAddress: 10.0.0.2\n\nNon-authoritative answer:\nName:    '+name+'\nAddresses: '+known.join('\n           ')
  },
  curl(a){
   let url,head=false,format,out,max=130,i=0
   for(;i<a.length;i++){
    if(['--max-time','-m','--connect-timeout'].includes(a[i]))max=Number(a[++i])
    else if(a[i]==='-o')out=a[++i]
    else if(a[i]==='-w')format=a[++i]
    else if(/^(-I|--head|-sI|-Is)$/.test(a[i]))head=true
    else if(a[i].startsWith('-'))continue
    else url=a[i]
   }
   if(!url)labFail('curl: try \'curl --help\' for more information','Write an address after curl.')
   const m=/^(?:(https?):\/\/)?([^/:]*)(?::(\d+))?(\/.*)?$/.exec(url)
   if(!m||!m[2])labFail('curl: (3) URL using bad/illegal format or missing URL','The address has no host name.')
   const r=this.cloud.http(this,{scheme:m[1]||'http',host:m[2],port:Number(m[3])||(m[1]==='https'?443:80),path:m[4]||'/'})
   const stop=(code,text,hint)=>{const e=new LabError(text,hint);e.code=code;e.keep=true;if(format)e.out=format.replace('%{http_code}','000').replace(/\\n/g,'\n');throw e}
   if(r==='dns')stop(6,'curl: (6) Could not resolve host: '+m[2],'DNS does not know this name.')
   if(r==='timeout'){this.skip+=max*1000;stop(28,'curl: (28) Connection timed out after '+max*1000+' milliseconds','No answer came back. A firewall rule that drops the traffic is a common reason.')}
   if(r==='refused')stop(7,'curl: (7) Failed to connect to '+m[2]+' port '+(m[3]||80)+': Connection refused','The server answered, but no program listens on this port yet.')
   let text=head?r.head:r.body
   if(out){if(out!=='/dev/null')this.files[out]=text;text=''}
   return text+(format?format.replace('%{http_code}',r.status).replace(/\\n/g,'\n'):'')
  },
  'curl.exe'(a){return this.programs.curl.call(this,a)},
  aws(a){return this.cloud.aws(this,a)},
  az(a){return this.cloud.az(this,a)}
 }
}
