import {talentApi} from './backend/talent-api.mjs'
import {careerApi} from './backend/career-api.mjs'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
const assets=new Map(Object.entries({'account.js':'text/javascript','legal.js':'text/javascript','studio.js':'text/javascript','cloud-sims.js':'text/javascript','lab-shell.js':'text/javascript','lab-aws.js':'text/javascript','lab-azure.js':'text/javascript','lab-console.js':'text/javascript','lab-sim.js':'text/javascript','slides.js':'text/javascript','studio.css':'text/css','portal.css':'text/css','portal.js':'text/javascript','theme.css':'text/css','ai-learning.js':'text/javascript','ai-learning.css':'text/css','mobile.css':'text/css','navigation.js':'text/javascript','experience.js':'text/javascript','experience.css':'text/css','index.html':'text/html','style.css':'text/css','topics.js':'text/javascript','app.js':'text/javascript','career.js':'text/javascript','aspire.js':'text/javascript','aspire.css':'text/css','career.css':'text/css','career-catalog.json':'application/json','platform.js':'text/javascript','auth.js':'text/javascript'}).map(([name,type])=>['/'+name,[type,readFileSync(new URL('./public/'+name,import.meta.url))]]))
for(const [name,type] of Object.entries({
 'mark.svg':'image/svg+xml','favicon.ico':'image/x-icon','touch-icon.png':'image/png',
 'sora.woff2':'font/woff2','inter.woff2':'font/woff2',
 'sora-LICENSE.txt':'text/plain','inter-LICENSE.txt':'text/plain'
}))assets.set('/'+name,[type,readFileSync(new URL('./public/'+name,import.meta.url))])
createServer(async(req,res)=>{
 if(await talentApi(req,res))return
 if(await careerApi(req,res))return
 const path=req.url.split('?')[0]
 if(path==='/auth-config'){res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(JSON.stringify({apiKey:process.env.FIREBASE_API_KEY||'',authDomain:process.env.FIREBASE_AUTH_DOMAIN||'',projectId:process.env.FIREBASE_PROJECT_ID||'',enabledProviders:process.env.FIREBASE_API_KEY?(process.env.AUTH_ENABLED_PROVIDERS||'google.com,password').split(',').map(v=>v.trim()).filter(v=>['google.com','password','microsoft.com','facebook.com'].includes(v)):[]}))}
 const asset=assets.get(path==='/'?'/index.html':path)
 if(!asset)return res.writeHead(404).end()
 res.writeHead(200,{'Content-Type':asset[0]+(asset[0].startsWith('text/')?'; charset=utf-8':''),'X-Content-Type-Options':'nosniff'})
 res.end(asset[1])
}).listen(Number(process.env.PORT||8080),'0.0.0.0')



