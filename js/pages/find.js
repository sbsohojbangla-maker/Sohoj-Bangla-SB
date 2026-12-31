import {db,esc,bn,km,areaPicker} from '../core.js';
import {cats} from '../data/categories.js';
import {groups,groupTile,itemTile} from '../data/groups.js';
export default {title:'খুঁজুন',render(el,arg){
  const group=groups[/^g-(\d+)$/.exec(arg||'')?.[1]];
  if(group){el.innerHTML=`<p><a href="#find">← সব ভাগ</a></p><h2>${group[0]} ${esc(group[1])}</h2><div class="grid">${group[2].map(itemTile).join('')}</div>`;scrollTo(0,0);return}
  el.innerHTML=`<h2>কাছের সেবা খুঁজুন</h2><div></div><input placeholder="যেমন: মেকানিক লেগেছে, বা কারও নাম" aria-label="কী প্রয়োজন"><button>খুঁজুন</button><div></div>${arg?'<p><a href="#find">← সব ভাগ</a></p>':`<h2>ভাগ অনুযায়ী খুঁজুন</h2><div class="grid">${groups.map(groupTile).join('')}</div>`}`;
  const [pick,out]=el.querySelectorAll(':scope>div'),q=el.querySelector(':scope>input'),go=el.querySelector(':scope>button'),where=areaPicker(pick);
  q.value=arg||'';
  q.onkeydown=e=>{if(e.key==='Enter')go.click()};
  go.onclick=async()=>{
    const raw=q.value.trim(),t=raw.normalize();if(!t)return;
    // হুবহু নাম, না হলে সবচেয়ে লম্বা মিল
    let c=Object.keys(cats).find(k=>k.normalize()===t),len=0;
    if(!c)for(const k in cats)for(const w of cats[k])if(w.length>len&&t.includes(w.normalize())){c=k;len=w.length}
    const term=(c||raw.replace(/লেগেছে|লাগবে|দরকার|চাই|খুঁজছি/g,'')).replace(/[,()"\\*%]/g,'').trim();
    if(!term){out.textContent='কাজের নাম বা ব্যক্তির নাম লিখুন।';return}
    const forms=[...new Set([term,term.normalize()])];
    const like=cols=>cols.flatMap(col=>forms.map(v=>`${col}.ilike."*${v}*"`)).join(',');
    out.textContent='খোঁজা হচ্ছে…';
    const [{data,error},{data:posts},{data:items}]=await Promise.all([
      db.from('profiles').select('*').or(like(['category','sub','title','name'])).limit(1000),
      db.from('posts').select('body,area,phone,images,media_type').or(like(['category'])).order('created_at',{ascending:false}).limit(30),
      db.from('sb_items').select('title,district').or(like(['title'])).order('created_at',{ascending:false}).limit(5)]);
    if(error){out.textContent='খোঁজা যায়নি, আবার চেষ্টা করুন।';return}
    const p=where(),list=data.map(x=>({...x,d:x.lat==null?Infinity:km([p.lat,p.lng],[x.lat,x.lng])})).sort((a,b)=>a.d-b.d).slice(0,20);
    out.innerHTML=list.map(x=>`<div class="card row"><div class="mile">${x.d===Infinity?'–':bn(x.d)}<br>কিমি</div><div><b>${esc(x.name)}</b><br>${esc([x.category,x.sub,x.title,x.area].filter(Boolean).join(', '))}<br>${x.phone?`<a href="tel:${esc(x.phone)}">কল করুন</a>`:''}${x.lat==null?'':` <a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${+x.lat},${+x.lng}">রাস্তা দেখুন</a>`}</div></div>`).join('')||`<p>"${esc(term)}" হিসেবে এখনো কেউ যোগ দেননি।</p>`;
    const feed=(posts||[]).map(x=>`<article class="card"><p>${esc(x.body)}</p>${x.media_type==='video'?`<video controls playsinline preload="metadata" style="width:100%" src="${esc(x.images[0])}"></video>`:x.images.map(i=>`<img loading="lazy" alt="" src="${esc(i)}">`).join('')}<small>${esc(x.area)}</small>${x.phone?` <a href="tel:${esc(x.phone)}">কল করুন</a>`:''}</article>`).join('');
    if(items?.length)out.insertAdjacentHTML('afterbegin',`<h2>দেওয়া-নেওয়া ও সাহায্য</h2>${items.map(x=>`<a class="card" style="display:block" href="#share/${encodeURIComponent(term)}">${esc(x.title)} · ${esc(x.district)}</a>`).join('')}`);
    if(feed)out.insertAdjacentHTML('beforeend',`<h2>${esc(term)}: পোস্ট ও ভিডিও</h2>${feed}`);
  };
  if(arg)go.onclick();
}};
