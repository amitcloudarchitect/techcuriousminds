// Slide lessons: a drawn slide on top, the teaching text below it. Slides come from "= " lines in backend/study/*.md.
const slideItem=text=>{const at=text.indexOf(': ');return at<0?[text,'']:[text.slice(0,at),text.slice(at+2)]}
const slideBox=text=>{const [name,detail]=slideItem(text);return `<strong>${name}</strong>${detail?`<span>${detail}</span>`:''}`}
const slideKinds={
 say:([text])=>`<p class="sl-say">${text}</p>`,
 cards:items=>`<ul class="sl-cards">${items.map(x=>`<li>${slideBox(x)}</li>`).join('')}</ul>`,
 flow:items=>`<ol class="sl-flow sl-n${items.length}">${items.map(x=>`<li>${slideBox(x)}</li>`).join('')}</ol>`,
 steps:items=>`<ol class="sl-steps">${items.map(x=>`<li><div>${slideBox(x)}</div></li>`).join('')}</ol>`,
 stack:items=>`<ul class="sl-stack">${items.map(x=>`<li>${slideBox(x)}</li>`).join('')}</ul>`,
 nest:items=>items.reduceRight((inner,x)=>`<div class="sl-nest">${slideBox(x)}${inner}</div>`,''),
 table:([head,...rows])=>{
  const names=head.split(';')
  return `<table class="sl-table"><thead><tr>${names.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.split(';').map((x,i)=>i?`<td data-name="${names[i]}">${x}</td>`:`<th scope="row">${x}</th>`).join('')}</tr>`).join('')}</tbody></table>`
 },
 code:lines=>`<pre class="sl-code" tabindex="0"><code>${lines.join('\n').replaceAll('&','&amp;').replaceAll('<','&lt;')}</code></pre>`,
 ask:([right,...rest])=>{
  const why=rest.pop(),options=[right,...rest].map((text,i)=>({text,ok:!i})).sort((a,b)=>a.text.localeCompare(b.text))
  return `<div class="sl-ask">${options.map(o=>`<button type="button" data-ok="${o.ok?1:''}">${o.text}</button>`).join('')}<p role="status" data-why="${why.replaceAll('"','&quot;')}">Choose an answer. It is not scored.</p></div>`
 }
}
function slideHtml(slide,n,total){
 return `<div class="sl-pair"><section class="sl-stage sl-${slide.kind}-slide" aria-label="Slide ${n+1} of ${total}"><small>${slide.kind==='ask'?'Quick check':'Slide '+(n+1)+' of '+total}</small><h3 tabindex="-1">${slide.title}</h3>${slideKinds[slide.kind](slide.items)}</section><div class="sl-text">${slide.text.map(t=>`<p>${t}</p>`).join('')}</div></div>`
}
function renderDeck(host,lesson,start,{onSlide,onEnd}){
 const slides=lesson.slides,total=slides.length
 let at=Math.min(start,total-1),all=false,timer
 const draw=focus=>{
  host.innerHTML=`<div class="sl-deck">${all?slides.map((s,i)=>slideHtml(s,i,total)).join('<hr>'):slideHtml(slides[at],at,total)}
  <nav class="sl-nav" aria-label="Slides">${all?'':`<button type="button" class="sl-back" ${at?'':'disabled'}>← Back</button><div class="sl-dots">${slides.map((s,i)=>`<button type="button" data-to="${i}" aria-label="Slide ${i+1}: ${s.title.replaceAll('"','&quot;')}" ${i===at?'aria-current="true"':''}></button>`).join('')}</div>`}
  ${all||at===total-1?'<button type="button" class="btn sl-end">Finish lesson and continue →</button>':'<button type="button" class="btn sl-next">Next slide →</button>'}</nav>
  <button type="button" class="sl-all">${all?'Show one slide at a time':'Show the whole lesson on one page'}</button></div>`
  const on=(selector,fn)=>host.querySelectorAll(selector).forEach(b=>b.onclick=()=>fn(b))
  on('.sl-back',()=>go(at-1));on('.sl-next',()=>go(at+1));on('[data-to]',b=>go(Number(b.dataset.to)))
  on('.sl-all',()=>{all=!all;draw(true)})
  on('.sl-end',async b=>{clearTimeout(timer);b.disabled=true;await onEnd();b.disabled=false})
  on('.sl-ask button',b=>{
   const box=b.parentElement,status=box.querySelector('p')
   box.querySelectorAll('button').forEach(x=>x.className=x===b?(b.dataset.ok?'right':'wrong'):'')
   status.textContent=(b.dataset.ok?'Correct. '+status.dataset.why:'Not quite. Look at the slides before this one, then try again.')
  })
  if(focus){
   const title=host.querySelector('.sl-stage h3')
   title.focus({preventScroll:true})
   if(host.getBoundingClientRect().top<70)scrollTo({top:scrollY+host.getBoundingClientRect().top-100})
  }
 }
 const go=n=>{
  if(all||n<0||n>=total)return
  at=n;draw(true)
  // Wait until the learner settles on a slide before saving the place.
  clearTimeout(timer);timer=setTimeout(()=>{if(host.isConnected)onSlide(at)},1500)
 }
 host.onkeydown=e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('.sl-code'))return
  if(e.key==='ArrowRight'){e.preventDefault();go(at+1)}
  if(e.key==='ArrowLeft'){e.preventDefault();go(at-1)}
 }
 draw()
}
