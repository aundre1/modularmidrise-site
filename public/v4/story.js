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

(function(){
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Hero blueprint field: dot lattice that lights and lifts near the pointer */
var cv=document.querySelector('[data-field]');
if(cv&&cv.getContext&&!reduce&&innerWidth>700){
 var ctx=cv.getContext('2d'),dpr=Math.min(devicePixelRatio||1,2),W,H,pts=[],mx=-999,my=-999,tx=-999,ty=-999,run=true,G=34;
 function size(){var r=cv.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);pts=[];for(var y=G/2;y<H;y+=G)for(var x=G/2;x<W;x+=G)pts.push(x,y)}
 size();addEventListener('resize',size);
 var hero=cv.parentNode;hero.addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect();tx=e.clientX-r.left;ty=e.clientY-r.top});hero.addEventListener('pointerleave',function(){tx=ty=-999});
 new IntersectionObserver(function(es){run=es[0].isIntersecting;if(run)requestAnimationFrame(draw)}).observe(hero);
 var t0=performance.now();
 function draw(t){if(!run)return;mx+=(tx-mx)*.12;my+=(ty-my)*.12;ctx.clearRect(0,0,W,H);
  var light=document.getElementById('mm').getAttribute('data-theme')==='light',base=light?'11,102,35':'57,255,20',k=(t-t0)/1000;
  for(var i=0;i<pts.length;i+=2){var x=pts[i],y=pts[i+1],dx=x-mx,dy=y-my,d=Math.sqrt(dx*dx+dy*dy),f=Math.max(0,1-d/220);
   var wave=.5+.5*Math.sin(x*.012+y*.008-k*.8),a=.05+wave*.05+f*.75,r=1+f*1.8,ox=f?dx/d*f*-8:0,oy=f?dy/d*f*-8:0;
   if(x<W*.42&&f<.05)a*=.35;ctx.fillStyle='rgba('+base+','+a.toFixed(3)+')';ctx.fillRect(x+ox-r/2,y+oy-r/2,r,r)}
  if(mx>0){ctx.strokeStyle='rgba('+base+',.22)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(Math.round(mx)+.5,0);ctx.lineTo(Math.round(mx)+.5,H);ctx.moveTo(0,Math.round(my)+.5);ctx.lineTo(W,Math.round(my)+.5);ctx.stroke();
   ctx.font='11px "IBM Plex Mono",monospace';ctx.fillStyle='rgba('+base+',.7)';ctx.fillText('X '+Math.round(mx/G*1.2).toString().padStart(3,'0')+'  Y '+Math.round(my/G*1.2).toString().padStart(3,'0'),mx+10,my-10)}
  requestAnimationFrame(draw)}
 requestAnimationFrame(draw);
}
/* Factory line explorer */
var CELLS=[
 {robots:'Automated framing bridges cut, place and fasten studs and sheathing straight from the building model.',in:'Lumber or light gauge steel, sheathing, fasteners.',out:'Framed, sheathed, fire rated structural panels.',people:'Technicians supervise, inspect and handle exceptions.'},
 {robots:'Gantry robots lay up structure, acoustic layers and finished flooring on flat tables.',in:'Joists or mass timber, acoustic mats, flooring.',out:'Floor cassettes, finished side up, ready to set.',people:'Quality checks and finish inspection.'},
 {robots:'Robot arms insulate, board and seal panels, then install and test windows.',in:'Framed panels, insulation, cladding, windows.',out:'Closed facade panels, air and water tested.',people:'Window and seal verification.'},
 {robots:'Robots route conduit, pipe and sprinkler runs, then board and finish the wall.',in:'Framed walls, kitted MEP cartridges, board.',out:'Finished MEP walls with four connections at the edge.',people:'Trade technicians test every circuit and line.'},
 {robots:'Finishing robots tile, paint and sand wet zones; scanners verify every part before it ships.',in:'Bath and kitchen kits, finishes, fixtures.',out:'Tested wet room assemblies and floor sequenced flat pack loads.',people:'Final QA sign off and load planning.'}];
var track=document.querySelector('[data-line]'),det=document.querySelector('[data-cell-detail]');
if(track&&det){var cur=-1,auto=null;
 function pick(k){if(k===cur)return;cur=k;[].forEach.call(track.querySelectorAll('[data-cell]'),function(b){b.setAttribute('aria-selected',String(+b.dataset.cell===k))});
  det.classList.add('swap');setTimeout(function(){['robots','in','out','people'].forEach(function(f){det.querySelector('[data-c="'+f+'"]').textContent=CELLS[k][f]});det.classList.remove('swap')},reduce?0:160)}
 pick(0);
 function stop(){if(auto){clearInterval(auto);auto=null}}
 track.addEventListener('click',function(e){var b=e.target.closest('[data-cell]');if(b){stop();pick(+b.dataset.cell)}});
 track.addEventListener('mouseover',function(e){var b=e.target.closest('[data-cell]');if(b){stop();pick(+b.dataset.cell)}});
 track.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){stop();var n=(cur+(e.key==='ArrowRight'?1:4))%5;pick(n);track.querySelector('[data-cell="'+n+'"]').focus()}});
 if(!reduce&&'IntersectionObserver' in window){new IntersectionObserver(function(es){if(es[0].isIntersecting&&!auto&&cur===0){auto=setInterval(function(){pick((cur+1)%5)},3200)}else if(!es[0].isIntersecting)stop()},{threshold:.5}).observe(track)}
}
/* Estimator: Census C30 Table 3 (months start to completion by project value, completions 2024 to 2025) */
var f=document.querySelector('[data-calc]');
if(f){var o=function(n){return f.querySelector('[data-o="'+n+'"]')};
 var A=[[1.5,12.1],[4,14.9],[7.5,18.3],[31.6,24.8],[133.3,36.3]],NE=21.9/18.9,PER_HOME=0.5,CAP=48;
 function months(v){var L=Math.log10;if(v<=A[0][0])return A[0][1];
  for(var i=1;i<A.length;i++){if(v<=A[i][0]){var t=(L(v)-L(A[i-1][0]))/(L(A[i][0])-L(A[i-1][0]));return A[i-1][1]+t*(A[i][1]-A[i-1][1])}}
  var k=A.length-1,sl=(A[k][1]-A[k-1][1])/(L(A[k][0])-L(A[k-1][0]));return A[k][1]+sl*(L(v)-L(A[k][0]))}
 function calc(){var u=+f.units.value,m=f.querySelector('input[name=market]:checked').value;
  var conv=Math.round(Math.min(CAP,months(u*PER_HOME)*NE)),lo=Math.round(conv*.5),hi=Math.round(conv*.8);
  o('units').textContent=u;o('conv').textContent=conv;o('kit').textContent=lo+' to '+hi;o('save').textContent=conv-lo;
  o('barconv').style.width=(conv/CAP*100)+'%';o('barkit').style.width=(hi/CAP*100)+'%';o('barkit').style.setProperty('--lo',(lo/hi*100)+'%');
  o('cta').href='/contact/?type=pilot&units='+u+'&market='+encodeURIComponent(m)}
 f.addEventListener('input',calc);calc();
}
})();
