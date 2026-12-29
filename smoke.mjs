import {spawn,execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
for(const file of ['public/account.js','public/legal.js','backend/progress.mjs','public/studio.js','public/cloud-sims.js','public/lab-shell.js','public/lab-aws.js','public/lab-azure.js','public/lab-console.js','public/lab-sim.js','public/slides.js','backend/study.mjs','public/portal.js','backend/workspace.mjs','public/ai-learning.js','public/navigation.js','public/experience.js','public/app.js','public/career.js','public/aspire.js','backend/talent-api.mjs','backend/role-assessment.mjs','backend/industry.mjs','backend/planning.mjs','backend/career-api.mjs','public/platform.js','public/auth.js','public/topics.js','server.mjs'])execFileSync(process.execPath,['--check',file])
const child=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'8367',FIREBASE_API_KEY:'',FIREBASE_AUTH_DOMAIN:'',FIREBASE_PROJECT_ID:''},stdio:'ignore'})
const base='http://127.0.0.1:8367'
try{
 let connected=false
 for(let i=0;i<150;i++){try{const r=await fetch(base);if(r.ok){connected=true;break}}catch{}await new Promise(resolve=>setTimeout(resolve,100))}
 assert.ok(connected,'Test server starts')
 for(const path of ['/','/mark.svg','/favicon.ico','/touch-icon.png','/inter.woff2','/sora.woff2','/account.js','/legal.js','/studio.js','/cloud-sims.js','/lab-shell.js','/lab-aws.js','/lab-azure.js','/lab-console.js','/lab-sim.js','/slides.js','/studio.css','/portal.js','/portal.css','/theme.css','/ai-learning.js','/ai-learning.css','/mobile.css','/navigation.js','/experience.js','/experience.css','/app.js','/career.js','/career.css','/aspire.js','/aspire.css','/platform.js','/auth.js','/style.css','/topics.js'])assert.equal((await fetch(base+path)).status,200,path)
 assert.equal((await fetch(base+'/server.mjs')).status,404,'Server source stays private')
 const response=await fetch(base+'/auth-config'),config=await response.json()
 assert.equal(response.headers.get('cache-control'),'no-store')
 assert.deepEqual(config.enabledProviders,[],'No configured social options without Firebase config')
 console.log('Passed JavaScript syntax, server assets, source isolation and public config checks')
}finally{child.kill()}


