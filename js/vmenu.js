// শর্ট ও বড় ভিডিওর মেনু, সেভ, আর "আরও দেখুন"
import {db,esc,user} from './core.js';
document.head.insertAdjacentHTML('beforeend',`<style>.thumb>span{display:none!important}.more-t{white-space:pre-wrap;overflow-wrap:anywhere}.more-t button{display:inline;width:auto;min-height:0;margin:0;padding:0 4px;background:none;border:0;box-shadow:none;color:inherit;font-weight:700}
.vsheet{position:fixed;left:0;right:0;bottom:0;z-index:60;max-width:600px;margin:auto;max-height:70vh;overflow-y:auto;background:var(--card);color:var(--ink);border-radius:16px 16px 0 0;box-shadow:0 -4px 20px #0008;padding:8px 8px calc(8px + env(safe-area-inset-bottom));text-shadow:none;text-align:left}
body .vsheet button,body .vsheet a{display:block;width:100%;margin:0;padding:13px;background:none;border:0;box-shadow:none;color:var(--ink);text-align:left;text-decoration:none}</style>`);
export function more(text,n=60){
  const e=document.createElement('span');e.className='more-t';text=text||'';
  if(text.length<=n){e.textContent=text;return e}
  let open=false;const draw=()=>{e.textContent=open?text:text.slice(0,n)+'… ';const b=document.createElement('button');b.type='button';b.textContent=open?' কম দেখুন':'আরও দেখুন';
    b.onclick=ev=>{ev.stopPropagation();open=!open;draw()};e.append(b)};
  draw();return e}
// সেভ: আবার চাপলে সেভ তুলে নেয়
export async function savePost(v,b){
  const u=await user();if(!u)return alert('সেভ করতে প্রোফাইল থেকে লগইন করুন।');
  const {data,error}=await db.from('saved').select('post_id').eq('post_id',v.post).eq('user_id',u.id);if(error)return alert('সেভ হয়নি।');
  const on=data.length>0,r=on?await db.from('saved').delete().eq('post_id',v.post).eq('user_id',u.id):await db.from('saved').insert({post_id:v.post});
  if(r.error)return alert('সেভ হয়নি।');
  if(b){b.querySelector('b').textContent=on?'সেভ':'সেভ হয়েছে';b.setAttribute('aria-pressed',!on)}else alert(on?'সেভ থেকে সরানো হলো।':'✓ সেভ হয়েছে।')}
// Cloudinary-র Cloud name বসালে কোয়ালিটি চালু হবে
const CLOUD='';
let choice='auto';try{choice=localStorage.getItem('sb-q')||'auto'}catch{}
const autoQ=()=>{const d=navigator.connection?.downlink||3;return d>=5?1080:d>=2.5?720:d>=1.2?480:360};
function setQ(vid){
  if(!CLOUD)return;
  const src=vid.dataset.src||=vid.getAttribute('src').split('#')[0],h=choice==='auto'?autoQ():+choice;
  const url=`https://res.cloudinary.com/${CLOUD}/video/fetch/c_scale,${vid.videoHeight>vid.videoWidth?'w':'h'}_${h},q_auto,f_mp4/${encodeURIComponent(src)}`;
  if(vid.getAttribute('src')===url)return;
  const t=vid.currentTime,play=!vid.paused;vid.src=url;
  vid.onerror=()=>{vid.onerror=null;vid.dataset.bad=1;vid.src=src;if(play)vid.play().catch(()=>{})};
  vid.addEventListener('loadedmetadata',()=>{vid.currentTime=t;if(play)vid.play().catch(()=>{})},{once:true});
}
const PLAYER='#sv section video,.watch .player>video';
addEventListener('loadedmetadata',e=>{const x=e.target;if(x.matches?.(PLAYER)&&!x.dataset.src&&!x.dataset.bad)setQ(x)},true);
// চেপে ধরলে: ডানে ২ গুণ সামনে, বামে ২ গুণ পিছনে
let timer,back,held,start,done=false;
const release=()=>{clearTimeout(timer);clearInterval(back);if(!held)return;held.v.playbackRate=held.rate;held.tag.remove();if(held.play)held.v.play().catch(()=>{});held=null;done=true;setTimeout(()=>done=false,400)};
addEventListener('pointerdown',e=>{const v=e.target;if(!v.matches?.(PLAYER))return;release();start=[e.clientX,e.clientY];
  const r=v.getBoundingClientRect();if(v.controls&&e.clientY>r.bottom-60)return;
  timer=setTimeout(()=>{const right=e.clientX>r.left+r.width/2,tag=document.createElement('div');
    tag.textContent=right?'২x ▶▶':'◀◀ ২x';tag.style.cssText='position:fixed;top:18%;left:50%;transform:translateX(-50%);z-index:70;background:#000b;color:#fff;padding:6px 14px;border-radius:99px';
    (document.querySelector('.watch,#sv')||document.body).append(tag);held={v,tag,rate:v.playbackRate,play:!v.paused||!right};
    if(right){v.playbackRate=2;v.play().catch(()=>{})}else{v.pause();back=setInterval(()=>v.currentTime=Math.max(0,v.currentTime-.4),200)}},450)},true);
addEventListener('pointermove',e=>{if(!held&&start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])>12)clearTimeout(timer)},true);
for(const n of ['pointerup','pointercancel'])addEventListener(n,e=>{const was=held;release();if(was)e.stopPropagation()},true);
addEventListener('click',e=>{if(done&&e.target.matches?.(PLAYER)){e.preventDefault();e.stopPropagation()}},true);
addEventListener('contextmenu',e=>{if(e.target.matches?.(PLAYER))e.preventDefault()},true);
document.head.insertAdjacentHTML('beforeend','<style>#sv video,.watch .player>video{-webkit-touch-callout:none;user-select:none}</style>');
export function videoMenu(v,vid){
  document.querySelector('.vsheet')?.remove();
  const s=document.createElement('div');s.className='vsheet';(document.querySelector('.watch,#sv')||document.body).append(s);
  const item=(t,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=e=>{e.stopPropagation();fn()};s.append(b)};
  const page=(title,text)=>{s.innerHTML='';const p=document.createElement('p');p.className='more-t';p.textContent=text;s.append(title,p);item('✕ বন্ধ করুন',()=>s.remove())};
  s.onclick=e=>e.stopPropagation();
  item('☰ বিবরণ',()=>page('বিবরণ',[v.body,v.extra?.desc].filter(Boolean).join('\n\n')||'কোনো বিবরণ নেই।'));
  item(vid.paused?'▶ চালু করুন':'⏸ বন্ধ রাখুন',()=>{vid.paused?vid.play():vid.pause();s.remove()});
  item('CC ক্যাপশন',()=>page('ক্যাপশন','এই ভিডিওতে ক্যাপশন নেই।'));
  item(`⚙ কোয়ালিটি: ${!CLOUD||vid.dataset.bad?'আসল':choice==='auto'?`অটো (${autoQ()}p)`:choice+'p'}`,()=>{
    if(!CLOUD||vid.dataset.bad)return page('কোয়ালিটি','এখন আসল মানে চলছে। অন্য মান এখনো চালু হয়নি।');
    s.innerHTML='';['auto',1080,720,480,360].forEach(q=>item((String(q)===choice?'✓ ':'')+(q==='auto'?'অটো':q+'p'),()=>{choice=String(q);try{localStorage.setItem('sb-q',choice)}catch{}setQ(vid);s.remove()}))});
  item(`⏱ স্পিড: ${vid.playbackRate}x`,()=>{const r=[0.5,0.75,1,1.25,1.5,2];vid.playbackRate=r[(r.indexOf(vid.playbackRate)+1)%r.length];videoMenu(v,vid)});
  item('🔖 সেভ',()=>{s.remove();savePost(v)});
  s.insertAdjacentHTML('beforeend',`<a href="${esc(v.images[0])}?download">⬇ ডাউনলোড</a>`);
  item('🚩 রিপোর্ট',async()=>{s.remove();if(!await user())return alert('রিপোর্ট করতে লগইন করুন।');
    const reason=(prompt('কেন রিপোর্ট করছেন?')||'').trim();if(reason.length<3)return;
    const {error}=await db.from('reports').insert({post_id:v.post,reason:reason.slice(0,500)});alert(!error||error.code==='23505'?'✓ রিপোর্ট জমা আছে':'পাঠানো যায়নি।')});
  item('✕ বন্ধ করুন',()=>s.remove());
}
