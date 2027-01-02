import {db,esc} from '../core.js';
import {rankedVideos,cards} from './video.js';
import {groups,groupTile} from '../data/groups.js';
import {mountShorts,fbStyle,isShort} from '../shorts.js?v=3';
import {enhance} from '../feed.js?v=2';
import {feedAds} from '../adplay.js?v=3';
import {mountSlides} from '../slides.js?v=4';
const FIRST=8;
const VIRAL_VIEWS=100; // এত ভিউ হলে শর্ট ভাইরাল ধরা হবে (সবচেয়ে বেশি ৩টি)
export default {title:'হোম',async render(el){
  const tiles=n=>groups.slice(0,n).map(groupTile).join('');
  el.innerHTML=`<div class="head home-head"><h2>ক্যাটাগরি</h2><span><button class="more find" aria-label="খুঁজুন"><i>🔍</i><small>খুঁজুন</small></button><button class="more all"><i>▦</i><small>সব দেখুন</small></button></span></div><div class="grid">${tiles(FIRST)}</div><h2>সাম্প্রতিক পোস্ট ও ভিডিও</h2><div class="posts"></div>`;
  const banner=document.querySelector('header');
  if(banner){el.querySelector('.grid').after(banner);mountSlides(banner)} // ক্যাটাগরির নিচে ব্যানার বা স্লাইড
  db.from('settings').select('notice,rules').single().then(({data:c})=>{if(!c)return;
    if(c.notice)el.insertAdjacentHTML('afterbegin',`<div class="card">📢 ${esc(c.notice)}</div>`);
    if(c.rules)el.insertAdjacentHTML('beforeend',`<details class="card"><summary>নিয়ম ও নীতিমালা</summary><p style="white-space:pre-wrap">${esc(c.rules)}</p></details>`)});
  const grid=el.querySelector('.grid'),btn=el.querySelector('.all');let open=false;
  const floating=()=>btn.parentElement.classList.contains('float');
  btn.onclick=()=>{if(floating()){scrollTo(0,0);if(open)return}open=!open;grid.innerHTML=tiles(open?groups.length:FIRST);btn.querySelector('small').textContent=open?'কম দেখুন':'সব দেখুন'};
  el.querySelector('.find').onclick=()=>{const f=document.getElementById('search');if(floating()){f.hidden=false;f.classList.add('float');f[0].focus();return}f.hidden=!f.hidden;if(!f.hidden){scrollTo(0,0);f[0].focus()}};
  const list=el.querySelector('.posts');
  try{const [vids,pics]=await Promise.all([rankedVideos('video',24),rankedVideos('image',14)]),mix=[];
    const viral=vids.filter(v=>+v.views>=VIRAL_VIEWS).sort((a,b)=>b.views-a.views).slice(0,3);
    const feed=[...new Set([...vids.slice(0,7),...viral])],extra=vids.filter(v=>!feed.includes(v));
    while(feed.length||pics.length){mix.push(...feed.splice(0,1),...pics.splice(0,2))} // ভিডিও ও ছবি মিশিয়ে
    cards(list,mix);fbStyle(list,mix);
    const arts=[...list.querySelectorAll(':scope>article')],pool=[...mix,...extra]; // pool-এর শুরুর ক্রম কার্ডের সাথে মিলে
    const shelf=await mountShorts(list,pool,list.previousElementSibling);
    arts.forEach((a,i)=>{if(viral.includes(mix[i]))a.classList.remove('is-short')}); // ভাইরাল শর্ট ফিডেও চলবে
    if(shelf){
      const flags=await Promise.all(pool.map(isShort)),shorts=pool.filter((_,i)=>flags[i]);
      shelf.querySelectorAll('.sgrid button').forEach(b=>{const img=b.querySelector('img'),v=shorts[b.dataset.i];if(!img||!v)return;
        const x=document.createElement('video');x.muted=x.playsInline=true;x.preload='none';x.poster=img.src;x.src=v.images[0];b.replaceChildren(x)});
      const top=[...list.querySelectorAll(':scope>article:not(.is-short)')].slice(0,2).pop();if(top)top.after(shelf); // আগে দুটি পোস্ট, তারপর শর্ট
    }
    enhance(list,mix).then(()=>feedAds(list)).catch(console.error)}catch(e){console.error(e);list.textContent='পোস্ট লোড হয়নি।'}
}};
