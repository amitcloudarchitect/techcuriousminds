import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
const assets=new Map(Object.entries({'index.html':'text/html','style.css':'text/css','topics.js':'text/javascript','app.js':'text/javascript'}).map(([name,type])=>['/'+name,[type,readFileSync(new URL('./public/'+name,import.meta.url))]]))
createServer((req,res)=>{
 const path=req.url.split('?')[0]
 const asset=assets.get(path==='/'?'/index.html':path)
 if(!asset)return res.writeHead(404).end()
 res.writeHead(200,{'Content-Type':asset[0]+'; charset=utf-8','X-Content-Type-Options':'nosniff'})
 res.end(asset[1])
}).listen(Number(process.env.PORT||8080),'0.0.0.0')
