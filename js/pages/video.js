import {db,esc} from '../core.js';
import {addFollow} from '../follow.js';
import {track} from '../track.js';
export default {title:'ভিডিও',async render(el){
  el.innerHTML='<div class="head"><h2>ভিডিও</h2><button class="more" aria-label="খুঁজুন">🔍</button></div><input type="search" placeholder="ভিডিও খুঁজুন" hidden><div class="posts"></div>';
  const q=el.querySelector('input');el.querySelector('button').onclick=()=>{q.hidden=!q.hidden;q.focus()};
  q.oninput=()=>el.querySelectorAll('article').forEach(a=>a.hidden=!a.textContent.toLowerCase().includes(q.value.trim().toLowerCase()));
  const list=el.querySelector('.posts');
  const {data,error}=await db.from('posts').select('id,body,category,area,phone,images,created_at,user_id').eq('media_type','video').order('created_at',{ascending:false}).limit(50);
  if(error){list.textContent='ভিডিও লোড হয়নি।';return}
  const ids=[...new Set((data||[]).map(p=>p.user_id))];
  const {data:people}=ids.length?await db.from('profiles').select('id,name').in('id',ids):{data:[]};
  const who=Object.fromEntries((people||[]).map(p=>[p.id,p.name]));
  list.innerHTML=(data||[]).map(p=>`<article class="card"><b>${esc(who[p.user_id]||'ব্যবহারকারী')}</b><p>${esc(p.body||'')}</p><video data-id="${p.id}" controls playsinline preload="metadata" src="${esc(p.images?.[0]||'')}" style="width:100%;max-height:70vh;background:#000"></video><p><a href="${esc(p.images?.[0]||'')}" download>ভিডিও সংরক্ষণ</a></p><small>${esc([p.category,p.area].filter(Boolean).join(' · '))}</small>${p.phone?`<p><a href="tel:${esc(p.phone)}">যোগাযোগ</a></p>`:''}</article>`).join('')||'<p>এখনো কোনো ভিডিও আপলোড হয়নি।</p>';
  list.querySelectorAll('video').forEach(v=>track(v,+v.dataset.id));
  await addFollow(list,data||[]);
}};
