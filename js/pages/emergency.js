import {db,esc,user} from '../core.js';

const TYPES=[
 ['all','সব সেবা'],['ambulance','অ্যাম্বুলেন্স'],['hospital','হাসপাতাল'],['clinic','ক্লিনিক'],
 ['police','পুলিশ'],['fire','ফায়ার সার্ভিস'],['rescue','রেসকিউ'],['government','সরকারি সহায়তা'],
 ['child_support','শিশু সহায়তা'],['utility','বিদ্যুৎ/পানি']
];
const labels={ambulance:'অ্যাম্বুলেন্স',hospital:'হাসপাতাল',clinic:'ক্লিনিক',police:'পুলিশ',fire:'ফায়ার সার্ভিস',rescue:'রেসকিউ',government:'সরকারি সহায়তা',child_support:'শিশু সহায়তা',utility:'ইউটিলিটি',other:'অন্যান্য'};
const OVERPASS='https://overpass-api.de/api/interpreter';
const $=(s,r=document)=>r.querySelector(s);
const safePhone=p=>String(p||'').replace(/[^+0-9]/g,'');
const distance=(a,b)=>{const r=Math.PI/180,d1=(b.lat-a.lat)*r,d2=(b.lon-a.lon)*r,x=Math.sin(d1/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(d2/2)**2;return 6371*2*Math.atan2(Math.sqrt(x),Math.sqrt(1-x))};
const countryFallback=[['BD','বাংলাদেশ'],['IN','India'],['US','United States'],['GB','United Kingdom'],['CA','Canada'],['AU','Australia'],['SA','Saudi Arabia'],['AE','United Arab Emirates'],['MY','Malaysia'],['SG','Singapore'],['PK','Pakistan'],['NP','Nepal'],['JP','Japan'],['DE','Germany'],['FR','France']];
export default {async render(root){
 root.innerHTML=`
 <section class="eh" style="max-width:850px;margin:auto;padding:14px 12px 30px;color:var(--ink,#eaf0ff)"><style>.eh h2,.eh h3,.eh label,.eh summary{color:var(--ink,#eaf0ff)!important}.eh small,.eh p{color:var(--soft,#aab6d0)}.eh .eh-panel{background:var(--card,#151c30);border:1px solid var(--line,#34405d);border-radius:16px;padding:14px;margin:12px 0}.eh .eh-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.eh .eh-tile{min-height:88px;padding:12px 8px;border:1px solid var(--line,#34405d);border-radius:14px;background:var(--card,#151c30);color:var(--ink,#eaf0ff);font-weight:700;font-size:15px;box-shadow:var(--shadow);text-align:center}.eh .eh-tile span{display:block;font-size:25px;margin-bottom:3px}.eh input,.eh select{background:var(--bg,#0b1020);color:var(--ink,#eaf0ff);border:1px solid var(--soft,#65708b);min-height:48px}.eh button{min-height:46px}.eh #eh-gps,.eh #eh-voice{width:auto;min-width:88px;flex:none}.eh #eh-place{width:100%;min-width:0;flex:1}.eh .eh-number{background:#fff;color:#10251d;border:2px solid #15945f;border-radius:14px;padding:14px}.eh .eh-number b{display:block;color:#075b35;font-size:clamp(28px,8vw,38px);line-height:1.3;overflow-wrap:anywhere}.eh .eh-number small{color:#34443c}.eh .eh-place{background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:13px;padding:13px;margin:9px 0}.eh [hidden]{display:none!important}@media(min-width:560px){.eh .eh-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}</style>
  <div style="display:flex;align-items:center;gap:10px;margin:4px 0 14px"><span style="font-size:30px">🆘</span><div><h2 style="margin:0;font-size:22px">Emergency Help</h2><small style="opacity:.7">জরুরি সেবা খুঁজুন — আপনার অবস্থান বা শহর ব্যবহার করুন</small></div></div>
  <div style="padding:13px;border-radius:14px;background:var(--card,#f3f4f6);margin-bottom:12px">
   <label>দেশ / Country</label><input id="eh-country-search" type="search" placeholder="দেশের নাম লিখে খুঁজুন…" style="display:block;width:100%;padding:12px;margin:6px 0;border-radius:9px;border:1px solid #aaa"><select id="eh-country" style="display:block;width:100%;padding:12px;margin:6px 0 10px;border-radius:9px"></select>
   <label>শহর / এলাকা (GPS না দিলেও চলবে)</label><div style="display:flex;gap:7px;margin:6px 0"><input id="eh-place" placeholder="শহর, জেলা বা এলাকার নাম" style="min-width:0;flex:1;padding:12px;border-radius:9px;border:1px solid #aaa"><button id="eh-gps" type="button">📍 GPS</button></div>
   <div style="display:flex;gap:7px;flex-wrap:wrap"><button id="eh-search" type="button" style="flex:1">কাছের সেবা খুঁজুন</button><button id="eh-voice" type="button">🎙️ ভয়েস</button></div>
   <small id="eh-status" role="status" style="display:block;margin-top:8px;opacity:.8"></small>
  </div>
  
  <section id="eh-category-home" class="eh-panel" style="margin:14px 0">
   <h3 style="margin:8px 0 12px">সব জরুরি সেবার ক্যাটাগরি</h3>
   <div id="eh-category-grid" class="eh-grid"></div>
  </section>
  <section id="eh-category-page" class="eh-panel" hidden style="margin:14px 0">
   <button type="button" id="eh-back" style="margin-bottom:10px">← সব ক্যাটাগরি</button>
   <h3 id="eh-category-title" style="margin:4px 0 10px"></h3>
   <label for="eh-category-search">এই ক্যাটাগরির মধ্যে খুঁজুন</label>
   <input id="eh-category-search" type="search" placeholder="নাম, ঠিকানা বা ফোন নম্বর লিখুন…" style="display:block;width:100%;padding:13px;margin:7px 0 10px;border:1px solid #999;border-radius:10px">
   <div id="eh-category-options" style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:10px"></div>
  </section>
  <div id="eh-numbers" class="eh-panel" style="margin:14px 0"></div>
  <div id="eh-results" aria-live="polite"><p>প্রথমে একটি ক্যাটাগরি বেছে নিন।</p></div>
  <details style="margin-top:18px;padding:12px;border:1px solid #aaa;border-radius:12px">
   <summary style="font-weight:700;cursor:pointer">নতুন জরুরি সেবা যোগ করুন</summary>
   <p style="font-size:13px;opacity:.75">আপনার যোগ করা তথ্য সঙ্গে সঙ্গে সবার জন্য দেখা যাবে এবং “ব্যবহারকারী জমা” হিসেবে চিহ্নিত থাকবে। ভুল তথ্য রিপোর্ট করা যাবে। জমা দিতে লগইন প্রয়োজন।</p>
   <form id="eh-add" style="display:grid;gap:8px">
    <input name="name" required maxlength="120" placeholder="প্রতিষ্ঠানের নাম">
    <select name="service_type">${TYPES.filter(x=>x[0]!=='all').map(x=>`<option value="${x[0]}">${x[1]}</option>`).join('')}</select>
    <input name="phone" placeholder="ফোন নম্বর (ঐচ্ছিক)" maxlength="30">
    <input name="address" required maxlength="240" placeholder="সম্পূর্ণ ঠিকানা">
    <div style="display:flex;gap:8px"><input name="lat" required type="number" step="any" placeholder="Latitude"><input name="lon" required type="number" step="any" placeholder="Longitude"></div>
    <button type="button" id="eh-fillgps">GPS দিয়ে স্থান বসান</button>
    <button type="submit">সবার জন্য জমা দিন</button><small id="eh-add-status" role="status"></small>
   </form>
  </details>
  <p style="font-size:12px;opacity:.7;margin-top:14px">তথ্যের উৎস: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a> ও ব্যবহারকারীদের জমা। জরুরি নম্বর কেবল যাচাইকৃত উৎস থাকলে দেখানো হবে। এই ডিরেক্টরি জরুরি পরিষেবা পাঠায় না; ফোন করার আগে নম্বর ও সেবা নিশ্চিত করুন।</p>
 </section>`;
 const country=$('#eh-country',root),countrySearch=$('#eh-country-search',root),place=$('#eh-place',root),status=$('#eh-status',root),results=$('#eh-results',root),numbers=$('#eh-numbers',root);
 const categoryHome=$('#eh-category-home',root),categoryPage=$('#eh-category-page',root),categoryGrid=$('#eh-category-grid',root),categoryTitle=$('#eh-category-title',root),categorySearch=$('#eh-category-search',root),categoryOptions=$('#eh-category-options',root);
 let selected='all',position=null,countryList=countryFallback,allResults=[],voiceCallIntent=false;
 const setStatus=t=>status.textContent=t;
 const fillCountries=async()=>{
  try{const res=await fetch('https://restcountries.com/v3.1/all?fields=name,cca2');if(!res.ok)throw 0;const data=await res.json();countryList=data.map(c=>[c.cca2,c.name?.common||c.cca2]).sort((a,b)=>a[1].localeCompare(b[1]));}catch{}
  countryList=countryList.filter(x=>x[0]&&x[1]).sort((a,b)=>a[1].localeCompare(b[1]));
  renderCountryOptions();
 };
 const renderCountryOptions=()=>{const q=(countrySearch.value||'').trim().toLowerCase();const list=countryList.filter(([cc,n])=>(n+' '+cc).toLowerCase().includes(q));const previous=country.value||'BD';country.innerHTML=list.map(([cc,n])=>`<option value="${esc(cc)}">${esc(n)} (${esc(cc)})</option>`).join('');if(list.some(x=>x[0]===previous))country.value=previous;else if(list.length)country.value=list[0][0];};
 countrySearch.oninput=renderCountryOptions;
 const loadNumbers=async()=>{
  const {data,error}=await db.from('emergency_numbers').select('*').eq('country_code',country.value).eq('verification_status','verified').order('service_type');
  if(error){numbers.innerHTML='<h3>জরুরি নম্বর</h3><p>জরুরি নম্বর লোড করা যায়নি।</p>';return}
  if(!data?.length){numbers.innerHTML='<h3>যাচাইকৃত জরুরি নম্বর</h3><div class="eh-number"><strong>এই দেশের নম্বর এখনো যাচাই করা হয়নি</strong><p>স্থানীয় সরকারি জরুরি নম্বর নিশ্চিত না করে কল করবেন না।</p></div>';return}
  const grouped=data.reduce((o,n)=>{const k=n.service_type||'other';(o[k]??=[]).push(n);return o},{});numbers.innerHTML='<h3 style="margin:8px 0 12px">যাচাইকৃত জরুরি নম্বর</h3>'+Object.entries(grouped).map(([k,items])=>`<section class="eh-panel"><h3>${esc(labels[k]||items[0].label||'জরুরি সহায়তা')}</h3><div class="eh-grid">${items.map(n=>`<article class="eh-number"><small>${esc(n.label)}</small><b>${esc(n.phone)}</b><small>সরকারি উৎস · যাচাইকৃত</small><button type="button" data-call="${esc(n.phone)}">📞 কল করুন</button></article>`).join('')}</div></section>`).join('');
  numbers.querySelectorAll('[data-call]').forEach(b=>b.onclick=()=>callNumber(b.dataset.call));
 };
 const callNumber=p=>{if(!p)return;if(confirm('এই নম্বরে কল করতে চান? '+p)){location.href='tel:'+safePhone(p)}};
 const drawFilters=()=>{
  if(selected==='all'){categoryHome.hidden=false;categoryPage.hidden=true;const icons={all:'🔎',ambulance:'🚑',hospital:'🏥',clinic:'🩺',police:'👮',fire:'🚒',rescue:'🛟',government:'🏛️',child_support:'🧒',utility:'💡'};categoryGrid.innerHTML=TYPES.map(([k,n])=>`<button type="button" class="eh-tile" data-type="${k}"><span>${icons[k]||'🆘'}</span>${n}</button>`).join('');categoryGrid.querySelectorAll('[data-type]').forEach(b=>b.onclick=()=>openCategory(b.dataset.type));return;}
  categoryHome.hidden=true;categoryPage.hidden=false;const label=TYPES.find(x=>x[0]===selected)?.[1]||'জরুরি সেবা';categoryTitle.textContent=label+' — সেবা খুঁজুন';
  categoryOptions.innerHTML='<small style="opacity:.75">এই ক্যাটাগরির পাওয়া সেবা ও প্রতিষ্ঠান নিচে দেখানো হবে। সার্চ বারে নাম, ঠিকানা বা ফোন লিখে খুঁজুন।</small>';
 };
 const openCategory=k=>{selected=k;categorySearch.value='';drawFilters();if(position)searchPlaces();else results.innerHTML='<p>এই ক্যাটাগরির সেবা দেখতে শহর/এলাকা লিখে সার্চ করুন অথবা GPS চাপুন।</p>';};
 const filterVisibleResults=()=>{const q=(categorySearch.value||'').trim().toLowerCase();results.querySelectorAll('[data-place-card]').forEach(card=>{card.hidden=!!q&&!card.dataset.search.includes(q)});};
 categorySearch.oninput=filterVisibleResults;
 $('#eh-back',root).onclick=()=>{selected='all';drawFilters();results.innerHTML='<p>একটি ক্যাটাগরি বেছে নিন।</p>'};
 const getPosition=()=>new Promise((resolve,reject)=>{if(!navigator.geolocation){reject(new Error('GPS unavailable'));return}navigator.geolocation.getCurrentPosition(p=>resolve({lat:p.coords.latitude,lon:p.coords.longitude}),reject,{enableHighAccuracy:true,timeout:12000})});
 const syncCountryFromGPS=async p=>{try{const r=await fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=5&addressdetails=1&lat='+p.lat+'&lon='+p.lon);if(!r.ok)throw Error('country lookup failed');const d=await r.json(),cc=d.address?.country_code?.toUpperCase(),name=d.address?.country;if(!cc)throw Error('country code unavailable');if(!countryList.some(x=>x[0]===cc)){countryList.push([cc,name||cc]);countryList.sort((a,b)=>a[1].localeCompare(b[1]));}countrySearch.value='';renderCountryOptions();country.value=cc;await loadNumbers();setStatus('আপনার GPS অনুযায়ী দেশ শনাক্ত হয়েছে: '+(name||cc));}catch(e){console.warn(e);setStatus('GPS লোকেশন পাওয়া গেছে, কিন্তু দেশের নাম শনাক্ত হয়নি। দেশটি Country সার্চে লিখে বেছে নিন।')}};
 const geocode=async q=>{const u='https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes='+country.value.toLowerCase()+'&q='+encodeURIComponent(q);const r=await fetch(u);if(!r.ok)throw Error('Location search failed');const d=await r.json();if(!d.length)throw Error('এই এলাকায় লোকেশন পাওয়া যায়নি');return {lat:+d[0].lat,lon:+d[0].lon}};
 const searchPlaces=async()=>{
  if(!position){setStatus('প্রথমে GPS দিন অথবা শহর/এলাকার নাম লিখুন।');return}
  setStatus('কাছের সেবা খোঁজা হচ্ছে…');results.innerHTML='<p>লোড হচ্ছে…</p>';
  const radius=15000,serviceFilter=selected==='all'?'':selected;
  const tagMap={ambulance:'emergency=ambulance_station',hospital:'amenity=hospital',clinic:'amenity=clinic',police:'amenity=police',fire:'amenity=fire_station',rescue:'emergency=rescue_station',government:'office=government',child_support:'social_facility=child',utility:'office=utility'};
  const selector=serviceFilter?tagMap[serviceFilter]:'amenity=hospital;amenity=clinic;amenity=police;amenity=fire_station;emergency=ambulance_station;emergency=rescue_station;office=government';
  const clauses=selector.split(';').map(t=>{const [k,v]=t.split('=');return `node(around:${radius},${position.lat},${position.lon})[${k}=${v}];way(around:${radius},${position.lat},${position.lon})[${k}=${v}];relation(around:${radius},${position.lat},${position.lon})[${k}=${v}];`}).join('');
  try{
   const r=await fetch(OVERPASS,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'},body:'data='+encodeURIComponent('[out:json][timeout:20];('+clauses+');out center tags;')});
   if(!r.ok)throw Error('Map data service unavailable');const j=await r.json();
   const osm=j.elements.map(e=>{const t=e.tags||{},lat=e.lat??e.center?.lat,lon=e.lon??e.center?.lon;if(!Number.isFinite(lat)||!Number.isFinite(lon))return null;let type=Object.keys(labels).find(k=>{const m={ambulance:'emergency=ambulance_station',hospital:'amenity=hospital',clinic:'amenity=clinic',police:'amenity=police',fire:'amenity=fire_station',rescue:'emergency=rescue_station',government:'office=government',child_support:'social_facility=child',utility:'office=utility'}[k];return m&&t[m.split('=')[0]]===m.split('=')[1]})||'other';return {id:'osm-'+e.type+'-'+e.id,name:t.name||t['name:en']||labels[type],type,phone:t.phone||t['contact:phone']||'',address:[t['addr:street'],t['addr:housenumber'],t['addr:city']].filter(Boolean).join(', '),lat,lon,source:'OpenStreetMap'}}).filter(Boolean);
   const {data:submitted}=await db.from('emergency_places').select('*').eq('country_code',country.value).eq('is_active',true).limit(150);
   const own=(submitted||[]).map(p=>({id:p.id,name:p.name,type:p.service_type,phone:p.phone,address:p.address,lat:p.latitude,lon:p.longitude,source:p.verification_status}));
   const all=[...osm,...own].filter(p=>selected==='all'||p.type===selected).map(p=>({...p,km:distance(position,{lat:p.lat,lon:p.lon})})).filter(p=>p.km<=15).sort((a,b)=>a.km-b.km).slice(0,50);
   if(!all.length){results.innerHTML='<p>এই ১৫ কিমি এলাকার মধ্যে কোনো ফল পাওয়া যায়নি। অন্য এলাকা বা সেবা বেছে দেখুন।</p>';setStatus('অনুসন্ধান শেষ।');return}
   allResults=all;
   results.innerHTML='<h3>কাছের সেবা ('+all.length+')</h3>'+(voiceCallIntent&&all.find(p=>p.phone)?`<div class="eh-panel"><b>সবচেয়ে কাছের ${esc(labels[selected]||'জরুরি সেবা')}</b><p>${esc(all.find(p=>p.phone).name)} · ${all.find(p=>p.phone).km.toFixed(1)} কিমি</p><button type="button" id="eh-call-nearest">📞 কাছের প্রতিষ্ঠানকে কল করুন</button></div>`:'')+all.map(p=>`<article data-place-card data-search="${esc([p.name,p.address,p.phone,labels[p.type]||''].join(' ').toLowerCase())}" class="eh-place"><b>${esc(p.name)}</b><div style="font-size:13px;opacity:.8">${esc(labels[p.type]||'জরুরি সেবা')} · ${p.km.toFixed(1)} কিমি দূরে</div><div style="margin:5px 0">${esc(p.address||'ঠিকানা দেওয়া নেই')}</div><small>${p.source==='official_verified'?'সরকারি যাচাইকৃত':p.source==='user_submitted'?'ব্যবহারকারী জমা':'OpenStreetMap'}</small><div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:8px">${p.phone?`<button type="button" data-call="${esc(p.phone)}">📞 ${esc(p.phone)}</button>`:''}<a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lon}">🗺️ ম্যাপে দেখুন</a>${p.id.startsWith('osm-')?'':`<button type="button" data-report="${esc(p.id)}">রিপোর্ট</button>`}</div></article>`).join('');
   results.querySelectorAll('[data-call]').forEach(b=>b.onclick=()=>callNumber(b.dataset.call));
   const nearestCall=all.find(p=>p.phone);const nearestButton=$('#eh-call-nearest',root);if(nearestButton&&nearestCall)nearestButton.onclick=()=>callNumber(nearestCall.phone);
   voiceCallIntent=false;
   results.querySelectorAll('[data-report]').forEach(b=>b.onclick=async()=>{const reason=prompt('সমস্যার কারণ লিখুন: wrong_phone / closed / wrong_location / duplicate / spam / other');if(!reason)return;const u=await user();if(!u){alert('রিপোর্ট করতে লগইন করুন।');return}const {error}=await db.from('emergency_place_reports').insert({place_id:b.dataset.report,reason:['wrong_phone','closed','wrong_location','duplicate','spam','other'].includes(reason)?reason:'other',reported_by:u.id});alert(error?'রিপোর্ট জমা হয়নি।':'রিপোর্ট জমা হয়েছে।')});
   setStatus('অনুসন্ধান শেষ · OpenStreetMap ও ব্যবহারকারী জমা তথ্য।');
  }catch(e){console.error(e);results.innerHTML='<p>এই মুহূর্তে কাছের সেবার তথ্য পাওয়া যাচ্ছে না। পরে আবার চেষ্টা করুন।</p>';setStatus('ম্যাপ ডেটা সার্ভারে সংযোগ হয়নি।')}
 };
 $('#eh-gps',root).onclick=async()=>{try{setStatus('GPS লোকেশন নেওয়া হচ্ছে…');position=await getPosition();place.value='বর্তমান GPS অবস্থান';await syncCountryFromGPS(position);setStatus('লোকেশন পাওয়া গেছে।');await searchPlaces()}catch{setStatus('GPS অনুমতি পাওয়া যায়নি। শহর/এলাকার নাম লিখে খুঁজুন।')}};
 $('#eh-search',root).onclick=async()=>{try{if(place.value.trim()&&place.value.trim()!=='বর্তমান GPS অবস্থান'){setStatus('এলাকা খোঁজা হচ্ছে…');position=await geocode(place.value.trim())}else if(!position){setStatus('শহরের নাম লিখুন অথবা GPS ব্যবহার করুন।');return}await searchPlaces()}catch(e){setStatus(e.message||'লোকেশন পাওয়া যায়নি।')}};
 $('#eh-voice',root).onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){setStatus('এই ব্রাউজারে ভয়েস শনাক্তকরণ নেই। Chrome-এ মাইক্রোফোন অনুমতি দিন, অথবা লিখে খুঁজুন।');return}const rec=new SR();rec.lang=country.value==='BD'?'bn-BD':'en-US';rec.interimResults=false;rec.maxAlternatives=3;rec.onresult=async e=>{const phrase=e.results[0][0].transcript.toLowerCase();const match=[[/ambulance|অ্যাম্বুলেন্স|অ্যাম্বুলেন্সকে/i,'ambulance'],[/hospital|হাসপাতাল/i,'hospital'],[/clinic|ক্লিনিক/i,'clinic'],[/police|পুলিশ|থানা/i,'police'],[/fire service|ফায়ার|আগুন|দমকল/i,'fire'],[/rescue|রেসকিউ|উদ্ধার/i,'rescue'],[/child|শিশু|বাচ্চা/i,'child_support'],[/electric|বিদ্যুৎ|পানি|গ্যাস|utility/i,'utility'],[/government|সরকারি|প্রশাসন/i,'government']].find(([re])=>re.test(phrase));if(match){selected=match[1];voiceCallIntent=/call|কল|ডাক|পাঠাও|দাও/i.test(phrase);drawFilters()}const query=phrase.replace(/please|nearest|near me|find|search|call|কল|দাও|ডাকো|ডাক|পাঠাও|আমার|কাছে|কে|করো|করুন|নিকটস্থ|কাছের|ambulance|hospital|clinic|police|fire service|rescue|অ্যাম্বুলেন্স|হাসপাতাল|ক্লিনিক|পুলিশ|ফায়ার সার্ভিস|রেসকিউ|থানা|আগুন|দমকল/gi,'').trim();if(query)place.value=query;if(!position){try{setStatus('আপনার বর্তমান অবস্থান নেওয়া হচ্ছে…');position=await getPosition();place.value='বর্তমান GPS অবস্থান';await syncCountryFromGPS(position)}catch{if(!query){setStatus('GPS অনুমতি দিন অথবা এলাকা লিখে আবার বলুন।');return}}}if(query){try{position=await geocode(query)}catch{setStatus('এলাকা শনাক্ত হয়নি। বর্তমান GPS দিয়ে কাছের সেবা খোঁজা হচ্ছে।')}}if(!match){setStatus('কোন সেবা বুঝতে পারিনি। আবার বলুন, যেমন: “অ্যাম্বুলেন্স কল দাও”।');return}await searchPlaces()};rec.onerror=()=>setStatus('ভয়েস বোঝা যায়নি। মাইক্রোফোন অনুমতি দিয়ে আবার চেষ্টা করুন।');rec.onend=()=>{};try{rec.start();setStatus('শুনছি… যেমন বলুন: “আমার কাছে অ্যাম্বুলেন্স কল দাও”।')}catch{setStatus('মাইক্রোফোন চালু করা যায়নি। আবার চাপুন।')}};
 country.onchange=()=>{loadNumbers();if(position)searchPlaces()};
 $('#eh-fillgps',root).onclick=async()=>{try{const p=await getPosition();await syncCountryFromGPS(p);$('#eh-add [name=lat]',root).value=p.lat;$('#eh-add [name=lon]',root).value=p.lon}catch{alert('GPS অনুমতি দিন অথবা অক্ষাংশ-দ্রাঘিমাংশ লিখুন।')}};
 $('#eh-add',root).onsubmit=async e=>{e.preventDefault();const u=await user();if(!u){$('#eh-add-status',root).textContent='জমা দিতে আগে লগইন করুন।';return}const f=new FormData(e.currentTarget),payload={country_code:country.value,name:String(f.get('name')).trim(),service_type:f.get('service_type'),phone:String(f.get('phone')).trim()||null,address:String(f.get('address')).trim(),latitude:+f.get('lat'),longitude:+f.get('lon'),source:'user_submitted',verification_status:'user_submitted',submitted_by:u.id,is_active:true};const msg=$('#eh-add-status',root);msg.textContent='জমা হচ্ছে…';const {error}=await db.from('emergency_places').insert(payload);if(error){console.error(error);msg.textContent='জমা হয়নি। তথ্য যাচাই করে আবার চেষ্টা করুন।'}else{msg.textContent='সবার জন্য জমা হয়েছে। “ব্যবহারকারী জমা” হিসেবে দেখানো হবে।';e.currentTarget.reset();if(position)searchPlaces()}};
 await fillCountries();drawFilters();await loadNumbers();
}};
