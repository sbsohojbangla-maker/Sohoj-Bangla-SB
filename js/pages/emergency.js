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
 <section class="eh" style="max-width:850px;margin:auto;padding:14px;color:var(--text,#222)">
  <header style="display:flex;align-items:center;gap:10px;margin:4px 0 14px"><span style="font-size:30px">🆘</span><div><h2 style="margin:0;font-size:22px">Emergency Help</h2><small style="opacity:.7">জরুরি সেবা খুঁজুন — আপনার অবস্থান বা শহর ব্যবহার করুন</small></div></header>
  <div style="padding:13px;border-radius:14px;background:var(--card,#f3f4f6);margin-bottom:12px">
   <label>দেশ / Country</label><select id="eh-country" style="display:block;width:100%;padding:12px;margin:6px 0 10px;border-radius:9px"></select>
   <label>শহর / এলাকা (GPS না দিলেও চলবে)</label><div style="display:flex;gap:7px;margin:6px 0"><input id="eh-place" placeholder="শহর, জেলা বা এলাকার নাম" style="min-width:0;flex:1;padding:12px;border-radius:9px;border:1px solid #aaa"><button id="eh-gps" type="button">📍 GPS</button></div>
   <div style="display:flex;gap:7px;flex-wrap:wrap"><button id="eh-search" type="button" style="flex:1">কাছের সেবা খুঁজুন</button><button id="eh-voice" type="button">🎙️ ভয়েস</button></div>
   <small id="eh-status" role="status" style="display:block;margin-top:8px;opacity:.8"></small>
  </div>
  <div id="eh-numbers" style="margin-bottom:14px"></div>
  <div style="display:flex;gap:7px;overflow:auto;padding:2px 0 10px" id="eh-filters"></div>
  <div id="eh-results" aria-live="polite"><p>দেশ ও এলাকা নির্বাচন করে কাছের সেবা খুঁজুন।</p></div>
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
 const country=$('#eh-country',root),place=$('#eh-place',root),status=$('#eh-status',root),results=$('#eh-results',root),numbers=$('#eh-numbers',root),filters=$('#eh-filters',root);
 let selected='all',position=null,countryList=countryFallback;
 const setStatus=t=>status.textContent=t;
 const fillCountries=async()=>{
  try{const res=await fetch('https://restcountries.com/v3.1/all?fields=name,cca2');if(!res.ok)throw 0;const data=await res.json();countryList=data.map(c=>[c.cca2,c.name?.common||c.cca2]).sort((a,b)=>a[1].localeCompare(b[1]));}catch{}
  country.innerHTML=countryList.map(([c,n])=>`<option value="${esc(c)}" ${c==='BD'?'selected':''}>${esc(n)} (${c})</option>`).join('');
 };
 const loadNumbers=async()=>{
  const {data,error}=await db.from('emergency_numbers').select('*').eq('country_code',country.value).eq('verification_status','verified').order('service_type');
  if(error){numbers.textContent='জরুরি নম্বর লোড করা যায়নি।';return}
  if(!data?.length){numbers.innerHTML='<div style="padding:12px;border:1px solid #d99;border-radius:10px">এই দেশের জরুরি নম্বর এখনো আমাদের যাচাইকৃত তালিকায় নেই। স্থানীয় সরকারি জরুরি নম্বর যাচাই না করে কল করবেন না।</div>';return}
  numbers.innerHTML='<h3 style="margin:8px 0">যাচাইকৃত জরুরি নম্বর</h3><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px">'+data.map(n=>`<article style="padding:12px;border:1px solid #9a9;border-radius:10px"><small>${esc(n.label)}</small><div style="font-size:23px;font-weight:800">${esc(n.phone)}</div><small>সরকারি উৎস · যাচাইকৃত</small><div><button type="button" data-call="${esc(n.phone)}">কল করুন</button></div></article>`).join('')+'</div>';
  numbers.querySelectorAll('[data-call]').forEach(b=>b.onclick=()=>callNumber(b.dataset.call));
 };
 const callNumber=p=>{if(!p)return;if(confirm('এই নম্বরে কল করতে চান? '+p)){location.href='tel:'+safePhone(p)}};
 const drawFilters=()=>{filters.innerHTML=TYPES.map(([k,n])=>`<button type="button" data-type="${k}" style="white-space:nowrap;padding:8px 12px;border-radius:20px;border:1px solid #888;background:${selected===k?'#273b70':'transparent'};color:${selected===k?'white':'inherit'}">${n}</button>`).join('');filters.querySelectorAll('button').forEach(b=>b.onclick=()=>{selected=b.dataset.type;drawFilters();if(position)searchPlaces()})};
 const getPosition=()=>new Promise((resolve,reject)=>{if(!navigator.geolocation){reject(new Error('GPS unavailable'));return}navigator.geolocation.getCurrentPosition(p=>resolve({lat:p.coords.latitude,lon:p.coords.longitude}),reject,{enableHighAccuracy:true,timeout:12000})});
 const syncCountryFromGPS=async p=>{try{const r=await fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=3&addressdetails=1&lat='+p.lat+'&lon='+p.lon);if(!r.ok)return;const d=await r.json(),cc=d.address?.country_code?.toUpperCase();if(cc&&countryList.some(x=>x[0]===cc)&&country.value!==cc){country.value=cc;await loadNumbers();setStatus('GPS অনুযায়ী দেশ নির্বাচন করা হয়েছে: '+(country.options[country.selectedIndex]?.text||cc));}}catch{}};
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
   results.innerHTML='<h3>কাছের সেবা ('+all.length+')</h3>'+all.map(p=>`<article style="padding:13px;margin:8px 0;border:1px solid #aaa;border-radius:12px"><b>${esc(p.name)}</b><div style="font-size:13px;opacity:.8">${esc(labels[p.type]||'জরুরি সেবা')} · ${p.km.toFixed(1)} কিমি দূরে</div><div style="margin:5px 0">${esc(p.address||'ঠিকানা দেওয়া নেই')}</div><small>${p.source==='official_verified'?'সরকারি যাচাইকৃত':p.source==='user_submitted'?'ব্যবহারকারী জমা':'OpenStreetMap'}</small><div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:8px">${p.phone?`<button type="button" data-call="${esc(p.phone)}">📞 ${esc(p.phone)}</button>`:''}<a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lon}">🗺️ ম্যাপে দেখুন</a>${p.id.startsWith('osm-')?'':`<button type="button" data-report="${esc(p.id)}">রিপোর্ট</button>`}</div></article>`).join('');
   results.querySelectorAll('[data-call]').forEach(b=>b.onclick=()=>callNumber(b.dataset.call));
   results.querySelectorAll('[data-report]').forEach(b=>b.onclick=async()=>{const reason=prompt('সমস্যার কারণ লিখুন: wrong_phone / closed / wrong_location / duplicate / spam / other');if(!reason)return;const u=await user();if(!u){alert('রিপোর্ট করতে লগইন করুন।');return}const {error}=await db.from('emergency_place_reports').insert({place_id:b.dataset.report,reason:['wrong_phone','closed','wrong_location','duplicate','spam','other'].includes(reason)?reason:'other',reported_by:u.id});alert(error?'রিপোর্ট জমা হয়নি।':'রিপোর্ট জমা হয়েছে।')});
   setStatus('অনুসন্ধান শেষ · OpenStreetMap ও ব্যবহারকারী জমা তথ্য।');
  }catch(e){console.error(e);results.innerHTML='<p>এই মুহূর্তে কাছের সেবার তথ্য পাওয়া যাচ্ছে না। পরে আবার চেষ্টা করুন।</p>';setStatus('ম্যাপ ডেটা সার্ভারে সংযোগ হয়নি।')}
 };
 $('#eh-gps',root).onclick=async()=>{try{setStatus('GPS লোকেশন নেওয়া হচ্ছে…');position=await getPosition();place.value='বর্তমান GPS অবস্থান';await syncCountryFromGPS(position);setStatus('লোকেশন পাওয়া গেছে।');await searchPlaces()}catch{setStatus('GPS অনুমতি পাওয়া যায়নি। শহর/এলাকার নাম লিখে খুঁজুন।')}};
 $('#eh-search',root).onclick=async()=>{try{if(place.value.trim()&&place.value.trim()!=='বর্তমান GPS অবস্থান'){setStatus('এলাকা খোঁজা হচ্ছে…');position=await geocode(place.value.trim())}else if(!position){setStatus('শহরের নাম লিখুন অথবা GPS ব্যবহার করুন।');return}await searchPlaces()}catch(e){setStatus(e.message||'লোকেশন পাওয়া যায়নি।')}};
 $('#eh-voice',root).onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){setStatus('এই ব্রাউজারে ভয়েস সার্চ নেই। লিখে খুঁজুন।');return}const rec=new SR();rec.lang=country.value==='BD'?'bn-BD':'en-US';rec.onresult=e=>{const phrase=e.results[0][0].transcript;const match=[[/ambulance|অ্যাম্বুলেন্স/i,'ambulance'],[/hospital|clinic|হাসপাতাল|ক্লিনিক/i,'hospital'],[/police|পুলিশ/i,'police'],[/fire|ফায়ার|fire service/i,'fire']].find(([re])=>re.test(phrase));if(match){selected=match[1];drawFilters()}const query=phrase.replace(/nearest|near me|find|search|ambulance|hospital|clinic|police|fire service|অ্যাম্বুলেন্স|হাসপাতাল|ক্লিনিক|পুলিশ|ফায়ার সার্ভিস/gi,'').trim();place.value=query;if(query)$('#eh-search',root).click();else if(position)searchPlaces();else setStatus('সেবার ধরন পাওয়া গেছে। এখন শহরের নাম লিখুন অথবা GPS চাপুন।')};rec.onerror=()=>setStatus('ভয়েস বোঝা যায়নি। আবার চেষ্টা করুন।');rec.start();setStatus('শুনছি… বলুন কোন এলাকা বা সেবা খুঁজছেন।')};
 country.onchange=()=>{loadNumbers();if(position)searchPlaces()};
 $('#eh-fillgps',root).onclick=async()=>{try{const p=await getPosition();await syncCountryFromGPS(p);$('#eh-add [name=lat]',root).value=p.lat;$('#eh-add [name=lon]',root).value=p.lon}catch{alert('GPS অনুমতি দিন অথবা অক্ষাংশ-দ্রাঘিমাংশ লিখুন।')}};
 $('#eh-add',root).onsubmit=async e=>{e.preventDefault();const u=await user();if(!u){$('#eh-add-status',root).textContent='জমা দিতে আগে লগইন করুন।';return}const f=new FormData(e.currentTarget),payload={country_code:country.value,name:String(f.get('name')).trim(),service_type:f.get('service_type'),phone:String(f.get('phone')).trim()||null,address:String(f.get('address')).trim(),latitude:+f.get('lat'),longitude:+f.get('lon'),source:'user_submitted',verification_status:'user_submitted',submitted_by:u.id,is_active:true};const msg=$('#eh-add-status',root);msg.textContent='জমা হচ্ছে…';const {error}=await db.from('emergency_places').insert(payload);if(error){console.error(error);msg.textContent='জমা হয়নি। তথ্য যাচাই করে আবার চেষ্টা করুন।'}else{msg.textContent='সবার জন্য জমা হয়েছে। “ব্যবহারকারী জমা” হিসেবে দেখানো হবে।';e.currentTarget.reset();if(position)searchPlaces()}};
 await fillCountries();drawFilters();await loadNumbers();
}};
