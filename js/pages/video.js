import {getCountry,getLang} from '../country.js';
import {db,esc,bn,user,ago,aiTag} from '../core.js';
import {mountShorts} from '../shorts.js';
import '../vmenu.js';
import {openWatch,avatar} from '../watch.js';
// হোম কার্ডে ছবি ও ভিডিও নিজের আসল মাপে
document.head.insertAdjacentHTML('beforeend','<style>.posts{align-items:start}.vcard .thumb{aspect-ratio:auto}.vcard .thumb>img{height:auto}.vcard .thumb video{display:block;height:auto;aspect-ratio:16/9;object-fit:contain}</style>');
export async function loadVideos(userId,type='video',category,ids,limit=60){
  let q=db.from('posts').select('id,body,category,area,phone,images,user_id,media_type,lat,lng,hidden,created_at').order('created_at',{ascending:false}).limit(limit);
  if(!userId)q=q.eq('hidden',false).lte('created_at',new Date(Date.now()+120000).toISOString()); // লুকানো পোস্ট সবার তালিকায় আসবে না
  if(type)q=q.eq('media_type',type);
  if(category)q=q.eq('category',category);
  if(ids)q=q.in('id',ids);
  if(userId)q=q.eq('user_id',userId);
  const {data,error}=await q;if(error)throw error;
  const uids=data.map(p=>p.user_id),pids=data.map(p=>p.id);
  // extra কলাম না থাকলেও পোস্ট আসবে
  const [{data:people},{data:info},{data:more}]=await Promise.all([db.from('profiles').select('id,name,avatar_url').in('id',uids),db.rpc('video_info',{ids:pids}),db.from('posts').select('id,extra').in('id',pids)]);
  const {data:admins}=await db.rpc('admin_ids'); // অ্যাডমিনের পোস্ট অফিসিয়াল
  return data.map(p=>({...p,who:(people||[]).find(x=>x.id===p.user_id)||{},...(info||[]).find(x=>x.id===p.id),official:(admins||[]).includes(p.user_id),extra:(more||[]).find(x=>x.id===p.id)?.extra,post:p.id}));
}
// দর্শকের পছন্দ ও জনপ্রিয়তা অনুযায়ী সাজানো তালিকা; না পেলে নতুনগুলো
export async function rankedVideos(type='video',limit=60){
  let viewer=null;try{viewer=localStorage.getItem('viewer')}catch{}
  const {data}=await db.rpc('feed_ids',{p_type:type,p_lang:getLang(),p_country:getCountry(),p_viewer:viewer,p_limit:limit});
  if(!data?.length)return loadVideos(null,type,null,null,limit);
  const ids=data.map(x=>x.id),list=await loadVideos(null,type,null,ids,limit);
  return list.sort((a,b)=>ids.indexOf(a.post)-ids.indexOf(b.post));
}
// নিজের পোস্টের নিচে "লুকান" ও "ডিলিট" বাটন
function ownerButtons(card,v){
  const row=document.createElement('div');row.className='acts';
  row.innerHTML='<button type="button"></button><button type="button">🗑 ডিলিট</button><small role="status"></small>';
  const [hide,del]=row.querySelectorAll('button'),msg=row.querySelector('small');
  const paint=()=>hide.textContent=v.hidden?'👁 আবার দেখান':'🙈 লুকান';paint();
  hide.onclick=async()=>{hide.disabled=true;
    const {data,error}=await db.from('posts').update({hidden:!v.hidden}).eq('id',v.post).select('id');
    hide.disabled=false;
    if(error||!data.length){msg.textContent='হয়নি, আবার চেষ্টা করুন।';return}
    v.hidden=!v.hidden;paint();msg.textContent=v.hidden?'এখন শুধু আপনি দেখতে পাবেন।':'এখন সবাই দেখতে পাবে।'};
  del.onclick=async()=>{if(!confirm('স্থায়ীভাবে ডিলিট করবেন? আর ফিরিয়ে আনা যাবে না।'))return;del.disabled=true;
    const {data,error}=await db.from('posts').delete().eq('id',v.post).select('id');
    if(error||!data.length){del.disabled=false;msg.textContent='ডিলিট হয়নি।';return}
    const files=[...(v.images||[]),v.extra?.cert,v.extra?.thumb].map(u=>u?.split('/object/public/photos/')[1]).filter(Boolean);
    if(files.length)await db.storage.from('photos').remove(files);
    card.remove()};
  card.append(row);
}
// তথ্য দিলে তবেই "ইনফরমেশন" বাটন
function infoButton(card,x){
  if(!x||!['age','years','exp','cert'].some(k=>x[k]))return;
  const b=document.createElement('button'),box=document.createElement('div');
  b.type='button';b.textContent='ℹ️ ইনফরমেশন';box.className='card';box.hidden=true;
  box.innerHTML=[x.age&&`বয়স: ${bn(x.age)}`,x.years&&`কাজ করছেন: ${bn(x.years)} বছর`,x.exp&&`অভিজ্ঞতা: ${esc(x.exp)}`,x.cert&&`<a target="_blank" rel="noopener" href="${esc(x.cert)}">সার্টিফিকেট দেখুন</a>`].filter(Boolean).join('<br>');
  b.onclick=()=>box.hidden=!box.hidden;
  card.append(b,box);
}
let pending;
export function cards(box,videos,pick){
  box.innerHTML=videos.map((v,i)=>`<article class="vcard"><button class="thumb" data-i="${i}" aria-label="ভিডিও চালান">${v.media_type==='video'?`${v.extra?.thumb?`<img loading="lazy" alt="" src="${esc(v.extra.thumb)}">`:`<video muted playsinline preload="none" src="${esc(v.images[0])}#t=0.5"></video>`}<span>▶</span>`:`<img loading="lazy" alt="" src="${esc(v.images[0]||'')}">`}</button><div class="row">${avatar(v)}<div><b>${esc(v.body||'ভিডিও')}</b>${v.extra?.role||v.extra?.job?`<br><small><b>${esc([v.extra.role,v.extra.job].filter(Boolean).join(' · '))}</b></small>`:''}<br><small>${esc(v.who.name||'ব্যবহারকারী')}${aiTag(v)} · ${ago(v.created_at)} · ${v.media_type==='video'?bn(v.views||0)+' ভিউ':esc(v.area||'')}</small></div></div></article>`).join('')||'<p>এখনো কোনো ভিডিও নেই।</p>';
  // ভিডিও স্ক্রিনের কাছে এলে তবেই লোড হবে
  const seen=new IntersectionObserver(list=>list.forEach(x=>{if(!x.isIntersecting)return;x.target.preload='metadata';x.target.load();seen.unobserve(x.target)}),{rootMargin:'200px'});
  box.querySelectorAll('video').forEach(v=>{v.onloadedmetadata=()=>{if(v.videoWidth)v.style.aspectRatio=`${v.videoWidth}/${v.videoHeight}`};seen.observe(v)});
  box.querySelectorAll('.thumb').forEach(b=>b.onclick=()=>{const v=videos[b.dataset.i];if(pick&&v.media_type==='video'){pending=v;location.hash='#video'}else openWatch(v,videos)});
  const items=[...box.querySelectorAll('article')];
  items.forEach((a,i)=>infoButton(a,videos[i].extra));
  items.forEach((a,i)=>{if(videos[i].official){a.classList.add('official');a.insertAdjacentHTML('beforeend','<small style="display:block;padding:4px 12px;font-weight:700">📢 অফিসিয়াল ঘোষণা</small>')}});
  if(!pick)user().then(u=>u&&items.forEach((a,i)=>{if(videos[i].user_id===u.id)ownerButtons(a,videos[i])}));
}
export default {title:'ভিডিও',async render(el){
  el.innerHTML='<div class="vwrap"><div class="head vhead"><h2>ভিডিও</h2><button class="more" aria-label="খুঁজুন">🔍</button><input type="search" placeholder="ভিডিও খুঁজুন" hidden></div></div><div class="posts"></div>';
  const q=el.querySelector('input');el.querySelector('button').onclick=()=>{q.hidden=!q.hidden;q.focus()};
  q.oninput=()=>el.querySelectorAll('article').forEach(a=>a.hidden=!a.textContent.toLowerCase().includes(q.value.trim().toLowerCase()));
  const all=await rankedVideos(),box=el.querySelector('.posts');cards(box,all);mountShorts(box,all);
  if(pending){const v=pending;pending=null;setTimeout(()=>openWatch(v,[v]))}
}};
