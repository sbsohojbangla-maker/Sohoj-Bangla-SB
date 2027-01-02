import {getCountry,setCountry,countrySelect,row} from '../country.js';
import {db,esc,bn,km,areaPicker,ago,locate} from '../core.js';
import {near,score as hits} from '../fuzzy.js';
import {intent,inList} from '../intent.js';
import {cats} from '../data/categories.js';
import {groups,groupTile,itemTile} from '../data/groups.js';
const prof=(id,c,label)=>`<a href="#user/${esc(id)}//${encodeURIComponent(c||'')}">${label}</a>`;
export default {title:'খুঁজুন',render(el,arg){
  const group=groups[/^g-(\d+)$/.exec(arg||'')?.[1]];
  if(group){el.innerHTML=`<p><a href="#find">← সব ভাগ</a></p><h2>${group[0]} ${esc(group[1])}</h2><div class="grid">${group[2].map(itemTile).join('')}</div>`;scrollTo(0,0);return}
  el.innerHTML=`<h2>কাছের সেবা খুঁজুন</h2><div></div><input placeholder="যেমন: মেকানিক লেগেছে, বা কারও নাম" aria-label="কী প্রয়োজন"><button>খুঁজুন</button><div></div>${arg?'<p><a href="#find">← সব ভাগ</a></p>':`<h2>ভাগ অনুযায়ী খুঁজুন</h2><div class="grid">${groups.map(groupTile).join('')}</div>`}`;
  const [pick,out]=el.querySelectorAll(':scope>div'),q=el.querySelector(':scope>input'),go=el.querySelector(':scope>button'),where=areaPicker(pick);
  const toggle=v=>{pick.hidden=v!=='BD';pick.style.display=v==='BD'?'':'none'};
  pick.before(row('দেশ',countrySelect(getCountry(),v=>{setCountry(v);toggle(v);if(q.value.trim())go.click()})));toggle(getCountry());
  q.value=arg||'';
  let manual=false;pick.addEventListener('change',()=>manual=true); // হাতে এলাকা বাছলে সেটাই
  q.onkeydown=e=>{if(e.key==='Enter')go.click()};
  go.onclick=async()=>{
    const raw=q.value.trim(),t=raw.normalize();if(!t)return;
    // হুবহু নাম, না হলে সবচেয়ে লম্বা মিল
    let c=Object.keys(cats).find(k=>k.normalize()===t),len=0;
    if(!c)for(const k in cats)for(const w of cats[k])if(w.length>len&&t.includes(w.normalize())){c=k;len=w.length}
    // ক্যাটাগরির নামে বানান ভুল থাকলে কাছেরটি ধরা
    if(!c){const typed=t.split(/\s+/).filter(w=>w.length>2);for(const k in cats)if(cats[k].some(n=>typed.some(w=>(/^[a-z]+$/i.test(w)||Math.abs(n.length-w.length)<3)&&near(w,n)))){c=k;break}}
    const want=intent(raw);if(want)c=want[0];
    const term=(c||raw.replace(/লেগেছে|লাগবে|দরকার|চাই|খুঁজছি/g,'')).replace(/[,()"\\*%]/g,'').trim();
    if(!term){out.textContent='কাজের নাম বা ব্যক্তির নাম লিখুন।';return}
    // লেখার প্রতিটি শব্দ দিয়েও পোস্ট খোঁজা
    const words=[...new Set([term,...raw.replace(/[,()"\\*%.?!।]/g,' ').split(/\s+/).filter(w=>w.length>1&&!/^(লেগেছে|লাগবে|দরকার|চাই|খুঁজছি|আমার|একটা|কিছু|lagbe|dorkar|chai|amar|ekta|kichu)$/.test(w.normalize('NFC')))])].slice(0,8);
    const score=x=>want?+inList(want,x):hits(words,[x.body,x.category,x.sub,x.name,x.area,x.title,x.details,x.district].filter(Boolean).join(' '));
    out.textContent='খোঁজা হচ্ছে…';
    const [{data,error},{data:posts},{data:items},{data:menu},gps]=await Promise.all([
      db.from('profiles').select('*').eq('country',getCountry()).limit(1000),
      db.from('posts').select('user_id,lat,lng,body,category,area,phone,images,media_type,hidden,extra,created_at').order('created_at',{ascending:false}).limit(500),
      db.from('sb_items').select('title,details,district').order('created_at',{ascending:false}).limit(500),
      db.from('menu_items').select('user_id,name,category,price').eq('available',true).limit(1000),
      // দূরত্ব মাপার আগে আসল লোকেশনের জন্য অপেক্ষা
      manual?null:Promise.race([locate().catch(()=>null),new Promise(r=>setTimeout(r,8000,null))])]);
    if(error){out.textContent='খোঁজা যায়নি, আবার চেষ্টা করুন।';return}
    const land=getCountry(),p=gps||(land==='BD'?where():{}),dist=x=>p.lat!=null&&x&&x.lat!=null?km([p.lat,p.lng],[x.lat,x.lng]):Infinity;
    const local=(posts||[]).filter(x=>(x.extra?.country||(data.some(u=>u.id===x.user_id)?land:'BD'))===land);
    const food=c==='রেস্টুরেন্ট',all=menu||[],named=all.filter(m=>hits(words,m.name+' '+m.category));
    const dishes=named.length?named:food?all:[],shops=new Set(dishes.map(m=>m.user_id));
    const byId=new Map(data.map(x=>[x.id,x]));
    const list=data.filter(x=>score(x)||shops.has(x.id)).map(x=>({...x,d:dist(x)})).sort((a,b)=>a.d-b.d).slice(0,20);
    const near_=x=>{const d=dist(x);return d<Infinity?d:dist(byId.get(x.user_id))};
    // ক্যাটাগরি ও নম্বরসহ পোস্টদাতাকেও সেবাদাতার তালিকায় আনা (যিনি লোক খুঁজছেন তিনি বাদ)
    const have=new Set(list.map(x=>x.id));
    for(const x of local){
      const k=String(x.category||'').normalize();
      if(x.hidden||!x.phone||!k||have.has(x.user_id)||x.extra?.job==='কর্মী খুঁজছি'||/লাগবে|লেগেছে|দরকার/.test(String(x.body||'').normalize()))continue;
      if(!(c&&k===c.normalize())&&!hits(words,k))continue;
      have.add(x.user_id);
      const u=byId.get(x.user_id),at=x.lat!=null?x:u;
      list.push({id:x.user_id,name:u?.name||'পোস্টদাতা',category:x.category,area:x.area,phone:x.phone,lat:at?.lat,lng:at?.lng,d:dist(at)});
    }
    list.sort((a,b)=>(a.d-b.d)||0);list.splice(20);
    out.innerHTML=list.map(x=>`<div class="card row"><div class="mile">${x.d===Infinity?'–':bn(x.d)}<br>কিমি</div><div><b>${prof(x.id,c||x.category,esc(x.name))}</b><br>${esc([x.category,x.sub,x.title,x.area].filter(Boolean).join(', '))}<br>${x.phone?`<a href="tel:${esc(x.phone)}">কল করুন</a>`:''}${x.lat==null?'':` <a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${+x.lat},${+x.lng}">রাস্তা দেখুন</a>`}${shops.has(x.id)?`<br><small>${dishes.filter(m=>m.user_id===x.id).slice(0,3).map(m=>`${esc(m.name)} ${bn(m.price)}৳`).join(', ')}</small><br><a href="#food/${esc(x.id)}">🍔 অর্ডার করুন</a>`:''}</div></div>`).join('')||`<p>"${esc(term)}" হিসেবে এখনো কেউ যোগ দেননি।</p>`;
    const found=(items||[]).filter(score).sort((a,b)=>score(b)-score(a)).slice(0,20);
    const feed=local.filter(x=>!x.hidden&&(score(x)||shops.has(x.user_id))&&!(want&&x.extra?.job==='কর্মী খুঁজছি')).sort((a,b)=>(near_(a)-near_(b)||0)||score(b)-score(a)).slice(0,30).map(x=>`<article class="card"><small>${ago(x.created_at)}</small><p>${esc(x.body)}</p>${x.extra?.role||x.extra?.job?`<p><b>${esc([x.extra.role,x.extra.job].filter(Boolean).join(' · '))}</b></p>`:''}${x.media_type==='video'?`<video controls playsinline preload="metadata" style="width:100%" src="${esc(x.images[0])}"></video>`:x.images.map(i=>`<img loading="lazy" alt="" src="${esc(i)}">`).join('')}<small>${esc(x.area)}</small>${x.phone?` <a href="tel:${esc(x.phone)}">কল করুন</a>`:''} ${prof(x.user_id,x.category,'👤 প্রোফাইল দেখুন')}</article>`).join('');
    if(found.length)out.insertAdjacentHTML('afterbegin',`<h2>দেওয়া-নেওয়া ও সাহায্য</h2>${found.map(x=>`<a class="card" style="display:block" href="#share/${encodeURIComponent(x.title.replace(/[🚨🩸🔎:]/gu,'').trim())}">${esc(x.title)} · ${esc(x.district)}</a>`).join('')}`);
    if(!list.length&&(feed||found.length))out.querySelector(':scope>p')?.remove();
    if(feed)out.insertAdjacentHTML('beforeend',`<h2>${esc(term)}: পোস্ট ও ভিডিও</h2>${feed}`);
  };
  if(arg)go.onclick();
}};
