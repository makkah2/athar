/* تفاعل الصفحات: مشاهد متحركة ومؤقّت وكشف. كل ما هنا يُضاف فوق النص الأصلي ولا يغيّره، ويختفي في الطباعة */
{
const book=document.getElementById('book'),P=n=>book.querySelector(`:scope>.page[data-n="${n}"]`);
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]),num=s=>+s.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g,'');
const el=(tag,cls,txt,host)=>{const e=document.createElement(tag);e.className=cls;if(txt)e.textContent=txt;host&&host.append(e);return e};
const btn=(txt,host,fn,cls='')=>{const b=el('button','ixb '+cls,txt,host);b.type='button';b.onclick=fn;return b};
const I={pause:'<path d="M8 5v14M16 5v14"/>',play:'<path d="M17 5L7 12l10 7z" fill="currentColor"/>',again:'<path d="M5 12a7 7 0 1 0 2.500-5.400M7 2.500v4.500h4.500"/>'};
const face=(b,k,l)=>{b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;b.setAttribute('aria-label',l);b.title=l};
const panel=(host,cls)=>{const d=el('div','ix '+cls,'',host);d.dataset.noflip='';return d};
const cl=x=>Math.max(0,Math.min(1,x)),io=x=>(x=cl(x),x*x*(3-2*x));
let seen=[];

/* ---- الصوت: مفتوح افتراضيًا، ويتبع زر الصوت. المتصفح يمنعه قبل أول لمسة ---- */
let ac;const loud=()=>document.getElementById('sd').getAttribute('aria-pressed')=='true',audio=()=>{if(loud()){ac=ac||new AudioContext();ac.resume()}};
/* أصوات المشاهد: كلها مولّدة هنا. تُطلق حين يعبر زمن المشهد لحظتها، وتسكت مع الإيقاف والمغادرة */
document.addEventListener('click',()=>{audio();if(!loud())quiet()});document.addEventListener('touchend',audio,{passive:true});document.addEventListener('visibilitychange',()=>document.hidden&&quiet());
let bus=null,noiseB=null;const quiet=()=>{if(bus){const b=bus;bus=null;b.gain.setTargetAtTime(0,ac.currentTime,.04);setTimeout(()=>b.disconnect(),400)}};
const out=()=>{if(!bus){bus=ac.createGain();bus.gain.value=1.4;const c=ac.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=6;const w=ac.createWaveShaper();w.curve=Float32Array.from({length:1025},(_,i)=>.92*Math.tanh((i/512-1)*1.25));bus.connect(c).connect(w).connect(ac.destination)}return bus};
const env=(v,d,at,t)=>{const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*at);g.gain.exponentialRampToValueAtTime(.0008,t+d);g.connect(out());return g};
const tone=(f,f2,d,v,at=.04,type='sine',w=0)=>{const o=ac.createOscillator(),t=ac.currentTime+w;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);o.connect(env(v,d,at,t));o.start(t);o.stop(t+d+.05)};
const air=(f,f2,d,v,at=.3,q=.8,type='bandpass',w=0)=>{if(!noiseB){noiseB=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);const x=noiseB.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1}
  const n=ac.createBufferSource(),b=ac.createBiquadFilter(),t=ac.currentTime+w;n.buffer=noiseB;n.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(f2,t+d);n.connect(b).connect(env(v,d,at,t));n.start(t,Math.random()*3);n.stop(t+d+.05)};
const fxs={step:()=>{air(900,420,.11,.5,.08,.9);tone(150,90,.09,.22,.05)},boom:()=>{tone(170,42,1.1,.95,.01,'triangle');air(1400,140,1.3,.85,.01,.5,'lowpass')},grit:()=>{for(let i=0;i<9;i++)air(2600-i*130,1500,.07,.3,.1,2,'bandpass',i*.075+Math.random()*.04)},
 thud:()=>{tone(210,62,.32,.9,.01,'triangle');air(1100,260,.2,.7,.02,.6,'lowpass')},pat:()=>air(1800,900,.18,.32,.2,.7),plop:()=>{tone(330,920,.13,.55,.1);air(1500,2600,.22,.3,.1,1.2)},bub:()=>[0,.19,.34,.6].forEach((w,i)=>tone(420+i*70,760+i*90,.09,.3,.15,'sine',w)),tink:()=>tone(520,470,.2,.3,.02,'triangle'),
 star:()=>[1318,1975].forEach((f,i)=>tone(f,f,.7,.2,.02,'sine',i*.07)),ask:()=>[523,698].forEach((f,i)=>tone(f,f,.38,.28,.05,'triangle',i*.17)),glow:()=>[784,988,1175,1568,1976].forEach((f,i)=>tone(f,f,.8,.15,.06,'sine',i*.2)),
 pair:()=>[523,659,784].forEach(f=>tone(f,f,1,.24,.02,'triangle')),joy:()=>[523,659,784,1047].forEach((f,i)=>tone(f,f,i==3?1.4:.4,.3,.03,'triangle',i*.15)),
 met:d=>{air(500,3800,d,.75,.85,.9);tone(1300,320,d,.12,.7)},wind:d=>{air(380,760,d,.75,.45,1.3);air(1100,700,d*.8,.3,.5,1,'bandpass',d*.15)},fall:d=>air(420,1900,d,.42,.88,1),sway:()=>air(900,1500,.8,.2,.5,1.4),sun:(a,b,d)=>{tone(a,b,d,.2,.4,'triangle');tone(a*1.5,b*1.5,d,.1,.4)}};
const cue=(L,a,b)=>{if(!L||!loud())return;for(const [t,k,...x] of L)if(a<t&&t<=b){if(!ac||ac.state!='running'){audio();return}fxs[k](...x)}};
const steps=(t,n=4,g=.335)=>Array.from({length:n},(_,i)=>[t+i*g,'step']);
function chime(){if(!loud())return;audio();[0,.28,.56].forEach((d,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+d;o.frequency.value=[660,830,990][i];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.7);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.75)})}

/* ---- الحفظ على الجهاز: إن تعذّر بقي التقدم حتى إغلاق الصفحة ---- */
const mem={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}}};

/* ---- الحركة الذاتية: زر واحد يوقفها كلها ويتذكر الاختيار ---- */
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,ui=document.getElementById('ui');
let moving=mem.get('athar-motion')===null?!calm:mem.get('athar-motion')=='1',live=null,held=null;const played=new Set(),autos=new Map();
const mv=el('button','ix');mv.type='button';mv.id='mv';mv.setAttribute('aria-label','الحركة الذاتية');mv.title='الحركة الذاتية';document.getElementById('sd').after(mv);
mv.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="14.500" cy="4.500" r="2.200"/><path d="M13 9l-4 5 4 2.500V21M13 9l3 4h3.500M9 14l-4 1M12 9L8 9.500 6.500 12"/><path class="off1" d="M3 3l18 18"/></svg>';
const setMv=v=>{moving=v;mv.setAttribute('aria-pressed',v);document.body.classList.toggle('still',!v)};setMv(moving);
mv.onclick=()=>{setMv(!moving);mem.set('athar-motion',moving?'1':'0');tip(moving?'الحركة الذاتية تعمل':'الحركة الذاتية متوقفة');if(!moving){live&&(live.skip?live.skip():live.pause());preps.forEach(S=>S.unprep())}else{preps.forEach(S=>S.prep());auto()}};
const tipE=el('div','ix tip','',document.body);tipE.setAttribute('role','status');let tipT=0;const tip=m=>{tipE.textContent=m;tipE.classList.remove('on');void tipE.offsetWidth;tipE.classList.add('on');clearTimeout(tipT);tipT=setTimeout(()=>{tipE.classList.remove('on');tipE.textContent=''},2600)};
document.getElementById('sd').addEventListener('click',()=>tip(loud()?'الصوت يعمل':'الصوت مغلق'));
const preps=[];
let at=0;function auto(){clearTimeout(at);at=setTimeout(()=>{if(!moving||live&&live.on||document.querySelector('dialog[open],.leaf'))return;for(const n of seen)if(autos.has(n)&&!played.has(n)){if(autos.get(n)()===false)continue;played.add(n);return}},450)}

/* ---- قصّاص الأثر: ملامح الغلاف نفسها، بأربع وضعيات ---- */
const guide=`<g class="gd"><path class="staff" d="M-28,-54L-25,6" stroke="#0a1836" stroke-width="2.600" stroke-linecap="round"/><g class="staff2"><path d="M25,-58L24,6" stroke="#0a1836" stroke-width="2.600" stroke-linecap="round"/></g>
<path d="M-17,2C-19,-22 -18,-46 -11,-60C-5,-66 8,-66 13,-60C20,-46 21,-20 21,2C10,6 -8,6 -17,2Z" fill="#0a1836"/><path d="M-11,-60C-18,-44 -20,-22 -17,2C-13,4 -9,4 -6,4C-9,-18 -7,-42 -3,-62Z" fill="#132a55"/><path d="M-11,-60C-18,-44 -20,-22 -17,2" fill="none" stroke="#ffc878" stroke-width="2" stroke-linecap="round"/>
<g class="p-rest"><path d="M-8,-52C-17,-46 -24,-40 -29,-35L-26,-30C-18,-33 -10,-38 -4,-44Z" fill="#0a1836"/><path d="M-8,-52C-17,-46 -24,-40 -29,-35" fill="none" stroke="#ffc878" stroke-width="1.600"/></g>
<g class="p-point" stroke-linecap="round"><path d="M-6,-48L-34,-50" stroke="#0a1836" stroke-width="9"/><path d="M-8,-52.500L-36,-54.500" stroke="#ffc878" stroke-width="1.600"/><path d="M-39,-50L-47,-51" stroke="#8a4e35" stroke-width="4"/></g>
<g class="p-joy" stroke-linecap="round"><path d="M-7,-52L-24,-76M9,-52L27,-76" stroke="#0a1836" stroke-width="9"/><path d="M-11,-54L-28,-78" stroke="#ffc878" stroke-width="1.600"/><path d="M-27,-81L-28.500,-84M30,-81L31.500,-84" stroke="#8a4e35" stroke-width="6"/></g>
<g class="hd"><path d="M-8,-60C-12,-72 -9,-85 1,-86C12,-86 15,-75 15,-64C17,-56 18,-50 17,-45C10,-49 -3,-52 -8,-60Z" fill="#fff1dc"/><path d="M-8,-66C-10,-70 -9,-74 -7,-76C-3,-74 -2,-68 -4,-62Z" fill="#8a4e35"/><path d="M-9,-78Q2,-84 14,-76L14,-72.500Q2,-80 -9,-74Z" fill="#0a1836"/></g>
<g class="p-think" stroke-linecap="round" stroke-linejoin="round"><path d="M-2,-45L-21,-42L-12,-55" fill="none" stroke="#0a1836" stroke-width="8"/><path d="M-10,-59L-9,-61" stroke="#8a4e35" stroke-width="5.500"/></g></g>`;
function actor(host){host.classList.add('ix');host.innerHTML=guide;const g=host.firstChild;return {pose:p=>{g.dataset.p=p},at:(x,y,s,a=0,fx=1)=>host.setAttribute('transform',`translate(${x.toFixed(2)},${y.toFixed(2)}) scale(${s*fx},${s}) rotate(${a.toFixed(2)})`),show:v=>{host.style.display=v?'':'none'}}}

/* مشي القصّاص ووضعياته في القصص: يدخل، يشير، يسأل، ثم يفرح أو يفكر. fx=-1 يجعله ينظر يمينًا */
function act(man,S,t,X,Y,Z,A,T,ok,fx=1){const w=cl(t/1.6),z=t-A,near=S.past&&z>0&&z<2.6,joy=near&&S.ans===ok;man.show(true);
  man.at(X+fx*(1-w)*150,Y-(w<1?Math.abs(Math.sin(w*15))*4:joy?Math.abs(Math.sin(z*7))*13*cl(2.6-z):0),Z,near&&S.ans!==null&&!joy?-3:0,fx);
  man.pose(t<1.8&&t<A-.05?'rest':t<A?'point':!S.past?'think':near?(joy?'joy':S.ans===null?'point':'think'):t>=T-1.2&&S.ans===ok?'joy':'point')}

/* ما يكشف جواب قصة يبقى مغطى حتى تُعرف إجابتها */
const known=new Set(),locks=[[],[],[],[]],know=(k,v=true)=>{v?known.add(k):known.delete(k);locks[k].forEach(f=>f(v))};
const goto=n=>document.dispatchEvent(new CustomEvent('athar:go',{detail:n}));
function note(m,label,fn){const n=el('div','ix toast nt2','',document.body);n.setAttribute('role','status');el('p','',m,n);btn(label,n,()=>{n.remove();fn()});setTimeout(()=>n.remove(),12000)}

/* ---- المشاهد: الرسم دالة في الزمن، ومشهد واحد يعمل في المرة. الوضع الأول قصة، وما بعده مقارنة تظهر بعدها ---- */
function scene(n,{modes,draw,reset,story,host,sound}){ // modes: [[الزر، المدة]]. story: k الدليل، ask لحظة السؤال، ok الصحيح
  const pg=P(n),bar=host||panel(pg,'play'),cap=story&&modes.length<2?null:el('p','ix cap');
  if(cap){cap.setAttribute('role','status');host?host.prepend(cap):pg.querySelector('.ct').append(cap)}
  const S={n,t:0,mode:-1,on:false,ans:null,past:false};let raf=0,last=0,prep=false;
  const tale=()=>story&&S.mode==0,end=()=>S.mode>=0&&S.t>=modes[S.mode][1],wait=()=>tale()&&!S.past&&S.t>=story.ask;
  const pick=modes.map((m,i)=>btn(m[0],bar,()=>S.start(i),i?'wide':'go')),aa=story&&btn('',bar,()=>S.retry(),'go'),br=el('i','brk','',bar);
  const pp=btn('',bar,()=>S.on?S.pause():S.resume()),re=btn('',bar,()=>S.start(S.mode));
  const f=(b,k,l,long)=>{face(b,k,l);b.className='ixb '+(long?'tx':'sq');if(long)b.append(l)};
  const ui=()=>{const m=S.mode,e=end(),more=modes.length>1&&known.has(story.k)&&(m!=0||e),long=story&&m==0;
    pick.forEach((b,i)=>{b.hidden=i?!more:m>=0;b.style.order=i?4:0;if(i)b.setAttribute('aria-pressed',i==m)});
    if(aa){aa.hidden=!(m==0&&e&&S.ans!==story.ok||m>0&&!got.has(story.k));aa.textContent=m==0&&S.ans!==null?'أجب مرة أخرى':'أجب عن السؤال'}
    pp.hidden=m<0||long&&e;pp.style.order=long?1:5;re.hidden=m<0;re.style.order=long?2:6;br.hidden=!(more&&aa&&!aa.hidden)||pg.clientWidth>=380;bar.classList.toggle('row4',!!(more&&aa&&!aa.hidden));
    f(re,'again','إعادة',long&&!more);if(long&&more&&aa.hidden)re.style.order=6;
    S.on?f(pp,'pause','إيقاف',long):f(pp,'play',wait()?'أكمل':'متابعة',long);pp.disabled=e;S.place&&S.place()};
  const paint=()=>{const c=draw(S.t,S.mode,S)||'';if(cap){cap.hidden=!!tale();if(cap.textContent!=c)cap.textContent=c}if(story)say(tale()?c:'')};
  /* الفقاعة */
  let bb,bt,bo,key='';if(story){bb=panel(pg,'bub');bt=el('p','','',bb);bt.setAttribute('role','status');bo=el('div','bo','',bb);story.opts.forEach((o,i)=>btn(o,bo,()=>S.answer(i)));bb.hidden=true}
  /* الرسم يرتفع قليلًا إذا كانت الأزرار ستغطي ما في أسفله */
  S.lift=()=>{if(!story||!story.keep||!pg.clientHeight)return;const H=pg.clientHeight,k=Math.max(pg.clientWidth/600,H/848),v=Math.max(0,story.keep*k+(H-848*k)/2-(H-18-bar.offsetHeight));S.up=v;pg.style.setProperty('--up',-v.toFixed(1)+'px')};
  S.place=()=>{S.lift();if(!story||bb.hidden)return;const W=pg.clientWidth,H=pg.clientHeight,k=Math.max(W/600,H/848),Y=y=>y*k+(H-848*k)/2-(S.up||0),q=!bo.hidden,u=story.under&&(q||S.up>30),[x,y]=u?story.under:story.head,c=pg.querySelector('.ct'),top=c.offsetTop+c.offsetHeight+6;pg.querySelector('.a-guide').style.visibility=Y(story.man)<top-16?'hidden':''; // لا شخصية فوق النص
    
    const X=x=>x*k+(W-600*k)/2;bb.classList.remove('sd');bb.style.left='';const sd=story.side&&!q&&!u&&top+bb.offsetHeight+10>Y(story.man);bb.classList.toggle('sd',!!sd);bb.classList.toggle('dn',!!u);if(story.slim&&!q&&top+bb.offsetHeight+10>Y(story.slim[1]-30)){bb.style.left=X(story.slim[0])+'px';bb.style.bottom='auto';bb.style.top=top+'px'}else if(sd){bb.style.left=X(story.side)+'px';bb.style.bottom='auto';bb.style.top=Math.max(top,Y(story.man)-(bb.offsetHeight>60?26:4))+'px'}else if(u){bb.style.bottom='auto';bb.style.top=Math.max(top,Math.min(Y(y)+14,H-bb.offsetHeight-76*Math.max(1,1/(pg.getBoundingClientRect().height/H))))+'px'}else{bb.style.top='auto';bb.style.bottom=Math.min(H-Y(y)+14,H-top-bb.offsetHeight)+'px'}
    bb.style.setProperty('--x',W-(x*k+(W-600*k)/2)+'px')};
  const say=c=>{const q=!!(wait()&&S.ans===null);const k=c+q;if(k==key)return;key=k;bb.hidden=!c;bt.textContent=c;bo.hidden=!q;bb.classList.remove('pop');void bb.offsetWidth;bb.classList.add('pop');S.place()};
  const tick=now=>{if(!S.on)return;const T=modes[S.mode][1];const was=S.t;S.t=Math.min(T,S.t+Math.min(.1,(now-last)/1000));last=now;cue(sound&&sound(S),was,S.t);
    if(wait()){S.t=story.ask;S.on=false;paint();ui();return}
    paint();if(S.t>=T){S.on=false;ui();if(tale()&&S.ans===story.ok)solve(story.k,bb);return}raf=requestAnimationFrame(tick)};
  S.resume=()=>{if(S.on||S.mode<0||end())return;if(live&&live!=S)live.stop();live=S;if(wait()){S.past=true;know(story.k)}S.on=true;last=performance.now();ui();raf=requestAnimationFrame(tick)};
  S.answer=i=>{S.ans=i;audio();S.resume()};
  S.pause=()=>{S.on=false;quiet();cancelAnimationFrame(raf);ui()};
  S.start=i=>{S.on=false;quiet();prep=false;cancelAnimationFrame(raf);S.mode=i;S.t=0;S.ans=null;S.past=false;played.add(n);pg.classList.add('acting');paint();S.resume()};
  S.retry=()=>{quiet();if(live&&live!=S)live.stop();live=S;S.on=false;cancelAnimationFrame(raf);S.mode=0;S.t=story.ask;S.ans=null;S.past=false;pg.classList.add('acting');paint();ui();bo.firstChild.focus({preventScroll:true})};
  S.stop=()=>{if(S.on&&!(n==22&&S.t>=modes[0][1]))quiet();S.on=false;prep=false;cancelAnimationFrame(raf);S.mode=-1;S.t=0;S.ans=null;S.past=false;if(cap){cap.textContent='';cap.hidden=true}if(story){bb.hidden=true;key=''}pg.classList.remove('acting');reset();ui();if(live==S)live=null};
  /* اللقطة الأولى تُجهّز قبل فتح الصفحة، فلا تظهر النهاية ثم تعود */
  S.prep=()=>{if(S.mode>=0||played.has(n))return;prep=true;pg.classList.add('acting');draw(0,0,S)};S.unprep=()=>{if(prep&&S.mode<0){prep=false;pg.classList.remove('acting');reset()}};
  if(cap)cap.hidden=true;if(story)locks[story.k].push(()=>ui());if(!host||n==4){preps.push(S);autos.set(n,()=>S.start(0))}ui();return S}

/* ---- رحلة الأدلة: أربعة أدلة، دليل لكل قضية ---- */
const cases=[...P(18).querySelectorAll('.sol')].map((s,i)=>({name:s.querySelector('h3').textContent,ic:s.querySelector('.ic').outerHTML,c:s.style.getPropertyValue('--c'),go:[8,10,12,14][i]}));
let got;try{got=new Set(JSON.parse(mem.get('athar-evidence')||'[]').filter(i=>cases[i]))}catch{got=new Set()}
const ev=el('button','ix');ev.type='button';ev.id='ev';el('span','','الأدلة',ev);const slots=cases.map(c=>{const i=el('i','','',ev);i.innerHTML=c.ic;i.style.setProperty('--c',c.c);return i});ui.append(ev);
const dlg=el('dialog','ix dg','',document.body);dlg.id='evd';dlg.setAttribute('aria-label','رحلة الأدلة');const dh=el('header','','',dlg);el('h2','','رحلة الأدلة',dh);btn('إغلاق',dh,()=>dlg.close());el('p','','أجب في قصة كل قضية لتضيء دليلها.',dlg);
const rowsE=cases.map(c=>{const b=btn('',dlg,()=>{dlg.close();document.dispatchEvent(new CustomEvent('athar:go',{detail:c.go}))},'rw');b.innerHTML=c.ic;b.style.setProperty('--c',c.c);el('span','',c.name,b);el('small','','',b);return b});
const toB=btn('وسامك في صفحة ٢٢',dlg,()=>{dlg.close();goto(22)},'go');
let sure=0;const rs=btn('ابدأ من جديد',dlg,()=>{if(!sure){sure=1;rs.textContent='أكيد؟ امسح الأدلة';return}live&&live.stop();got.clear();mem.set('athar-evidence',null);mem.set('athar-opened',null);mem.set('athar-badge',null);[0,1,2,3].forEach(k=>know(k,false));played.clear();opened=false;lit();dlg.close();if(moving)preps.forEach(S=>S.prep());auto()});
const lit=()=>{slots.forEach((s,i)=>s.classList.toggle('lit',got.has(i)));rowsE.forEach((b,i)=>{b.classList.toggle('lit',got.has(i));b.querySelector('small').textContent=got.has(i)?'مضاء':'لم يُضأ بعد'});ev.setAttribute('aria-label',`الأدلة: ${ar(got.size)} من ٤`);sure=0;rs.textContent='ابدأ من جديد';rs.hidden=!got.size;toB.hidden=got.size<4;onlit.forEach(f=>f())};const onlit=[];lit();
ev.onclick=()=>{live&&!live.skip&&live.pause();lit();dlg.showModal()};dlg.onclick=e=>{if(e.target==dlg)dlg.close()};
function solve(k,from){if(got.has(k))return;got.add(k);mem.set('athar-evidence',JSON.stringify([...got]));const a=from.getBoundingClientRect(),b=slots[k].getBoundingClientRect(),end=()=>{lit();slots[k].classList.add('new');setTimeout(()=>slots[k].classList.remove('new'),1600);chime();if(got.size==4)setTimeout(()=>note('اكتملت الأدلة الأربعة، وانفتح وسامك.','إلى الوسام',()=>goto(22)),900)};
  if(calm)return end();const f=el('div','ix fly','',document.body);f.innerHTML=cases[k].ic;f.style.setProperty('--c',cases[k].c);const x0=a.left+a.width/2,y0=a.top+a.height/2,x1=b.left+b.width/2,y1=b.top+b.height/2;
  f.animate([{transform:`translate(${x0}px,${y0}px) scale(.3)`,opacity:0},{transform:`translate(${x0}px,${y0-30}px) scale(1.500)`,opacity:1,offset:.35},{transform:`translate(${x1}px,${y1}px) scale(.45)`,opacity:1}],{duration:1300,easing:'ease-in-out'}).onfinish=()=>{f.remove();end()}}

/* ---- افتتاحية الغلاف: كاملة في أول زيارة ---- */
let opened=mem.get('athar-opened')=='1';
{const pg=P(1),q=s=>pg.querySelector(s),A=s=>[...pg.querySelectorAll(s)],cr=q('.o-crater'),rk=q('.o-rock'),bm=q('.beam'),mo=q('.o-motes'),obs=A('.o-ob'),man=q('.o-man'),tr=q('.o-trail'),fx=q('.o-fx'),cov=q('.cov'),h1=q('.cov h1'),sub=q('.cov .sub'),th=q('.cov .th'),bdg=q('.bdg'),all=[cr,rk,bm,mo,...obs,man,tr,cov,h1,sub,th,bdg];
const T=6.6,HIT=1.6,back=x=>{x=cl(x);const c=1.5;return 1+(c+1)*(x-1)**3+c*(x-1)**2},op=(e,v)=>e.style.opacity=Math.max(.002,cl(v)).toFixed(3);
fx.classList.add('ix');const chips=Array.from({length:14},(_,i)=>{const a=-.35-i/13*2.45;return [Math.cos(a)*(150+i*37%90),Math.sin(a)*(260+i*53%150),3+i*7%6]});
const draw=t=>{const u=t-HIT,p=cl((t-.35)/(HIT-.35)),e=p*p*(1.6-.6*p),mx=640-340*e,my=-60+712*e;
  const g=cl(1-u/.75),R=90+cl(u/.5)*620;
  fx.innerHTML=u<0?(p>0?`<path d="M${mx},${my}l${150*Math.min(1,p*2)},${-314*Math.min(1,p*2)}" stroke="url(#gMet)" stroke-width="${14+p*12}" stroke-linecap="round"/><circle cx="${mx}" cy="${my}" r="${34+p*34}" fill="url(#gGlow)"/><circle cx="${mx}" cy="${my}" r="${7+p*9}" fill="#fff7dc"/>`:''):
   u<1.5?`<ellipse cx="300" cy="648" rx="${R}" ry="${R*.8}" fill="url(#gGlow)" opacity="${(g*.95).toFixed(3)}"/><g fill="#7a2c26" opacity="${cl(1.6-u*1.1).toFixed(2)}">`+chips.map(([x,y,s])=>`<circle cx="${(300+x*u*1.3).toFixed(1)}" cy="${(648+y*u*1.5+430*u*u).toFixed(1)}" r="${s}"/>`).join('')+'</g>':'';
  const c=u<0?0:back(u/.7);op(cr,u<0?0:u/.12);cr.setAttribute('transform',`translate(300,650) scale(${Math.max(.05,c).toFixed(3)}) translate(-300,-650)`);
  op(rk,u<0?0:u/.2);op(bm,(u-.25)/.9);op(mo,(u-.8)/.8);
  obs.forEach((o,i)=>{const v=(u-.75-i*.33)/1.05,[x,y]=o.dataset.c.split(',').map(Number),k=back(v),m=io(v*1.2);op(o,v*5);o.setAttribute('transform',`translate(${(300+(x-300)*m).toFixed(1)},${(655+(y-655)*k).toFixed(1)}) scale(${(.15+.85*cl(v)).toFixed(3)}) translate(${-x},${-y})`)});
  const w=cl((t-3.5)/2);op(man,w*4);man.setAttribute('transform',`translate(${((1-io(w))*150).toFixed(1)},${(w<1?-Math.abs(Math.sin(w*19))*5:0).toFixed(1)})`);op(tr,(t-4.4)/1.2);
  const a=(t-4.1)/.9;op(h1,a*1.6);h1.style.transform=`scale(${(.72+.28*back(a)).toFixed(3)})`;op(sub,(t-4.9)/.6);op(th,(t-5.2)/.6);const b=(t-5.6)/.6;op(bdg,b*3);bdg.style.scale=Math.max(.01,back(b)).toFixed(3)};
const O={n:1,on:false},SND=[[.35,'met',1.25],[HIT,'boom'],[HIT+.4,'grit'],...obs.map((_,i)=>[HIT+.8+i*.33,'plop']),...steps(3.6,6,.33),[4.15,'joy']];let t=0,last=0,raf=0,sk,vb;
const offer=()=>{vb&&vb.remove();vb=null;if(!loud())return;audio();setTimeout(()=>{if(!sk||!loud()||ac.state=='running')return;vb=btn('شغّل الصوت',pg,()=>{audio();O.pause();vb.remove();vb=null;t=0;draw(0);O.resume()},'ix skp snd');vb.dataset.noflip='';const b=vb;ac.onstatechange=()=>{if(ac.state=='running')setTimeout(()=>{if(vb==b){b.remove();vb=null}},500)}},250)};
O.skip=O.stop=()=>{if(O.on&&t<T)quiet();if(live==O)live=null;O.on=false;cancelAnimationFrame(raf);opened=true;mem.set('athar-opened','1');all.forEach(e=>{e.removeAttribute('style');if(e.namespaceURI.endsWith('svg'))e.removeAttribute('transform')});fx.innerHTML='';pg.classList.remove('acting');sk&&sk.remove();sk=null;vb&&vb.remove();vb=null};
O.pause=()=>{O.on=false;quiet();cancelAnimationFrame(raf)};
const tick=now=>{if(!O.on)return;const was=t;t=Math.min(T,t+Math.min(.05,(now-last)/1000));last=now;cue(SND,was,t);draw(t);if(t>=T)return O.skip();raf=requestAnimationFrame(tick)};
O.resume=()=>{if(O.on||!sk)return;live=O;O.on=true;last=performance.now();raf=requestAnimationFrame(tick)};
O.ready=()=>{t=0;live=O;pg.classList.add('acting');draw(0);if(!sk){sk=btn('تخطَّ',pg,()=>O.skip(),'ix skp');sk.dataset.noflip='';offer()}};
autos.set(1,()=>{if(opened)return;O.ready();Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1500))]).then(()=>live==O&&O.resume())});
if(moving&&!opened&&(+location.hash.slice(1)||1)==1)O.ready()}

/* ---- صفحة ٨: ساعات النهار تمر، فتصغر البركة ويصعد البخار. النهاية هي رسمة الصفحة نفسها ---- */
{const pg=P(8),q=s=>pg.querySelector(s),sun=q('.a-sun'),pool=q('.a-pool'),vap=q('.a-vap'),dots=q('.a-dots'),vs=[...vap.querySelectorAll('.vap')],ds=[...dots.children],man=actor(q('.a-guide'));man.show(false);
const A=5.5,B=11,T=12.5,X=466,Y=612,Z=1.3;
scene(8,{modes:[['شغّل المشهد',T]],sound:()=>[...steps(.33),[1.9,'bub'],[2.7,'sun',262,330,2.6],[A,'ask'],[A+.6,'glow'],[A+2.2,'glow'],[A+3.8,'glow']],story:{k:0,ask:A,ok:0,opts:['إلى الهواء','إلى الأرض','يختفي'],head:[X,Y-88*Z],man:500},
 draw(t,m,S){const u=t<A?.55*io(t/A):.55+.45*io((t-A)/(B-A)),sx=246-122*u,sy=96-54*u,z=t-A;
  act(man,S,t,X,Y,Z,A,T,0);
  sun.setAttribute('transform',`translate(${(-372*(1-u)).toFixed(1)},${(154*(1-u)-70*Math.sin(Math.PI*u)).toFixed(1)})`);
  pool.setAttribute('transform',`translate(300,690) scale(${(sx/124).toFixed(4)},${(sy/42).toFixed(4)}) translate(-300,-690)`);
  const v=io((z-.5)/2),calmV=1-io((t-B)/1.3);vap.style.opacity=dots.style.opacity=v.toFixed(3);
  vs.forEach((e,i)=>{const a=t*1.5+i*1.7;e.setAttribute('transform',`translate(${(Math.sin(a)*8*calmV).toFixed(2)},${(-(1-Math.cos(a))*9*calmV).toFixed(2)})`)});
  ds.forEach((e,i)=>{const k=(t*.16+i*.137)%1;e.setAttribute('transform',`translate(${(k*22*calmV).toFixed(1)},${((40-150*k)*calmV).toFixed(1)})`);e.style.opacity=(calmV*Math.sin(Math.PI*k)+(1-calmV)).toFixed(2)});
  if(t<1.6)return '';if(t<A)return 'راقب البركة. ساعات النهار تمر.';if(!S.past)return 'أين يذهب ماء البركة؟';
  if(t<B)return S.ans===0?'أحسنت! راقب الماء وهو يصعد بخارًا.':S.ans===1?'فكّر: البركة لم تتسرّب. راقب ما يصعد.':S.ans===2?'فكّر: الماء لا يختفي. راقب ما يصعد.':'راقب ما يصعد من البركة.';
  return S.ans===0?'تبخّر الماء. رسمنا البخار لنتخيّله، فهو لا يُرى.':'تبخّر الماء. أعد المشهد وأجب ليضيء الدليل.'},
 reset(){man.show(false);[sun,pool].forEach(e=>e.removeAttribute('transform'));[vap,dots].forEach(e=>e.removeAttribute('style'));[...vs,...ds].forEach(e=>e.removeAttribute('transform'));ds.forEach(e=>e.style.opacity='')}})}

/* ---- صفحة ٤: نيزك، ففوهة، فسنوات من الرمل، ثم الرحّالة ورفاقه. بلا سؤال ---- */
{const pg=P(4),q=s=>pg.querySelector(s),st=q('.strip'),cr=q('.a-crat'),ir=q('.a-iron'),sand=q('.a-sand'),man=q('.a-man'),tr=q('.a-trail'),fx=q('.a-fx'),glow=q('.pulse');
const host=panel(pg,'bar4');st.before(host);sand.classList.add('ix');fx.classList.add('ix');
const pals=[[50,8,.92],[92,18,.86]].map(([x,y,s])=>{const g=man.cloneNode(true);g.classList.add('ix');g.style.display='none';man.before(g);return {g,x,y,s}});
sand.innerHTML='<path d="M60,770C96,724 176,732 236,754C286,772 300,792 262,806C200,826 110,824 74,806C54,796 50,784 60,770Z" fill="#24588f"/><path d="M60,770C96,724 176,732 236,754C286,772 300,792 262,806" fill="none" stroke="#a9d4ea" stroke-width="1.800"/><path d="M92,776q38,-10 76,0t76,2M104,794q34,-8 68,0t62,0" fill="none" stroke="#7fb0d4" stroke-width="1.600" opacity=".7"/>';sand.style.display='none';
const HIT=2.1,YR=4.2,GO=7.6,T=13.2,op=(e,v)=>e.style.opacity=Math.max(.002,cl(v)).toFixed(3),chips=Array.from({length:12},(_,i)=>{const a=-.4-i/11*2.35;return [Math.cos(a)*(120+i*31%70),Math.sin(a)*(120+i*47%80),2.5+i*5%5]});
const S=scene(4,{host,sound:()=>[[1,'met',HIT-1],[HIT,'boom'],[HIT+.4,'grit'],[YR,'wind',2.9],...steps(GO+.1,10,.28),[GO+2.8,'star'],[GO+3.25,'star'],[GO+3.7,'star']],modes:[['شغّل المشهد',T]],draw(t){const p=cl((t-1)/(HIT-1)),e=p*p,u=t-HIT,k=cl(u/.7),b=1+2.5*(k-1)**3+1.5*(k-1)**2,x=640-348*e,y=560+206*e;
  op(cr,u<0?0:u/.12);cr.setAttribute('transform',`translate(292,766) scale(${Math.max(.05,b).toFixed(3)}) translate(-292,-766)`);op(ir,(u-.1)/.3);
  glow.style.opacity=(u<0?0:.9-.65*io((u-1.2)/2)).toFixed(3);
  const yrs=io((t-YR)/2.6);sand.style.display='';op(sand,yrs*1.6);sand.setAttribute('transform',`translate(${(-150*(1-yrs)).toFixed(1)},${(18*(1-yrs)).toFixed(1)})`);
  const w=cl((t-GO)/2.4),g=(1-io(w))*210,hop=w>0&&w<1?-Math.abs(Math.sin(w*20))*4:0;op(man,w*6);man.setAttribute('transform',`translate(${g.toFixed(1)},${(hop+g*.16).toFixed(1)})`);op(tr,(w-.3)*1.6);
  pals.forEach(({g:n,x,y,s},i)=>{const v=cl((t-GO-.35-i*.3)/2.4),h=(1-io(v))*210;n.style.display='';op(n,v*6);n.setAttribute('transform',`translate(${(x+h).toFixed(1)},${(y+h*.12+(v>0&&v<1?-Math.abs(Math.sin(v*20+i))*4:0)).toFixed(1)}) translate(426,741) scale(${s}) translate(-426,-741)`)});
  let o=p>0?'':'<g opacity=".002"><path d="M560,600l60,-40" stroke="url(#gMet)" stroke-width="16"/><circle cx="400" cy="700" r="60" fill="url(#gGlow)"/></g>';if(u<0&&p>0)o=`<path d="M${x},${y}l${120*p},${-72*p}" stroke="url(#gMet)" stroke-width="${8+p*10}" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="${18+p*26}" fill="url(#gGlow)"/><circle cx="${x}" cy="${y}" r="${5+p*7}" fill="#fff7dc"/>`;
  if(u>=0&&u<1.4)o=`<ellipse cx="292" cy="764" rx="${60+cl(u/.4)*330}" ry="${40+cl(u/.4)*190}" fill="url(#gGlow)" opacity="${(.95*cl(1-u/.8)).toFixed(3)}"/><g fill="#7fb0d4" opacity="${cl(1.5-u*1.2).toFixed(2)}">`+chips.map(([a,b,r])=>`<circle cx="${(292+a*u*1.3).toFixed(1)}" cy="${(760+b*u*1.6+300*u*u).toFixed(1)}" r="${r}"/>`).join('')+'</g>';
  if(yrs>0&&yrs<1){const a=Math.sin(Math.PI*yrs);o+=`<g fill="none" stroke="#cfe6f5" stroke-width="2.200" stroke-linecap="round" opacity="${(a*.8).toFixed(2)}">`+[[40,742],[250,728],[380,800],[120,818],[470,776]].map(([a,b],i)=>`<path d="M${(a-120+yrs*(260+i*30)).toFixed(1)},${b}q30,-9 60,0t60,0"/>`).join('')+'</g>'}
  const f=t-(GO+2.7);if(f>0)o+=[[404,763],[372,782],[300,752]].map(([x,y],i)=>{const v=cl((f-i*.45)/.5),r=(13+3*Math.sin(Math.min(f,2.6)*5+i))*v;return `<path transform="translate(${x},${y}) scale(${(r/13).toFixed(3)})" d="M0,-13L2.600,-2.600L13,0L2.600,2.600L0,13L-2.600,2.600L-13,0L-2.600,-2.600Z" fill="#ffe0a6"/>`}).join('');
  fx.innerHTML=o;
  return t<1?'':t<YR?'سقط نيزك حديدي على الرمل.':t<GO?'مرّت السنين، وغطّى الرمل جزءًا من الفوهة.':t<GO+2.7?'ثم وصل الرحّالة ورفاقه.':'لم يجدوا مدينة، بل وجدوا قطع حديد.'},
 reset(){[cr,ir,man,tr,glow].forEach(e=>{e.removeAttribute('style');e.removeAttribute('transform')});sand.style.display='none';pals.forEach(p=>p.g.style.display='none');fx.innerHTML=''}});
const seen4=()=>{const a=st.getBoundingClientRect(),b=pg.getBoundingClientRect();return a.top+a.height*.5<b.bottom};
autos.set(4,()=>seen4()?S.start(0):false);pg.addEventListener('scroll',()=>{if(!played.has(4))auto()},{passive:true})}

/* ---- صفحة ١٠: من ٨ صباحًا إلى ٤ عصرًا. طرف الظل يسير على خط واحد كما في أرقام صفحة ١١ ---- */
{const pg=P(10),q=s=>pg.querySelector(s),sh=['.d0','.d1','.d2'].map(c=>q('.a-sh'+c)),sn=q('.a-sn'),ms=q('.a-ms'),mv=q('.a-mv'),lb=[...q('.a-lb').children],man=actor(q('.a-guide'));man.show(false);ms.classList.add('ix');mv.classList.add('ix');
ms.innerHTML='<circle r="52" fill="url(#gGlow)" opacity=".85"/><circle r="26" fill="url(#gSun)"/><circle r="26" fill="none" stroke="#fff3cf" stroke-width="3"/>';mv.innerHTML='<path fill="#5a0f16" opacity=".85"/>';ms.style.display=mv.style.display='none';
const A=4.8,N=7.4,N2=8.8,B=11.4,T=13.2,op=(e,v)=>e.style.opacity=cl(v).toFixed(3);
scene(10,{modes:[['شغّل المشهد',T]],sound:()=>[...steps(.33),[1.6,'sun',262,330,3],[A,'ask'],[A+.2,'sun',330,523,N-A],[N,'star'],[N2,'sun',523,262,B-N2],[B+.2,'pair']],story:{k:1,ask:A,ok:1,opts:['صباحًا','ظهرًا','عصرًا'],slim:[350,424],head:[446,408],man:541,keep:779},
 draw(t,m,S){const h=t<A?8+2*io((t-1.5)/(A-1.8)):t<N?10+2*io((t-A-.2)/(N-A-.2)):t<N2?12:12+4*io((t-N2)/(B-N2)),u=(h-8)/8,v=1-u,F=cl((t-B)/.9);
  act(man,S,t,446,640,1.15,A,T,1);ms.style.display=mv.style.display='';
  const e=Math.abs(2*u-1)**4,X=126*v**3+450*v*v*u+1350*v*u*u+474*u**3+(u<.5?2:-2)*e,Y=506*v**3+1191*v*v*u+1191*v*u*u+506*u**3-8*e;ms.setAttribute('transform',`translate(${X.toFixed(1)},${Y.toFixed(1)})`);
  const a=(12-h)*Math.PI/12,g=Math.tan(a)/Math.tan(Math.PI/3),dx=263*g,dy=82-32*Math.abs(g)**1.5,L=Math.hypot(dx,dy),px=-dy/L,py=dx/L*.6,bx=300,by=664;
  mv.firstChild.setAttribute('d',`M${(bx+px*8).toFixed(1)},${(by+py*8).toFixed(1)}L${(bx+dx+px*14).toFixed(1)},${(by+dy+py*14).toFixed(1)}L${(bx+dx-px*14).toFixed(1)},${(by+dy-py*14).toFixed(1)}L${(bx-px*8).toFixed(1)},${(by-py*8).toFixed(1)}Z`);
  op(mv,1-F);op(ms,1-F);op(sn,F);op(sh[0],h>8.05?.42+.58*F:0);op(sh[1],h>12.02?.42+.58*F:0);op(sh[2],F);op(lb[0],t/.6);op(lb[2],(t-N+.2)/.5);op(lb[1],F);
  if(t<1.6)return '';if(t<A)return 'راقب الظل. ساعات النهار تمر.';if(!S.past)return 'متى يكون الظل أقصر؟';
  if(t<N-.1)return ['فكّر: الشمس منخفضة صباحًا. راقب الظل.','أحسنت! راقب الظل وهو يقصر.','فكّر: الشمس منخفضة عصرًا. راقب الظل.'][S.ans]||'راقب الظل حين ترتفع الشمس.';
  if(t<N2+.2)return 'الظهر: ارتفعت الشمس فقصُر الظل.';if(t<B)return 'انخفضت الشمس، فطال الظل.';
  return S.ans===1?'أقصر ظل كان ظهرًا.':'أقصر ظل كان ظهرًا. أجب ليضيء الدليل.'},
 reset(){man.show(false);ms.style.display=mv.style.display='none';[sn,...sh,...lb].forEach(e=>e.removeAttribute('style'))}})}

/* صفحة ١٢: الارتفاع نفسه واللحظة نفسها. الحجر يسقط بالحركة ذاتها في الحالين، والهواء يؤخر الريشة وحدها */
{const pg=P(12),q=s=>pg.querySelector(s),rock=q('.a-rock'),fea=q('.a-fea'),str=q('.a-str'),puff=q('.puff'),mark=q('.a-mark'),land=q('.a-land'),path=q('.a-path'),gust=q('.gust'),haze=q('.haze'),line=q('.a-line'),dim=q('.a-dim'),old=q('.a-man'),man=actor(q('.a-guide'));man.show(false);
const H=258,DX=-30,T0=1.3,TR=1.7,TF=5.3,A=7.3,UP=1,T=A+UP+4.6,all=[rock,fea,str,puff,mark,path,gust,haze,line,dim,old],op=(e,v)=>e.style.opacity=v;
const drop=(t,m)=>{const u=t-T0,fall=cl(u/TR)**2,hit=u-TR,ry=(-H*(1-fall)).toFixed(2);
  [rock,str].forEach(e=>e.setAttribute('transform',`translate(${DX},${ry})`));land.setAttribute('transform',`translate(${DX},0)`);
  op(line,.85*io(t/.4)*(1-io((u-.2)/.5)));op(path,0);op(dim,m?.4*io(t/.7):0);op(gust,0);op(haze,m?0:.28);
  op(str,u>.35&&hit<.25?.75*io((u-.35)/.4)*(1-io(hit/.25)):0);op(mark,hit>0?.7:0);
  op(puff,!m&&hit>0?.85*io(hit/.15)*(1-.75*io((hit-.5)/2)):0);puff.style.transform=`scale(${(.7+.35*cl(hit/1.2)).toFixed(3)})`;
  let y=fall,x=5,a=20; // الريشة تتمايل يسار نقطة السقوط فقط، فتبقى كاملة داخل أضيق شاشة
  if(!m){const v=cl(u/TF),k=u<=0?0:v<.12?v*v/.24:v-.06;y=Math.min(1,k/.94);x=5-34*(1-Math.cos(v*Math.PI*6));a=20-17*Math.sin(v*Math.PI*6)}
  feather(x,y,a);
  return m?(hit>0?'بلا هواء: وصلا معًا.':t>.3?'بلا هواء: لا شيء يقاوم السقوط.':''):hit>0?(u>=TF?'مع الهواء: وصل الحجر، ثم وصلت الريشة.':'مع الهواء: وصل الحجر أولًا.'):t>.3?'مع الهواء: الهواء يقاوم السقوط.':''};
const feather=(x,y,a)=>fea.setAttribute('transform',`translate(${x.toFixed(2)},${(148-H*(1-y)).toFixed(2)}) rotate(${a.toFixed(2)},420,590) translate(420,590) scale(.85) translate(-420,-590)`);
const withAir=[[T0,'fall',TR],[T0+TR,'thud'],[T0+TR+.9,'sway'],[T0+TR+2.1,'sway'],[T0+TF*.97,'pat']];
scene(12,{sound:S=>S.mode==1?withAir:S.mode==2?[[T0+TR,'pair']]:[...steps(.33,3),...withAir,[A,'ask'],[A+UP+.6+TR,'pair']],modes:[['شغّل المشهد',T],['مع الهواء',8.5],['بلا هواء',6]],story:{k:2,ask:A,ok:2,opts:['الحجر','الريشة','يصلان معًا'],head:[166,344],side:228,under:[166,446],man:348,keep:760},
 draw(t,m,S){if(m>0){man.show(false);op(old,1);return drop(t,m-1)}
  op(old,0);act(man,S,t,166,436,1.02,A,T,2,-1);const z=t-A;
  if(t<=A||!S.past){const c=drop(t,0);return t<A?(t<1.5?'':c):'لو اختفى الهواء، أيهما يصل أولًا؟'}
  if(z<UP){drop(0,1);const k=1-io(z/UP*1.15);[rock,str].forEach(e=>e.setAttribute('transform',`translate(${DX},${(-H*(1-k)).toFixed(2)})`));feather(5,k,20);op(dim,.4*io(z/UP));op(line,.85*(1-k))}
  else{const c=drop(z-UP+.7,1);op(dim,.4);if(z>UP+.6+TR+.1)return S.ans===2?c:c+' أجب ليضيء الدليل.'}
  return ['فكّر: ما الذي أخّر الريشة؟ راقب.','فكّر: لا شيء يدفع الريشة. راقب.','أحسنت! راقب السقوط بلا هواء.'][S.ans]||'راقب السقوط بلا هواء.'},
 reset(){man.show(false);all.forEach(e=>e.removeAttribute('style'));[rock,fea,str,land].forEach(e=>e.removeAttribute('transform'))}})}

/* ---- صفحة ١٤: بيضتان متشابهتان. التسميتان وحبيبات الملح مخفية على الشاشة حتى الجواب، وظاهرة دائمًا في الطباعة ---- */
{const pg=P(14),q=s=>pg.querySelector(s),eggs=[...pg.querySelectorAll('.a-egg')],lab=[...pg.querySelectorAll('.a-lab')],cr=q('.a-cr'),same=q('.a-same'),man=actor(q('.a-guide'));man.show(false);
const A=5.6,T=11.5,op=(e,v)=>e.style.opacity=cl(v).toFixed(3),hide=()=>pg.classList.toggle('q14',!known.has(3));locks[3].push(hide);hide();
scene(14,{modes:[['شغّل المشهد',T]],sound:()=>[...steps(.33),[2.45,'plop'],[2.6,'plop'],[3,'bub'],[4.15,'tink'],[A,'ask'],[A+.4,'glow'],[A+1.5,'glow']],story:{k:3,ask:A,ok:0,opts:['الذي طفت فيه البيضة','الذي غاصت فيه'],head:[300,404],man:640,keep:778},
 draw(t,m,S){act(man,S,t,300,766,1.25,A,T,0);const z=S.past?t-A:0;
  const d=cl((t-1.7)/1.1),y=-150*(1-io(d)),s=t-2.7; // البيضتان تنزلان معًا إلى سطح الماء، ثم تفترقان
  const f=s<=0?0:cl(s/1.5)**1.5,bob=s>0?Math.sin(s*3.2)*15*Math.exp(-s*1.1):0;
  eggs[0].setAttribute('transform',`translate(0,${(y-148*(1-f)).toFixed(1)}) rotate(${(-64*(1-f)).toFixed(1)},0,-42)`);eggs[1].setAttribute('transform',`translate(0,${(y+bob).toFixed(1)})`);
  pg.classList.add('tell');const v=io((z-.3)/1.3);op(same,1-v);op(cr,v);lab.forEach(e=>op(e,(z-1)/.7));
  if(t<1.6)return '';if(t<A)return s>0?'واحدة تغوص، والثانية تطفو.':'راقب البيضتين.';if(!S.past)return 'أي إناء فيه ملح؟';
  if(t<A+3)return S.ans===0?'أحسنت! راقب الملح وهو يظهر.':S.ans===1?'فكّر: الملح يجعل الماء أثقل. راقب الإناءين.':'راقب الملح وهو يظهر.';
  return S.ans===0?'الماء المالح أثقل، فيحمل البيضة.':'طفت البيضة في الماء المالح. أجب ليضيء الدليل.'},
 reset(){man.show(false);pg.classList.remove('tell');eggs.forEach(e=>e.removeAttribute('transform'));[same,cr,...lab].forEach(e=>e.removeAttribute('style'))}})}

/* ---- الكشف: يغطي النص الموجود، والطباعة تتجاهله ---- */
function cover(box,label){const p=box.querySelector('p');box.classList.add('cvr');const b=btn(label,box,()=>{box.classList.add('open');b.remove();p.tabIndex=-1;p.focus({preventScroll:true})},'ix go');b.dataset.noflip=''}
const sols=[...P(18).querySelectorAll('.sol')].map(s=>[...s.querySelectorAll('p')].pop().textContent.replace(/^[^:]*:\s*/,''));
function trap(n,k,opts,ok){const box=P(n).querySelector('.trap');box.classList.add('q');
  const o=panel(box,'ops'),b=el('div','ix ans','',box);b.dataset.noflip='';const head=el('div','hd','',b),r=el('b','','',head);r.tabIndex=-1;
  const flip=v=>{box.classList.toggle('done',v)};const back=btn('السؤال',head,()=>{flip(false);o.firstChild.focus({preventScroll:true})});back.setAttribute('aria-label','العودة إلى السؤال');
  el('p','',sols[k],b);opts.forEach((t,i)=>btn(t,o,()=>{r.textContent=i==ok?'إجابة صحيحة':'ليست هذه الإجابة';flip(true);r.focus({preventScroll:true})}))}
[9,11,13,15].forEach(n=>cover(P(n).querySelector('.rule'),'اكشف الحكم'));P(18).querySelectorAll('.sol').forEach(s=>cover(s,'اكشف الحل'));
trap(9,0,['نعم','لا'],1);trap(11,1,['الشمس ثابتة في السماء','الأرض هي التي تدور'],1);trap(13,2,['المطرقة','الريشة','وصلتا معًا'],2);trap(15,3,['لأن داخلها هواء','لأن البحر عميق'],0);

/* غطاء على الكمبيوتر فقط: ما يكشف جواب القصة المقابلة، ويُرفع بزر أو بعد الإجابة */
const veils=[];function veil(n,k,els,label){const v=panel(els[0].parentNode,'veil');let open=false;els.forEach(e=>e.classList.add('vld'));
  const set=o=>{open=o;v.hidden=o;els.forEach(e=>e.classList.toggle('vld',!o))};btn(label,v,()=>set(true),'go');locks[k].push(set);
  veils.push(()=>{if(open)return;const g=P(n),r=g.getBoundingClientRect(),z=r.height/g.clientHeight;if(!z)return;const a=els[0].getBoundingClientRect(),b=els[els.length-1].getBoundingClientRect();v.style.top=(a.top-r.top)/z+'px';v.style.height=(b.bottom-a.top)/z+'px'})}
veil(11,1,[P(11).querySelector('.ev')],'اكشف الأطوال');veil(15,3,[P(15).querySelector('.fig'),P(15).querySelector('.ev')],'اكشف النتيجة');
addEventListener('resize',()=>veils.forEach(f=>f()));

/* ---- صفحة ٧: قرعة الأدوار، رقم لكل دور ---- */
{const box=P(7).querySelector('.roles'),rows=[...box.children],b=btn('وزّع الأدوار',null,()=>{let k=0;const deal=()=>{const a=[1,2,3,4,5];for(let i=4;i;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}tags.forEach((t,i)=>{t.textContent=ar(a[i]);t.hidden=false});if(moving&&++k<8)return setTimeout(deal,70);b.disabled=false;b.textContent='وزّع من جديد';box.classList.add('dealt');st.textContent=rows.map((r,i)=>r.querySelector('strong').textContent+': '+ar(a[i])).join('، ')};box.classList.remove('dealt');b.disabled=true;deal()},'ix go deal');
b.dataset.noflip='';const hint=el('p','ix hint','ليأخذ كل طالب رقمًا من ١ إلى ٥، ثم وزّع.'),w=panel(box.parentNode,'dl');box.before(w);w.append(hint,b);
const tags=rows.map(r=>{const t=el('span','ix tag7','',r);t.hidden=true;t.setAttribute('aria-hidden','true');return t}),st=el('div','ix vh','',w);st.setAttribute('role','status')}

/* ---- صفحة ٩: المس قطرة. المفرودة والمهوّاة تجفّان في المدة نفسها، قبل المتروكة ---- */
{const fig=P(9).querySelector('.fig'),g=[...fig.querySelectorAll(':scope>g')],w=el('div','ix drops');fig.after(w);w.dataset.noflip='';
const D=[['القطرة المتروكة','جفّت بعدهما',7],['القطرة المفرودة','جفّت قبل المتروكة',2.8],['القطرة المهوّاة','جفّت قبل المتروكة',2.8]];
D.forEach(([name,done,sec],i)=>{const wet=i==0?[...g[0].children]:i==1?[...g[1].querySelectorAll(':scope>path')]:[...g[2].children].slice(0,2),b=btn('',w,()=>{
  if(an){an.forEach(a=>a.cancel());an=null;lb.textContent='';b.setAttribute('aria-label',name);return}
  const mine=an=wet.map(e=>e.animate([{opacity:getComputedStyle(e).opacity},{opacity:0}],{duration:sec*1000,fill:'forwards',easing:'ease-in'}));
  mine[0].onfinish=()=>{if(an==mine){lb.textContent=done;b.setAttribute('aria-label',`${name}: ${done}`)}}},'dz');let an=null;b.setAttribute('aria-label',name);const lb=el('span','','',b)})}

/* ---- صفحة ١٩: لمس الخلايا يحسب درجة الفريق ---- */
{const pg=P(19),inn=pg.querySelector('.in'),rows=[...pg.querySelectorAll('tr')].slice(1),pts=rows.map(()=>0),box=panel(inn,'sc'),n=el('p','','',box);n.setAttribute('role','status');const cl9=btn('مسح',box,()=>{pts.fill(0);sync()});
const cells=rows.map((r,i)=>[...r.querySelectorAll('td')].map((td,j)=>{const b=btn('',td,()=>{pts[i]=pts[i]==3-j?0:3-j;sync()},'ix cell');b.dataset.noflip='';b.setAttribute('aria-label',`${r.querySelector('th').textContent}: ${ar(3-j)}`);return b}));
const sync=()=>{cells.forEach((c,i)=>c.forEach((b,j)=>{const v=pts[i]==3-j;b.setAttribute('aria-pressed',v);b.parentNode.classList.toggle('sel',v)}));const s=pts.reduce((a,b)=>a+b,0);n.innerHTML='';if(s)el('b','',ar(s),n),n.append(' من ١٢');else n.append('المس خلية في كل صف');cl9.hidden=!s};sync()}

/* ---- صفحة ٢٢: اختبر نفسك، ووسام قصّاص أثر ---- */
{const pg=P(22),bk=pg.querySelector('.bk'),b0=panel(bk,'b22');btn('اختبر نفسك',b0,()=>{live&&live.pause();i=0;pts=0;ask();dq.showModal()},'go');
const Q=[[9,'ul.dot li:nth-child(1)',0,'li',0,['الصحن','الكوب','يجفّان معًا'],0],[11,'ul.dot li:nth-child(1)',1,'li',0,['جهة الشرق','جهة الغرب'],1],[13,'ul.dot li:nth-child(1)',2,'li',0,['ليصير أخفّ','ليزيد مقاومة الهواء','ليوقف الجاذبية'],1],[15,'ul.dot li:nth-child(2)',3,'li',1,['في المسبح','في البحر'],1]].map(([p,s,k,l,x,o,ok])=>({q:P(p).querySelector(s).textContent,why:P(18).querySelectorAll('.sol')[k].querySelectorAll(l)[x].textContent,o,ok,k}));
const dq=el('dialog','ix dg','',document.body);dq.id='qz';dq.setAttribute('aria-label','اختبر نفسك');const h=el('header','','',dq);el('h2','','اختبر نفسك',h);btn('إغلاق',h,()=>dq.close());const body=el('div','qb','',dq);dq.onclick=e=>{if(e.target==dq)dq.close()};
const face2=p=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','-52 -96 100 106');s.setAttribute('class','fc2');s.setAttribute('aria-hidden','true');s.innerHTML=guide;s.firstChild.dataset.p=p;return s};
let i=0,pts=0;const ask=()=>{body.innerHTML='';if(i==Q.length)return done();const c=Q[i],cs=cases[c.k];body.style.setProperty('--c',cs.c);el('small','',`السؤال ${ar(i+1)} من ٤`,body);const p=el('p','qq',c.q,body);p.tabIndex=-1;
  const o=el('div','qo','',body),r=el('div','qr','',body);r.setAttribute('role','status');c.o.forEach((t,j)=>btn(t,o,()=>{[...o.children].forEach((b,x)=>{b.disabled=true;b.classList.toggle('yes',x==c.ok);b.classList.toggle('no',x==j&&j!=c.ok)});const g=j==c.ok;if(g){pts++;chime()}r.append(face2(g?'joy':'think'));const d=el('div','','',r);el('b','',g?'إجابة صحيحة':'ليست هذه الإجابة',d);el('p','',c.why,d);btn(i==3?'النتيجة':'التالي',body,()=>{i++;ask()},'go').focus({preventScroll:true})}));if(dq.open)p.focus({preventScroll:true})};
const done=()=>{body.style.removeProperty('--c');const r=el('div','qr','',body);r.append(face2(pts==4?'joy':'point'));const d=el('div','','',r);el('b','',`نتيجتك ${ar(pts)} من ٤`,d);el('p','',got.size==4?'وسام «قصّاص أثر» مفتوح لك في هذه الصفحة.':'أضئ الأدلة الأربعة في قصص القضايا لتفتح وسام «قصّاص أثر».',d);btn('أعد الاختبار',body,()=>{i=0;pts=0;ask()},'go').focus({preventScroll:true})};
/* الوسام: مغلق حتى تكتمل الأدلة الأربعة */
const md=btn('',panel(pg,'mdb'),()=>{if(got.size==4)C.start(0);else ev.click()},'md');md.innerHTML='<svg viewBox="0 0 120 120" aria-hidden="true"><path class="rb" d="M38,84L26,118L44,110L54,119L60,92L66,119L76,110L94,118L82,84Z" fill="#c5342a"/><circle class="rim" cx="60" cy="54" r="48"/><circle class="inr" cx="60" cy="54" r="38"/><g class="fts"><use href="#ft" transform="translate(50,68) scale(.75)"/><use href="#ft" transform="translate(70,46) scale(-.75,.75)"/></g></svg>';const mt=el('span','','',md);
const sm=()=>{const o=got.size==4;md.classList.toggle('open',o);mt.textContent=o?'قصّاص أثر':`${ar(got.size)} من ٤`;md.setAttribute('aria-label',o?'وسام قصّاص أثر، مفتوح':`وسام قصّاص أثر، مغلق: ${ar(got.size)} من ٤ أدلة`)};onlit.push(sm);sm();
const man=actor(pg.querySelector('.a-guide'));man.show(false);const sp=document.createElementNS('http://www.w3.org/2000/svg','g');sp.setAttribute('class','ix');man.host=pg.querySelector('.a-guide');man.host.after(sp);
const bb=panel(pg,'bub b2');el('p','','أضأت الأدلة الأربعة. أنت الآن قصّاص أثر!',bb).setAttribute('role','status');bb.hidden=true;const T=6,off=document.createElement('div');
const bits=Array.from({length:26},(_,i)=>{const a=-Math.PI*(.12+.76*(i*.618%1));return [Math.cos(a)*(120+i*37%150),Math.sin(a)*(230+i*53%170),4+i*7%6,['#ffd27a','#fff1dc','#5ec3d6','#f0894a'][i%4]]});
const C=scene(22,{host:off,sound:()=>[...steps(.27,6,.27),[1.8,'joy'],[2.6,'star'],[3.1,'star']],modes:[['',T]],draw(t){const w=cl(t/1.7),z=t-1.8;man.show(true);man.at(300+(1-w)*230,752-(w<1?Math.abs(Math.sin(w*20))*4:z<3?Math.abs(Math.sin(z*6))*16*cl(3-z):0),1.3);man.pose(w<1?'rest':'joy');
  bb.hidden=z<0;const k=cl(z/.7);md.style.transform=z<0?'':`scale(${(1+.45*Math.sin(Math.PI*k)).toFixed(3)}) rotate(${(-14*Math.sin(Math.PI*2*k)).toFixed(1)}deg)`;md.classList.toggle('glow',z>0);if(t>=T)setTimeout(()=>C.mode==0&&C.stop());
  sp.innerHTML=z>0&&z<3.2?bits.map(([x,y,r,c],i)=>{const u=z-(i%2)*.45;return u<0?'':`<path transform="translate(${(300+x*u).toFixed(1)},${(600+y*u+150*u*u).toFixed(1)}) rotate(${(u*160+i*40).toFixed(0)}) scale(${(r/6).toFixed(2)})" d="M0,-7L1.800,-1.800L7,0L1.800,1.800L0,7L-1.800,1.800L-7,0L-1.800,-1.800Z" fill="${c}" opacity="${cl((2.7-u)*1.2).toFixed(2)}"/>`}).join(''):'';return ''},
 reset(){man.show(false);bb.hidden=true;md.style.transform='';md.classList.remove('glow');sp.innerHTML=''}});
autos.set(22,()=>{if(got.size<4||mem.get('athar-badge')=='1')return false;mem.set('athar-badge','1');chime();C.start(0)})}

/* ---- حركة الدخول: العناصر تظهر بتتابع خلال ثانية ونصف ثم تستقر، مرة لكل صفحة ---- */
const enter=new Map();for(const n of [2,3,4,5,6,7,9,11,13,15,16,17,18,19,20,21,22]){const pg=P(n),L=[...(n==22?pg.querySelector('.bk'):pg.querySelector('.in')).children].flatMap(e=>e.matches('.toc,.why,.plan,.roles')?[...e.children]:[e]).filter(e=>!e.matches('h2,.vh,.veil'));
  enter.set(n,L);const gap=Math.min(90,1000/L.length);L.forEach((e,i)=>e.style.setProperty('--w',(i*gap|0)+'ms'))}
const wipe='.fig,.trio,.st72',clear=n=>{const L=enter.get(n);if(L){enter.delete(n);L.forEach(e=>e.classList.remove('pre','en'))}};
const hush=()=>[...enter.keys()].forEach(clear);if(moving)enter.forEach(L=>L.forEach(e=>e.classList.add('pre')));
function shown(ns){if(ns.includes(22))document.querySelectorAll('.nt2').forEach(e=>e.remove());veils.forEach(f=>f());if(!moving)return hush();for(const n of ns){const L=enter.get(n);if(!L||!L[0].classList.contains('pre'))continue;L.forEach(e=>{e.classList.remove('pre');e.classList.add('en');e.matches(wipe)&&e.classList.add('wp')});setTimeout(()=>{clear(n);L.forEach(e=>e.classList.remove('wp'))},1500)}}
mv.addEventListener('click',()=>{if(!moving)hush()});

/* ---- صفحة ٦: مؤقّت الحصة. يقرأ المراحل ودقائقها من الصفحة، ويستمر عند التقليب ---- */
{const pg=P(6),rows=[...pg.querySelectorAll('.plan>div')],ph=rows.map(r=>({name:r.querySelector('strong').textContent,min:num(r.querySelector('b').firstChild.textContent)}));
const total=ph.reduce((a,p)=>a+p.min,0),fig=pg.querySelector('.fig'),box=panel(pg.querySelector('.in'),'tm');fig.after(box);
const wh=el('p','wh','',box),clk=el('b','clk','',wh),nm=el('span','nm6','',wh),plus=btn('+ دقيقة',box,()=>{s.end?s.end+=6e4:s.left+=6e4;s.used=true;save();sync()}),go=btn('',box,()=>s.end?pause():run(),'go'),nx=btn('المرحلة التالية',box,()=>next(false)),re=btn('',box,()=>{s={i:0,left:ph[0].min*6e4,end:0,used:false};save();sync()},'sq');face(re,'again','المؤقّت من جديد');
const pin=document.createElementNS('http://www.w3.org/2000/svg','path');pin.setAttribute('class','ix');pin.setAttribute('d','M0,10V54M-6,8H6L0,17Z');fig.append(pin);
const strip=el('button','ix strip6');strip.type='button';strip.hidden=true;document.getElementById('stage').after(strip);strip.onclick=()=>document.dispatchEvent(new CustomEvent('athar:go',{detail:6}));
const toast=el('div','ix toast','',document.body);toast.hidden=true;const live6=el('div','ix vh','',document.body);live6.setAttribute('role','status');
const tt=el('p','','',toast);btn('حسنًا',toast,()=>toast.hidden=true);let th=0;
let s={i:0,left:ph[0].min*6e4,end:0,used:false},lock=null;
try{const o=JSON.parse(sessionStorage.getItem('athar-timer'));if(o&&ph[o.i])s=o}catch{}
const save=()=>{try{sessionStorage.setItem('athar-timer',JSON.stringify(s))}catch{}};
const mins=m=>m>10?`${ar(m)} دقيقة`:`${ar(m)} دقائق`,fmt=ms=>{const x=Math.max(0,Math.ceil(ms/1000));return ar(String(x/60|0).padStart(2,0)+':'+String(x%60).padStart(2,0))};
const left=()=>s.end?s.end-Date.now():s.left;
const wake=async v=>{try{if(v&&!lock&&navigator.wakeLock){lock=await navigator.wakeLock.request('screen');lock.onrelease=()=>lock=null}else if(!v&&lock)lock.release()}catch{}};
function alertUser(m){tt.textContent=live6.textContent=m;toast.hidden=false;clearTimeout(th);th=setTimeout(()=>toast.hidden=true,12000);chime();try{navigator.vibrate&&navigator.vibrate([250,120,250])}catch{}}
function run(){s.end=Date.now()+s.left;s.used=true;audio();wake(1);save();sync()}
function pause(){s.left=Math.max(0,left());s.end=0;wake(0);save();sync()}
function next(auto,at=Date.now()){const was=ph[s.i].name;
  if(s.i==ph.length-1){s={i:0,left:ph[0].min*6e4,end:0,used:false};wake(0);alertUser(`انتهت مرحلة «${was}»، وانتهى وقت الحصة.`)}
  else{s.i++;s.left=ph[s.i].min*6e4;if(s.end)s.end=at+s.left;s.used=true;if(auto)alertUser(`انتهت مرحلة «${was}». الآن «${ph[s.i].name}»: ${mins(ph[s.i].min)}.`)}
  save();sync()}
function sync(){while(s.end&&left()<=0)next(true,s.end);
  const L=left(),done=ph.slice(0,s.i).reduce((a,p)=>a+p.min,0)*6e4+Math.max(0,ph[s.i].min*6e4-L),t=fmt(L),run=!!s.end;
  if(clk.textContent!=t)clk.textContent=t;nm.textContent=ph[s.i].name;go.textContent=run?'إيقاف':s.used?'متابعة':'ابدأ';
  nx.disabled=s.i==ph.length-1;re.hidden=!s.used;box.classList.toggle('run',run);rows.forEach((r,i)=>r.classList.toggle('now',s.used&&i==s.i));
  pin.style.display=s.used?'':'none';pin.setAttribute('transform',`translate(${(508-508*done/(total*6e4)).toFixed(1)},0)`);
  strip.hidden=!s.used||seen.includes(6);const x=`${ph[s.i].name}  ${t}${run?'':' (متوقف)'}`;if(!strip.hidden&&strip.textContent!=x)strip.textContent=x}
setInterval(()=>s.end&&sync(),250);document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(s.end)wake(1);sync()}});
document.addEventListener('athar:show',e=>{seen=e.detail;sync()});if(s.end)wake(1);sync()}

document.addEventListener('athar:turn',()=>{held=live&&live.on?live:null;live&&live.pause()});
document.addEventListener('athar:show',e=>{seen=e.detail;if(live&&!seen.includes(live.n))live.stop();shown(seen);if(held&&held==live)held.resume();held=null;live&&live.place&&live.place();auto()});
addEventListener('beforeprint',()=>{live&&live.stop();preps.forEach(S=>S.unprep())});
[...got].forEach(k=>know(k));if(moving)preps.forEach(S=>S.prep());
document.dispatchEvent(new CustomEvent('athar:ready'));
}
