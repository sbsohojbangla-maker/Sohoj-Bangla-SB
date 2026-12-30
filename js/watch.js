import {db,esc,bn,user,km} from './core.js';
import {track} from './track.js';
import {player} from './player.js';
export const avatar=v=>`<a class="face" href="#user/${v.user_id}" aria-label="প্রোফাইল">${v.who.avatar_url?`<img alt="" src="${esc(v.who.avatar_url)}">`:esc([...(v.who.name||'?')][0])}</a>`;
let box;
const close=()=>{box?.remove();box=null;document.body.style.overflow=''};
addEventListener('popstate',close);addEventListener('hashchange',close);
const isVideo=v=>v.media_type==='video';
const map=v=>v.lat&&v.lng?`${+v.lat},${+v.lng}`:encodeURIComponent((v.area||'').replace('(ডেমো)',''));
// একটি পোস্টের নাম, প্রোফাইল ও বাটন
const info=v=>`<div class="info"><b>${esc(v.body||(isVideo(v)?'ভিডিও':'পোস্ট'))}</b><br><small>${isVideo(v)?bn(v.views||0)+' ভিউ · ':''}${esc([v.category,v.area].filter(Boolean).join(' · '))}${isFinite(v.d)?' · '+bn(v.d)+' কিমি':''}</small>
<div class="row">${avatar(v)}<span class="grow">${esc(v.who.name||'ব্যবহারকারী')}</span><button data-a="follow">+ ফলো</button></div>
<div class="acts"><button data-a="like">👍 ${bn(v.likes||0)}</button><button data-a="talk">💬 ${bn(v.comments||0)}</button><button data-a="share">↗ শেয়ার</button><button data-a="save">🔖 সেভ</button>${v.phone?`<a href="tel:${esc(v.phone)}">📞 কল</a>`:''}${v.lat||v.area?`<a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${map(v)}">📍 রাস্তা</a>`:''}</div><p role="status"></p><div class="talk" hidden></div></div>`;
function wire(el,v,u,mine){
  const $=s=>el.querySelector(s),m=$('[role=status]'),btn=a=>$(`[data-a=${a}]`),need=()=>{if(u)return false;m.textContent='এটি করতে প্রোফাইল থেকে লগইন করুন।';return true};
  const paint=()=>{const on=mine.likes.has(v.post);btn('like').classList.toggle('on',on);btn('like').textContent=`👍 ${bn(v.likes||0)}`;btn('follow').textContent=mine.follows.has(v.user_id)?'ফলো করছেন ✓':'+ ফলো';btn('follow').hidden=u?.id===v.user_id};paint();
  btn('like').onclick=async()=>{if(need())return;const on=mine.likes.has(v.post),{error}=on?await db.from('likes').delete().eq('post_id',v.post).eq('user_id',u.id):await db.from('likes').insert({post_id:v.post});if(error)return;v.likes=+(v.likes||0)+(on?-1:1);on?mine.likes.delete(v.post):mine.likes.add(v.post);paint()};
  btn('follow').onclick=async()=>{if(need())return;const on=mine.follows.has(v.user_id),{error}=on?await db.from('follows').delete().eq('creator',v.user_id):await db.from('follows').insert({creator:v.user_id});if(error)return;on?mine.follows.delete(v.user_id):mine.follows.add(v.user_id);box.querySelectorAll('[data-post]').forEach(x=>x.dispatchEvent(new Event('paint')))};
  el.addEventListener('paint',paint);
  const keep=()=>btn('save').textContent=mine.saved.has(v.post)?'🔖 সেভ হয়েছে':'🔖 সেভ';keep();
  btn('save').onclick=async()=>{if(need())return;const on=mine.saved.has(v.post),{error}=on?await db.from('saved').delete().eq('post_id',v.post).eq('user_id',u.id):await db.from('saved').insert({post_id:v.post});if(error){m.textContent='সেভ হয়নি।';return}on?mine.saved.delete(v.post):mine.saved.add(v.post);keep()};
  btn('share').onclick=async()=>{const url=location.origin+location.pathname+'#user/'+v.user_id+'/'+v.post;
    try{if(navigator.share)await navigator.share({title:v.body||'Sohoj Bangla',url});else{await navigator.clipboard.writeText(url);m.textContent='লিংক কপি হয়েছে।'}}catch{}};
  const talk=$('.talk'),load=async()=>{const {data}=await db.from('comments').select('*').eq('post_id',v.post).order('created_at',{ascending:false}).limit(50);
    const {data:p}=await db.from('profiles').select('id,name').in('id',(data||[]).map(c=>c.user_id));
    talk.innerHTML='<input placeholder="কমেন্ট লিখুন" maxlength="500"><button>পাঠান</button>'+(data||[]).map(c=>`<p><b>${esc(p?.find(x=>x.id===c.user_id)?.name||'ব্যবহারকারী')}</b><br>${esc(c.body)}</p>`).join('');
    talk.querySelector('button').onclick=async()=>{if(need())return;const body=talk.querySelector('input').value.trim();if(!body)return;const {error}=await db.from('comments').insert({post_id:v.post,body});if(error){m.textContent='কমেন্ট যায়নি।';return}v.comments=+(v.comments||0)+1;btn('talk').textContent=`💬 ${bn(v.comments)}`;await load()}};
  btn('talk').onclick=()=>{talk.hidden=!talk.hidden;if(!talk.hidden)load()};
}
export async function openWatch(v,all){
  if(!box){box=document.createElement('div');box.className='watch';document.body.append(box);document.body.style.overflow='hidden';history.pushState({watch:1},'')}
  const el=box;el.scrollTop=0;el.innerHTML='<p class="info">লোড হচ্ছে…</p>';
  const {loadVideos,cards}=await import('./pages/video.js');
  // একই ক্যাটাগরির সব পোস্ট, কাছের থেকে দূরে
  const pool=v.category?await loadVideos(null,null,v.category).catch(()=>all):all;
  const far=x=>v.lat&&x.lat?km([v.lat,v.lng],[x.lat,x.lng]):Infinity;
  const near=pool.filter(x=>x.post!==v.post).map(x=>({...x,d:far(x)})).sort((a,b)=>a.d-b.d||0);
  const u=await user(),mine={likes:new Set(),follows:new Set(),saved:new Set()};
  if(u){db.from('history').upsert({user_id:u.id,post_id:v.post,at:new Date().toISOString()}).then();const s=await db.from('saved').select('post_id');(s.data||[]).forEach(x=>mine.saved.add(x.post_id))}
  if(u){const [a,b]=await Promise.all([db.from('likes').select('post_id').eq('user_id',u.id),db.from('follows').select('creator')]);(a.data||[]).forEach(x=>mine.likes.add(x.post_id));(b.data||[]).forEach(x=>mine.follows.add(x.creator))}
  if(box!==el)return;
  const back='<button class="back" aria-label="ফিরে যান">←</button>';
  if(isVideo(v)){
    el.innerHTML=`<div class="player">${back}<video autoplay playsinline src="${esc(v.images[0])}"></video></div><section data-post>${info(v)}</section><div class="related"></div>`;
    const vid=el.querySelector('.player video');track(vid,v.post);player(el.querySelector('.player'));vid.play().catch(()=>{});
    wire(el.querySelector('[data-post]'),v,u,mine);if(near.length)cards(el.querySelector('.related'),near);
  }else{
    const list=[v,...near];
    el.innerHTML=`<div class="topbar">${back}<b>${esc(v.category||'পোস্ট')}</b></div>`+list.map(x=>`<section class="feed" data-post>${isVideo(x)?`<video controls playsinline preload="metadata" src="${esc(x.images[0])}#t=0.5"></video>`:x.images.map(i=>`<img loading="lazy" alt="" src="${esc(i)}">`).join('')}${info(x)}</section>`).join('');
    el.querySelectorAll('[data-post]').forEach((s,i)=>{wire(s,list[i],u,mine);const vid=s.querySelector('video');if(vid)track(vid,list[i].post)});
  }
  el.querySelector('.back').onclick=()=>history.back();
}
