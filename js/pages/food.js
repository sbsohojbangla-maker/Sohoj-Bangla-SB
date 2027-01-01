// খাবার অর্ডার: কাস্টমার, রেস্টুরেন্টের মেনু ও অর্ডার
import {db,esc,bn,user,km,locate,opts} from '../core.js';
import {score as hits} from '../fuzzy.js';
import {foodCats} from '../data/groups.js';
const ST={new:'নতুন',accepted:'রান্না হচ্ছে',ready:'তৈরি, পাঠানো হচ্ছে',delivered:'পৌঁছে গেছে',cancelled:'বাতিল'};
const NEXT={new:['accepted','✅ গ্রহণ করুন'],accepted:['ready','🛵 তৈরি হয়েছে'],ready:['delivered','📦 পৌঁছে গেছে']};
const tel=p=>p?`<a href="tel:${esc(String(p).replace(/[^\d+]/g,''))}">📞 কল</a>`:'';
const map=(a,b)=>a!=null&&b!=null?` · <a target="_blank" rel="noopener" href="https://maps.google.com/?q=${+a},${+b}">📍 ম্যাপ</a>`:'';
export default {title:'খাবার',async render(el,arg){
  const u=await user();
  el.innerHTML='<div class="head"><h2>খাবার অর্ডার</h2><button data-find class="more" aria-label="খাবার খুঁজুন" hidden>🔍</button></div><div class="row"><button data-t="">রেস্টুরেন্ট</button><button data-t="mine">আমার অর্ডার</button><button data-t="shop">আমার দোকান</button></div><div id="fb">লোড হচ্ছে…</div>';
  el.querySelector('.row').onclick=e=>{const t=e.target.dataset.t;if(t!=null)location.hash=t?'food/'+t:'food'};
  const box=el.querySelector('#fb');
  if((arg==='mine'||arg==='shop')&&!u){box.innerHTML='<p><a href="#account">আগে লগইন করুন</a></p>';return}
  try{await (arg==='mine'?orders(box,u,false):arg==='shop'?shop(box,u):browse(box,u,arg,el.querySelector('[data-find]')))}
  catch(e){console.error(e);box.textContent='লোড হয়নি, আবার চেষ্টা করুন।'}
}};
const need=({data,error})=>{if(error)throw error;return data};
async function browse(box,u,open,find){
  const items=need(await db.from('menu_items').select('*').eq('available',true).limit(1000));
  const ids=[...new Set(items.map(i=>i.user_id))];
  const shops=ids.length?need(await db.from('profiles').select('id,name,phone,area,lat,lng').in('id',ids)):[];
  let me=null,term='';
  const d=x=>me&&x.lat!=null?km(me,[x.lat,x.lng]):Infinity;
  const norm=t=>String(t).normalize('NFC').toLowerCase();
  const show=()=>{
    const r=box.querySelector('[data-r]');if(!r)return;
    // "লাগবে", "খাবার" এর মতো সাধারণ শব্দ বাদ; বাকিটা দোকান বা খাবারের নামে খোঁজা
    const words=norm(term).split(/\s+/).filter(w=>w.length>1&&!/^(লাগবে|দরকার|চাই|খাবো|খাব|খুঁজছি|আমার|একটা|খাবার|রেস্টুরেন্ট|হোটেল|lagbe|chai|khabar)$/.test(w));
    const match=t=>words.some(w=>norm(t).includes(w))||hits(words,t);
    const found=shops.map(s=>{const own=items.filter(i=>i.user_id===s.id),dish=words.length?own.filter(i=>match(i.name+' '+i.category)):[];
      return {s,dish,ok:!words.length||dish.length||match(s.name+' '+(s.area||''))}}).filter(x=>x.ok).sort((a,b)=>d(a.s)-d(b.s)||0);
    r.innerHTML=found.map(({s,dish})=>`<div class="card"><b>${esc(s.name)}</b><br><small>${esc(s.area||'')}${d(s)<Infinity?' · '+bn(d(s))+' কিমি':''}</small>${dish.length?'<br>'+dish.slice(0,4).map(i=>`${esc(i.name)} ${bn(i.price)}৳`).join(', '):''}<br>${tel(s.phone)}${map(s.lat,s.lng)}<button data-shop="${esc(s.id)}">মেনু দেখুন ও অর্ডার করুন</button></div>`).join('')||(shops.length?'<p>এই নামে কোনো খাবার বা রেস্টুরেন্ট পাওয়া যায়নি।</p>':'<p>এখনো কোনো রেস্টুরেন্ট মেনু দেয়নি।</p>');
  };
  const near=()=>locate().then(x=>{me=[x.lat,x.lng];const b=box.querySelector('[data-near]');if(b)b.textContent='✅ কাছেরগুলো আগে: '+x.name;show()},
    ()=>{const b=box.querySelector('[data-near]');if(b)b.textContent='📍 Location চালু করে চাপুন'});
  const list=()=>{
    box.innerHTML=`<input data-q type="search" placeholder="যেমন: বিরিয়ানি, বা রেস্টুরেন্টের নাম" aria-label="খাবার খুঁজুন" value="${esc(term)}"${term?'':' hidden'}><button data-near>📍 কাছেরগুলো আগে দেখান</button><div data-r></div>`;
    box.oninput=e=>{if(e.target.matches('[data-q]')){term=e.target.value;show()}};
    find.hidden=false;show();near();
  };
  const menu=id=>{
    const s=shops.find(x=>x.id===id),mine=items.filter(i=>i.user_id===id);let at=null;
    find.hidden=true;
    box.innerHTML=`<button data-back>← ফিরে যান</button><h2>${esc(s.name)}</h2><p>${tel(s.phone)}${map(s.lat,s.lng)}</p>`+[...new Set(mine.map(i=>i.category))].map(c=>`<h2>${esc(c)}</h2>`+mine.filter(i=>i.category===c).map(i=>`<label>${esc(i.name)}, ${bn(i.price)} টাকা<input type="number" min="0" max="50" value="0" data-id="${i.id}"></label>`).join('')).join('')+
      '<b data-total>মোট ০ টাকা</b><input data-a placeholder="পুরো ঠিকানা"><input data-p type="tel" placeholder="মোবাইল নম্বর"><button data-gps>📍 আমার লোকেশন দিন</button><button data-go>অর্ডার করুন</button><p role="status"></p>';
    const m=box.querySelector('[role=status]'),qty=()=>[...box.querySelectorAll('[data-id]')].map(i=>({id:+i.dataset.id,qty:Math.floor(+i.value)})).filter(i=>i.qty>0);
    box.oninput=()=>box.querySelector('[data-total]').textContent=`মোট ${bn(qty().reduce((t,q)=>t+q.qty*mine.find(i=>i.id===q.id).price,0))} টাকা`;
    box.onclick=async e=>{const b=e.target;
      if(b.matches('[data-back]')){box.oninput=null;box.onclick=click;list()}
      else if(b.matches('[data-gps]'))locate().then(x=>{at=x;b.textContent='✅ লোকেশন: '+x.name},()=>m.textContent='Location চালু করে অনুমতি দিন।');
      else if(b.matches('[data-go]')){
        if(!u){m.innerHTML='<a href="#account">অর্ডার করতে লগইন করুন</a>';return}
        b.disabled=true;
        const {data,error}=await db.rpc('place_order',{p_restaurant:id,p_items:qty(),p_address:box.querySelector('[data-a]').value,p_phone:box.querySelector('[data-p]').value,p_lat:at?.lat??null,p_lng:at?.lng??null});
        if(error){b.disabled=false;m.textContent='অর্ডার হয়নি। খাবার, ঠিকানা ও সঠিক মোবাইল নম্বর দিন।'}
        else m.innerHTML=`অর্ডার পাঠানো হয়েছে, মোট ${bn(data)} টাকা। <a href="#food/mine">অবস্থা দেখুন</a>`;
      }};
  };
  const click=e=>{const b=e.target;
    if(b.dataset.shop)menu(b.dataset.shop);
    else if(b.matches('[data-near]'))near()};
  // ওপরের 🔍 চাপলে লেখার ঘর খোলে, আবার চাপলে বন্ধ হয়
  find.onclick=()=>{const i=box.querySelector('[data-q]');if(!i)return;i.hidden=!i.hidden;
    if(i.hidden){i.value=term='';show()}else i.focus()};
  box.onclick=click;list();
  if(shops.some(s=>s.id===open))menu(open);
}
async function orders(box,u,seller){
  const draw=async()=>{
    const data=need(await db.from('orders').select('*').eq(seller?'restaurant_id':'user_id',u.id).order('created_at',{ascending:false}).limit(30));
    const ids=[...new Set(data.map(o=>o.restaurant_id).filter(Boolean))];
    const ph=seller||!ids.length?[]:need(await db.from('profiles').select('id,phone').in('id',ids));
    box.innerHTML=data.map(o=>{const n=seller&&NEXT[o.status];return `<div class="card"><b>#${o.id} · ${ST[o.status]||esc(o.status)}</b><br>${seller?'':esc(o.restaurant)+'<br>'}${o.items.map(i=>`${esc(i.name)} × ${bn(i.qty)}`).join(', ')}<br>মোট ${bn(o.total)} টাকা<br><small>${esc(o.address)}</small><br>${tel(seller?o.phone:ph.find(p=>p.id===o.restaurant_id)?.phone)}${seller?map(o.lat,o.lng):''}${n?`<button data-id="${o.id}" data-s="${n[0]}">${n[1]}</button>`:''}${o.status==='new'?`<button data-id="${o.id}" data-s="cancelled">বাতিল করুন</button>`:''}</div>`}).join('')||'<p>এখনো কোনো অর্ডার নেই।</p>';
  };
  box.onclick=async e=>{const b=e.target.closest('[data-s]');if(!b)return;b.disabled=true;
    const {error}=await db.rpc('set_order_status',{p_id:+b.dataset.id,p_status:b.dataset.s});
    if(error)alert('বদলানো যায়নি।');await draw()};
  await draw();
  const t=setInterval(()=>box.isConnected?draw().catch(()=>{}):clearInterval(t),15000);
}
async function shop(box,u){
  const me=need(await db.from('profiles').select('name,phone,lat').eq('id',u.id).maybeSingle());
  if(!me?.phone){box.innerHTML='<div class="card">আগে দোকানের নাম, ফোন ও লোকেশন দিয়ে প্রোফাইল তৈরি করুন।<br><a href="#account/service">প্রোফাইল তৈরি করুন</a></div>';return}
  box.innerHTML=`<p><b>${esc(me.name)}</b> · <a href="#account/service">নাম/ফোন/লোকেশন বদলান</a></p><h2>মেনুতে খাবার যোগ করুন</h2><input data-c list="fcats" maxlength="40" autocomplete="off" placeholder="খাবারের ধরন বাছুন বা নিজে লিখুন"><datalist id="fcats">${opts(foodCats)}</datalist><input data-n maxlength="80" placeholder="খাবারের নাম"><input data-p type="number" min="1" placeholder="দাম (টাকা)"><button data-add>যোগ করুন</button><p role="status"></p><div data-menu></div><h2>আসা অর্ডার</h2><div data-orders></div>`;
  const q=s=>box.querySelector(s);
  const draw=async()=>{const d=need(await db.from('menu_items').select('*').eq('user_id',u.id).order('category'));
    q('[data-menu]').innerHTML=d.map(i=>`<div class="card">${esc(i.category)} · <b>${esc(i.name)}</b> · ${bn(i.price)} টাকা<button data-del="${i.id}">মুছুন</button></div>`).join('')};
  q('[data-add]').onclick=async()=>{const name=q('[data-n]').value.trim(),price=Math.floor(+q('[data-p]').value);
    const category=q('[data-c]').value.trim();
    const {error}=name&&category&&price>0?await db.from('menu_items').insert({category,name,price}):{error:1};
    q('[role=status]').textContent=error?'ধরন, নাম ও সঠিক দাম দিন।':'যোগ হয়েছে।';
    if(!error){q('[data-n]').value=q('[data-p]').value='';await draw()}};
  q('[data-menu]').onclick=async e=>{const id=e.target.dataset.del;if(!id)return;await db.from('menu_items').delete().eq('id',+id);await draw()};
  await draw();await orders(q('[data-orders]'),u,true);
}
