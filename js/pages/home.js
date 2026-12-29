import {db,esc} from '../core.js';
import {cats} from '../data/categories.js';
const FIRST=8;
const tile=c=>`<a href="#find/${encodeURIComponent(c)}">${esc(c)}</a>`;
export default {title:'হোম',async render(el){
  const all=Object.keys(cats);
  el.innerHTML=`<div class="head"><h2>ক্যাটাগরি</h2><span><button class="more find" aria-label="খুঁজুন">🔍</button><button class="more all">সব দেখুন</button></span></div><div class="grid">${all.slice(0,FIRST).map(tile).join('')}</div><h2>সাম্প্রতিক ছবি</h2><div class="posts"></div><div class="ads"></div>`;
  db.from('settings').select('notice,rules').single().then(({data:c})=>{if(!c)return;
    if(c.notice)el.insertAdjacentHTML('afterbegin',`<div class="card">📢 ${esc(c.notice)}</div>`);
    if(c.rules)el.insertAdjacentHTML('beforeend',`<details class="card"><summary>নিয়ম ও নীতিমালা</summary><p style="white-space:pre-wrap">${esc(c.rules)}</p></details>`)});
  const grid=el.querySelector('.grid'),btn=el.querySelector('.all');let open=false;
  btn.onclick=()=>{open=!open;grid.innerHTML=(open?all:all.slice(0,FIRST)).map(tile).join('');btn.textContent=open?'কম দেখুন':'সব দেখুন'};
  el.querySelector('.find').onclick=()=>{const f=document.getElementById('search');f.hidden=!f.hidden;if(!f.hidden){scrollTo(0,0);f[0].focus()}};
  const list=el.querySelector('.posts');
  const {data,error}=await db.from('posts').select('id,body,category,area,phone,images,media_type,created_at,user_id').eq('media_type','image').order('created_at',{ascending:false}).limit(40);
  if(error)list.textContent='ছবি লোড হয়নি।';
  else {
    const ids=[...new Set((data||[]).map(p=>p.user_id))];
    const {data:people}=ids.length?await db.from('profiles').select('id,name,avatar_url').in('id',ids):{data:[]};
    const who=Object.fromEntries((people||[]).map(p=>[p.id,p]));
    list.innerHTML=(data||[]).map(p=>`<article class="card"><b>${esc(who[p.user_id]?.name||'ব্যবহারকারী')}</b><p>${esc(p.body||'')}</p>${p.images.map(src=>`<img loading="lazy" alt="আপলোড করা ছবি" src="${esc(src)}">`).join('')}<small>${esc([p.category,p.area].filter(Boolean).join(' · '))}</small>${p.phone?`<p><a href="tel:${esc(p.phone)}">যোগাযোগ</a></p>`:''}</article>`).join('')||'<p>এখনো কোনো ছবি আপলোড হয়নি।</p>';
  }
  const {data:ads}=await db.from('ads').select('title,area').eq('approved',true).limit(5);
  el.querySelector('.ads').innerHTML=(ads||[]).map(a=>`<div class="card"><b>${esc(a.title)}</b><br><small>বিজ্ঞাপন, ${esc(a.area)}</small></div>`).join('');
}};
