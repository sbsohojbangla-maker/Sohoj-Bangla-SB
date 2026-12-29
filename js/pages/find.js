import {db,esc,bn,km,opts,areaPicker} from '../core.js';
import {cats} from '../data/categories.js';
export default {title:'খুঁজুন',render(el,arg){
  el.innerHTML=`<h2>কাছের সেবা খুঁজুন</h2><div></div><input placeholder="যেমন: আমার গাড়ি নষ্ট হয়েছে" aria-label="কী প্রয়োজন"><button>খুঁজুন</button><div></div>`;
  const [pick,out]=el.querySelectorAll(':scope>div'),q=el.querySelector(':scope>input'),go=el.querySelector(':scope>button'),where=areaPicker(pick);
  q.value=arg||'';
  go.onclick=async()=>{
    const t=q.value.normalize(),c=Object.keys(cats).find(c=>t===c)||Object.keys(cats).find(c=>cats[c].some(w=>t.includes(w.normalize())));
    if(!c){out.textContent='বুঝতে পারিনি। ক্যাটাগরির নাম লিখুন।';return}
    const {data:posts}=await db.from('posts').select('body,area,phone,images,media_type').eq('category',c).order('created_at',{ascending:false}).limit(30);
    const feed=(posts||[]).map(x=>`<article class="card"><p>${esc(x.body)}</p>${x.media_type==='video'?`<video controls playsinline preload="metadata" style="width:100%" src="${esc(x.images[0])}"></video>`:x.images.map(i=>`<img loading="lazy" alt="" src="${esc(i)}">`).join('')}<small>${esc(x.area)}</small>${x.phone?` <a href="tel:${esc(x.phone)}">কল করুন</a>`:''}</article>`).join('');
    const {data,error}=await db.from('profiles').select('*').eq('category',c).limit(1000);
    if(error){out.textContent='খোঁজা যায়নি, আবার চেষ্টা করুন।';return}
    const p=where(),list=data.map(x=>({...x,d:km([p.lat,p.lng],[x.lat,x.lng])})).sort((a,b)=>a.d-b.d).slice(0,10);
    out.innerHTML=list.map(x=>`<div class="card row"><div class="mile">${bn(x.d)}<br>কিমি</div><div><b>${esc(x.name)}</b><br>${esc(x.sub)}, ${esc(x.area)}<br><a href="tel:${esc(x.phone)}">কল করুন</a> <a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${+x.lat},${+x.lng}">রাস্তা দেখুন</a></div></div>`).join('')||`<p>${esc(c)} হিসেবে এখনো কেউ যোগ দেননি।</p>`;
    if(feed)out.insertAdjacentHTML('beforeend',`<h2>${esc(c)}: পোস্ট ও ভিডিও</h2>${feed}`);
  };
  if(arg)go.onclick();
}};
