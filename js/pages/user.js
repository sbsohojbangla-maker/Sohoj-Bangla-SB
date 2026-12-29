import {db,esc} from '../core.js';
import {loadVideos,cards} from './video.js';
import {openWatch} from '../watch.js';
export default {title:'প্রোফাইল',async render(el,id){
  const post=+location.hash.split('/')[2];
  const [{data:p},videos]=await Promise.all([db.from('profiles').select('*').eq('id',id).maybeSingle(),loadVideos(id)]);
  if(!p){el.textContent='প্রোফাইল পাওয়া যায়নি।';return}
  el.innerHTML=`<div class="cover"${p.cover_url?` style="background-image:url('${esc(p.cover_url)}')"`:''}></div>${p.avatar_url?`<img class="avatar" alt="" src="${esc(p.avatar_url)}">`:'<div class="avatar"></div>'}<h2>${esc(p.name)}</h2><p>@${esc(p.handle)}<br>${esc([p.title,p.area].filter(Boolean).join(', '))}</p><div class="posts"></div>`;
  cards(el.querySelector('.posts'),videos);
  const v=videos.find(x=>x.post===post);if(v)openWatch(v,videos);
}};
