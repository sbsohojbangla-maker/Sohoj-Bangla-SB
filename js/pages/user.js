import {db,esc,bn,user} from '../core.js';
import {loadVideos,cards} from './video.js';
import {openWatch} from '../watch.js';
// ঠিকানা: #user/আইডি/পোস্ট/ক্যাটাগরি
export default {title:'প্রোফাইল',async render(el,id){
  const [,,postPart,catPart]=location.hash.split('/'),post=+postPart;
  const [{data:p},all]=await Promise.all([db.from('profiles').select('*').eq('id',id).maybeSingle(),loadVideos(id,null,null,null,200)]);
  if(!p){el.textContent='প্রোফাইল পাওয়া যায়নি।';return}
  const videos=all.filter(v=>!v.hidden),catOf=v=>v.category||'অন্যান্য';
  el.innerHTML=`<div class="cover"${p.cover_url?` style="background-image:url('${esc(p.cover_url)}')"`:''}></div>${p.avatar_url?`<img class="avatar" alt="" src="${esc(p.avatar_url)}">`:'<div class="avatar"></div>'}<h2>${esc(p.name)}</h2><p>@${esc(p.handle)}<br>${esc([p.title,p.area].filter(Boolean).join(', '))}</p><div data-cats style="display:flex;gap:6px;overflow-x:auto;margin:8px 0"></div><div class="posts"></div>`;
  user().then(me=>{if(me?.id!==id)el.querySelector('h2').insertAdjacentHTML('afterend',`<p><a href="#chat/${esc(id)}" style="display:inline-block;padding:10px 20px;border-radius:12px;background:#1457d9;color:#fff;text-decoration:none">💬 মেসেজ</a></p>`)});
  const bar=el.querySelector('[data-cats]'),box=el.querySelector('.posts'),names=[...new Set(videos.map(catOf))];
  const linked=videos.find(x=>x.post===post);
  let want='';try{want=decodeURIComponent(catPart||'')}catch{}
  if(!want&&linked)want=catOf(linked);
  let now=names.includes(want)?want:'';
  const draw=()=>{
    bar.innerHTML=['',...names].map((c,i)=>`<button type="button" data-i="${i-1}" aria-pressed="${c===now}" style="width:auto;flex:none;white-space:nowrap;opacity:${c===now?1:.55}">${esc(c||'সব')} (${bn(c?videos.filter(v=>catOf(v)===c).length:videos.length)})</button>`).join('');
    cards(box,now?videos.filter(v=>catOf(v)===now):videos);
    if(!videos.length)box.textContent='এখনো কোনো পোস্ট নেই।';
  };
  bar.onclick=e=>{const b=e.target.closest('button');if(!b)return;now=names[b.dataset.i]||'';draw()};
  draw();
  if(linked)openWatch(linked,videos);
}};
