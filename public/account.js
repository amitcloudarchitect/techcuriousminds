// The account holds learner activity. Browser storage is a per-user cache for speed and offline edits.
let aTimer,aQueue=Promise.resolve(),aWarned=false,aPulled=0
const aRefreshPages=['dashboard','scores','rewards','settings','saved','progress','events','league']
const aJson=(key,fallback)=>{try{return JSON.parse(localStorage[key]||'null')??fallback}catch{return fallback}}
const aPut=(key,value)=>{try{localStorage[key]=JSON.stringify(value)}catch{}}
const aMeta=uid=>({ready:false,dirty:[],...aJson('tcm-sync:'+uid,{})})
const aAreas=list=>(Array.isArray(list)?list:[]).filter(v=>Number.isInteger(v)&&v>=0&&v<6)
const aSpace={days:'days',welcomed:'welcomed',learningArea:'learning-area'}

function aRead(uid,key){
 if(key==='progress'){
  const value=aJson('tcm:'+uid);if(!Array.isArray(value))return
  const done=(Array.isArray(value[1])?value[1]:[]).filter(v=>typeof v==='string'?/^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(v):aAreas([v]).length)
  return {saved:aAreas(value[0]),done:done.slice(-500)}
 }
 if(key==='platform'){
  const value=aJson('tcm-platform:'+uid);if(!value)return
  const p=value.profile||{},profile={}
  for(const name of ['goal','experience','time'])if(typeof p[name]==='string')profile[name]=p[name]
  if(aAreas([p.role]).length)profile.role=p.role
  if(Array.isArray(p.interests))profile.interests=aAreas(p.interests)
  return {profile,events:(value.events||[]).filter(v=>typeof v==='string'),portfolio:aAreas(value.portfolio)}
 }
 if(key.startsWith('check:')){
  const value=aJson('tcm-role-practice:'+uid+':'+key.slice(6));if(!value?.answers||!value.result?.takenAt)return
  return {answers:Object.fromEntries(Object.entries(value.answers).sort()),takenAt:value.result.takenAt}
 }
 const value=aJson('space:'+uid+':'+aSpace[key])
 if(key==='days')return Array.isArray(value)?value.filter(Number.isInteger).sort((a,b)=>a-b).slice(-1000):undefined
 if(key==='welcomed')return value===true||undefined
 return aAreas([value])[0]
}
function aWrite(uid,key,value){
 if(key==='progress')aPut('tcm:'+uid,[value.saved,value.done])
 else if(key==='platform')aPut('tcm-platform:'+uid,value)
 else if(key.startsWith('check:'))aPut('tcm-role-practice:'+uid+':'+key.slice(6),{roleId:key.slice(6),...value,saved:true})
 else aPut('space:'+uid+':'+aSpace[key],value)
}
function aLocalKeys(uid){
 const prefix='tcm-role-practice:'+uid+':'
 return ['progress','platform',...Object.keys(aSpace),...Object.keys(localStorage).filter(k=>k.startsWith(prefix)).map(k=>'check:'+k.slice(prefix.length))]
}
function aSchedule(delay){clearTimeout(aTimer);aTimer=setTimeout(aFlush,delay)}
// Call after changing one cached item. Changes stay marked until the account confirms them.
function aMark(key){
 if(!learner)return
 const meta=aMeta(learner.uid)
 aPut('tcm-sync:'+learner.uid,{...meta,dirty:[...new Set([...meta.dirty,key])]})
 aSchedule(600)
}
function aFlush(){return aRun(false)}
function aRun(pull){
 const uid=learner?.uid
 clearTimeout(aTimer)
 if(!uid)return Promise.resolve(false)
 return aQueue=aQueue.then(()=>aSync(uid,pull)).catch(()=>false)
}
async function aSync(uid,pull){
 if(learner?.uid!==uid)return false
 const meta=aMeta(uid),initial=!meta.ready
 if(!initial&&!pull&&!meta.dirty.length)return false
 const sent={},items={}
 for(const key of initial?aLocalKeys(uid):meta.dirty){
  const value=aRead(uid,key);if(value===undefined)continue
  sent[key]=JSON.stringify(value)
  if(key.startsWith('check:'))(items.checks||={})[key.slice(6)]=value
  else items[key]=value
 }
 let data
 try{data=Object.keys(sent).length?await cApi('workspace','PUT',{initial,items}):await cApi('workspace')}
 catch(e){
  if(learner?.uid===uid){
   if(!aWarned)pNotice('Your latest activity is on this browser but not in your account yet. '+(e.status===400?'Refresh the page and try again.':'We will keep retrying.'))
   aWarned=true
   if(e.status!==400)aSchedule(30000)
  }
  return false
 }
 if(learner?.uid!==uid)return false
 aWarned=false;aPulled=Date.now()
 // Anything edited while the request was running still needs its own save.
 const dirty=aMeta(uid).dirty.filter(key=>JSON.stringify(aRead(uid,key))!==sent[key])
 const {checks={},...rest}=data.items
 let changed=false
 for(const [key,value] of [...Object.entries(rest),...Object.entries(checks).map(([id,v])=>['check:'+id,v])]){
  if(dirty.includes(key))continue
  const before=JSON.stringify(aRead(uid,key))
  aWrite(uid,key,value)
  if(JSON.stringify(aRead(uid,key))!==before)changed=true
 }
 aPut('tcm-sync:'+uid,{ready:true,dirty})
 if(changed)aLoadProgress()
 if(dirty.length)aSchedule(600)
 return aDraft(uid,data.draft,data.draftAt)?'draft':changed
}
function aLoadProgress(){const p=aJson('tcm:'+learner.uid,[[],[]]);saved=p[0]||[];done=p[1]||[]}
// The most recent goal draft wins. A browser draft the account has not received is uploaded.
function aDraft(uid,draft,draftAt){
 const key='tcm-career-draft:'+uid,local=aJson(key)
 if(local?.profile?.goals?.some(g=>g.text)&&!local.synced&&(!draft||(local.savedAt||'')>(draftAt||''))){cAutoSave(local.profile);return false}
 if(!draft||(local?.synced&&local.savedAt>=(draftAt||'')))return false
 aPut(key,{profile:draft,step:local?.step||0,savedAt:draftAt||'',synced:true})
 cLastSaved=''
 return true
}
async function aPull(refresh=true){
 const result=await aRun(true),page=location.hash.slice(1).split('/')[0]
 if(refresh&&(result&&aRefreshPages.includes(page)||result==='draft'&&page==='goal'))render()
 return result
}
document.addEventListener('visibilitychange',()=>{
 if(!learner)return
 if(document.hidden){if(cSaveTimer)cAutoSave();aFlush()}
 else if(Date.now()-aPulled>60000)aPull()
})
window.addEventListener('online',()=>aFlush())
