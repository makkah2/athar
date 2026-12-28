{
const $=i=>document.getElementById(i),pg=[...document.querySelectorAll('#book>.page')],stage=$('stage'),book=$('book');
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]),calm=matchMedia('(prefers-reduced-motion:reduce)');
const by=new Map(pg.map(p=>[+p.dataset.n,p])),nums=[...by.keys()],N=nums[nums.length-1];
let cur=1,two=false,m=false,zoom=false,busy=null,W=600,H=848,S=1,sound=true;
// العربي: الزوجية يمين والفردية يسار
const R=n=>n-n%2,L=n=>R(n)+1,P=n=>by.get(n)||null;
const same=(a,b)=>two?R(a)==R(b):a==b;
const near=(n,d)=>{let x=n;do{x+=d;if(x<1||x>N)return null}while(!P(x)||same(x,n));return x};
const el=(c,p)=>{const e=document.createElement('div');e.className=c;p&&p.append(e);return e};
const under=el('under');book.prepend(under);
const shiftOf=n=>!two?0:!P(R(n))?W/2:!P(L(n))?-W/2:0;
let base=[0,0];
function place(shift){book.style.transform=`translate(${base[0]+shift*S}px,${base[1]}px) scale(${S})`}
function fit(){
  const w=stage.clientWidth,h=stage.clientHeight;
  m=w<560||(h<480&&w<1000);two=!m&&w>h*1.05&&w>820;
  W=m?Math.min(w,620):600;H=m?Math.min(h,W*2.1):848;
  const bw=two?2*W:W;S=m?1:Math.min((w-(two?48:16))/bw,(h-24)/H);if(zoom&&!m)S=Math.max(S*1.7,1.15);
  book.style.setProperty('--pw',W+'px');book.style.setProperty('--ph',H+'px');book.style.setProperty('--s',S);book.style.width=bw+'px';
  book.classList.toggle('m',m);book.classList.toggle('two',two);
  const x=(w-bw*S)/2,y=(h-H*S)/2;base=[zoom?Math.max(x,0):x,zoom?Math.max(y,0):y];place(zoom?0:shiftOf(cur));
  pg.forEach(p=>p.classList.toggle('rt',two&&p.dataset.n%2==0));$('zm').hidden=m;
}
const more=el('more',stage);more.innerHTML='<svg viewBox="0 0 24 24"><path d="M5 8l7 8 7-8"/></svg>';
const hint=()=>{const p=P(cur);more.classList.toggle('on',m&&!busy&&p.scrollHeight-p.clientHeight-p.scrollTop>8)};pg.forEach(p=>p.addEventListener('scroll',hint,{passive:true}));document.fonts.ready.then(()=>requestAnimationFrame(hint));addEventListener('load',()=>setTimeout(hint,300));
const vis=n=>two?[P(R(n)),P(L(n))].filter(Boolean):[P(n)];
function put(list){pg.forEach(p=>p.classList.toggle('on',list.includes(p)))}
function cover0(l,r){under.style.left=(l?0:W)+'px';under.style.width=(l&&r?2*W:W)+'px'}
function show(){
  const v=vis(cur);put(v);two?cover0(P(L(cur)),P(R(cur))):cover0(1,0);
  const n=v.map(p=>+p.dataset.n);$('ind').textContent=n.map(ar).join('–')+' من '+ar(N);
  $('pv').disabled=near(cur,-1)===null;$('nx').disabled=near(cur,1)===null;
  $('prog').style.transform=`scaleX(${n[n.length-1]/N})`;
  document.documentElement.style.setProperty('--room',v[0].dataset.room||'#050d20');
  document.dispatchEvent(new CustomEvent('athar:show',{detail:n}));
  hint();try{history.replaceState(null,'',cur==1?location.pathname+location.search:'#'+n[0])}catch{}
}
/* ---- الورقة المنحنية ---- */
function clone(p,x){const c=p.cloneNode(true);c.classList.remove('on','rt');c.style.left=x+'px';c.inert=true;
  const a=p.querySelectorAll('input'),b=c.querySelectorAll('input');a.forEach((e,i)=>b[i].value=e.value);return c}
function makeLeaf(front,back){
  const n=two?10:7,w=W/n,leaf=el('leaf'),ss=[];let host=leaf;
  for(let i=0;i<n;i++){const s=el('s',host);s.style.width=w+'px';
    const f=el('fc',s),b=el('fc bk',s);
    if(front)f.append(clone(front,.7-(W-(i+1)*w)));else f.classList.add('blank');
    if(back)b.append(clone(back,.7-i*w));else b.classList.add('blank');
    const fu=document.createElement('u'),bu=document.createElement('u');f.append(fu);b.append(bu);ss.push({s,fu,bu});host=s}
  return {leaf,ss,n}}
function start(to){ // يجهّز التقليب بين الصفحة الحالية والهدف
  const fwd=to>cur,A=fwd?cur:to,B=fwd?to:cur,k={fwd,to,A,B,T:two?1:.55};k.t=fwd?0:k.T;
  if(two){k.lf=makeLeaf(P(L(A)),P(R(B)));put([P(R(A)),P(L(B))].filter(Boolean));k.sa=shiftOf(A);k.sb=shiftOf(B);k.l=P(L(B));k.r=P(R(A))}
  else{k.lf=makeLeaf(P(A),null);put([P(B)]);k.sa=k.sb=0}
  k.cl=el('cast l',book);if(two&&k.r)k.cr=el('cast r',book);if(two&&!k.l)k.cl.style.display='none';
  book.append(k.lf.leaf);
  const src=[P(two?L(A):A),two&&P(R(B))];if(m&&src[0]){const y=src[0]._y||0;k.lf.leaf.querySelectorAll('.page').forEach(p=>p.scrollTop=y)}
  under.style.opacity=0;busy=k;document.dispatchEvent(new CustomEvent('athar:turn'));hint();turn(k,k.t);return k}
function turn(k,t){
  k.t=t;const th=180*t,bend=Math.sin(Math.PI*t/k.T)*(two?62:78),n=k.lf.n,first=th-bend*.5,stepA=bend/(n-1);
  k.lf.ss.forEach(({s,fu,bu},i)=>{s.style.transform=`rotateY(${i?stepA:first}deg)`;
    const a=(first+stepA*i)*Math.PI/180;const F=q=>.42*Math.sin(Math.max(0,Math.min(q,1.57)))**1.6,B=q=>.4*Math.max(0,Math.sin(q))**1.2,h=i||n>1?stepA/2*Math.PI/180:0,G=(s,x,y)=>`linear-gradient(to ${s},rgba(10,10,30,${x.toFixed(3)}),rgba(10,10,30,${y.toFixed(3)}))`;
    fu.style.background=G('left',F(a-h),F(a+h));bu.style.background=G('right',B(a-h),B(a+h))});
  k.cl.style.opacity=(.75*(1-t)*Math.min(1,t*8)).toFixed(3);if(k.cr)k.cr.style.opacity=(.6*t*Math.min(1,(1-t)*8)).toFixed(3);
  place(k.sa+(k.sb-k.sa)*t)}
function finish(k,done){k.lf.leaf.remove();k.cl.remove();k.cr&&k.cr.remove();under.style.opacity='';if(done)cur=k.to;busy=null;fit();show();if(done&&m)P(cur).scrollTop=0}
function run(k,target,ms){return new Promise(res=>{const a=k.t,t0=performance.now();k.auto=true;
  const e=x=>x<.5?2*x*x:1-(-2*x+2)**2/2;
  const f=now=>{const u=Math.min(1,(now-t0)/ms);turn(k,a+(target-a)*e(u));if(u<1)requestAnimationFrame(f);else{finish(k,target==(k.fwd?k.T:0));res()}};requestAnimationFrame(f)})}
async function go(t){
  if(t===null||busy||!P(t)||same(t,cur))return;
  if(m)P(cur)._y=P(cur).scrollTop;
  if(calm.matches||zoom){cur=t;fit();show();P(cur).scrollTop=0;if(zoom)stage.scrollTo(stage.scrollWidth,0);return}
  rustle();const k=start(t);await run(k,k.fwd?k.T:0,two?880:560)}
const step=d=>go(near(cur,d));
$('nx').onclick=()=>step(1);$('pv').onclick=()=>step(-1);
addEventListener('keydown',e=>{if($('toc').open||e.target.matches&&e.target.matches('input'))return;if(e.key=='ArrowLeft')step(1);if(e.key=='ArrowRight')step(-1)});
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go));
/* ---- السحب: الورقة تتبع الإصبع ---- */
let d=null,ate=false;
stage.addEventListener('pointerdown',e=>{ate=false;d=null;if(busy||zoom||!e.isPrimary||e.button||calm.matches&&e.pointerType=='mouse')return;
  if(e.target.closest('input,[data-noflip]')||(window.visualViewport&&visualViewport.scale>1.05))return;
  if(e.pointerType=='mouse'){const r=book.getBoundingClientRect(),x=e.clientX;if(x>r.left+80&&x<r.right-80)return}
  d={x:e.clientX,y:e.clientY,id:e.pointerId,vx:0,lx:e.clientX,lt:e.timeStamp}});
stage.addEventListener('pointermove',e=>{if(!d||e.pointerId!=d.id)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;
  if(!d.k){if(d.k===0||Math.abs(dx)<9&&Math.abs(dy)<9)return;if(Math.abs(dx)<Math.abs(dy)*1.2){d=null;return}
    const to=near(cur,dx>0?1:-1);if(to===null){d=null;return}ate=true;if(calm.matches){d.k=0;d.to=to;return}
    if(m)P(cur)._y=P(cur).scrollTop;d.k=start(to);d.x=e.clientX;stage.setPointerCapture(d.id);document.body.classList.add('drag');rustle();return}
  d.vx=.7*d.vx+.3*(e.clientX-d.lx)/Math.max(1,e.timeStamp-d.lt);d.lx=e.clientX;d.lt=e.timeStamp;
  const span=(two?2*W:W)*S,g=Math.max(0,Math.min(1,(d.k.fwd?dx:-dx)/span)),q=two?Math.acos(1-2*g)/Math.PI:Math.acos(1-g)/Math.PI*2*d.k.T;
  turn(d.k,d.k.fwd?q:d.k.T-q)});
const up=e=>{if(!d||e.pointerId!=d.id)return;const g=d;d=null;document.body.classList.remove('drag');if(g.k===0){go(g.to);return}if(!g.k)return;
  const p=(g.k.fwd?g.k.t:g.k.T-g.k.t)/g.k.T,v=(g.k.fwd?1:-1)*g.vx,ok=e.type=='pointerup'&&(p>.3||v>.35);
  run(g.k,ok==g.k.fwd?g.k.T:0,Math.max(180,(ok?1-p:p)*(two?800:560)))};
stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
stage.addEventListener('click',e=>{if(ate){e.stopPropagation();e.preventDefault();ate=false}},true);
/* ---- الصوت: حفيف ورق مولّد، مفتوح افتراضيًا ويُحفظ اختيار الإغلاق ---- */
let ac;function rustle(){if(!sound)return;ac=ac||new AudioContext();ac.resume();const T=.5,b=ac.createBuffer(1,ac.sampleRate*T,ac.sampleRate),x=b.getChannelData(0);let z=0;
  for(let i=0;i<x.length;i++){const u=i/x.length;z=.55*z+.45*(Math.random()*2-1);x[i]=z*(Math.sin(Math.PI*u)**1.5*.5+(u>.72&&u<.8?.9*(1-(u-.72)/.08):0))*(.65+.35*Math.random())}
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='bandpass';f.Q.value=.6;f.frequency.setValueAtTime(1500,ac.currentTime);f.frequency.linearRampToValueAtTime(3800,ac.currentTime+T);g.gain.value=.4;s.connect(f).connect(g).connect(ac.destination);s.start()}
const setSound=v=>{sound=v;$('sd').setAttribute('aria-pressed',v);try{localStorage.setItem('athar-sound',v?1:0)}catch{}};
try{sound=localStorage.getItem('athar-sound')!='0'}catch{}$('sd').setAttribute('aria-pressed',sound);$('sd').onclick=()=>{setSound(!sound);rustle()};
/* ---- التكبير وملء الشاشة ---- */
$('zm').onclick=()=>{if(busy)return;zoom=!zoom;stage.classList.toggle('z',zoom);$('zm').setAttribute('aria-pressed',zoom);$('zm').setAttribute('aria-label',zoom?'تصغير':'تكبير');fit();stage.scrollTo(0,0);if(zoom)stage.scrollTo(stage.scrollWidth,0)};
const de=document.documentElement;if(!de.requestFullscreen||!document.fullscreenEnabled)$('fs').hidden=true;
$('fs').onclick=()=>document.fullscreenElement?document.exitFullscreen():de.requestFullscreen().catch(()=>$('fs').hidden=true);
document.addEventListener('fullscreenchange',()=>$('fs').setAttribute('aria-pressed',!!document.fullscreenElement));
/* ---- فهرس المصغّرات ---- */
const toc=$('toc'),grid=$('grid');
function thumbs(){pg.forEach(p=>{const n=+p.dataset.n,b=document.createElement('button');b.type='button';b.dataset.t=n;b.setAttribute('aria-label',p.getAttribute('aria-label'));
  const t=el('th0',b),c=clone(p,0);c.querySelectorAll('[id]').forEach(e=>{if(!e.closest('defs')&&!/^(egg|wt|hr|tk)$/.test(e.id))e.removeAttribute('id')});t.append(c);b.append(ar(n));b.onclick=()=>{toc.close();go(n)};grid.append(b)})}
const scaleT=()=>grid.querySelectorAll('.th0').forEach(t=>t.firstChild.style.transform=`scale(${t.clientWidth/600})`);
$('ix').onclick=()=>{if(!grid.firstChild)thumbs();const v=vis(cur).map(p=>p.dataset.n);grid.querySelectorAll('button').forEach(b=>v.includes(b.dataset.t)?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  toc.showModal();scaleT();const c=grid.querySelector('[aria-current]');c&&c.scrollIntoView({block:'center'})};
$('tx').onclick=()=>toc.close();toc.onclick=e=>{if(e.target==toc)toc.close()};
/* ---- عمق الغلاف مع حركة المؤشر ---- */
if(matchMedia('(hover:hover)').matches&&!calm.matches)stage.addEventListener('pointermove',e=>{if(cur!=1||busy)return;book.style.setProperty('--mx',(e.clientX/innerWidth*2-1).toFixed(2));book.style.setProperty('--my',(e.clientY/innerHeight*2-1).toFixed(2))});
new ResizeObserver(()=>{if(!busy){fit();show();if(toc.open)scaleT()}}).observe(stage);
document.addEventListener('athar:go',e=>go(e.detail));document.addEventListener('athar:ready',()=>{if(!busy)show()});
const h=+location.hash.slice(1);if(P(h))cur=h;fit();show();
}
