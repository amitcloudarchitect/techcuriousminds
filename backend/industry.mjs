import {XMLParser} from 'fast-xml-parser'
const feeds=[
 {name:'Google Cloud Blog',url:'https://cloudblog.withgoogle.com/rss/',page:'https://cloud.google.com/blog/'},
 {name:'AWS News Blog',url:'https://aws.amazon.com/blogs/aws/feed/',page:'https://aws.amazon.com/blogs/aws/'},
 {name:'Microsoft Cloud Blog',url:'https://www.microsoft.com/en-us/microsoft-cloud/blog/feed/',page:'https://www.microsoft.com/en-us/microsoft-cloud/blog/'}]
let cached=null,cacheTime=0,pending=null
const parser=new XMLParser({ignoreAttributes:false,processEntities:false,ignoreDeclaration:true})
const array=v=>v===undefined?[]:Array.isArray(v)?v:[v]
const plain=v=>typeof v==='string'?v:typeof v?.['#text']==='string'?v['#text']:''
const safeLink=v=>{try{const u=new URL(v);return u.protocol==='https:'&&['aws.amazon.com','cloud.google.com','blog.google','www.microsoft.com'].includes(u.hostname)?u.href:null}catch{return null}}
const areas=t=>[0,1,2,3,4,5].filter(i=>[/cloud|compute|infrastructure|kubernetes/i,/data|analytics|database|bigquery/i,/\bai\b|model|agent|gemini|machine learning/i,/api|microservice|distributed|developer/i,/quantum/i,/security|identity|zero trust|cyber/i][i].test(t))
export async function industryFeed(fetchImpl=fetch){
 if(cached&&Date.now()-cacheTime<1200000)return {...cached,cached:true}
 if(pending)return pending
 pending=(async()=>{
  const results=await Promise.all(feeds.map(async source=>{
   try{
    const response=await fetchImpl(source.url,{headers:{'User-Agent':'TechCuriousMinds industry reader'},redirect:'error',signal:AbortSignal.timeout(8000)})
    if(!response.ok)throw Error('Feed unavailable')
    let bytes=0,chunks=[];for await(const chunk of response.body){bytes+=chunk.length;if(bytes>1000000)throw Error('Feed too large');chunks.push(chunk)}
    const xml=Buffer.concat(chunks).toString('utf8'),d=parser.parse(xml)
    const entries=array(d.rss?.channel?.item||d.feed?.entry).slice(0,12)
    const items=entries.map(e=>{const raw=plain(e.title),title=raw.split(/\s+/).slice(0,20).join(' '),link=safeLink(plain(e.link)||array(e.link).find(x=>x?.['@_rel']==='alternate')?.['@_href']||e.link?.['@_href']),date=plain(e.pubDate||e.published||e.updated)
     return {title,link,publishedAt:Number.isFinite(Date.parse(date))?new Date(date).toISOString():null,source:source.name,areas:areas(raw)}
    }).filter(e=>e.title&&e.link)
    return {source,status:items.length?'available':'empty',items}
   }catch{return {source,status:'unavailable',items:[]}}
  }))
  const items=results.flatMap(r=>r.items).filter(e=>!e.publishedAt||Date.parse(e.publishedAt)<=Date.now()+86400000).sort((a,b)=>(Date.parse(b.publishedAt)||0)-(Date.parse(a.publishedAt)||0)).slice(0,24)
  cached={items,sources:results.map(({source,status})=>({name:source.name,page:source.page,status})),fetchedAt:new Date().toISOString(),note:'Publisher headlines and links. Source outages are shown; no replacement articles are fabricated.'};cacheTime=Date.now();return {...cached,cached:false}
 })().finally(()=>pending=null)
 return pending
}
