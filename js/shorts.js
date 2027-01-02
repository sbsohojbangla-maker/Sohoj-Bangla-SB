// শর্ট ভিডিও: লম্বালম্বি ভিডিও নিজে থেকে শর্টে যায় (ডাটাবেস বদলাতে হয় না)
import {db,esc,bn,user,ago,aiTag} from './core.js';
import {openWatch} from './watch.js';
import {more,savePost,videoMenu} from './vmenu.js';
import {useSound} from './usesound.js';
import {openComments} from './comments.js';
document.head.insertAdjacentHTML('beforeend','<style>.is-short{display:none!important}.sgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px}body .sgrid button{aspect-ratio:9/16;padding:0;margin:0;background:#000;overflow:hidden}.sgrid video,.sgrid img{width:100%;height:100%;object-fit:cover;margin:0}#sv{position:fixed;inset:0;z-index:15;background:#000;color:#fff}#sv .list{height:100%;overflow-y:auto;scroll-snap-type:y mandatory}#sv section{height:100%;scroll-snap-align:start;position:relative}#sv video{width:100%;height:100%;object-fit:contain}#sv .bar{position:absolute;top:env(safe-area-inset-top);left:0;right:0;z-index:2;display:flex;gap:8px;padding:8px;justify-content:space-between}body #sv .bar button{width:46px;margin:0;background:#0008;color:#fff}#sv input{margin:0}#sv .side{position:absolute;right:8px;bottom:90px;display:grid;gap:10px}body #sv .side button{width:58px;margin:0;padding:4px;background:#0008;color:#fff;font-size:22px}#sv .side b{display:block;font-size:11px}body #sv [aria-pressed=true]{background:#c8102e}#sv .who{position:absolute;left:12px;right:80px;bottom:24px;text-shadow:0 1px 4px #000}#sv .who a{color:#fff;font-weight:700;display:block}.talkbox{position:absolute;left:0;right:0;bottom:0;z-index:3;max-height:60%;overflow-y:auto;padding:10px;background:var(--card);color:var(--ink);text-shadow:none;border-radius:14px 14px 0 0}.fb .talkbox{position:static;max-height:260px}.fb>.row{padding:10px 0 6px}.fbar{display:flex;gap:6px}body .fbar button{margin:6px 0;background:var(--card);color:var(--ink);border:1px solid var(--line);box-shadow:none}body .fbar [aria-pressed=true]{color:var(--green)}.fb{border-bottom:6px solid var(--line);padding-bottom:6px}</style>');
const memo=new Map();
export const isShort=v=>{if(v.media_type!=='video')return Promise.resolve(false);const src=v.images[0];
  if(!memo.has(src))memo.set(src,new Promise(done=>{const x=document.createElement('video');x.preload='metadata';x.muted=true;
    x.onloadedmetadata=()=>done(x.videoHeight>x.videoWidth);x.onerror=()=>done(false);setTimeout(()=>done(false),8000);x.src=src}));
  return memo.get(src)};
// লাইক, কমেন্ট, শেয়ার
const need=async()=>{const u=await user();if(!u)alert('এটি করতে প্রোফাইল থেকে লগইন করুন।');return u};
export async function like(v,b){const u=await need();if(!u||b.disabled)return;b.disabled=true;
  const {data,error:e}=await db.from('likes').select('post_id').eq('post_id',v.post).eq('user_id',u.id);
  if(!e){const on=data.length>0,{error}=on?await db.from('likes').delete().eq('post_id',v.post).eq('user_id',u.id):await db.from('likes').insert({post_id:v.post});
    if(!error){v.likes=Math.max(0,+(v.likes||0)+(on?-1:1));b.querySelector('b').textContent=bn(v.likes);b.setAttribute('aria-pressed',!on)}}
  b.disabled=false}
export async function share(v){const url=location.origin+location.pathname+'#user/'+v.user_id+'/'+v.post;
  try{if(navigator.share)await navigator.share({title:v.body||'Sheba Tube',url});else{await navigator.clipboard.writeText(url);alert('লিংক কপি হয়েছে।')}}catch{}}
export const talk=(v,host)=>openComments(v,host.querySelector('[data-a=talk]'));
let sound=true;
function play(all,n){
  const p=document.createElement('div');p.id='sv';
  p.innerHTML='<div class="bar"><button type="button" data-a="back" aria-label="ফিরে যান">←</button><input type="search" placeholder="নাম, ক্যাটাগরি বা টাইটেল লিখুন" hidden><button type="button" data-a="find" aria-label="সার্চ">🔍</button><button type="button" data-a="menu" aria-label="আরও অপশন">⋮</button></div><div class="list"></div>';
  const box=p.querySelector('.list'),q=p.querySelector('input');let list=all;
  const seen=new IntersectionObserver(a=>a.forEach(e=>{const x=e.target;if(!e.isIntersecting)return x.pause();x.muted=!sound;x.play().catch(()=>{x.muted=true;x.play().catch(()=>{})})}),{threshold:.6});
  const draw=()=>{seen.disconnect();box.innerHTML=list.map((v,i)=>`<section data-i="${i}"><video src="${esc(v.images[0])}" poster="${esc(v.extra?.thumb||'')}" loop playsinline preload="none"></video>
    <div class="side"><button data-a="like">👍<b>${bn(v.likes||0)}</b></button><button data-a="talk">💬<b>${bn(v.comments||0)}</b></button><button data-a="share">↗<b>শেয়ার</b></button><button data-a="save">🔖<b>সেভ</b></button><button data-a="sound">${sound?'🔊':'🔇'}<b>সাউন্ড</b></button><button data-a="use">🎵<b>ব্যবহার</b></button></div>
    <div class="who"><a href="#user/${v.user_id}" style="display:flex;align-items:center;gap:8px">${v.who?.avatar_url?`<img alt="" src="${esc(v.who.avatar_url)}" style="width:36px;height:36px;border-radius:50%;object-fit:cover;margin:0">`:'👤'} @${esc(v.who?.name||'ব্যবহারকারী')}${aiTag(v)}</a><span data-t></span><small> · ${ago(v.created_at)}</small></div></section>`).join('')||'<p>কিছু পাওয়া যায়নি।</p>';box.querySelectorAll('[data-t]').forEach((t,i)=>t.append(more(list[i].body)));box.querySelectorAll('video').forEach(x=>{x.onloadedmetadata=()=>{if(x.videoHeight>x.videoWidth)x.style.objectFit='cover'};seen.observe(x)})};
  const close=()=>{seen.disconnect();p.remove();removeEventListener('hashchange',close)};
  q.oninput=()=>{const t=q.value.trim().normalize().toLowerCase();list=all.filter(v=>[v.body,v.category,v.who?.name].join(' ').normalize().toLowerCase().includes(t));draw()};
  p.onclick=e=>{const b=e.target.closest('[data-a]'),sec=e.target.closest('section'),v=sec&&list[sec.dataset.i],a=b?.dataset.a;
    if(a==='back')close();else if(a==='menu'){const c=box.children[Math.round(box.scrollTop/box.clientHeight)];if(c&&list[c.dataset.i])videoMenu(list[c.dataset.i],c.querySelector('video'))}else if(a==='save')savePost(v,b);else if(a==='find'){q.hidden=!q.hidden;q.focus()}else if(a==='like')like(v,b);else if(a==='talk')talk(v,sec);else if(a==='share')share(v);else if(a==='use')useSound(v);
    else if(a==='sound'){sound=!sound;box.querySelectorAll('video').forEach(x=>x.muted=!sound);box.querySelectorAll('[data-a=sound]').forEach(x=>x.firstChild.textContent=sound?'🔊':'🔇')}
    else if(e.target.tagName==='VIDEO')e.target.paused?e.target.play():e.target.pause()};
  addEventListener('hashchange',close);document.body.append(p);draw();
  user().then(async u=>{if(!u)return;const {data}=await db.from('saved').select('post_id').eq('user_id',u.id);const ids=new Set((data||[]).map(x=>x.post_id));box.querySelectorAll('section').forEach(c=>{if(!ids.has(list[c.dataset.i]?.post))return;const s=c.querySelector('[data-a=save]');s.setAttribute('aria-pressed',true);s.querySelector('b').textContent='সেভ হয়েছে'})});box.children[n]?.scrollIntoView();
}
const grid=list=>{const g=document.createElement('div');g.className='sgrid';
  g.innerHTML=list.map((v,i)=>`<button data-i="${i}" aria-label="শর্ট ভিডিও চালান">${v.extra?.thumb?`<img alt="" src="${esc(v.extra.thumb)}">`:`<video muted playsinline preload="metadata" src="${esc(v.images[0])}#t=0.5"></video>`}</button>`).join('');
  g.onclick=e=>{const b=e.target.closest('button');if(b)play(list,+b.dataset.i)};return g};
// বড় তালিকা থেকে শর্ট সরিয়ে ওপরে দুই ঘরে দেখায়
export async function mountShorts(box,videos,before=box){
  const flags=await Promise.all(videos.map(isShort)),list=videos.filter((_,i)=>flags[i]);
  if(!list.length||!box.isConnected)return;
  box.querySelectorAll(':scope>article').forEach((a,i)=>a.classList.toggle('is-short',flags[i]));
  const s=document.createElement('section');s.innerHTML='<h2>শর্ট ভিডিও</h2>';s.append(grid(list));before.before(s);return s;
}
// প্রোফাইল: পোস্ট | বড় ভিডিও | শর্ট
export async function mountTabs(box,videos){
  const flags=await Promise.all(videos.map(isShort));if(!box.isConnected)return;
  const kinds=videos.map((v,i)=>v.media_type!=='video'?'post':flags[i]?'short':'long'),bar=document.createElement('div');bar.className='row';
  bar.innerHTML=[['post','পোস্ট'],['long','বড় ভিডিও'],['short','শর্ট']].map(([k,t])=>`<button type="button" data-k="${k}">${t}</button>`).join('');
  const show=k=>{box.querySelectorAll(':scope>article').forEach((a,i)=>a.hidden=kinds[i]!==k);bar.querySelectorAll('button').forEach(b=>{b.style.opacity=b.dataset.k===k?1:.5;b.setAttribute('aria-pressed',b.dataset.k===k)})};
  bar.onclick=e=>{const b=e.target.closest('button');if(b)show(b.dataset.k)};box.before(bar);show('post');
}
// হোম: Facebook-এর মতো — ওপরে নাম ও লেখা, তারপর ছবি/ভিডিও, নিচে লাইক কমেন্ট শেয়ার
export function fbStyle(box,videos){
  box.querySelectorAll(':scope>article').forEach((a,i)=>{const v=videos[i],row=a.querySelector('.row');a.classList.add('fb');if(row)a.prepend(row);
    const bar=document.createElement('div');bar.className='fbar';
    bar.innerHTML=`<button type="button" data-a="like">👍 <b>${bn(v.likes||0)}</b></button><button type="button" data-a="talk">💬 ${bn(v.comments||0)}</button><button type="button" data-a="share">↗ শেয়ার</button>`;
    bar.onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.a;k==='like'?like(v,b):k==='talk'?talk(v,a):share(v)};
    const t=a.querySelector('.thumb');t.after(bar);if(v.media_type==='video')auto(t,v,videos)});
}
// হোমে ভিডিও নিজে চলে; দুই টেপে ১০% আগে-পিছে; এক টেপে ভিডিও পর্দা
// একবারে একটি ভিডিও: পর্দায় যেটি সবচেয়ে বেশি দেখা যাচ্ছে সেটি শুরু থেকে চলবে
const vids=new Set();let active=null,waiting=false;
function pickVideo(){waiting=false;let best=null,most=.45;
  if(!localStorage.getItem('sb-noauto')&&!document.querySelector('.watch,#sv'))for(const x of vids){if(!x.isConnected)continue;
    const r=x.getBoundingClientRect(),part=r.height?(Math.min(r.bottom,innerHeight-60)-Math.max(r.top,0))/r.height:0;if(part>most){most=part;best=x}}
  if(best===active&&!best?.paused)return;active?.pause();active=best;if(!best)return;
  try{best.currentTime=0}catch{}best.muted=true;best.play().catch(()=>{active=null})}
const later=()=>{if(!waiting){waiting=true;setTimeout(pickVideo,150)}};
addEventListener('scroll',later,{passive:true});
function auto(t,v,all){
  const x=document.createElement('video');x.muted=x.loop=x.playsInline=true;x.preload='metadata';x.defaultMuted=true;x.setAttribute('muted','');x.setAttribute('playsinline','');x.poster=v.extra?.thumb||'';x.src=v.images[0]+'#t=0.1';
  x.style.cssText='display:block;width:100%;height:auto;max-height:70vh;aspect-ratio:16/9;object-fit:contain';
  x.onloadedmetadata=()=>x.style.aspectRatio=x.videoWidth+'/'+x.videoHeight;
  t.replaceChildren(x);x.onloadeddata=later;x.onerror=()=>t.insertAdjacentHTML('beforeend','<span>ভিডিওটি লোড হয়নি</span>');t.style.touchAction='manipulation';vids.add(x);later();
  let timer,last=0;
  t.onclick=e=>{const now=Date.now(),r=t.getBoundingClientRect(),dir=e.clientX-r.left<r.width/2?-1:1;
    if(now-last<300){clearTimeout(timer);if(x.duration){x.currentTime=Math.min(x.duration-.1,Math.max(0,x.currentTime+dir*x.duration*.1));x.play().catch(()=>{})}}
    else timer=setTimeout(()=>{if(!t.isConnected)return;x.pause();openWatch(v,all)},300);
    last=now};
}
