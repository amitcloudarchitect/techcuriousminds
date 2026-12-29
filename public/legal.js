// Plain-language policies. Keep these in step with what the platform stores and sends.
const contactEmail='contact@techcuriousminds.com'
const mailLink=subject=>`<a href="mailto:${contactEmail}${subject?'?subject='+encodeURIComponent(subject):''}">${contactEmail}</a>`
const policyDate='29 December 2026'
const legalPages={
 privacy:['PRIVACY POLICY','What we keep, and what you control.','This page explains what TechCuriousMinds stores when you use it, who processes it and the choices you have.',()=>[
  ['What we store',`<ul>
   <li><strong>Your account.</strong> Your name, email address and sign-in method. If you choose a password, Google Firebase stores it for sign-in. We cannot see it.</li>
   <li><strong>Your learning.</strong> Your goals, background, skills, schedule, learning plans, course progress, quiz results, course notes and saved items.</li>
   <li><strong>Your employer sharing choices.</strong> The display name, headline, roles and scores you choose to publish, and any introduction requests.</li>
   <li><strong>Employer accounts.</strong> The organisation name and website you give us when you register.</li>
   <li><strong>Technical records.</strong> Our hosting provider records standard request details, such as IP address, time and browser type, to run and protect the service.</li></ul>`],
  ['What we use it for','<p>We use this information to sign you in, save your progress, build your learning plan and provide the features you choose. We do not sell it or use it for advertising.</p>'],
  ['When information goes to Google Gemini',`<p>AI features are optional. Nothing is sent until you ask for it.</p><ul>
   <li><strong>AI learning plan.</strong> Sends your goals, background, skills, schedule, any job description you paste, and your assessment results. We ask for your agreement first and do not add your account email.</li>
   <li><strong>AI CV review.</strong> Sends the CV text, job description and role you submit. We do not save your CV or the feedback.</li>
   <li><strong>AI companion and study suggestions.</strong> Send your question, or your target role and next activity.</li></ul>
   <p>Remove names, contact details and confidential information before you submit any text.</p>`],
  ['Who else can see your information',`<ul>
   <li><strong>Google Cloud and Firebase</strong> host the platform, sign-in and database for us.</li>
   <li><strong>Verified employers</strong> see only the profile you publish. Publishing is off by default. Your email address is shared with an employer only if you accept their request and enter the address to share.</li>
   <li><strong>Other learners</strong> see an alias and quiz score only if you join a weekly competition.</li></ul>
   <p>Links to other websites, such as event organisers and exam providers, follow those websites’ own policies.</p>`],
  ['Storage in your browser','<p>We keep a copy of your progress, your theme choice and your sign-in session in your browser so the platform loads quickly and can recover from a lost connection. We do not use advertising or analytics cookies.</p>'],
  ['Your choices',`<ul>
   <li>Change your goals and preferences in your workspace at any time.</li>
   <li>Stop sharing your profile in <a href="#discovery">Employer visibility</a>.</li>
   <li>To get a copy of your information, correct it or delete your account, email ${mailLink('Privacy request')} from the address you signed up with.</li></ul>
   <p>We keep your account information until you ask us to delete it.</p>`],
  ['Changes to this policy',`<p>We will update this page and its date when our practices change. Questions? Email ${mailLink('Privacy question')}.</p>`]]],
 terms:['TERMS OF USE','Using TechCuriousMinds.','By creating an account or using the platform, you agree to these terms.',()=>[
  ['What we provide','<p>TechCuriousMinds is a free learning platform with lessons, practice activities, project briefs and career planning tools. Content is introductory and we add to it over time. Features may change or be unavailable at times.</p>'],
  ['What our results mean','<p>Scores, badges and plans help you decide what to study. They are not accredited qualifications, and they do not guarantee a job, an interview or an exam pass. Check exam details with the official provider.</p>'],
  ['AI features','<p>AI suggestions can be wrong or incomplete. Check them before you rely on them, and do not submit confidential information or another person’s details.</p>'],
  ['Your account','<p>Give accurate details, keep your sign-in secure and use your own account. You are responsible for what you submit.</p>'],
  ['Your work','<p>Your notes, projects and CV remain yours. You allow us to store and process them only to provide the features you use.</p>'],
  ['Fair use',`<ul><li>Do not disrupt the platform, try to access other people’s information or copy content in bulk.</li><li>Do not submit unlawful, harmful or misleading material.</li><li>Employers must represent a real organisation, and may use learner information only to discuss a genuine role.</li></ul><p>We may suspend accounts that break these rules.</p>`],
  ['Our content','<p>You may use our lessons and briefs for your own learning. Ask us before republishing or selling them. Product names and trademarks belong to their owners. TechCuriousMinds is independent of the technology companies and exam providers it mentions.</p>'],
  ['Questions and changes',`<p>We will update this page and its date when these terms change. You can stop using the platform at any time. Email ${mailLink('Terms question')} with questions or to close your account.</p>`]]],
 contact:['CONTACT US','How can we help?','Tell us what happened or what you need. Please do not send passwords.',()=>[
  ['Email us',`<p>${mailLink()}</p><p>For account questions, write from the email address you signed up with.</p>`],
  ['What to include',`<ul>
   <li><strong>Something is not working.</strong> The page you were on, what you expected and what you saw. A screenshot helps.</li>
   <li><strong>A mistake in a lesson.</strong> The lesson title and the sentence to check.</li>
   <li><strong>Your information.</strong> Tell us whether you want a copy, a correction or your account deleted. See our <a href="#privacy">Privacy Policy</a>.</li>
   <li><strong>Employer accounts.</strong> Your organisation name and website.</li></ul>`]]]
}
function legalPage(page){
 const [tag,title,copy,sections]=legalPages[page]
 main.classList.add('legal-page')
 main.innerHTML=`<div class="eyebrow">${tag}</div><h1>${title}</h1><p>${copy}</p>${page==='contact'?'':`<p>Last updated ${policyDate}</p>`}`+
  sections().map(([heading,body])=>`<section class="slate"><h2>${heading}</h2>${body}</section>`).join('')
}
function notFound(){
 main.className='showroom'
 main.innerHTML='<div class="eyebrow">PAGE NOT FOUND</div><h1>We couldn’t find that page.</h1><p>The link may be out of date, or the address may have a typing mistake.</p><div class="st-actions">'+
  link(learner?'dashboard':'home',learner?'Go to my dashboard':'Go to the home page')+'<a href="#library">Browse courses</a><a href="#contact">Report a broken link</a></div>'
 window.scrollTo(0,0)
}
