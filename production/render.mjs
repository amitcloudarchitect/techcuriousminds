// Renders course films on Windows with the built-in speech voice and Chrome or Edge. No downloads needed.
// Usage: node production/render.mjs [course ...]     Default: aws azure multicloud
import http from 'node:http'
import {readFileSync,writeFileSync,mkdtempSync,rmSync,existsSync} from 'node:fs'
import {spawn,execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../',import.meta.url)),films=JSON.parse(readFileSync(join(root,'backend/study/films.json'),'utf8'))
const wanted=process.argv.slice(2).length?process.argv.slice(2):['aws','azure','multicloud']
const names={cloud:'CLOUD',aws:'AWS IN PRACTICE',azure:'AZURE IN PRACTICE',multicloud:'AWS & AZURE ARCHITECTURE'}
const work=mkdtempSync(join(tmpdir(),'tcm-films-'))
const split=t=>t.split(/(?<=[.?]) /)
const jobs=wanted.flatMap(id=>films[id].map(([title,scenes],i)=>({id:id+i,label:names[id]||id.toUpperCase(),number:i+1,title,scenes:scenes.map(([a,b,c,text],j)=>({nodes:[a,b,c],lines:split(text).map((line,k)=>({line,wav:`${id}${i}-${j}-${k}.wav`}))}))})))
const lines=jobs.flatMap(j=>j.scenes.flatMap(s=>s.lines))
writeFileSync(join(work,'lines.json'),JSON.stringify(lines))
writeFileSync(join(work,'say.ps1'),`Add-Type -AssemblyName System.Speech
$voice=New-Object System.Speech.Synthesis.SpeechSynthesizer
$voice.SelectVoice('Microsoft Zira Desktop');$voice.Rate=-1
$format=New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(48000,[System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen,[System.Speech.AudioFormat.AudioChannel]::Mono)
foreach($item in (Get-Content -Raw -Encoding UTF8 '${join(work,'lines.json')}'|ConvertFrom-Json)){$voice.SetOutputToWaveFile((Join-Path '${work}' $item.wav),$format);$voice.Speak($item.line)}
$voice.Dispose()`)
execFileSync('powershell',['-NoProfile','-ExecutionPolicy','Bypass','-File',join(work,'say.ps1')],{stdio:'inherit'})
console.log('Recorded',lines.length,'sentences')
const page=`<!doctype html><meta charset="utf-8"><style>@font-face{font-family:Sora;src:url(/sora.woff2);font-weight:100 900}</style><body><script type="module">
const W=1280,H=720,FPS=10,RATE=48000,colors=['#2450ad','#4d3aa3','#0f6f6c']
const cv=new OffscreenCanvas(W,H),g=cv.getContext('2d',{alpha:false})
const enc=new TextEncoder(),cat=list=>{const n=list.reduce((s,x)=>s+x.length,0),o=new Uint8Array(n);let p=0;for(const x of list){o.set(x,p);p+=x.length}return o}
const num=(v,n)=>{const o=new Uint8Array(n);for(let i=n-1;i>=0;i--){o[i]=v%256;v=Math.floor(v/256)}return o}
const uint=v=>num(v,v<256?1:v<65536?2:v<16777216?3:v<4294967296?4:6)
const f64=v=>{const o=new Uint8Array(8);new DataView(o.buffer).setFloat64(0,v);return o}
const el=(id,...body)=>{const b=cat(body),s=num(b.length,8);s[0]=1;return cat([Uint8Array.from(id.match(/../g).map(h=>parseInt(h,16))),s,b])}
const str=s=>enc.encode(s)
const fit=(text,max,size,weight=700)=>{do{g.font=weight+' '+size+'px Sora';size-=1}while(g.measureText(text).width>max&&size>16)}
const box=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)}
function draw(job,scene,at,overall){
 g.globalAlpha=1;g.fillStyle='#0b1530';g.fillRect(0,0,W,H)
 g.textAlign='left';g.textBaseline='alphabetic'
 g.fillStyle='#61e5d3';g.font='600 21px Sora';g.fillText('TECHCURIOUSMINDS   /   '+job.label+'   /   '+job.number,72,78)
 g.fillStyle='#fff';fit(job.title,1130,50);g.fillText(job.title,72,158)
 scene.nodes.forEach((label,k)=>{
  const start=scene.reveal[k],p=Math.max(0,Math.min(1,(at-start)/.6)),x=72+k*404,w=328,y=276
  if(!p)return
  const now=scene.active(at)===k
  g.globalAlpha=p
  if(k){g.strokeStyle='#85baff';g.lineWidth=5;g.beginPath();g.moveTo(x-72,y+84);g.lineTo(x-72+52*p,y+84);g.stroke();g.fillStyle='#85baff';g.beginPath();g.moveTo(x-8,y+84);g.lineTo(x-26,y+72);g.lineTo(x-26,y+96);g.fill()}
  box(x,y+(1-p)*18,w,168,24);g.fillStyle=colors[k];g.fill()
  if(now){g.strokeStyle='#61e5d3';g.lineWidth=4;g.stroke()}
  g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';fit(label,w-40,36);g.fillText(label,x+w/2,y+86+(1-p)*18);g.textAlign='left';g.textBaseline='alphabetic'
 })
 g.globalAlpha=1
 job.scenes.forEach((s,i)=>{box(72+i*66,520,54,8,4);g.fillStyle=i<=scene.index?'#61e5d3':'#26355c';g.fill()})
 g.fillStyle='#1b2850';g.fillRect(0,H-8,W,8);g.fillStyle='#85baff';g.fillRect(0,H-8,W*overall,8)
}
async function render(job){
 let clock=0;const cues=[],parts=[]
 for(const [index,s] of job.scenes.entries()){
  s.index=index;s.start=clock;s.times=[];let t=0
  for(const l of s.lines){
   const b=new Uint8Array(await (await fetch('/w/'+l.wav)).arrayBuffer()),v=new DataView(b.buffer);let p=12
   while(String.fromCharCode(...b.slice(p,p+4))!=='data')p+=8+v.getUint32(p+4,true)
   let a=new Int16Array(b.buffer.slice(p+8,p+8+v.getUint32(p+4,true)))
   let e=a.length;while(e>0&&Math.abs(a[e-1])<60)e--;let q=0;while(q<e&&Math.abs(a[q])<60)q++
   a=a.slice(Math.max(0,q-1200),Math.min(a.length,e+2400))
   const d=a.length/RATE;cues.push([clock+t,clock+t+d,l.line]);parts.push([clock+t,a]);s.times.push(t);t+=d+.22
  }
  s.length=Math.ceil((t+.5)*FPS)/FPS
  const n=s.times.length;s.reveal=[0,1,2].map(k=>k===0?.05:n>=3?s.times[k]:k===1?s.times[1]*.5||t/3:s.times[1]||t*2/3)
  s.active=at=>[2,1,0].find(k=>at>=s.reveal[k])??0
  clock+=s.length
 }
 const total=clock,audio=new Float32Array(Math.ceil(total*RATE));for(const [at,a] of parts){const o=Math.round(at*RATE);for(let i=0;i<a.length;i++)audio[o+i]=a[i]/32768}
 const chunks=[];const keep=track=>c=>{const d=new Uint8Array(c.byteLength);c.copyTo(d);chunks.push({track,time:Math.round(c.timestamp/1000),key:c.type==='key',d})}
 let failed;const error=e=>{failed=e}
 const ve=new VideoEncoder({output:keep(1),error});ve.configure({codec:'vp09.00.31.08',width:W,height:H,framerate:FPS,bitrate:260000,bitrateMode:'variable',latencyMode:'quality'})
 let frame=0,poster
 for(const s of job.scenes)for(let i=0;i<Math.round(s.length*FPS);i++){
  draw(job,s,i/FPS,frame/FPS/total)
  const f=new VideoFrame(cv,{timestamp:frame*1e6/FPS,duration:1e6/FPS});ve.encode(f,{keyFrame:i===0||frame%50===0});f.close();frame++
  if(ve.encodeQueueSize>20)await new Promise(r=>setTimeout(r,5));if(failed)throw failed
 }
 await ve.flush()
 draw(job,job.scenes[0],99,0);poster=new Uint8Array(await (await cv.convertToBlob({type:'image/png'})).arrayBuffer())
 const ae=new AudioEncoder({output:keep(2),error});ae.configure({codec:'opus',sampleRate:RATE,numberOfChannels:1,bitrate:32000})
 for(let i=0;i<audio.length;i+=RATE){const d=audio.slice(i,i+RATE);ae.encode(new AudioData({format:'f32',sampleRate:RATE,numberOfFrames:d.length,numberOfChannels:1,timestamp:Math.round(i/RATE*1e6),data:d}))}
 await ae.flush();if(failed)throw failed
 chunks.sort((a,b)=>a.time-b.time||a.track-b.track)
 const clusters=[];for(const c of chunks){if(!clusters.length||c.track===1&&c.key)clusters.push({time:c.time,list:[]});clusters.at(-1).list.push(c)}
 const bodies=clusters.map(k=>el('1F43B675',el('E7',uint(k.time)),...k.list.map(c=>el('A3',Uint8Array.of(128+c.track),num((c.time-k.time)&65535,2),Uint8Array.of(c.key?128:0),c.d))))
 const head=cat([str('OpusHead'),Uint8Array.of(1,1,56,1),Uint8Array.of(128,187,0,0),Uint8Array.of(0,0,0)])
 const info=el('1549A966',el('2AD7B1',uint(1000000)),el('4489',f64(total*1000)),el('4D80',str('TechCuriousMinds')),el('5741',str('TechCuriousMinds')))
 const tracks=el('1654AE6B',el('AE',el('D7',uint(1)),el('73C5',uint(1)),el('83',uint(1)),el('86',str('V_VP9')),el('E0',el('B0',uint(W)),el('BA',uint(H)))),el('AE',el('D7',uint(2)),el('73C5',uint(2)),el('83',uint(2)),el('86',str('A_OPUS')),el('56AA',uint(6500000)),el('56BB',uint(80000000)),el('63A2',head),el('E1',el('B5',f64(RATE)),el('9F',uint(1)))))
 const index=at=>el('1C53BB6B',...clusters.map((k,i)=>el('BB',el('B3',num(k.time,4)),el('B7',el('F7',uint(1)),el('F1',num(at[i],6))))))
 const first=info.length+tracks.length+index(clusters.map(()=>0)).length;let p=first;const at=bodies.map(b=>{const v=p;p+=b.length;return v})
 const film=cat([el('1A45DFA3',el('4286',uint(1)),el('42F7',uint(1)),el('42F2',uint(4)),el('42F3',uint(8)),el('4282',str('webm')),el('4287',uint(4)),el('4285',uint(2))),el('18538067',info,tracks,index(at),...bodies)])
 const stamp=s=>{const n=Math.round(s*1000);return '00:'+String(Math.floor(n/60000)).padStart(2,'0')+':'+String(Math.floor(n/1000)%60).padStart(2,'0')+'.'+String(n%1000).padStart(3,'0')}
 const vtt='WEBVTT\\n\\n'+cues.map(([a,b,t])=>stamp(a)+' --> '+stamp(b)+'\\n'+t.replaceAll('&','&amp;')+'\\n\\n').join('')
 for(const [ext,data] of [['webm',film],['png',poster],['vtt',str(vtt)]])await fetch('/out/'+job.id+'.'+ext,{method:'POST',body:data})
 await fetch('/log',{method:'POST',body:job.id+' '+total.toFixed(1)+'s '+Math.round(film.length/1024)+' KB'})
}
try{await document.fonts.load('700 40px Sora');await document.fonts.load('600 20px Sora');const jobs=await (await fetch('/jobs')).json();const queue=[...jobs];for(const j of queue)await render(j);await fetch('/done',{method:'POST',body:''})}catch(e){await fetch('/done',{method:'POST',body:String(e.stack||e)})}
</script>`
let finish;const done=new Promise(r=>finish=r)
const server=http.createServer(async(q,s)=>{
 const parts=[];for await(const c of q)parts.push(c);const body=Buffer.concat(parts)
 const name=q.url.split('/').pop()
 if(q.url==='/')return s.writeHead(200,{'Content-Type':'text/html'}).end(page)
 if(q.url==='/jobs')return s.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify(jobs))
 if(q.url==='/sora.woff2')return s.end(readFileSync(join(root,'public/sora.woff2')))
 if(/^\/w\/[a-z]+\d-\d-\d+\.wav$/.test(q.url))return s.end(readFileSync(join(work,name)))
 if(/^\/out\/[a-z]+\d\.(webm|png|vtt)$/.test(q.url)){writeFileSync(join(root,'public/media',name),body);return s.end()}
 if(q.url==='/log'){console.log(body.toString());return s.end()}
 if(q.url==='/done'){s.end();return finish(body.toString())}
 s.writeHead(404).end()
}).listen(0,'127.0.0.1',()=>{
 const browser=['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync)
 const child=spawn(browser,['--headless=new','--disable-gpu','--no-first-run','--no-proxy-server','--user-data-dir='+join(work,'profile'),'http://127.0.0.1:'+server.address().port+'/'],{stdio:'ignore'})
 done.then(async error=>{child.kill();server.close();server.closeAllConnections();await new Promise(r=>setTimeout(r,1500));try{rmSync(work,{recursive:true,force:true})}catch{}if(error){console.error(error);process.exit(1)}process.exit(0)})
})
