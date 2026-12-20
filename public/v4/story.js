(function(){
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Count up the problem ledger */
function fmt(v,el){var d=+(el.dataset.dec||0),s=v.toFixed(d);if(el.dataset.sep)s=Math.round(v).toLocaleString('en-US');return s+(el.dataset.suf||'')}
var nums=[].slice.call(document.querySelectorAll('[data-count]'));
if('IntersectionObserver' in window&&!reduce){
 var ion=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;ion.unobserve(e.target);var el=e.target,to=+el.dataset.count,t0=null;
  function step(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/1400),q=1-Math.pow(1-p,3);el.textContent=fmt(to*q,el);if(p<1)requestAnimationFrame(step)}requestAnimationFrame(step)})},{threshold:.6});
 nums.forEach(function(n){n.textContent=fmt(0,n);ion.observe(n)});
}
/* Timeline bars grow when seen */
var tl=document.querySelector('[data-timeline]');
if(tl){if('IntersectionObserver' in window&&!reduce){var iot=new IntersectionObserver(function(es){if(es[0].isIntersecting){tl.classList.add('go');iot.disconnect()}},{threshold:.4});iot.observe(tl)}else tl.classList.add('go')}
/* Scroll driven kit assembly */
var steps=[].slice.call(document.querySelectorAll('[data-step]'));
if(!steps.length)return;
var cur=null;
function apply(k){if(k===cur)return;cur=k;steps.forEach(function(s){s.classList.toggle('on',+s.dataset.step===k)});
 if(window.__mmSel)window.__mmSel(k);
 var ex=document.querySelector('[data-explode] input');var v=k<0?.15:.35+k*.13;
 if(window.__mmKit&&window.__mmKit.setExplode){window.__mmKit.setExplode(v);if(ex)ex.value=Math.round(v*100)}}
function onScroll(){var mid=innerHeight*.5,best=null,bd=1e9;steps.forEach(function(s){var r=s.getBoundingClientRect(),c=r.top+r.height/2,d=Math.abs(c-mid);if(d<bd){bd=d;best=s}});
 var sec=document.getElementById('kit').getBoundingClientRect();if(sec.bottom<0||sec.top>innerHeight)return;if(best)apply(+best.dataset.step)}
var tick=false;addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(function(){tick=false;onScroll()})}},{passive:true});
addEventListener('load',onScroll);setTimeout(onScroll,600);
})();
