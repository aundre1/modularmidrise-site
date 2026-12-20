(function(){
var root=document.getElementById('mm'),COMPS=[["Structural panels", "Framed, sheathed and fire rated panels cut and fastened from the building model.", "Erection, connections to the frame, seams, inspection."], ["Facade panels", "Insulated, sealed and tested closed panels with windows installed.", "Setting, panel to panel seams, air and water tests, inspection."], ["Interior MEP walls", "Boarded and finished walls with power, data, water, waste and sprinkler runs inside.", "Four connections at the panel edge, testing, finish touch up."], ["Floor cassettes", "Structure, acoustic layers and finished flooring as one cassette.", "Setting, interfaces at walls and frame, seams, inspection."], ["Wet area assemblies", "Compact bath and kitchen wet zones, finished and tested, where economics justify them.", "Placement, utility connections, tests, inspection."]],INTRO=["Five parts. One building.", "Every part is finished in the factory and ships flat.", "Crews set, connect, seal, test and inspect."],api=null,sel=-1;
document.documentElement.classList.add('js');
function show(k){var d=k>=0?COMPS[k]:INTRO;document.querySelectorAll('[data-detail]').forEach(function(det){['name','fact','field'].forEach(function(f,i){var el=det.querySelector('[data-d="'+f+'"]');if(el)el.textContent=d[i]})})}
function setSel(k){sel=k;document.querySelectorAll('.kit').forEach(function(el){el.setAttribute('data-sel',k>=0?k:'')});document.querySelectorAll('[data-comp]').forEach(function(b){b.setAttribute('aria-pressed',String(+b.dataset.comp===k))});show(k);if(api)api.select(k)}
if(document.querySelector('.kit[data-sel="1"]')){sel=1}
document.addEventListener('click',function(e){
 var t=e.target.closest('[data-theme-toggle]');
 if(t){var n=root.getAttribute('data-theme')==='dark'?'light':'dark';root.setAttribute('data-theme',n);document.documentElement.style.background=n==='dark'?'#050605':'#FBFDFA';try{localStorage.setItem('mm-theme-v4',n)}catch(e){}}
 var tab=e.target.closest('[data-view]');if(tab){tab.parentNode.querySelectorAll('[data-view]').forEach(function(b){b.setAttribute('aria-selected',String(b===tab))})}
 var c=e.target.closest('[data-comp]');if(c){var k=+c.dataset.comp;setSel(k===sel?-1:k)}
 var p=e.target.closest('svg [data-k]');if(p){setSel(+p.getAttribute('data-k'))}
 var l=e.target.closest('[data-layer-btn]');
 if(l){var on=l.getAttribute('aria-pressed')!=='true';l.setAttribute('aria-pressed',String(on));document.querySelectorAll('[data-layer="'+l.dataset.layerBtn+'"]').forEach(function(g){g.style.opacity=on?1:.08})}
 var m=document.querySelector('.mmenu[open]');if(m&&!e.target.closest('.mmenu'))m.removeAttribute('open');
});
document.addEventListener('mouseover',function(e){var p=e.target.closest&&e.target.closest('svg [data-k]');if(p&&sel<0)show(+p.getAttribute('data-k'));
 var c=e.target.closest&&e.target.closest('[data-comp]');if(c){if(api)api.hoverType(+c.dataset.comp);if(sel<0)show(+c.dataset.comp)}});
document.addEventListener('mouseout',function(e){var c=e.target.closest&&e.target.closest('[data-comp]');if(c){if(api)api.hoverType(-1);if(sel<0)show(-1)}});
document.addEventListener('pointermove',function(e){var t=e.target.closest&&e.target.closest('.tile,.card,.kv>div,.flow li');if(!t)return;var r=t.getBoundingClientRect();t.style.setProperty('--mx',(e.clientX-r.left)+'px');t.style.setProperty('--my',(e.clientY-r.top)+'px')},{passive:true});
window.__mmSel=setSel;var host=document.querySelector('[data-kit3d]');
if(host&&window.MMKit){try{api=MMKit.mountKit(host,{explode:.55,onSelect:function(k){setSel(k)},onHover:function(k){if(sel<0)show(k)}})}catch(e){api=null}
 window.__mmKit=api;window.__mmSel=setSel;if(api){document.querySelector('[data-kitsvg]').style.visibility='hidden';var ex=document.querySelector('[data-explode]');ex.hidden=false;ex.querySelector('input').addEventListener('input',function(){api.setExplode(this.value/100)})}
 else{host.style.display='none'}}
var slides=[].slice.call(document.querySelectorAll('main>.slide'));
if(slides.length>2&&'IntersectionObserver' in window){
 var nav=document.createElement('nav');nav.className='dots';nav.setAttribute('aria-label','Sections');
 slides.forEach(function(s,i){s.id=s.id||'s'+(i+1);[].forEach.call(s.querySelector('.wrap').children,function(c,j){c.classList.add('rv');c.style.transitionDelay=(j*70)+'ms'});
  var h=s.querySelector('h1,h2');var a=document.createElement('a');a.href='#'+s.id;a.innerHTML='<span></span>';a.firstChild.textContent=s.dataset.nav?s.dataset.nav:i===0?'Overview':(h?h.textContent.replace(/\.$/,''):'Section');nav.appendChild(a)});
 root.appendChild(nav);
 var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in')}})},{threshold:.12});
 var io2=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){var i=slides.indexOf(en.target);[].forEach.call(nav.children,function(a,j){a.setAttribute('aria-current',String(i===j))})}})},{rootMargin:'-45% 0px -45% 0px'});
 slides.forEach(function(s){io.observe(s);io2.observe(s)});
}
var form=document.querySelector('[data-form]');
if(form){
 var pilot=form.querySelector('[data-pilot]'),status=form.querySelector('[data-result]'),btn=form.querySelector('button[type=submit]'),id=form.querySelector('[name=submission_id]'),h1=document.querySelector('main h1'),lead=document.querySelector('main .lead');
 var copy={pilot:['Discuss a pilot.','Tell us what you are building and which scope you want to test.'],investor:['Request investor information.','Tell us about your organization and investment focus.'],partner:['Propose a partnership.','Tell us what you can support in fabrication, automation or field validation.']};
 var fail={invalid:'Check your name, email and message and try again.',rate_limited:'Too many attempts. Wait a few minutes before retrying.',unavailable:'Intake is unavailable right now. Try again or use the email link.'};
 function cur(){var r=form.querySelector('input[name=type]:checked');return r?r.value:'pilot'}
 function refresh(){var t=cur();pilot.hidden=t!=='pilot';[].forEach.call(pilot.querySelectorAll('input,select'),function(x){x.disabled=t!=='pilot'});if(h1)h1.textContent=copy[t][0];if(lead)lead.textContent=copy[t][1]}
 var q=new URLSearchParams(location.search),ty=q.get('type');if(copy[ty]){var r=form.querySelector('input[name=type][value="'+ty+'"]');if(r)r.checked=true}
 if(q.get('units')&&q.get('stories')){var mg=form.querySelector('[name=message]');if(mg&&!mg.value)mg.value='Estimator: '+q.get('units')+' homes, '+q.get('stories')+' stories, '+(q.get('market')||'')+'. ';var un=form.querySelector('[name=units]');if(un&&!un.value&&un.tagName!=='SELECT')un.value=q.get('units')}
 if(q.has('error'))status.textContent=fail[q.get('error')]||fail.unavailable;
 form.addEventListener('change',function(e){if(e.target.name==='type')refresh()});refresh();
 id.value=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():'';
 form.addEventListener('submit',function(e){e.preventDefault();btn.disabled=true;status.textContent='Sending…';
  var data={};new FormData(form).forEach(function(v,k){data[k]=v});
  fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}).then(function(r){return r.json().then(function(j){return {ok:r.ok&&j.ok,j:j}})}).then(function(x){
   if(x.ok){status.textContent='Inquiry received. We will review it and follow up.';form.reset();refresh();id.value=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():''}
   else status.textContent=fail[x.j.error]||fail.unavailable}).catch(function(){status.textContent=fail.unavailable}).then(function(){btn.disabled=false})});
}
})();