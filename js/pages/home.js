import {db,esc} from '../core.js';
import {loadVideos,cards} from './video.js';
import {groups,groupTile} from '../data/groups.js';
import {mountShorts,fbStyle} from '../shorts.js?v=3';
import {enhance} from '../feed.js?v=1';
import {adCard} from '../adcard.js';
import {mountSlides} from '../slides.js?v=2';
const FIRST=8;
export default {title:'হোম',async render(el){
  const tiles=n=>groups.slice(0,n).map(groupTile).join('');
  el.innerHTML=`<div class="head home-head"><h2>ক্যাটাগরি</h2><span><button class="more find" aria-label="খুঁজুন"><i>🔍</i><small>খুঁজুন</small></button><button class="more all"><i>▦</i><small>সব দেখুন</small></button></span></div><div class="grid">${tiles(FIRST)}</div><h2>সাম্প্রতিক পোস্ট ও ভিডিও</h2><div class="posts"></div><div class="ads"></div>`;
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
  try{const [vids,pics]=await Promise.all([loadVideos(null,'video',null,null,7),loadVideos(null,'image',null,null,14)]),mix=[];
    while(vids.length||pics.length){mix.push(...vids.splice(0,1),...pics.splice(0,2))} // ভিডিও ও ছবি মিশিয়ে
    cards(list,mix);fbStyle(list,mix);await mountShorts(list,mix,list.previousElementSibling);enhance(list,mix).catch(console.error)}catch{list.textContent='পোস্ট লোড হয়নি।'}
const {data:ads}=await db.from('ads').select('id,title,body,images,video,cta,link,area').eq('approved',true).order('created_at',{ascending:false}).limit(5);
  el.querySelector('.ads').innerHTML=(ads||[]).map(adCard).join('');
}};
