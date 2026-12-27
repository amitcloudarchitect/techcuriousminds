/* Public discovery is composed here, separately from authenticated learning views. */
function renderExperienceHome(){renderAIHome()}

function experienceFooter(){
 $('footer').innerHTML='<div class="footer-intro"><a class="logo" href="#home">TechCurious<span class="brand-accent">Minds</span></a><p>Stay curious.<br>Build what’s next.</p><span>Concepts. Practice. Possibility.</span></div>'+platformSections.map(section=>'<div class="footer-group"><strong>'+section.label+'</strong>'+section.groups.flatMap(g=>g.items).slice(0,4).map(([r,h])=>'<a href="#'+r+'">'+h+'</a>').join('')+'</div>').join('')+'<div class="footer-bottom"><span>TechCuriousMinds · Learn it. Build it. Apply it.</span><a href="#guide">Explore the platform guide ↗︎</a></div>' 
}

function experienceGrowth(){
 const host=$('#career-root .learner-content');if(!host)return
 const sections=[...host.querySelectorAll(':scope>section')]
 const names={'My roadmap':['growth-roadmap','Roadmap'],"This week’s plan":['growth-week','This week'],'AI plan review':['growth-review','Plan review'],'Role self-assessment scores':['growth-assessments','Assessments']}
 const nav=document.createElement('nav');nav.className='growth-section-nav';nav.setAttribute('aria-label','Growth dashboard sections')
 for(const section of sections){const heading=section.querySelector('h2')?.textContent,entry=names[heading];if(entry){section.id=entry[0];const a=document.createElement('a');a.href='#'+entry[0];a.textContent=entry[1];a.onclick=e=>{e.preventDefault();section.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});const title=section.querySelector('h2');title.tabIndex=-1;title.focus({preventScroll:true})};nav.append(a)}}
 host.querySelector('.growth-actions')?.after(nav)
 const assessment=sections.find(s=>s.querySelector('h2')?.textContent==='Role self-assessment scores'),cv=sections.find(s=>s.querySelector('h2')?.textContent==='CV review progress')
 if(assessment&&cv){const group=document.createElement('div');group.className='platform-two growth-evidence-pair';assessment.before(group);group.append(assessment,cv)}
}
