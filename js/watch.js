import {db,esc,bn,user,km} from './core.js';
import {track} from './track.js';
export const avatar=v=>`<a class="face" href="#user/${v.user_id}" aria-label="প্রোফাইল">${v.who.avatar_url?`<img alt="" src="${esc(v.who.avatar_url)}">`:esc([...(v.who.name||'?')][0])}</a>`;
let box;
const close=()=>{box?.remove();box=null;document.body.style.overflow=''};
addEventListener('popstate',close);addEventListener('hashchange',close);
export async function openWatch(v,all){
  if(!box){box=document.createElement('div');box.className='watch';document.body.append(box);document.body.style.overflow='hidden';history.pushState({watch:1},'')}
  const {loadVideos,cards}=await import('./pages/video.js');
  // একই ক্যাটাগরির সব পোস্ট, কাছের থেকে দূরে
  const pool=v.category?await loadVideos(null,null,v.category).catch(()=>all):all;
  const far=x=>v.lat&&x.lat?km([v.lat,v.lng],[x.lat,x.lng]):Infinity;
  const related=pool.filter(x=>x.post!==v.post).map(x=>({...x,d:far(x)})).sort((a,b)=>a.d-b.d||0);
  if(!box)return;
  const el=box;el.scrollTop=0;
  el.innerHTML=`<div class="player"><button class="back" aria-label="ফিরে যান">←</button>${v.media_type==='video'?`<video controls autoplay playsinline src="${esc(v.images[0])}"></video>`:v.images.map(i=>`<img alt="" src="${esc(i)}">`).join('')}</div><div class="info"><b>${esc(v.body||'ভিডিও')}</b><br><small>${v.media_type==='video'?bn(v.views||0)+' ভিউ · ':''}${esc([v.category,v.area].filter(Boolean).join(' · '))}</small>
  <div class="row">${avatar(v)}<span class="grow">${esc(v.who.name||'ব্যবহারকারী')}</span><button data-a="follow">ফলো</button></div>
  <div class="acts"><button data-a="like">👍 ${bn(v.likes||0)}</button><button data-a="talk">💬 ${bn(v.comments||0)}</button><button data-a="share">↗ শেয়ার</button>${v.phone?`<a href="tel:${esc(v.phone)}">📞 কল</a>`:''}${v.lat||v.area?`<a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${v.lat&&v.lng?+v.lat+','+ +v.lng:encodeURIComponent(v.area.replace('(ডেমো)',''))}">📍 রাস্তা</a>`:''}</div><p role="status"></p><div class="talk" hidden></div></div><div class="related"></div>`;
  const $=s=>el.querySelector(s),m=$('[role=status]'),btn=a=>$(`[data-a=${a}]`);
  $('.back').onclick=()=>history.back();const vid=$('.player video');if(vid){track(vid,v.post);vid.play().catch(()=>{})}
  $('.related').innerHTML=related.length?`<h2>${esc(v.category||'আরও পোস্ট')}: কাছ থেকে দূরে</h2>`:'';
  const more=document.createElement('div');$('.related').append(more);if(related.length){cards(more,related);
    more.querySelectorAll('.vcard').forEach((c,i)=>{const x=related[i];c.querySelector('small').append(isFinite(x.d)?` · ${bn(x.d)} কিমি`:'');
      if(x.media_type!=='video'){const t=c.querySelector('.thumb');t.classList.add('full')}})}
  const u=await user(),need=()=>{if(u)return false;m.textContent='এটি করতে প্রোফাইল থেকে লগইন করুন।';return true};
  let liked=false,following=false;
  if(u){const [a,b]=await Promise.all([db.from('likes').select('post_id').eq('post_id',v.post),db.from('follows').select('creator').eq('creator',v.user_id)]);liked=!!a.data?.length;following=!!b.data?.length}
  const paint=()=>{btn('like').classList.toggle('on',liked);btn('like').textContent=`👍 ${bn(v.likes||0)}`;btn('follow').textContent=following?'ফলো করছেন ✓':'+ ফলো';btn('follow').hidden=u?.id===v.user_id};paint();
  btn('like').onclick=async()=>{if(need())return;const {error}=liked?await db.from('likes').delete().eq('post_id',v.post).eq('user_id',u.id):await db.from('likes').insert({post_id:v.post});if(error)return;v.likes=+(v.likes||0)+(liked?-1:1);liked=!liked;paint()};
  btn('follow').onclick=async()=>{if(need())return;const {error}=following?await db.from('follows').delete().eq('creator',v.user_id):await db.from('follows').insert({creator:v.user_id});if(!error){following=!following;paint()}};
  btn('share').onclick=async()=>{const url=location.origin+location.pathname+'#user/'+v.user_id+'/'+v.post;
    try{if(navigator.share)await navigator.share({title:v.body||'Sohoj Bangla',url});else{await navigator.clipboard.writeText(url);m.textContent='লিংক কপি হয়েছে।'}}catch{}};
  const talk=$('.talk'),load=async()=>{const {data}=await db.from('comments').select('*').eq('post_id',v.post).order('created_at',{ascending:false}).limit(50);
    const {data:p}=await db.from('profiles').select('id,name').in('id',(data||[]).map(c=>c.user_id));
    talk.innerHTML='<input placeholder="কমেন্ট লিখুন" maxlength="500"><button>পাঠান</button>'+(data||[]).map(c=>`<p><b>${esc(p?.find(x=>x.id===c.user_id)?.name||'ব্যবহারকারী')}</b><br>${esc(c.body)}</p>`).join('');
    talk.querySelector('button').onclick=async()=>{if(need())return;const body=talk.querySelector('input').value.trim();if(!body)return;const {error}=await db.from('comments').insert({post_id:v.post,body});if(error){m.textContent='কমেন্ট যায়নি।';return}v.comments=+(v.comments||0)+1;btn('talk').textContent=`💬 ${bn(v.comments)}`;await load()}};
  btn('talk').onclick=()=>{talk.hidden=!talk.hidden;if(!talk.hidden)load()};
}
