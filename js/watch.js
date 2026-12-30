import {db,esc,bn,user,km} from './core.js';
import {track} from './track.js';
export const avatar=v=>`<a class="face" href="#user/${v.user_id}" aria-label="প্রোফাইল">${v.who.avatar_url?`<img alt="" src="${esc(v.who.avatar_url)}">`:esc([...(v.who.name||'?')][0])}</a>`;
let box;
const close=()=>{box?.remove();box=null;document.body.style.overflow=''};
addEventListener('popstate',close);addEventListener('hashchange',close);
document.head.insertAdjacentHTML('beforeend','<style>.watch .player{overflow:visible}.dots{width:36px;padding:4px;margin:0;background:#0008;color:#fff}.player>.dots{position:absolute;top:6px;right:6px;z-index:3}.player .back,.player>.dots{transition:opacity .18s ease}.player.controls-hidden .back,.player.controls-hidden>.dots{opacity:0;pointer-events:none}.dmenu{position:absolute;right:6px;top:46px;z-index:4;min-width:190px;max-height:60vh;overflow-y:auto;background:var(--card);border:1px solid var(--line);border-radius:12px;box-shadow:var(--shadow)}.dmenu button,.dmenu a{display:block;width:100%;margin:0;padding:10px 14px;background:none;color:var(--ink);text-align:left;text-decoration:none;border:0;border-radius:0}.dwrap{position:relative}.dwrap .dmenu{right:0}</style>');
// হোম বাটন: সরাসরি একদম উপরে
addEventListener('click',e=>{if(!e.target.closest('#nav a[href="#home"]'))return;
  if(document.body.dataset.page==='home'){e.preventDefault();scrollTo(0,0)}else setTimeout(()=>scrollTo(0,0))});
// মেনুর বাইরে চাপ দিলে মেনু বন্ধ
addEventListener('pointerdown',e=>{if(!e.target.closest('.dots,.dmenu'))document.querySelectorAll('.dmenu').forEach(x=>x.remove())},true);
async function report(v,say){
  if(!await user())return say('রিপোর্ট করতে প্রোফাইল থেকে লগইন করুন।');
  const reason=(prompt('কেন রিপোর্ট করছেন?')||'').trim();if(!reason)return;
  if(reason.length<3)return say('কারণটা একটু খুলে লিখুন।');
  const {error}=await db.from('reports').insert({post_id:v.post,reason:reason.slice(0,500)});
  say(!error||error.code==='23505'?'✓ রিপোর্ট জমা আছে':'রিপোর্ট পাঠানো যায়নি।');
}
// থ্রি ডট মেনু
function dots(host,v,u,vid,say){
  const b=document.createElement('button');b.type='button';b.className='dots';b.textContent='⋮';b.setAttribute('aria-label','আরও অপশন');host.append(b);
  b.onclick=()=>{
    const old=host.querySelector('.dmenu');if(old)return old.remove();
    const m=document.createElement('div');m.className='dmenu';host.append(m);
    const item=(text,fn)=>{const x=document.createElement('button');x.type='button';x.textContent=text;x.onclick=fn;m.append(x)};
    if(vid){
      m.insertAdjacentHTML('beforeend',`<a href="${esc(v.images[0])}?download">⬇ ডাউনলোড</a>`);
      item('⏱ প্লেব্যাক স্পিড',()=>{m.innerHTML='';[0.5,0.75,1,1.25,1.5,2].forEach(s=>item(`${vid.playbackRate===s?'✓ ':''}${s}x`,()=>{vid.playbackRate=s;m.remove()}))});
    }
    if(u?.id!==v.user_id)item('🚩 রিপোর্ট',()=>{m.remove();report(v,say)});
  };
}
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
  // ভিডিওর সাথে শুধু ভিডিও, ছবির সাথে শুধু ছবি; একই ক্যাটাগরি, কাছের থেকে দূরে
  const type=isVideo(v)?'video':'image',same=all.filter(x=>x.media_type===v.media_type);
  const pool=v.category?await loadVideos(null,type,v.category).catch(()=>same):same;
  const far=x=>v.lat&&x.lat?km([v.lat,v.lng],[x.lat,x.lng]):Infinity;
  const near=pool.filter(x=>x.post!==v.post).map(x=>({...x,d:far(x)})).sort((a,b)=>a.d-b.d||0);
  const u=await user(),mine={likes:new Set(),follows:new Set(),saved:new Set()};
  if(u){db.from('history').upsert({user_id:u.id,post_id:v.post,at:new Date().toISOString()}).then();const s=await db.from('saved').select('post_id');(s.data||[]).forEach(x=>mine.saved.add(x.post_id))}
  if(u){const [a,b]=await Promise.all([db.from('likes').select('post_id').eq('user_id',u.id),db.from('follows').select('creator')]);(a.data||[]).forEach(x=>mine.likes.add(x.post_id));(b.data||[]).forEach(x=>mine.follows.add(x.creator))}
  if(box!==el)return;
  const back='<button class="back" aria-label="ফিরে যান">←</button>';
  if(isVideo(v)){
    el.innerHTML=`<div class="player">${back}<video controls autoplay playsinline controlslist="nodownload noplaybackrate noremoteplayback" disablepictureinpicture disableremoteplayback src="${esc(v.images[0])}"></video></div><section data-post>${info(v)}</section><div class="related"></div>`;
    const vid=el.querySelector('.player video'),arrow=el.querySelector('.back'),post=el.querySelector('[data-post]');
    // ভিডিওর ব্যাক ও থ্রি-ডট: টাচে দেখাবে, ৫ সেকেন্ড পর লুকাবে
    const player=el.querySelector('.player'),dotsButton=player.querySelector('.dots');
    let controlsTimer;
    const showControls=()=>player.classList.remove('controls-hidden');
    const hideControls=()=>{if(!vid.paused)player.classList.add('controls-hidden')};
    const scheduleHide=()=>{clearTimeout(controlsTimer);controlsTimer=setTimeout(hideControls,5000)};
    vid.addEventListener('play',()=>{showControls();scheduleHide()});
    ['pause','ended'].forEach(n=>vid.addEventListener(n,()=>{clearTimeout(controlsTimer);showControls()}));
    player.addEventListener('pointerup',e=>{
      if(e.target.closest('.back,.dots,.dmenu'))return;
      if(player.classList.contains('controls-hidden')){showControls();if(!vid.paused)scheduleHide()}
      else if(!vid.paused){clearTimeout(controlsTimer);hideControls()}
      else showControls();
    });
    dotsButton?.addEventListener('click',()=>{showControls();if(!vid.paused)scheduleHide()});
    track(vid,v.post);vid.play().catch(()=>{});
    dots(el.querySelector('.player'),v,u,vid,t=>post.querySelector('[role=status]').textContent=t);
    wire(post,v,u,mine);if(near.length)cards(el.querySelector('.related'),near);
  }else{
    const list=[v,...near];
    el.innerHTML=`<div class="topbar">${back}<b>${esc(v.category||'পোস্ট')}</b></div>`+list.map(x=>`<section class="feed" data-post>${x.images.map(i=>`<img loading="lazy" alt="" src="${esc(i)}">`).join('')}${info(x)}</section>`).join('');
    el.querySelectorAll('[data-post]').forEach((s,i)=>{wire(s,list[i],u,mine);
      if(u?.id===list[i].user_id)return;
      const w=document.createElement('span');w.className='dwrap';s.querySelector('.acts').append(w);
      dots(w,list[i],u,null,t=>s.querySelector('[role=status]').textContent=t)});
  }
  el.querySelector('.back').onclick=()=>history.back();
}
