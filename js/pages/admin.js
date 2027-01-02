import {db,esc,bn,ago} from '../core.js';
import money,{adRules} from './admin-money.js';
import {slideAdmin} from '../slides.js';
import {groups} from '../data/groups.js';

const css=`<style>.ad{max-width:600px;margin:auto}.ad h2{font-size:20px;margin:8px 0}.ad .tiles{display:grid;grid-template-columns:1fr 1fr;gap:8px}
body .ad .tiles a{display:block;padding:14px;border:1px solid var(--line);border-radius:14px;background:var(--card);color:var(--ink);text-decoration:none;font-weight:700}
body .ad a.red{display:block;padding:16px;border-radius:16px;background:#b91c1c;color:#fff;text-decoration:none;font-weight:700;margin-bottom:8px}
.ad .acts2{display:flex;gap:6px;flex-wrap:wrap}.ad .acts2>*{flex:1}body .ad .acts2 button{margin:0}body .ad button.bad{background:#b91c1c;color:#fff}body .ad button.good{background:#166534;color:#fff}
.ad img,.ad video{width:100%;max-height:260px;object-fit:contain;background:#000;border-radius:10px}</style>`;
const file=p=>!p.images?.[0]?'':p.media_type==='video'?`<video controls preload="metadata" src="${esc(p.images[0])}"></video>`:`<img loading="lazy" alt="" src="${esc(p.images[0])}">`;
const must=r=>{if(r.error)throw r.error;return r.data};
const btn=(act,id,text,cls='')=>`<button type="button" class="${cls}" data-act="${act}" data-id="${esc(id)}">${text}</button>`;
const ask=()=>confirm('আপনি কি নিশ্চিত?');
// কাজ করে পাতাটি আবার আঁকা
function actions(box,acts,redraw){box.onclick=async e=>{const b=e.target.closest('[data-act]');if(!b)return;const [fn,danger]=[].concat(acts[b.dataset.act]);if(danger&&!ask())return;b.disabled=true;
  try{must(await fn(b.dataset.id));await redraw()}catch(err){console.error(err);b.disabled=false;alert('কাজটি হয়নি।')}}}

const kind=r=>/অশ্লীল|আপত্তিকর/.test(r)?'অশ্লীল':/চুরি|কপিরাইট|copyright/i.test(r)?'কপিরাইট':'নিয়ম ভাঙা';
async function openReports(){return must(await db.from('reports').select('id,post_id,community_id,reason,created_at').eq('done',false).order('created_at',{ascending:false}).limit(500))}
async function reports(box){
  const rows=await openReports(),g=new Map();
  for(const r of rows){const k=r.post_id?'p'+r.post_id:r.community_id?'c'+r.community_id:'r'+r.id;(g.get(k)||g.set(k,[]).get(k)).push(r)}
  const ids=rows.map(r=>r.post_id).filter(Boolean),posts=ids.length?must(await db.from('posts').select('id,body,images,media_type,blocked').in('id',ids)):[];
  box.innerHTML=[...g].sort((a,b)=>b[1].length-a[1].length).map(([k,l])=>{const p=posts.find(x=>x.id===l[0].post_id);
    return `<div class="card"><b style="color:#dc2626">${[...new Set(l.map(r=>kind(r.reason)))].join(', ')} · ${bn(l.length)} রিপোর্ট</b><p>${esc(p?.body||(l[0].community_id?'কমিউনিটি পোস্ট':'পোস্ট'))}</p>${p?file(p):''}<small>${l.slice(0,3).map(r=>esc(r.reason)).join(' · ')}</small>
    <div class="acts2">${btn('ok',k,'ঠিক আছে','good')}${p?btn('block',k,'ব্লক','bad'):''}${l[0].community_id?btn('delc',k,'মুছুন','bad'):''}</div></div>`}).join('')||'<p>কোনো রিপোর্ট বাকি নেই।</p>';
  const done=k=>db.from('reports').update({done:true}).in('id',g.get(k).map(r=>r.id));
  actions(box,{ok:[done],block:[async k=>{const r=await db.from('posts').update({blocked:true}).eq('id',g.get(k)[0].post_id);return r.error?r:done(k)},true],
    delc:[async k=>{const r=await db.from('community').delete().eq('id',g.get(k)[0].community_id);return r.error?r:done(k)},true]},()=>reports(box));
}

// দেখা হলে নিজে থেকেই পুরাতনে যাবে: ভিডিও ৩ সেকেন্ড চললে, ছবি ৩ সেকেন্ড পর্দায় থাকলে
function autoSee(list){
  const mark=async card=>{if(card.dataset.seen)return;card.dataset.seen=1;
    const {error}=await db.from('post_reviews').upsert({post_id:+card.dataset.post},{ignoreDuplicates:true});
    if(error)delete card.dataset.seen;else card.insertAdjacentHTML('afterbegin','<small style="display:block;color:#16a34a">✓ দেখা হয়েছে</small>')};
  list.querySelectorAll('[data-post]').forEach(card=>{const v=card.querySelector('video');
    if(v){v.ontimeupdate=()=>{if(v.currentTime>=Math.min(3,v.duration*.9))mark(card)};return}
    let t;new IntersectionObserver(([e],o)=>{clearTimeout(t);if(e.isIntersecting)t=setTimeout(()=>{if(card.isConnected){mark(card);o.disconnect()}},3000)},{threshold:.6}).observe(card)});
}

const content=type=>async function(box){
  let old=false,q='';
  box.innerHTML='<div class="acts2"><button type="button"></button><button type="button"></button></div><input type="search" placeholder="নাম বা ক্যাটাগরি লিখে খুঁজুন" aria-label="খুঁজুন"><div></div>';
  const [a,b]=box.querySelectorAll('button'),input=box.querySelector('input'),list=box.lastElementChild;
  const draw=async()=>{const d=must(await db.rpc('admin_posts',{p_type:type,p_old:old,p_q:q}));
    a.textContent=`নতুন ${bn(d.new)}`;b.textContent=`পুরাতন ${bn(d.old)}`;a.style.opacity=old?.5:1;b.style.opacity=old?1:.5;
    list.innerHTML=d.rows.map(p=>`<div class="card" data-post="${p.id}"><b>${esc(p.body||'লেখা ছাড়া')}</b><br><small>${esc(p.name||'ব্যবহারকারী')} · ${esc(p.category)} · ${ago(p.created_at)}${p.blocked?' · ব্লক করা':''}</small>${file(p)}
      <div class="acts2">${old?btn('unsee',p.id,'নতুনে ফেরান'):''}${p.blocked?btn('open',p.id,'ব্লক তুলুন'):btn('block',p.id,'ব্লক','bad')}</div>
      <div class="acts2">${btn('ai',p.id,p.extra?.ai?'AI লেবেল তুলুন':'AI লেবেল দিন')}${btn('del',p.id,'মুছুন')}</div></div>`).join('')||'<p>কিছু নেই।</p>';
    if(!old)autoSee(list);
    const set=(id,v)=>db.from('posts').update(v).eq('id',id);
    actions(list,{unsee:[id=>db.from('post_reviews').delete().eq('post_id',id)],
      block:[id=>set(id,{blocked:true}),true],open:[id=>set(id,{blocked:false})],del:[id=>db.from('posts').delete().eq('id',id),true],
      ai:[id=>{const x=d.rows.find(p=>String(p.id)===id).extra||{};return set(id,{extra:{...x,ai:!x.ai}})}]},draw)};
  a.onclick=()=>{old=false;draw()};b.onclick=()=>{old=true;draw()};
  let t;input.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{q=input.value.trim();draw()},400)};
  await draw();
};

async function users(box){
  box.innerHTML='<input type="search" placeholder="নাম, ফোন, ক্যাটাগরি বা এলাকা" aria-label="খুঁজুন"><div></div>';
  const input=box.firstChild,list=box.lastChild;
  const draw=async(p_act=null,p_id=null)=>{const d=must(await db.rpc('admin_users',{p_q:input.value.trim(),p_act,p_id}));
    list.innerHTML=d.map(u=>`<div class="card"><b>${esc(u.name||'নাম নেই')}</b>${u.blocked?' · ব্লক':''}${u.banned?' · আপলোড বন্ধ':''}<br><small>${esc([u.category,u.phone,u.area,u.country].filter(Boolean).join(' · '))}</small>
      <div class="acts2">${u.blocked||u.banned?btn('unblock',u.id,'ব্লক / আপলোড বন্ধ তুলুন','good'):btn('block',u.id,'ইউজার ব্লক','bad')}${u.category?btn('noservice',u.id,'সেবা প্রোফাইল সরান'):''}<a href="#user/${esc(u.id)}">প্রোফাইল ›</a></div></div>`).join('')||'<p>কেউ নেই।</p>'};
  list.onclick=async e=>{const b=e.target.closest('[data-act]');if(!b||(b.dataset.act!=='unblock'&&!ask()))return;try{await draw(b.dataset.act,b.dataset.id)}catch{alert('কাজটি হয়নি।')}};
  let t;input.oninput=()=>{clearTimeout(t);t=setTimeout(draw,400)};
  await draw();
}

async function ads(box){
  const d=must(await db.from('ads').select('*').order('created_at',{ascending:false}).limit(40));
  box.innerHTML=d.sort((a,b)=>a.approved-b.approved).map(a=>`<div class="card"><b>${esc(a.title)}</b> · ${a.approved?'চলছে/অনুমোদিত':'অপেক্ষায়'}<br><small>${bn(a.days)} দিন, ${bn(a.daily_budget)} টাকা, ${esc(a.area)}</small>${a.images?.[0]?`<img alt="" src="${esc(a.images[0])}">`:''}<div class="acts2">${a.approved?'':btn('ok',a.id,'অনুমোদন','good')}${btn('no',a.id,'বাতিল / মুছুন','bad')}</div></div>`).join('')||'<p>কিছু নেই।</p>';
  actions(box,{ok:[id=>db.from('ads').update({approved:true}).eq('id',id)],no:[id=>db.from('ads').delete().eq('id',id),true]},()=>ads(box));
}

async function notice(box){
  const c=must(await db.from('settings').select('*').single());
  box.innerHTML=`<label>হোম পেজের নোটিশ<textarea>${esc(c.notice)}</textarea></label><label>নিয়ম ও নীতিমালা<textarea rows="8">${esc(c.rules)}</textarea></label>
  <label><input type="checkbox"${c.uploads_on?' checked':''} style="width:auto"> পোস্ট আপলোড চালু</label><br><button type="button">সেভ করুন</button><p role="status"></p>`;
  const [n,r]=box.querySelectorAll('textarea'),[u]=box.querySelectorAll('input');
  box.querySelector('button').onclick=async()=>{const {error}=await db.from('settings').update({notice:n.value,rules:r.value,uploads_on:u.checked}).eq('id',1);box.querySelector('p').textContent=error?'সেভ হয়নি।':'সেভ হয়েছে।'};
}

// সাধারণ তালিকা: দেখা ও মোছা
const table=name=>async function draw(box,del=null){
  const d=must(await db.rpc('admin_table',{p_table:name,p_delete:del}));
  box.innerHTML=d.map(x=>`<div class="card">${Object.entries(x).filter(([k,v])=>v!=null&&v!==''&&!/(^id$|_id$|^lat$|^lng$|^owner|^user|^reporter)/.test(k)).slice(0,7).map(([k,v])=>/^https:.*\.(jpe?g|png|webp)/i.test(v)?`<img alt="" src="${esc(v)}">`:`<div><small>${esc(k)}:</small> ${esc(typeof v==='object'?JSON.stringify(v):v)}</div>`).join('')}${x.id!=null?`<div class="acts2">${btn('del',x.id,'মুছুন','bad')}</div>`:''}</div>`).join('')||'<p>কিছু নেই।</p>';
  box.onclick=async e=>{const b=e.target.closest('[data-act]');if(b&&ask())try{await draw(box,b.dataset.id)}catch{alert('কাজটি হয়নি।')}};
};

const opt=o=>Object.entries(o).map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join('');
const save=async(t,id,data)=>must(await db.rpc('admin_save',{p_table:t,p_id:id,p_data:data}));
const OPS={gp:'গ্রামীণফোন',robi:'রবি',airtel:'এয়ারটেল',banglalink:'বাংলালিংক',teletalk:'টেলিটক'};
const ST={new:'নতুন',accepted:'রান্না হচ্ছে',ready:'পাঠানো হচ্ছে',delivered:'পৌঁছে গেছে',cancelled:'বাতিল'};

async function orders(box){
  const d=must(await db.rpc('admin_table',{p_table:'orders'}));
  box.innerHTML=d.map(o=>`<div class="card"><b>#${o.id} · ${esc(o.restaurant)}</b><br>${(o.items||[]).map(i=>`${esc(i.name)} × ${bn(i.qty)}`).join(', ')}<br>মোট ${bn(o.total)} টাকা<br><small>${esc(o.address)} · <a href="tel:${esc(o.phone)}">${esc(o.phone)}</a></small><select data-id="${o.id}" aria-label="অর্ডারের অবস্থা">${opt(ST)}</select></div>`).join('')||'<p>কোনো অর্ডার নেই।</p>';
  box.querySelectorAll('select').forEach((s,i)=>{s.value=d[i].status;s.onchange=async()=>{try{await save('orders',s.dataset.id,{status:s.value})}catch{alert('হয়নি।');orders(box)}}});
}

// জরুরি নম্বর ও সিম কোড: যোগ, যাচাই, মোছা
const listed=(t,fields,title,yes)=>async function draw(box){
  const d=must(await db.rpc('admin_table',{p_table:t}));
  box.innerHTML=`<form class="card">${fields.map(([k,l,o])=>o?`<select name="${k}" aria-label="${l}">${opt(o)}</select>`:`<input name="${k}" placeholder="${l}" aria-label="${l}" required>`).join('')}<button>নতুন যোগ করুন</button></form>`+
    d.map(x=>`<div class="card">${title(x)}<br><small>${x.verification_status==='verified'?'যাচাই করা':'যাচাই বাকি'}</small><div class="acts2">${x.verification_status==='verified'?'':btn('ok',x.id,'যাচাই হয়েছে','good')}${btn('del',x.id,'মুছুন','bad')}</div></div>`).join('');
  box.querySelector('form').onsubmit=async e=>{e.preventDefault();const v=Object.fromEntries(new FormData(e.target));if(v.country_code)v.country_code=v.country_code.trim().toUpperCase();
    try{await save(t,null,{...v,verification_status:yes});await draw(box)}catch(err){console.error(err);alert('যোগ হয়নি। তথ্যগুলো ঠিক আছে কিনা দেখুন।')}};
  box.onclick=async e=>{const b=e.target.closest('[data-act]');if(!b)return;const del=b.dataset.act==='del';if(del&&!ask())return;
    try{if(del)must(await db.rpc('admin_table',{p_table:t,p_delete:b.dataset.id}));else await save(t,b.dataset.id,{verification_status:'verified',verified_at:new Date().toISOString()});await draw(box)}catch{alert('কাজটি হয়নি।')}};
};
const numbers=listed('emergency_numbers',[['country_code','দেশের কোড (যেমন BD)'],['service_type','ধরন',{general:'সাধারণ',ambulance:'অ্যাম্বুলেন্স',police:'পুলিশ',fire:'ফায়ার',disaster:'দুর্যোগ',child:'শিশু',other:'অন্যান্য'}],['label','নাম'],['phone','ফোন নম্বর'],['source_url','তথ্যসূত্রের লিংক']],x=>`<b>${esc(x.label)}</b> · ${esc(x.phone)} · ${esc(x.country_code)}`,'unverified');
const codes=listed('sim_ussd_codes',[['operator','সিম',OPS],['category','ধরন'],['label','নাম'],['code','কোড'],['source_url','তথ্যসূত্রের লিংক']],x=>`<b>${esc(OPS[x.operator])}: ${esc(x.label)}</b> · ${esc(x.code)}`,'pending');

async function candidates(box){
  const d=must(await db.rpc('admin_table',{p_table:'sim_code_candidates'})).filter(x=>x.status==='pending');
  box.innerHTML=d.map(x=>`<div class="card"><b>${esc(OPS[x.operator]||'অজানা')}</b> · ${esc(x.source_title)}<p>${esc(x.source_excerpt)}</p>${/^https:/.test(x.source_url)?`<a target="_blank" rel="noopener" href="${esc(x.source_url)}">সূত্র দেখুন</a>`:''}<div class="acts2">${btn('reviewed',x.id,'দেখা হয়েছে','good')}${btn('dismissed',x.id,'বাদ দিন')}</div></div>`).join('')||'<p>কিছু বাকি নেই।</p>';
  box.onclick=async e=>{const b=e.target.closest('[data-act]');if(b)try{await save('sim_code_candidates',b.dataset.id,{status:b.dataset.act});await candidates(box)}catch{alert('হয়নি।')}};
}

async function categories(box){
  box.innerHTML=`<div class="card"><b>নতুন ক্যাটাগরি</b><select aria-label="ভাগ">${opt(Object.fromEntries(groups.map((g,i)=>[i,g[0]+' '+g[1]])))}</select><input maxlength="60" placeholder="ক্যাটাগরির নাম" aria-label="ক্যাটাগরির নাম"><button type="button">যোগ করুন</button></div><div></div>`;
  const pick=box.querySelector('select'),input=box.querySelector('input'),list=box.lastElementChild;
  const op=async o=>{try{must(await db.rpc('admin_category',{p_op:o}));const c=must(await db.from('settings').select('cat_edits').single());localStorage.setItem('sb-cats',JSON.stringify(c.cat_edits));alert('সেভ হয়েছে।');location.reload()}catch(e){console.error(e);alert('হয়নি।')}};
  const draw=()=>list.innerHTML=(groups[pick.value]?.[2]||[]).map(c=>`<div class="card"><b>${esc(c)}</b><div class="acts2">${btn('rename',c,'নাম বদলান')}${btn('hide',c,'সরান','bad')}</div></div>`).join('');
  pick.onchange=draw;draw();
  box.querySelector('button').onclick=()=>{const n=input.value.trim().normalize();if(n)op(['add',+pick.value,n])};
  list.onclick=e=>{const b=e.target.closest('[data-act]');if(!b)return;const old=b.dataset.id;
    if(b.dataset.act==='hide'){if(ask())op(['hide',old])}else{const n=prompt('নতুন নাম',old)?.trim().normalize();if(n&&n!==old)op(['rename',old,n])}};
}

// নতুন বিভাগ যোগ করতে এখানে একটি লাইন দিন: [ঠিকানা, নাম, কাজ]
const sections=[
  ['videos','🎬 ভিডিও',content('video')],['posts','📝 পোস্ট',content('image')],
  ['users','👥 ব্যবহারকারী ও সেবা',users],['ads','📢 বিজ্ঞাপন',ads],
  ['banners','🖼 ব্যানার',async box=>slideAdmin(box)],['money','৳ আয় ও মনিটাইজেশন',box=>money(box)],['adrules','📐 বিজ্ঞাপনের নিয়ম',adRules],
  ['notice','📌 নোটিশ, নিয়ম, আপলোড',notice],['community','☺ কমিউনিটি',table('community')],
  ['share','🤝 দেওয়া-নেওয়া',table('sb_items')],['blood','🩸 রক্তের আবেদন',table('sb_blood_requests')],
  ['donors','❤ রক্তদাতা',table('sb_donors')],['help','🆘 সাহায্য',table('sb_help_records')],
  ['food','🍔 খাবারের মেনু',table('menu_items')],['places','🏥 জরুরি স্থান',table('emergency_places')],
  ['placereports','⚠ স্থানের রিপোর্ট',table('emergency_place_reports')],['messages','✉ যোগাযোগ বার্তা',table('contact_messages')],
  ['orders','🧾 অর্ডার',orders],['numbers','☎ জরুরি নম্বর',numbers],['sim','📱 সিম কোড',codes],['simnew','🔎 নতুন পাওয়া কোড',candidates],['categories','▦ ক্যাটাগরি',categories]
];

export default {async render(el,arg){
  const key=String(arg||'').replace(/^admin-?/,''),s=sections.find(x=>x[0]===key);
  el.innerHTML=css+'<div class="ad"></div>';const root=el.lastChild;
  try{
    if(key){
      root.innerHTML=`<h2><a href="#account/admin" style="color:var(--ink);text-decoration:none">←</a> ${key==='reports'?'🚨 জরুরি রিপোর্ট':s?.[1]||''}</h2><div></div>`;
      await (key==='reports'?reports:s[2])(root.lastChild);return;
    }
    const [st,rep,v,p]=await Promise.all([db.rpc('admin_stats'),openReports(),db.rpc('admin_posts',{p_type:'video',p_old:false}),db.rpc('admin_posts',{p_type:'image',p_old:false})]);
    const count=k=>rep.filter(r=>kind(r.reason)===k).length,n={videos:v.data?.new,posts:p.data?.new,ads:st.data?.ads,users:st.data?.users};
    root.innerHTML=`<h2>অ্যাডমিন ডেস্ক</h2><a class="red" href="#account/admin-reports">🚨 জরুরি রিপোর্ট · ${bn(rep.length)}<br><small>অশ্লীল ${bn(count('অশ্লীল'))} · কপিরাইট ${bn(count('কপিরাইট'))} · নিয়ম ভাঙা ${bn(count('নিয়ম ভাঙা'))}</small></a>
      <div class="tiles">${sections.map(([k,t])=>`<a href="#account/admin-${k}">${t}${n[k]!=null?`<br><small>${bn(n[k])}${k==='videos'||k==='posts'?' নতুন':k==='ads'?' অপেক্ষায়':' জন'}</small>`:''}</a>`).join('')}</div><p><a href="#account/me">আমার প্রোফাইল ›</a></p>`;
  }catch(e){console.error(e);root.innerHTML+='<p>অ্যাডমিন তথ্য লোড হয়নি।</p><a href="#account/admin">ডেস্কে ফিরুন</a>'}
}};
