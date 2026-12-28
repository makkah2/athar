{
// المختبر ١: البيضة والملح. حجم البيضة ٥٥٫٥ مل ووزنها ٦٠ جم
const $=i=>document.getElementById(i),ar=n=>String(n).replace('.','٫').replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
let s=0,g=null;const MAX=8,gs=[...document.querySelectorAll('#gs button')];
function egg(){
  $('sn').textContent=ar(s);$('ww').textContent=ar((55.5*(1+.0163*s)).toFixed(1))+' جم';
  const y=s<5?258:s==5?176:88,a=s<5?80:s==5?40:12;$('egg').style.transform=`translate(236px,${y}px) rotate(${a}deg)`;
  $('wt').style.fill=`hsl(${193-s},${59-s}%,${72-s*2.6}%)`;
  $('grains').innerHTML=Array.from({length:s*7},(_,i)=>`<rect x="${148+(i*67)%172}" y="${100+(i*41)%190}" width="4" height="4" fill="#fff" opacity=".75"/>`).join('');
  gs.forEach(b=>{b.setAttribute('aria-pressed',+b.dataset.g===g);b.disabled=s>0});
  $('salt').disabled=g===null||s>=MAX;
  $('say').textContent=g===null?'اختر توقعك، ثم أضف الملح ملعقة ملعقة وراقب البيضة.':s==0?'البيضة في القاع لأنها أثقل من ماء بحجمها. أضف الملح.':s<5?'ما زالت في القاع. لاحظ: وزن الماء يزيد، ووزن البيضة ثابت.':s==5?'توقفت في الوسط! صار الماء بوزن البيضة تمامًا.':s==6?(g==6?'طفت، وتوقعك صحيح! صار الماء أثقل منها فحملها.':'طفت عند الملعقة ٦! '+(g?'توقعت '+ar(g)+'. ':'توقعت أنها لن تطفو. ')+'صار الماء أثقل منها فحملها.'):'الملح الزائد لا يغيّر النتيجة: البيضة طافية.';
}
gs.forEach(b=>b.onclick=()=>{g=+b.dataset.g;egg()});
$('salt').onclick=()=>{s++;egg()};$('rst').onclick=()=>{s=0;g=null;egg()};egg();
// المختبر ٢: الشمس والظل. مكة، خط عرض ٢١٫٤، يوم الاعتدال
const L=21.4*Math.PI/180,seen=new Set(),done=[0,0,0],hr=$('hr');
function sun(user){
  const h=+hr.value,H=(h-12)*Math.PI/12,x=Math.tan(H)/Math.cos(L),z=Math.tan(L),len=Math.round(Math.hypot(x,z)*100);
  const alt=Math.asin(Math.cos(L)*Math.cos(H));
  $('sun').setAttribute('cx',254+Math.sin(H)/Math.sin(Math.PI/3)*205);$('sun').setAttribute('cy',250-alt/1.2*200);
  const tx=254-x*122,ty=262+z*122,d=Math.hypot(tx-254,ty-262),nx=-(ty-262)/d*6,ny=(tx-254)/d*6;
  $('shd').setAttribute('points',[[254+nx,262+ny],[tx+nx,ty+ny],[tx-nx,ty-ny],[254-nx,262-ny]].map(p=>p.map(v=>v.toFixed(1)).join()).join(' '));
  const H12=Math.floor(h)>12?Math.floor(h)-12:Math.floor(h);
  $('ht').textContent=ar(H12)+(h%1?':٣٠':'')+(h<12?' صباحًا':h<15?' ظهرًا':' عصرًا');$('hl').textContent=ar(len)+' سم';
  if(user){seen.add(h);if(h==12)done[0]=1;if(h==8||h==16)done[1]=1;if(h!=12&&seen.has(24-h))done[2]=1;
    [...$('tk').children].forEach((l,i)=>l.classList.toggle('ok',!!done[i]));
    $('hs').textContent=done.every(Boolean)?'أنهيت المهمات! الشمس المنخفضة ظلها طويل، والمرتفعة ظلها قصير.':h==12?'الشمس في أعلى مكان، والظل في أقصر حالاته.':h<12?'الشمس جهة الشرق، والظل يتجه إلى الغرب.':'الشمس جهة الغرب، والظل يتجه إلى الشرق.'}
}
hr.addEventListener('input',()=>sun(true));sun(false);
}
{
// طبقة العرض فقط: لون السماء والهالة وذرّات الملح ونسخ الأمر. لا تمسّ الحساب
// السماء زرقاء صافية حتى الظهر، ثم تدفأ من الأفق عند العصر
const DAY=['#1f86d1','#5cb2e8','#a6d8f5','#e3f4fd'],NOON=['#2a8bd0','#74bcea','#cfe9f8','#fff3de'],ASR=['#3f97d3','#a9d6ee','#ffe9cb','#ffb068'];
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-t)+parseInt(b.substr(i,2),16)*t).toString(16).padStart(2,'0')).join('');
const $=i=>document.getElementById(i),stops=[...document.querySelectorAll('#lsk stop')],hr=$('hr'),paint=()=>{const h=+hr.value;$('halo').setAttribute('cx',$('sun').getAttribute('cx'));$('halo').setAttribute('cy',$('sun').getAttribute('cy'));const [a,b,t]=h<=12?[DAY,DAY,0]:h<=14?[DAY,NOON,(h-12)/2]:[NOON,ASR,(h-14)/2];stops.forEach((s,i)=>s.setAttribute('stop-color',mix(a[i],b[i],t)))};
hr.addEventListener('input',paint);paint();
const sky=$('sky');let on=false;const pick=e=>{const r=sky.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*508,q=Math.max(-1,Math.min(1,(x-254)/205))*Math.sin(Math.PI/3),v=Math.round((12+Math.asin(q)*12/Math.PI)*2)/2;if(v!=+hr.value){hr.value=v;hr.dispatchEvent(new Event('input'))}};
sky.addEventListener('pointerdown',e=>{on=true;sky.setPointerCapture(e.pointerId);pick(e)});sky.addEventListener('pointermove',e=>on&&pick(e));['pointerup','pointercancel'].forEach(t=>sky.addEventListener(t,()=>on=false));
$('salt').addEventListener('click',()=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;$('fallS').innerHTML=Array.from({length:16},(_,i)=>`<rect x="${190+(i*37)%92}" y="${50+(i*13)%30}" width="5" height="5" style="animation-delay:${(i%6)*.05}s"/>`).join('')});
$('cp').onclick=async()=>{try{await navigator.clipboard.writeText($('pr').textContent);$('cp').textContent='نُسخ'}catch{const r=document.createRange();r.selectNodeContents($('pr'));getSelection().removeAllRanges();getSelection().addRange(r);$('cp').textContent='حُدّد النص، انسخه يدويًا'}};
}
