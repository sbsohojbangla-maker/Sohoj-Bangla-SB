import {db,esc,user} from '../core.js';
import {A as areas} from '../data/locations.js';

const CATS={ambulance:['🚑','অ্যাম্বুলেন্স'],hospital:['🏥','হাসপাতাল'],police:['👮','পুলিশ'],fire:['🚒','ফায়ার সার্ভিস'],clinic:['🩺','ক্লিনিক'],rescue:['🛟','রেসকিউ'],government:['🏛️','সরকারি সহায়তা'],child_support:['🧒','শিশু সহায়তা'],utility:['💡','বিদ্যুৎ/পানি'],all:['🔎','সব সেবা']};
const MAIN=['ambulance','hospital','police','fire'];
const TAGS={ambulance:['emergency=ambulance_station','amenity=ambulance_station','healthcare=ambulance'],hospital:['amenity=hospital','healthcare=hospital'],clinic:['amenity=clinic','amenity=doctors','healthcare=clinic','healthcare=doctor'],police:['amenity=police'],fire:['amenity=fire_station'],rescue:['emergency=rescue_station','emergency=water_rescue','emergency=mountain_rescue'],government:['office=government'],child_support:['social_facility:for=child','social_facility=orphanage'],utility:['office=energy_supplier','office=water_utility','office=utility']};
const NUMBERS={ambulance:['ambulance','general'],hospital:['ambulance','general'],clinic:['ambulance','general'],police:['police','general'],fire:['fire','general'],rescue:['general','fire','disaster'],government:['disaster','other','general'],child_support:['child','other','general'],utility:['general'],general:['general'],all:['general','ambulance','police','fire','child','disaster','other']};
const LANG={BD:'bn',IN:'hi',PK:'ur',NP:'ne',SA:'ar',AE:'ar',QA:'ar',KW:'ar',OM:'ar',US:'en',GB:'en',CA:'en',AU:'en',SG:'en',JP:'ja',KR:'ko',DE:'de',FR:'fr',IT:'it',MY:'ms'};
const COUNTRIES=[['BD','বাংলাদেশ'],['IN','India'],['US','United States'],['GB','United Kingdom'],['CA','Canada'],['AU','Australia'],['SA','Saudi Arabia'],['AE','UAE'],['QA','Qatar'],['KW','Kuwait'],['OM','Oman'],['MY','Malaysia'],['SG','Singapore'],['PK','Pakistan'],['NP','Nepal'],['IT','Italy'],['JP','Japan'],['KR','Korea'],['DE','Germany'],['FR','France']];
const OVERPASS=['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter'];
const SIMS={
 'Grameenphone':[['ব্যালেন্স','*566#'],['নিজের নম্বর','*2#'],['ইন্টারনেট','*121*1*4#'],['মিনিট/প্যাকেজ','*121*1*2#'],['মেনু ও অফার','*121#'],['ইমার্জেন্সি ব্যালেন্স','*121*1#'],['কাস্টমার কেয়ার','121']],
 'Robi':[['ব্যালেন্স','*222#'],['নিজের নম্বর','*2#'],['ইন্টারনেট','*8444*88#'],['মিনিট','*222*3#'],['SMS','*222*12#'],['মেনু ও অফার','*123#'],['ইমার্জেন্সি ব্যালেন্স','*8#'],['কাস্টমার কেয়ার','123']],
 'Airtel':[['ব্যালেন্স','*778#'],['নিজের নম্বর','*2#'],['ইন্টারনেট','*3#'],['মিনিট','*778*0#'],['SMS','*778*6#'],['মেনু ও অফার','*121#'],['ইমার্জেন্সি ব্যালেন্স','*141#'],['কাস্টমার কেয়ার','121']],
 'Banglalink':[['ব্যালেন্স','*124#'],['নিজের নম্বর','*511#'],['ইন্টারনেট','*5000*500#'],['মিনিট','*124*2#'],['SMS','*124*3#'],['অফার','*888#'],['ইমার্জেন্সি ব্যালেন্স','*121*5#'],['কাস্টমার কেয়ার','121']],
 'Teletalk':[['ব্যালেন্স','*152#'],['নিজের নম্বর','*551#'],['মেনু','*111#'],['ইমার্জেন্সি ব্যালেন্স','*1122#'],['কাস্টমার কেয়ার','121']]
};
const SIM_KEYS={gp:'Grameenphone',robi:'Robi',airtel:'Airtel',banglalink:'Banglalink',teletalk:'Teletalk'};

export function parseVoice(text){
 const t=String(text||'').toLowerCase().normalize('NFC');
 const match=[[/ambulance|[অএ]্যা?ম্বুলেন্স|এম্বুলেন্স/,'ambulance'],[/child|শিশু|বাচ্চা/,'child_support'],[/hospital|হাসপাতাল|হসপিটাল/,'hospital'],[/clinic|ক্লিনিক|ডাক্তার/,'clinic'],[/police|পুলিশ|থানা/,'police'],[/\bfire\b|ফায়ার|আগুন|দমকল/,'fire'],[/rescue|রেসকিউ|উদ্ধার/,'rescue'],[/electric|utility|বিদ্যুৎ|কারেন্ট|পানি|গ্যাস/,'utility'],[/government|সরকারি|প্রশাসন/,'government'],[/help|emergency|বাঁচাও|সাহায্য|জরুরি|999|৯৯৯/,'general']].find(([re])=>re.test(t));
 const no=/(কল|ফোন)\s*(দিও|দিবেন|দিবা|কোরো|করো|করবেন)\s*না(?![\u0980-\u09ff])|don'?t call/.test(t);
 const call=!no&&/\bcall\b|কল|ফোন|ডাক(?!্তার)|পাঠা|লাগবে/.test(t);
 let area=null;
 const has=n=>new RegExp('(^|[\\s,।])'+n.normalize('NFC').replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(ে|তে|য়|র|ের)?($|[\\s,।?!])').test(t);
 for(const [district,thanas] of areas){for(const x of thanas){if(x[0]!=='সদর'&&has(x[0])){area={name:x[0]+', '+district,lat:x[1],lon:x[2]};break}}
  if(!area&&has(district)&&thanas[0])area={name:district,lat:thanas[0][1],lon:thanas[0][2]};if(area)break}
 const place=area?'':(t.match(/\b(?:in|at) ([a-z][a-z .'-]+?)(?: please)?[.?!]?$/)?.[1]||'');
 return {type:match?.[1]||null,call,area,place};
}

const safe=p=>String(p||'').replace(/[^+0-9*#]/g,'');
const tel=p=>'tel:'+encodeURIComponent(safe(p));
const km=(a,b)=>{const r=Math.PI/180,x=Math.sin((b.lat-a.lat)*r/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin((b.lon-a.lon)*r/2)**2;return 12742*Math.asin(Math.sqrt(x))};
const timed=(url,opt={},ms=8000)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);return fetch(url,{...opt,signal:c.signal}).finally(()=>clearTimeout(t))};
const cache=new Map();

const CSS=`.eh{max-width:520px;margin:auto;padding:12px 12px 32px;color:var(--ink,#eaf0ff)}
.eh h2{margin:0;font-size:20px}.eh h3{margin:0;font-size:17px}.eh small{color:var(--soft,#aab6d0)}
.eh button,.eh input,.eh select,.eh .btn{font:inherit;min-height:44px;border-radius:12px;border:1px solid var(--line,#34405d);background:var(--card,#151c30);color:var(--ink,#eaf0ff);padding:8px 12px;box-sizing:border-box}
.eh .btn{display:flex;align-items:center;justify-content:center;text-decoration:none;font-weight:700}
.eh .red{background:#c62828;border-color:#c62828;color:#fff;font-weight:700}
.eh .head,.eh .row{display:flex;gap:8px;align-items:center}.eh .head{justify-content:space-between}
.eh .row>input{flex:1;min-width:0}.eh .wide{width:100%;margin:10px 0;min-height:58px;font-size:18px;border-radius:30px}
.eh .grid{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}
.eh .grid button{grid-column:span 2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:70px;padding:6px;font-size:13px}
.eh .grid button span{font-size:24px}.eh .grid .main{grid-column:span 3;min-height:92px;font-size:16px;font-weight:700;border-left:5px solid var(--c)}
.eh .item{display:flex;gap:10px;align-items:center;padding:12px;margin-top:8px;border:1px solid var(--line,#34405d);border-radius:12px;background:var(--card,#151c30)}
.eh .item>div{flex:1;min-width:0;overflow-wrap:anywhere}.eh .item a{color:inherit}
.eh summary{cursor:pointer;padding:12px 0;font-weight:700}.eh form{display:grid;gap:8px}.eh [hidden]{display:none!important}
.eh :focus-visible{outline:3px solid #ffb300;outline-offset:2px}`;
const COLORS={ambulance:'#e53935',hospital:'#00a86b',police:'#2979ff',fire:'#ff7a00'};
const tile=k=>`<button type="button" data-cat="${k}"${COLORS[k]?` class="main" style="--c:${COLORS[k]}"`:''}><span aria-hidden="true">${CATS[k][0]}</span>${CATS[k][1]}</button>`;

export default {async render(root){
 let cc='BD';try{cc=localStorage.getItem('eh-country')||'BD'}catch{}
 root.innerHTML=`<section class="eh"><style>${CSS}</style>
 <div class="head"><h2>🆘 জরুরি সেবা</h2><select data-country aria-label="দেশ">${COUNTRIES.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></div>
 <button type="button" class="red wide" data-voice>🎙️ চাপ দিয়ে বলুন</button>
 <input type="search" data-cq placeholder="দেশের নাম লিখে খুঁজুন" aria-label="দেশ খুঁজুন" hidden>
 <div data-call-panel aria-live="assertive"></div>
 <small data-status role="status">যেমন: “অ্যাম্বুলেন্স কল দাও”</small>
 <div data-home style="margin-top:10px"><div class="grid">${Object.keys(CATS).map(tile).join('')}<button type="button" data-sim><span aria-hidden="true">📱</span>SIM কোড</button></div></div>
 <div data-page hidden><div class="row" style="margin-top:10px"><button type="button" data-back>← ফিরুন</button><h3 data-title style="margin:0"></h3></div><div data-actions></div><input type="search" data-filter placeholder="এই তালিকায় নাম, ঠিকানা বা ফোন খুঁজুন" aria-label="তালিকায় খুঁজুন" style="width:100%"></div>
 <div class="row" data-searchbar style="margin-top:12px"><input type="search" data-q placeholder="নাম লিখে খুঁজুন" aria-label="নাম লিখে খুঁজুন"><button type="button" data-find>খুঁজুন</button></div>
 <details data-loc><summary>📍 লোকেশন বদলান</summary><div class="row"><input data-place placeholder="এলাকার নাম (GPS না থাকলে)" aria-label="এলাকা"><button type="button" data-gps>📍 GPS</button></div></details>
 <div data-numbers></div><div data-results aria-live="polite"></div>
 <details><summary>নতুন সেবা যোগ করুন</summary><form data-add>
  <input name="name" required maxlength="120" placeholder="প্রতিষ্ঠানের নাম">
  <select name="service_type">${Object.entries(CATS).filter(([k])=>k!=='all').map(([k,v])=>`<option value="${k}">${v[1]}</option>`).join('')}</select>
  <input name="phone" maxlength="30" placeholder="ফোন নম্বর"><input name="address" required maxlength="240" placeholder="সম্পূর্ণ ঠিকানা">
  <div class="row"><input name="lat" required type="number" step="any" placeholder="Latitude" style="width:0"><input name="lon" required type="number" step="any" placeholder="Longitude" style="width:0"></div>
  <button type="button" data-fill>GPS দিয়ে স্থান বসান</button><button type="submit">জমা দিন</button><small data-add-status></small></form></details>
 <small>তথ্য: © OpenStreetMap contributors ও ব্যবহারকারীদের জমা। ফোন নম্বর পুরোনো হতে পারে।</small></section>`;
 const $=s=>root.querySelector(s);
 const country=$('[data-country]'),status=t=>$('[data-status]').textContent=t,results=$('[data-results]'),panel=$('[data-call-panel]'),placeInput=$('[data-place]'),q=$('[data-q]');
 country.value=cc;
 let countries=COUNTRIES;const cq=$('[data-cq]');
 const fillCountries=()=>{const t=cq.value.trim().toLowerCase(),cur=country.value;const list=countries.filter(([k,n])=>k===cur||(n+' '+k).toLowerCase().includes(t));country.innerHTML=list.map(([k,n])=>`<option value="${esc(k)}">${esc(n)}</option>`).join('');country.value=cur};
 cq.oninput=fillCountries;
 timed('https://restcountries.com/v3.1/all?fields=name,cca2').then(r=>r.json()).then(d=>{countries=d.map(c=>[c.cca2,c.name.common]).sort((a,b)=>a[1].localeCompare(b[1]));fillCountries();cq.hidden=false}).catch(()=>{});
 let selected=null,position=null,numbers=[],seq=0;

 const fallback=()=>country.value==='BD'?[{service_type:'general',phone:'999',label:'জাতীয় জরুরি সেবা'}]:[];
 const national=type=>{const order=NUMBERS[type]||['general'];return [...numbers,...fallback()].filter(n=>order.includes(n.service_type)).sort((a,b)=>(b.phone==='999')-(a.phone==='999')||order.indexOf(a.service_type)-order.indexOf(b.service_type))};
 const drawNumbers=()=>{const btn=n=>`<a class="btn red" style="margin-top:8px" href="${tel(n.phone)}">📞 ${esc(n.phone)} · ${esc(n.label)}</a>`,seen=new Set(),list=national(selected||'general').filter(n=>!seen.has(n.phone)&&seen.add(n.phone));
  $('[data-numbers]').innerHTML=list.length?list.slice(0,2).map(btn).join('')+(list.length>2?`<details><summary>আরও ${list.length-2}টি নম্বর</summary>${list.slice(2).map(btn).join('')}</details>`:''):'<p>এই দেশের যাচাইকৃত জরুরি নম্বর নেই।</p>'};
 const loadNumbers=async()=>{const at=country.value;numbers=[];drawNumbers();
  try{const {data}=await db.from('emergency_numbers').select('*').eq('country_code',at).eq('verification_status','verified');if(at===country.value){numbers=data||[];drawNumbers()}}catch(e){console.warn(e)}};

 const gps=()=>new Promise((ok,no)=>navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>ok({lat:p.coords.latitude,lon:p.coords.longitude,gps:true,time:Date.now()}),no,{enableHighAccuracy:true,timeout:8000,maximumAge:60000}):no());
 const geocode=async text=>{const r=await timed('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes='+country.value.toLowerCase()+'&q='+encodeURIComponent(text));const d=await r.json();if(!d.length)throw Error('not found');return {lat:+d[0].lat,lon:+d[0].lon}};
 const syncCountry=async p=>{try{const r=await timed('https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=3&lat='+p.lat+'&lon='+p.lon,{},3000),a=(await r.json()).address,code=a?.country_code?.toUpperCase();
   if(!code||code===country.value)return;if(![...country.options].some(o=>o.value===code))country.add(new Option(a.country||code,code));country.value=code;loadNumbers()}catch{}};
 const locate=async(force)=>{
  const typed=placeInput.value.trim();
  if(!force&&typed){if(position?.typed!==typed)position={...await geocode(typed),typed};return position}
  if(!force&&position?.gps&&Date.now()-position.time<120000)return position;
  status('লোকেশন নেওয়া হচ্ছে…');position=await gps();placeInput.value='';await syncCountry(position);return position};

 const fromDb=async(at,types,radius)=>{const d=radius/111000,dx=d/Math.max(.1,Math.cos(at.lat*Math.PI/180));
  const {data}=await db.from('emergency_places').select('*').eq('country_code',country.value).eq('is_active',true).in('service_type',types).gte('latitude',at.lat-d).lte('latitude',at.lat+d).gte('longitude',at.lon-dx).lte('longitude',at.lon+dx).limit(100);
  return (data||[]).map(p=>({id:p.id,name:p.name,type:p.service_type,phone:p.phone,address:p.address,lat:p.latitude,lon:p.longitude,source:p.verification_status==='official_verified'?'যাচাইকৃত':'ব্যবহারকারী জমা'}))};
 const osmItem=e=>{const t=e.tags||{},lat=e.lat??e.center?.lat??+e.lat,lon=e.lon??e.center?.lon;const type=Object.keys(TAGS).find(k=>TAGS[k].some(m=>{const [a,b]=m.split('=');return t[a]===b}));
  return {id:'osm',name:t.name||t['name:bn']||t['name:en']||CATS[type]?.[1]||'সেবা',type,phone:(t.phone||t['contact:phone']||t['phone:mobile']||t['contact:mobile']||'').split(/[;,]/)[0].trim(),website:t.website||t['contact:website']||'',address:[t['addr:street'],t['addr:suburb'],t['addr:city']].filter(Boolean).join(', '),lat,lon,source:'OpenStreetMap'}};
 const fromOsm=async(at,types,radius)=>{const body='data='+encodeURIComponent('[out:json][timeout:9];('+types.flatMap(k=>TAGS[k]).map(m=>{const [k,v]=m.split('=');return `nwr(around:${radius},${at.lat},${at.lon})["${k}"="${v}"];`}).join('')+');out center tags;');
  const data=await Promise.any(OVERPASS.map(async u=>{const r=await timed(u,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body},10000);if(!r.ok)throw Error(r.status);return r.json()}));
  return data.elements.map(osmItem).filter(p=>Number.isFinite(p.lat)&&Number.isFinite(p.lon))};
 const nearest=(at,list)=>list.map(p=>({...p,km:km(at,p)})).sort((a,b)=>a.km-b.km).slice(0,50);
 const draw=(list,empty)=>{results.innerHTML=list.length?list.map(p=>`<article class="item"><div><b>${esc(p.name)}</b><br><small>${p.km!=null?p.km.toFixed(1)+' কিমি · ':''}${esc(p.source)}${p.address?'<br>'+esc(p.address):''}</small><br><small><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${+p.lat},${+p.lon}">ম্যাপ</a>${/^https?:\/\//i.test(p.website||'')?` · <a target="_blank" rel="noopener" href="${esc(p.website)}">ওয়েবসাইট</a>`:''}${p.id!=='osm'?` · <a href="#" data-report="${esc(p.id)}">রিপোর্ট</a>`:''}</small></div>${p.phone?`<a class="btn red" href="${tel(p.phone)}" aria-label="কল ${esc(p.name)}">📞 কল</a>`:'<small>নম্বর নেই</small>'}</article>`).join(''):`<p>${empty}</p>`};

 const filter=()=>{const t=$('[data-filter]').value.trim().toLowerCase();results.querySelectorAll('.item').forEach(x=>x.hidden=!!selected&&!x.textContent.toLowerCase().includes(t)&&!x.innerHTML.includes(t||'\u0000'))};
 $('[data-filter]').oninput=filter;
 const search=async(at,type,onPart,radius=15000)=>{const types=type==='all'?Object.keys(TAGS):[type],key=[country.value,type,radius,at.lat.toFixed(3),at.lon.toFixed(3)].join();
  if(cache.has(key))return cache.get(key);
  const own=fromDb(at,types,radius).catch(()=>[]);own.then(l=>l.length&&onPart?.(nearest(at,l)));
  const [a,b]=await Promise.all([own,fromOsm(at,types,radius).catch(()=>null)]);
  const list=nearest(at,[...a,...(b||[])]);if(b)cache.set(key,list);return list};

 const show=async type=>{const my=++seq;results.innerHTML='<p>কাছের সেবা খোঁজা হচ্ছে…</p>';
  try{const at=await locate();const list=await search(at,type,l=>my===seq&&draw(l));if(my!==seq)return;draw(list,'১৫ কিমির মধ্যে কিছু পাওয়া যায়নি। উপরের জরুরি নম্বরে কল করুন।');filter();status(list.length?'কাছ থেকে দূরে সাজানো':'')}
  catch{if(my===seq){results.innerHTML='';$('[data-loc]').open=true;status('লোকেশন পাওয়া যায়নি। GPS চালু করুন বা এলাকার নাম লিখুন।')}}};

 const dial=(phone,name)=>{panel.innerHTML=`<a class="btn red wide" href="${tel(phone)}">📞 কল করুন: ${esc(name)} (${esc(phone)})</a>`;location.href=tel(phone)};
 const callNearest=async(type,at)=>{const my=++seq,nat=national(type)[0];
  panel.innerHTML=(nat?`<a class="btn red wide" href="${tel(nat.phone)}">দেরি না করে ${esc(nat.phone)}-এ কল করুন</a>`:'')+'<small>কাছের প্রতিষ্ঠান খোঁজা হচ্ছে…</small>';
  let hit;
  try{at=at||await locate();let list=await search(at,type);if(!list.some(p=>p.phone))list=await search(at,type,null,40000);if(my!==seq)return;draw(list,'কাছে কিছু পাওয়া যায়নি।');hit=list.find(p=>p.phone)}catch(e){console.warn(e)}
  if(my!==seq)return;
  if(hit)dial(hit.phone,`${hit.name}, ${hit.km.toFixed(1)} কিমি`);
  else if(national(type)[0]){status('কাছের কোনো প্রতিষ্ঠানের নম্বর পাওয়া যায়নি, জাতীয় নম্বরে যাচ্ছে।');const n=national(type)[0];dial(n.phone,n.label)}
  else status('কোনো নম্বর পাওয়া যায়নি। স্থানীয় জরুরি নম্বরে কল করুন।')};

 const home=()=>{seq++;selected=null;$('[data-home]').hidden=false;$('[data-page]').hidden=true;panel.innerHTML=results.innerHTML=q.value='';drawNumbers()};
 const open=type=>{selected=type;panel.innerHTML=q.value=$('[data-filter]').value='';$('[data-filter]').hidden=false;$('[data-home]').hidden=true;$('[data-page]').hidden=false;$('[data-title]').textContent=CATS[type][0]+' '+CATS[type][1];
  $('[data-actions]').innerHTML=`<button type="button" class="red wide" data-auto="${type}">📞 কাছের ${CATS[type][1]}-এ কল</button>`;drawNumbers()};

 const sims=async()=>{seq++;selected='sim';$('[data-filter]').hidden=true;panel.innerHTML='';$('[data-home]').hidden=true;$('[data-page]').hidden=false;$('[data-title]').textContent='📱 SIM কোড';$('[data-actions]').innerHTML=$('[data-numbers]').innerHTML='';
  const render=(data,note)=>{if(selected==='sim')results.innerHTML=`<small>${note}</small>`+Object.entries(data).map(([n,codes])=>`<details><summary>${esc(n)}</summary>${codes.map(([l,c])=>`<div class="item"><div>${esc(l)}<br><b>${esc(c)}</b></div><button type="button" data-copy="${esc(c)}">কপি</button><a class="btn" href="${tel(c)}">ডায়াল</a></div>`).join('')}</details>`).join('')};
  render(SIMS,'প্রাথমিক তালিকা, অপারেটরের সাথে মিলিয়ে নিন');
  try{const {data}=await db.from('sim_ussd_codes').select('operator,label,code').eq('verification_status','verified');if(!data?.length)return;const next={};for(const r of data){const n=SIM_KEYS[r.operator];if(n)(next[n]??=[]).push([r.label,r.code])}render({...SIMS,...next},'যাচাইকৃত কোড যেখানে আছে সেখানে দেখানো হচ্ছে')}catch{}};

 const findName=async()=>{const text=q.value.trim();if(!text)return;const my=++seq;results.innerHTML='<p>খোঁজা হচ্ছে…</p>';
  try{const at=await locate().catch(()=>null);
   const [own,osm]=await Promise.all([
    db.from('emergency_places').select('*').eq('country_code',country.value).eq('is_active',true).ilike('name','%'+text+'%').limit(30).then(r=>r.data||[]).catch(()=>[]),
    timed('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=15&extratags=1&countrycodes='+country.value.toLowerCase()+'&q='+encodeURIComponent(text)).then(r=>r.json()).catch(()=>[])]);
   if(my!==seq)return;
   const list=[...own.map(p=>({id:p.id,name:p.name,phone:p.phone,address:p.address,lat:p.latitude,lon:p.longitude,source:'সাইটের তালিকা'})),
    ...osm.map(o=>({id:'osm',name:o.name||o.display_name.split(',')[0],phone:(o.extratags?.phone||o.extratags?.['contact:phone']||'').split(/[;,]/)[0],address:o.display_name,lat:+o.lat,lon:+o.lon,source:'OpenStreetMap'}))];
   draw(at?nearest(at,list):list,'এই নামে কিছু পাওয়া যায়নি।')}catch{if(my===seq)results.innerHTML='<p>খোঁজা যায়নি। আবার চেষ্টা করুন।</p>'}};

 const voice=async phrase=>{const v=parseVoice(phrase);
  if(!v.type&&!v.call){status('“'+phrase+'” বোঝা যায়নি। বলুন: “পুলিশ কল দাও”।');return}
  const type=v.type||'general';
  if(v.area){position={...v.area,typed:v.area.name};placeInput.value=v.area.name}else if(v.place){position=null;placeInput.value=v.place}
  if(type==='general'){const n=national('general')[0];if(n)dial(n.phone,n.label);else status('এই দেশের জরুরি নম্বর নেই।');return}
  open(type);if(v.call)await callNearest(type);else await show(type)};

 root.querySelector('.eh').onclick=async e=>{const b=e.target.closest('button,[data-report]');if(!b)return;const d=b.dataset;
  if(d.copy){try{await navigator.clipboard.writeText(d.copy);b.textContent='কপি হয়েছে'}catch{}}
  else if(d.cat){open(d.cat);show(d.cat)}
  else if(d.auto)callNearest(d.auto);
  else if('sim' in d)sims();
  else if('back' in d)home();
  else if('find' in d)findName();
  else if('gps' in d){try{await locate(true);status('লোকেশন পাওয়া গেছে।');if(CATS[selected])show(selected)}catch{status('GPS অনুমতি পাওয়া যায়নি।')}}
  else if('fill' in d){try{const p=await gps();$('[data-add] [name=lat]').value=p.lat;$('[data-add] [name=lon]').value=p.lon}catch{$('[data-add-status]').textContent='GPS অনুমতি দিন।'}}
  else if(d.report){e.preventDefault();const reason=prompt('সমস্যা: wrong_phone / closed / wrong_location / duplicate / spam / other');if(!reason)return;const u=await user();if(!u){alert('রিপোর্ট করতে লগইন করুন।');return}
   const {error}=await db.from('emergency_place_reports').insert({place_id:d.report,reason:['wrong_phone','closed','wrong_location','duplicate','spam'].includes(reason)?reason:'other',reported_by:u.id});alert(error?'রিপোর্ট জমা হয়নি।':'রিপোর্ট জমা হয়েছে।')}
  else if('voice' in d){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){status('এই ব্রাউজারে ভয়েস কাজ করে না। Chrome ব্যবহার করুন।');return}
   const rec=new SR();rec.lang=country.value==='BD'?'bn-BD':'en-US';rec.maxAlternatives=3;
   rec.onresult=ev=>{const a=Array.from(ev.results[0],x=>x.transcript);voice(a.find(x=>parseVoice(x).type)||a[0])};
   rec.onerror=()=>status('ভয়েস বোঝা যায়নি। মাইক্রোফোন অনুমতি দিন।');try{rec.start();status('শুনছি…')}catch{status('মাইক্রোফোন চালু করা যায়নি।')}}};
 q.onkeydown=e=>{if(e.key==='Enter')findName()};
 country.onchange=()=>{try{localStorage.setItem('eh-country',country.value)}catch{}position=null;placeInput.value='';
  const lang=LANG[country.value]||'en';try{if(localStorage.getItem('sb-lang')!==lang){localStorage.setItem('sb-lang',lang);location.reload();return}}catch{}
  home();loadNumbers()};
 $('[data-add]').onsubmit=async e=>{e.preventDefault();const form=e.currentTarget,msg=$('[data-add-status]'),u=await user();if(!u){msg.textContent='আগে লগইন করুন।';return}
  const f=new FormData(form),{error}=await db.from('emergency_places').insert({country_code:country.value,name:String(f.get('name')).trim(),service_type:f.get('service_type'),phone:String(f.get('phone')).trim()||null,address:String(f.get('address')).trim(),latitude:+f.get('lat'),longitude:+f.get('lon'),source:'user_submitted',verification_status:'user_submitted',submitted_by:u.id,is_active:true});
  msg.textContent=error?'জমা হয়নি।':'জমা হয়েছে।';if(!error){form.reset();cache.clear()}};
 loadNumbers(); // অপেক্ষা না করে পেজ সঙ্গে সঙ্গে দেখাবে
}};
