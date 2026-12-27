
'use strict';
(function(){
 const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
 const C=window.CHRONICLE_CARE_CATALOGUE;
 const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:n%1?2:0}).format(n);
 const toggle=$('.menu-toggle'),nav=$('#site-nav');
 if(toggle && nav){const close=()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Open menu');toggle.textContent='☰';};
 toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close menu':'Open menu');toggle.textContent=open?'×':'☰';});
 nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){close();toggle.focus();}});window.addEventListener('resize',()=>{if(innerWidth>900)close();});}
 // Keep published links and old campaign URLs working.
 const basename=location.pathname.split('/').pop()||'index.html';
 const routes={membership:'home-watch.html#membership','one-time':'home-watch.html#one-time',care:'home-watch.html',recurring:'home-watch.html#membership',baseline:'why-chronicle.html#property-record',record:'why-chronicle.html#property-record',assistance:'property-assistance.html',arrival:'property-assistance.html',vendor:'property-assistance.html',claims:'property-assistance.html',storm:'property-assistance.html',aerial:'media.html#aerial','real-estate':'media.html#real-estate',construction:'media.html#construction',mapping:'media.html#film',thermal:'media.html#thermal',communities:'media.html#communities',film:'media.html#film',pricing:'home-watch.html#membership','how-it-works':'why-chronicle.html',work:'media.html',safety:'help.html#company-help',about:'about.html',faq:'help.html',questions:'help.html',contact:'contact.html',quote:'contact.html',proposal:'contact.html',legal:'terms.html',spaces:'media.html#spaces'};
 function legacy(){
  const h=location.hash.slice(1);
  if(basename==='index.html'&&routes[h]){const target=routes[h],p=target.indexOf('#'),base=p<0?target:target.slice(0,p),hash=p<0?'':target.slice(p);location.replace(base+location.search+hash);return;}
  const d=document.getElementById(h);if(d?.tagName==='DETAILS'){d.open=true;requestAnimationFrame(()=>d.scrollIntoView({block:'start'}));}
 }
 legacy();window.addEventListener('hashchange',legacy);
 function quote(interest,context){const p=new URLSearchParams({interest});if(context)p.set('context',context);return 'contact.html?'+p.toString();}
 // Membership: the existing versioned public care catalogue is authoritative.
 if($('.price-grid')&&C){
 let frequency='fortnight';const cards=$$('.price-card'),buttons=$$('[data-frequency]');
 function updatePlans(){
  cards.forEach(card=>{const p=C.plans.find(t=>t.family===card.dataset.family&&t.variant===card.querySelector('select').value);if(!p)return;const v=(frequency==='weekly'?p.weekly_cents:p.every_14_days_cents)/100;
  card.querySelector('[data-price]').textContent=money(v);card.querySelector('[data-plan-frequency]').textContent=frequency==='weekly'?'One visit every week':'One visit every 14 days';
  card.querySelector('[data-plan-enquire]').href=quote('Home Watch',p.name+'; '+p.scope_guide+'; '+(frequency==='weekly'?'weekly':'every 14 days')+'; '+(p.starting_price?'from ':'')+money(v)+'/month, subject to agreed scope. Catalogue '+C.version+'.');});
  $('#frequency-note').textContent=frequency==='weekly'?'Approximately 52 scheduled visits per year, including months with five scheduled weekly visits.':'Approximately 26 scheduled visits per year, every 14 days.';
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.frequency===frequency)));
 }
 buttons.forEach(b=>b.addEventListener('click',()=>{frequency=b.dataset.frequency;updatePlans();}));$$('.plan-size').forEach(x=>x.addEventListener('change',updatePlans));updatePlans();
 }
 // Assistance: same adopted rates and increments, including accepted timing modifiers.
 const tasks={
 access:{label:'Vendor access / attendance',kind:'ordinary',minutes:30,note:'One representative for standard access and assistance, with a visit record.'},
 arrival:{label:'Arrival / departure preparation',kind:'ordinary',minutes:60,note:'Agreed arrival or departure checklist. Purchases and specialist work cost extra.'},
 shopping:{label:'Shopping & stocking',kind:'ordinary',minutes:90,note:'Billable time includes shopping, travel between stops, and stocking. Purchases are billed separately at the approved receipt cost.'},
 mail:{label:'Mail / light household task',kind:'ordinary',minutes:30,note:'A separate visit or approved additional standard assistance during a scheduled visit.'},
 storm:{label:'Pre- / post-storm observations',kind:'ordinary',minutes:60,note:'Agreed light tasks or ground-level observations, subject to availability and safe access.'},
 practical:{label:'Prearranged practical setup',kind:'practical',minutes:60,note:'One representative for a practical task agreed on in advance. Licensed or hazardous work is separate.'},
 crew:{label:'Two-person standard crew',kind:'crew',minutes:60,note:'Two representatives at a single crew rate. Specialized work requires a separate scope.'},
 remote:{label:'Remote coordination',kind:'remote',minutes:30,note:'No in-person attendance fee. Remote coordination is $60 per hour, billed in 15-minute increments. Standard report questions remain included.'}
 };
 const taskSel=$('#task');
 if(taskSel&&C){
  const duration=$('#duration'),timing=$('#timing'),note=$('#task-note'),total=$('#estimate-total'),breakdown=$('#estimate-breakdown'),link=$('#enquire-assistance');
  function calc(kind,minutes,when){const t=C.assistance[kind];const blocks=Math.ceil(Math.max(0,minutes-t.minimum_minutes)/t.increment_minutes);const ext=blocks*t.increment_cents;let fee=0;if(kind!=='remote'){if(when==='after')fee=Math.round((t.minimum_cents+ext)*(C.modifiers.accepted_after_hours_multiplier-1));else if(when==='urgent')fee=C.modifiers.accepted_same_day_daytime_cents;}return {base:t.minimum_cents/100,extra:ext/100,fee:fee/100,total:(t.minimum_cents+ext+fee)/100,blocks,inc:t.increment_minutes};}
  function update(){const task=tasks[taskSel.value];const minutes=Number(duration.value),when=timing.value;const r=calc(task.kind,minutes,when);note.textContent=task.note;
   const rows=[[task.kind==='remote'?'First 15 minutes':task.kind==='crew'?'Crew attendance & first 60 minutes':'Attendance & first 30 minutes',money(r.base)]];
   if(r.extra)rows.push(['Additional '+r.blocks*r.inc+' minutes',money(r.extra)]);
   if(r.fee)rows.push([when==='urgent'?'Accepted same-day fee':'After-hours adjustment (50%)',money(r.fee)]);
   breakdown.replaceChildren(...rows.map(([label,value])=>{const d=document.createElement('div'),s=document.createElement('span'),b=document.createElement('strong');s.textContent=label;b.textContent=value;d.append(s,b);return d;}));
   total.textContent=money(r.total);link.href=quote('Property Assistance',task.label+'; '+minutes+' minutes; '+(task.kind==='remote'?'remote':timing.selectedOptions[0].textContent)+'; estimated total '+money(r.total)+'. Catalogue '+C.version+'.');
  }
  function setTask(k){taskSel.value=k;const task=tasks[k];const durations=task.kind==='remote'?[15,30,45,60,90,120]:task.kind==='crew'?[60,90,120,180]:[30,45,60,90,120,180];duration.replaceChildren(...durations.map(n=>new Option(n+' minutes',n)));duration.value=task.minutes;$('#timing-field').hidden=task.kind==='remote';if(task.kind==='remote')timing.value='normal';$$('[data-task]').forEach(b=>{const selected=b.dataset.task===k;b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected));});update();}
  taskSel.addEventListener('change',()=>setTask(taskSel.value));duration.addEventListener('change',update);timing.addEventListener('change',update);$$('[data-task]').forEach(b=>b.addEventListener('click',()=>{setTask(b.dataset.task);if(innerWidth<=900)$('#estimate').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}));setTask('access');
 }
 // Search reference questions and answers; never hides the navigable sections unless filtered.
 const search=$('#faq-search');
 if(search){const entries=$$('.search-entry'),groups=$$('.faq-group'),status=$('#faq-count');const run=()=>{const q=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);let count=0;entries.forEach(e=>{const value=e.textContent.toLowerCase();const show=q.every(w=>value.includes(w));e.hidden=!show;if(show)count++;});groups.forEach(g=>g.hidden=Array.from(g.querySelectorAll('.search-entry')).every(e=>e.hidden));status.textContent=q.length?count+' matching question'+(count===1?'':'s')+(count?'':'. Try a shorter search.'):'Browse '+entries.length+' questions by topic.';};search.addEventListener('input',run);run();}
 // One public inquiry form. Staging confirms validation without emailing Chronicle.
 const form=$('#contact-form');
 if(form){
 const q=new URLSearchParams(location.search), interest=$('#interest'),details=$('#details'),want=q.get('interest')||'',context=q.get('context')||'';
 if([...interest.options].some(o=>o.value===want))interest.value=want;else if(want.startsWith('Aerial')){interest.value='Chronicle Aerial';details.value=want;}else if(want)details.value=want;
 if(context)details.value=(details.value?details.value+'\n':'')+context.slice(0,1300);
 const production=['chronicleproperty.com','www.chronicleproperty.com'].includes(location.hostname) && !location.pathname.includes('/preview');
 const status=$('#form-status'),button=form.querySelector('button[type=submit]');
 if(!production){const msg=document.createElement('p');msg.className='small';msg.textContent='Preview mode: this form validates your entries, but will not send a real inquiry.';button.before(msg);}
 form.addEventListener('submit',async e=>{e.preventDefault();if(button.disabled)return;const fd=new FormData(form);if(fd.get('website'))return;
 if(!production){status.textContent='Preview validation successful. No message was sent.';return;}
 button.disabled=true;button.textContent='Sending…';status.textContent='';
 const payload={_subject:'Website inquiry — '+fd.get('interest')+' — '+fd.get('name'),_replyto:fd.get('email'),_template:'table',_captcha:'false',_honey:'',Name:fd.get('name'),Email:fd.get('email'),Phone:fd.get('phone')||'—','Property area':fd.get('location'),'Interested in':fd.get('interest'),Message:fd.get('details')||'—','Care catalogue version':C?.version||'2026-10-29-progressive-v1'};
 try{const res=await fetch('https://formsubmit.co/ajax/info@chronicleproperty.com',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(payload)});const result=await res.json();if(!res.ok||String(result.success)!=='true')throw Error('Submission failed');status.textContent='Thank you. Your inquiry was accepted by our email service. We’ll be in touch.';form.reset();}
 catch{status.textContent='We could not send the inquiry. Your details remain here. Please email info@chronicleproperty.com or call (239) 380-9403.';}
 finally{button.disabled=false;button.textContent='Request a Quote →';}
 });}
})();
