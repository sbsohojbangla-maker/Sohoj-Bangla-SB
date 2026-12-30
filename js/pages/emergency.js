import {db,esc,user} from '../core.js';
import {A as areas} from '../data/locations.js';

const TYPES=[
 ['all','সব সেবা'],['ambulance','অ্যাম্বুলেন্স'],['hospital','হাসপাতাল'],['clinic','ক্লিনিক'],
 ['police','পুলিশ'],['fire','ফায়ার সার্ভিস'],['rescue','রেসকিউ'],['government','সরকারি সহায়তা'],
 ['child_support','শিশু সহায়তা'],['utility','বিদ্যুৎ/পানি']
];
const labels={ambulance:'অ্যাম্বুলেন্স',hospital:'হাসপাতাল',clinic:'ক্লিনিক',police:'পুলিশ',fire:'ফায়ার সার্ভিস',rescue:'রেসকিউ',government:'সরকারি সহায়তা',child_support:'শিশু সহায়তা',utility:'ইউটিলিটি',other:'অন্যান্য'};
const OVERPASS=['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter'];
const TAGS={ambulance:['emergency=ambulance_station','amenity=ambulance_station','healthcare=ambulance'],hospital:['amenity=hospital','healthcare=hospital'],clinic:['amenity=clinic','amenity=doctors','healthcare=clinic','healthcare=doctor'],police:['amenity=police'],fire:['amenity=fire_station'],rescue:['emergency=rescue_station','emergency=water_rescue','emergency=mountain_rescue'],government:['office=government'],child_support:['social_facility:for=child','social_facility=orphanage'],utility:['office=energy_supplier','office=water_utility','office=utility']};
// ক্যাটাগরি অনুযায়ী কোন ধরনের জরুরি নম্বর দেখাবে (অগ্রাধিকার ক্রমে)
const NUMBERS={ambulance:['ambulance','general'],hospital:['ambulance','general'],clinic:['ambulance','general'],police:['police','general'],fire:['fire','general'],rescue:['general','fire','disaster'],government:['disaster','other','general'],child_support:['child','other','general'],utility:['general'],general:['general']};
export function parseVoice(text){
 const t=String(text||'').toLowerCase().normalize('NFC');
 const match=[[/ambulance|[অএ]্যা?ম্বুলেন্স|এম্বুলেন্স/,'ambulance'],[/child|শিশু|বাচ্চা/,'child_support'],[/hospital|হাসপাতাল/,'hospital'],[/clinic|ক্লিনিক|ডাক্তার/,'clinic'],[/police|পুলিশ|থানা/,'police'],[/\bfire\b|ফায়ার|আগুন|দমকল/,'fire'],[/rescue|রেসকিউ|উদ্ধার/,'rescue'],[/electric|utility|বিদ্যুৎ|কারেন্ট|পানি|গ্যাস/,'utility'],[/government|সরকারি|প্রশাসন/,'government'],[/help|emergency|বাঁচাও|সাহায্য|জরুরি|999|৯৯৯/,'general']].find(([re])=>re.test(t));
 const no=/(কল|ফোন)\s*(দিও|দিবেন|দিবা|কোরো|করো|করবেন)\s*না(?![\u0980-\u09ff])|don'?t call/.test(t);
 const call=!no&&/\bcall\b|কল|ফোন|ডাক(?!্তার)|পাঠা|লাগবে/.test(t);
 let area=null;
 // শুধু পরিচিত উপজেলা/জেলার নাম ধরা হবে, বাকি কথা এলাকা ধরা হবে না
 const has=n=>new RegExp('(^|[\\s,।])'+n.normalize('NFC').replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(ে|তে|য়|র|ের)?($|[\\s,।?!])').test(t);
 for(const [district,thanas] of areas){for(const x of thanas){if(x[0]!=='সদর'&&has(x[0])){area={name:x[0]+', '+district,lat:x[1],lon:x[2]};break}}
  if(!area&&has(district)&&thanas[0])area={name:district,lat:thanas[0][1],lon:thanas[0][2]};if(area)break}
 const place=area?'':(t.match(/\b(?:in|at) ([a-z][a-z .'-]+?)(?: please)?[.?!]?$/)?.[1]||'');
 return {type:match?.[1]||null,call,area,place};
}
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
  <section id="eh-sim-panel" class="eh-panel" style="margin:14px 0">
   <h3 style="margin:8px 0 12px">📱 বাংলাদেশের SIM অপারেটর ও USSD কোড</h3>
   <p>অপারেটর নির্বাচন করুন। প্রতিটি কোডের পাশে কপি ও ডায়াল করার সুবিধা থাকবে।</p>
   <div id="eh-sim-grid" class="eh-grid">
    <button type="button" class="eh-tile" data-sim="gp"><span>📶</span>Grameenphone (GP)</button>
    <button type="button" class="eh-tile" data-sim="robi"><span>📶</span>Robi</button>
    <button type="button" class="eh-tile" data-sim="airtel"><span>📶</span>Airtel</button>
    <button type="button" class="eh-tile" data-sim="banglalink"><span>📶</span>Banglalink</button>
    <button type="button" class="eh-tile" data-sim="teletalk"><span>📶</span>Teletalk</button>
   </div>
   <div id="eh-sim-codes" hidden style="margin-top:12px"></div>
   <small style="display:block;margin-top:10px">নোট: অপারেটর কোড পরিবর্তন করতে পারে এবং কিছু কোড প্যাকেজ/সিমের ধরনভেদে আলাদা হতে পারে। ডায়াল করার আগে স্ক্রিনে দেখানো তথ্য যাচাই করুন।</small>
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
 const COUNTRY_LANGUAGE={BD:'bn',IN:'hi',PK:'ur',NP:'ne',SA:'ar',AE:'ar',EG:'ar',JO:'ar',QA:'ar',KW:'ar',OM:'ar',BH:'ar',IQ:'ar',MA:'ar',DZ:'ar',TN:'ar',YE:'ar',US:'en',GB:'en',CA:'en',AU:'en',NZ:'en',IE:'en',SG:'en',NG:'en',GH:'en',KE:'en',ZA:'en',PH:'en',JM:'en',IN:'hi',LK:'ta',JP:'ja',CN:'zh-CN',TW:'zh-CN',HK:'zh-CN',KR:'ko',DE:'de',AT:'de',CH:'de',FR:'fr',BE:'fr',ES:'es',MX:'es',AR:'es',CL:'es',CO:'es',PE:'es',BR:'pt',PT:'pt',RU:'ru',TR:'tr',ID:'id',MY:'ms',TH:'th',VN:'vi',IT:'it'};
 const applyCountryLanguage=()=>{
  const lang=COUNTRY_LANGUAGE[country.value]||'en';
  let oldLang='auto';try{oldLang=localStorage.getItem('sb-lang')||'auto'}catch{}
  if(oldLang===lang)return false;
  try{localStorage.setItem('sb-lang',lang)}catch{}
  location.reload();return true;
 };

 const simCodeData={
  gp:{name:'Grameenphone (GP)',codes:[['মূল ব্যালেন্স চেক','*566#'],['নিজের নম্বর','*2#'],['ইন্টারনেট ব্যালেন্স','*121*1*4#'],['মিনিট / প্যাকেজ ব্যালেন্স','*121*1*2#'],['সেলফ-কেয়ার ও অফার মেনু','*121#'],['ইমার্জেন্সি ব্যালেন্স','*121*1#'],['কাস্টমার কেয়ার','121']]},
  robi:{name:'Robi',codes:[['মূল ব্যালেন্স চেক','*222#'],['নিজের নম্বর','*2#'],['ইন্টারনেট ব্যালেন্স','*8444*88#'],['মিনিট ব্যালেন্স','*222*3#'],['SMS ব্যালেন্স','*222*12#'],['অফার ও সার্ভিস মেনু','*123#'],['ইমার্জেন্সি ব্যালেন্স (Jhotpot)','*8#'],['কাস্টমার কেয়ার','123']]},
  airtel:{name:'Airtel',codes:[['মূল ব্যালেন্স চেক','*778#'],['নিজের নম্বর','*2#'],['ইন্টারনেট ব্যালেন্স','*3#'],['মিনিট ব্যালেন্স','*778*0#'],['SMS ব্যালেন্স','*778*6#'],['অফার ও সার্ভিস মেনু','*121#'],['ইমার্জেন্সি ব্যালেন্স','*141#'],['কাস্টমার কেয়ার','121']]},
  banglalink:{name:'Banglalink',codes:[['মূল ব্যালেন্স চেক','*124#'],['নিজের নম্বর','*511#'],['ইন্টারনেট ব্যালেন্স','*5000*500#'],['মিনিট ব্যালেন্স','*124*2#'],['SMS ব্যালেন্স','*124*3#'],['অফার মেনু','*888#'],['ইমার্জেন্সি ব্যালেন্স','*121*5#'],['কাস্টমার কেয়ার','121']]},
  teletalk:{name:'Teletalk',codes:[['মূল ব্যালেন্স / প্যাকেজ ব্যালেন্স','*152#'],['নিজের নম্বর','*551#'],['ইন্টারনেট, মিনিট ও SMS তথ্য','*152#'],['প্যাকেজ ও সার্ভিস মেনু','*111#'],['ইমার্জেন্সি ব্যালেন্স','*1122#'],['কাস্টমার কেয়ার','121']]}
 };
 let simCodesLive=false;
 const loadVerifiedSimCodes=async()=>{
  try{
   const {data,error}=await db.from('sim_ussd_codes').select('operator,category,label,code,source_url,verified_at').eq('verification_status','verified').order('operator').order('category');
   if(error)throw error;
   if(!Array.isArray(data)||!data.length)return;
   const next={};
   for(const row of data){if(!simCodeData[row.operator])continue;(next[row.operator]??={name:simCodeData[row.operator].name,codes:[]}).codes.push([row.label,row.code]);}
   for(const key of Object.keys(next))simCodeData[key]=next[key];
   simCodesLive=true;
  }catch(e){console.warn('Verified SIM codes unavailable; showing existing list.',e)}
 };
 const simGrid=$('#eh-sim-grid',root),simCodes=$('#eh-sim-codes',root);
 simGrid.querySelectorAll('[data-sim]').forEach(b=>b.onclick=()=>{
  const op=simCodeData[b.dataset.sim];if(!op)return;
  simGrid.querySelectorAll('[data-sim]').forEach(x=>x.style.borderColor=x===b?'#15945f':'');
  simCodes.hidden=false;
  simCodes.innerHTML='<h3>'+esc(op.name)+' — কোড তালিকা</h3><small style="display:block;margin-bottom:8px">'+(simCodesLive?'ডেটাবেজে যাচাইকৃত সর্বশেষ তালিকা':'প্রাথমিক তালিকা — অপারেটরের সঙ্গে কোড মিলিয়ে নিন')+'</small>'+op.codes.map(([label,code])=>'<article class="eh-place" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap"><div><b>'+esc(label)+'</b><div style="font-size:21px;font-weight:800;letter-spacing:.4px">'+esc(code)+'</div></div><div style="display:flex;gap:6px"><button type="button" data-sim-copy="'+esc(code)+'">কপি</button><button type="button" data-sim-dial="'+esc(code)+'">ডায়াল</button></div></article>').join('');
  simCodes.querySelectorAll('[data-sim-copy]').forEach(x=>x.onclick=async()=>{const code=x.dataset.simCopy;try{await navigator.clipboard.writeText(code);x.textContent='কপি হয়েছে';}catch{const t=document.createElement('textarea');t.value=code;root.appendChild(t);t.select();document.execCommand('copy');t.remove();x.textContent='কপি হয়েছে';}});
  simCodes.querySelectorAll('[data-sim-dial]').forEach(x=>x.onclick=()=>{const code=x.dataset.simDial;if(confirm('এই কোডটি ডায়াল করতে চান? '+code)){location.href='tel:'+encodeURIComponent(code)}});
 });

 const categoryHome=$('#eh-category-home',root),categoryPage=$('#eh-category-page',root),categoryGrid=$('#eh-category-grid',root),categoryTitle=$('#eh-category-title',root),categorySearch=$('#eh-category-search',root),categoryOptions=$('#eh-category-options',root);
 let selected=null,seq=0,numberData=[],numberSeq=0,voiceType=null,position=null,countryList=countryFallback,allResults=[],voiceCallIntent=false;
 const setStatus=t=>status.textContent=t;
 const fillCountries=async()=>{
  try{const res=await fetch('https://restcountries.com/v3.1/all?fields=name,cca2');if(!res.ok)throw 0;const data=await res.json();countryList=data.map(c=>[c.cca2,c.name?.common||c.cca2]).sort((a,b)=>a[1].localeCompare(b[1]));}catch{}
  countryList=countryList.filter(x=>x[0]&&x[1]).sort((a,b)=>a[1].localeCompare(b[1]));
  renderCountryOptions();
 };
 const renderCountryOptions=()=>{const q=(countrySearch.value||'').trim().toLowerCase();const list=countryList.filter(([cc,n])=>(n+' '+cc).toLowerCase().includes(q));const previous=country.value||localStorage.getItem('eh-country')||'BD';country.innerHTML=list.map(([cc,n])=>`<option value="${esc(cc)}">${esc(n)} (${esc(cc)})</option>`).join('');if(list.some(x=>x[0]===previous))country.value=previous;else if(list.length)country.value=list[0][0];};
 countrySearch.oninput=()=>{const old=country.value;renderCountryOptions();if(country.value&&country.value!==old)country.onchange()};
 const loadNumbers=async()=>{
  const my=++numberSeq;numberData=[];
  try{
   const {data,error}=await db.from('emergency_numbers').select('*').eq('country_code',country.value).eq('verification_status','verified').order('service_type');
   if(my!==numberSeq)return;
   numberData=data||[];renderNumbers(error);
  }catch(error){
   if(my!==numberSeq)return;
   console.error('Emergency numbers unavailable:',error);
   numberData=[];renderNumbers(error);
  }
 };
 const numbersFor=type=>{if(!type||type==='all')return numberData;const order=NUMBERS[type]||['general'];return numberData.filter(n=>order.includes(n.service_type)).sort((a,b)=>order.indexOf(a.service_type)-order.indexOf(b.service_type))};
 const renderNumbers=error=>{
  drawNumbers(error);
  const n=voiceType&&numbersFor(voiceType)[0];
  if(n)numbers.insertAdjacentHTML('afterbegin',`<a id="eh-voice-call" href="tel:${safePhone(n.phone)}" style="display:block;text-align:center;padding:18px;margin-bottom:10px;border-radius:14px;background:#c62828;color:#fff;font-size:24px;font-weight:700">📞 ${esc(n.phone)} — ${esc(n.label)}</a>`);
 };
 const drawNumbers=error=>{
  if(error){numbers.innerHTML='<h3>জরুরি নম্বর</h3><p>জরুরি নম্বর লোড করা যায়নি।</p>';return}
  const data=numbersFor(selected);
  if(!data.length){numbers.innerHTML='<h3>যাচাইকৃত জরুরি নম্বর</h3><div class="eh-number"><strong>এই দেশের নম্বর এখনো যাচাই করা হয়নি</strong><p>স্থানীয় সরকারি জরুরি নম্বর নিশ্চিত না করে কল করবেন না।</p></div>';return}
  const grouped=data.reduce((o,n)=>{const k=n.service_type||'other';(o[k]??=[]).push(n);return o},{});numbers.innerHTML='<h3 style="margin:8px 0 12px">যাচাইকৃত জরুরি নম্বর</h3>'+Object.entries(grouped).map(([k,items])=>`<section class="eh-panel"><h3>${esc(items[0].label||labels[k]||'জরুরি সহায়তা')}</h3><div class="eh-grid">${items.map(n=>`<article class="eh-number"><small>${esc(n.label)}</small><b>${esc(n.phone)}</b><small>সরকারি উৎস · যাচাইকৃত</small><button type="button" data-call="${esc(n.phone)}">📞 কল করুন</button></article>`).join('')}</div></section>`).join('');
  numbers.querySelectorAll('[data-call]').forEach(b=>b.onclick=()=>callNumber(b.dataset.call));
 };
 const callNumber=p=>{if(!p)return;if(confirm('এই নম্বরে কল করতে চান? '+p)){location.href='tel:'+safePhone(p)}};
 const drawFilters=()=>{
  renderNumbers();
  if(!selected){categoryHome.hidden=false;categoryPage.hidden=true;const icons={all:'🔎',ambulance:'🚑',hospital:'🏥',clinic:'🩺',police:'👮',fire:'🚒',rescue:'🛟',government:'🏛️',child_support:'🧒',utility:'💡'};categoryGrid.innerHTML=TYPES.map(([k,n])=>`<button type="button" class="eh-tile" data-type="${k}"><span>${icons[k]||'🆘'}</span>${n}</button>`).join('');categoryGrid.querySelectorAll('[data-type]').forEach(b=>b.onclick=()=>openCategory(b.dataset.type));return;}
  categoryHome.hidden=true;categoryPage.hidden=false;const label=TYPES.find(x=>x[0]===selected)?.[1]||'জরুরি সেবা';categoryTitle.textContent=label+' — সেবা খুঁজুন';
  categoryOptions.innerHTML='<small style="opacity:.75">এই ক্যাটাগরির পাওয়া সেবা ও প্রতিষ্ঠান নিচে দেখানো হবে। সার্চ বারে নাম, ঠিকানা বা ফোন লিখে খুঁজুন।</small>';
 };
 const openCategory=k=>{seq++;voiceType=null;voiceCallIntent=false;selected=k;categorySearch.value='';drawFilters();if(position||place.value.trim())runSearch();else results.innerHTML='<p>এই ক্যাটাগরির সেবা দেখতে শহর/এলাকা লিখে সার্চ করুন অথবা GPS চাপুন।</p>';};
 const filterVisibleResults=()=>{const q=(categorySearch.value||'').trim().toLowerCase();results.querySelectorAll('[data-place-card]').forEach(card=>{card.hidden=!!q&&!card.dataset.search.includes(q)});};
 categorySearch.oninput=filterVisibleResults;
 $('#eh-back',root).onclick=()=>{seq++;voiceType=null;voiceCallIntent=false;selected=null;drawFilters();results.innerHTML='<p>একটি ক্যাটাগরি বেছে নিন।</p>'};
 const getPosition=()=>new Promise((resolve,reject)=>{if(!navigator.geolocation){reject(new Error('GPS unavailable'));return}navigator.geolocation.getCurrentPosition(p=>resolve({lat:p.coords.latitude,lon:p.coords.longitude}),reject,{enableHighAccuracy:true,timeout:12000})});
 const syncCountryFromGPS=async p=>{try{const r=await fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=5&addressdetails=1&lat='+p.lat+'&lon='+p.lon);if(!r.ok)throw Error('country lookup failed');const d=await r.json(),cc=d.address?.country_code?.toUpperCase(),name=d.address?.country;if(!cc)throw Error('country code unavailable');if(!countryList.some(x=>x[0]===cc)){countryList.push([cc,name||cc]);countryList.sort((a,b)=>a[1].localeCompare(b[1]));}countrySearch.value='';renderCountryOptions();country.value=cc;try{localStorage.setItem('eh-country',cc)}catch{}if(applyCountryLanguage())return;await loadNumbers();setStatus('আপনার GPS অনুযায়ী দেশ শনাক্ত হয়েছে: '+(name||cc));}catch(e){console.warn(e);setStatus('GPS লোকেশন পাওয়া গেছে, কিন্তু দেশের নাম শনাক্ত হয়নি। দেশটি Country সার্চে লিখে বেছে নিন।')}};
 const geocode=async q=>{const u='https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes='+country.value.toLowerCase()+'&q='+encodeURIComponent(q);const r=await fetch(u);if(!r.ok)throw Error('Location search failed');const d=await r.json();if(!d.length)throw Error('এই এলাকায় লোকেশন পাওয়া যায়নি');return {lat:+d[0].lat,lon:+d[0].lon}};
 const searchPlaces=async()=>{
  const my=++seq,type=selected||'all',cc=country.value;
  if(!position){setStatus('প্রথমে GPS দিন অথবা শহর/এলাকার নাম লিখুন।');return}
  setStatus('কাছের সেবা খোঁজা হচ্ছে…');results.innerHTML='<p>লোড হচ্ছে…</p>';
  const wanted=type==='all'?Object.values(TAGS).flat():TAGS[type]||[];
  const clauses=wanted.map(t=>{const [k,v]=t.split('=');return `nwr(around:15000,${position.lat},${position.lon})["${k}"="${v}"];`}).join('');
  const at={...position};
  const overpass=async()=>{for(const url of OVERPASS){const c=new AbortController(),timer=setTimeout(()=>c.abort(),15000);try{const r=await fetch(url,{method:'POST',signal:c.signal,headers:{'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'},body:'data='+encodeURIComponent('[out:json][timeout:14];('+clauses+');out center tags;')});if(r.ok)return (await r.json()).elements}catch(e){console.warn(e)}finally{clearTimeout(timer)}}return null};
  try{
   const dLat=15/111,dLon=15/(111*Math.max(.1,Math.cos(at.lat*Math.PI/180)));
   const [elements,{data:submitted,error:dbError}]=await Promise.all([overpass(),db.from('emergency_places').select('*').eq('country_code',cc).eq('is_active',true).gte('latitude',at.lat-dLat).lte('latitude',at.lat+dLat).gte('longitude',at.lon-dLon).lte('longitude',at.lon+dLon).limit(150)]);
   if(my!==seq)return;
   if(!elements&&dbError)throw Error('no data source');
   const osm=(elements||[]).map(e=>{const t=e.tags||{},lat=e.lat??e.center?.lat,lon=e.lon??e.center?.lon;if(!Number.isFinite(lat)||!Number.isFinite(lon))return null;const found=Object.keys(TAGS).find(k=>TAGS[k].some(m=>{const [a,b]=m.split('=');return t[a]===b}))||'other';return {id:'osm-'+e.type+'-'+e.id,name:t.name||t['name:bn']||t['name:en']||labels[found],type:found,phone:(t.phone||t['contact:phone']||t['phone:mobile']||t['contact:mobile']||'').split(/[;,]/)[0].trim(),address:[t['addr:street'],t['addr:housenumber'],t['addr:suburb'],t['addr:city']].filter(Boolean).join(', '),website:t.website||t['contact:website']||'',lat,lon,source:'OpenStreetMap'}}).filter(Boolean);
   const own=(submitted||[]).map(p=>({id:p.id,name:p.name,type:p.service_type,phone:p.phone,address:p.address,lat:p.latitude,lon:p.longitude,source:p.verification_status}));
   const all=[...osm,...own].filter(p=>type==='all'||p.type===type).map(p=>({...p,km:distance(at,{lat:p.lat,lon:p.lon})})).filter(p=>p.km<=15).sort((a,b)=>a.km-b.km).slice(0,50);
   if(!all.length){results.innerHTML=elements?'<p>এই ১৫ কিমি এলাকার মধ্যে কোনো ফল পাওয়া যায়নি। উপরের জরুরি নম্বরে কল করতে পারেন।</p>':'<p>ম্যাপ সার্ভার সাড়া দিচ্ছে না। উপরের জরুরি নম্বরে কল করুন বা পরে আবার চেষ্টা করুন।</p>';setStatus('অনুসন্ধান শেষ।');return}
   allResults=all;
   results.innerHTML='<h3>কাছের সেবা ('+all.length+')</h3>'+(voiceCallIntent&&all.find(p=>p.phone)?`<div class="eh-panel"><b>সবচেয়ে কাছের ${esc(labels[type]||'জরুরি সেবা')}</b><p>${esc(all.find(p=>p.phone).name)} · ${all.find(p=>p.phone).km.toFixed(1)} কিমি</p><button type="button" id="eh-call-nearest">📞 কাছের প্রতিষ্ঠানকে কল করুন</button></div>`:'')+all.map(p=>`<article data-place-card data-search="${esc([p.name,p.address,p.phone,labels[p.type]||''].join(' ').toLowerCase())}" class="eh-place"><b>${esc(p.name)}</b><div style="font-size:13px;opacity:.8">${esc(labels[p.type]||'জরুরি সেবা')} · ${p.km.toFixed(1)} কিমি দূরে</div><div style="margin:5px 0">${esc(p.address||'ঠিকানা দেওয়া নেই')}</div><small>${p.source==='official_verified'?'সরকারি যাচাইকৃত':p.source==='user_submitted'?'ব্যবহারকারী জমা':'OpenStreetMap · লাইভ তালিকা'}</small><div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:8px">${p.phone?`<button type="button" data-call="${esc(p.phone)}">📞 ${esc(p.phone)}</button>`:'<small>অনলাইনে ফোন নম্বর পাওয়া যায়নি</small>'}${p.website&&/^https?:\\/\\//i.test(p.website)?`<a target="_blank" rel="noopener" href="${esc(p.website)}">🌐 ওয়েবসাইট</a>`:''}<a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lon}">🗺️ ম্যাপে দেখুন</a>${p.id.startsWith('osm-')?'':`<button type="button" data-report="${esc(p.id)}">রিপোর্ট</button>`}</div></article>`).join('');
   results.querySelectorAll('[data-call]').forEach(b=>b.onclick=()=>callNumber(b.dataset.call));
   const nearestCall=all.find(p=>p.phone);const nearestButton=$('#eh-call-nearest',root);if(nearestButton&&nearestCall)nearestButton.onclick=()=>callNumber(nearestCall.phone);
   voiceCallIntent=false;filterVisibleResults();
   results.querySelectorAll('[data-report]').forEach(b=>b.onclick=async()=>{const reason=prompt('সমস্যার কারণ লিখুন: wrong_phone / closed / wrong_location / duplicate / spam / other');if(!reason)return;const u=await user();if(!u){alert('রিপোর্ট করতে লগইন করুন।');return}const {error}=await db.from('emergency_place_reports').insert({place_id:b.dataset.report,reason:['wrong_phone','closed','wrong_location','duplicate','spam','other'].includes(reason)?reason:'other',reported_by:u.id});alert(error?'রিপোর্ট জমা হয়নি।':'রিপোর্ট জমা হয়েছে।')});
   setStatus(elements?'অনুসন্ধান শেষ · OpenStreetMap ও ব্যবহারকারী জমা তথ্য।':'ম্যাপ সার্ভার সাড়া দেয়নি · শুধু ব্যবহারকারী জমা তথ্য।');
  }catch(e){if(my!==seq)return;console.error(e);results.innerHTML='<p>এই মুহূর্তে কাছের সেবার তথ্য পাওয়া যাচ্ছে না। পরে আবার চেষ্টা করুন।</p>';setStatus('ম্যাপ ডেটা সার্ভারে সংযোগ হয়নি।')}
 };
 const GPS_TEXT='বর্তমান GPS অবস্থান';
 const runSearch=async()=>{try{const q=place.value.trim();if(!position){if(!q||q===GPS_TEXT){setStatus('শহরের নাম লিখুন অথবা GPS ব্যবহার করুন।');return}const my=++seq;setStatus('এলাকা খোঁজা হচ্ছে…');const found=await geocode(q);if(my!==seq)return;position=found}await searchPlaces()}catch(e){setStatus(e.message||'লোকেশন পাওয়া যায়নি।')}};
 place.oninput=()=>{position=null;seq++};
 const useGPS=async()=>{const p=await getPosition();position=p;place.value=GPS_TEXT;await syncCountryFromGPS(p)};
 $('#eh-gps',root).onclick=async()=>{try{setStatus('GPS লোকেশন নেওয়া হচ্ছে…');await useGPS()}catch{setStatus('GPS অনুমতি পাওয়া যায়নি। শহর/এলাকার নাম লিখে খুঁজুন।');return}await searchPlaces()};
 $('#eh-search',root).onclick=runSearch;
 const showVoiceCall=type=>{
  const n=numbersFor(type)[0];
  if(!n){setStatus('এই দেশের যাচাইকৃত নম্বর নেই। স্থানীয় জরুরি নম্বরে কল করুন।');return}
  voiceType=type;renderNumbers();
  numbers.scrollIntoView?.({behavior:'smooth'});
  location.href='tel:'+safePhone(n.phone); // ডায়ালার খোলে; কল বোতাম ব্যবহারকারী চাপবেন
 };
 const handleVoice=async phrase=>{
  const v=parseVoice(phrase);
  if(!v.type&&!v.call){setStatus('“'+phrase+'” — কোন সেবা বুঝতে পারিনি। যেমন বলুন: “অ্যাম্বুলেন্স কল দাও”।');return}
  const type=v.type||'general';
  seq++;voiceType=null;selected=type==='general'?'all':type;categorySearch.value='';drawFilters();
  if(v.call)showVoiceCall(type); // লোকেশনের জন্য অপেক্ষা না করে আগে জরুরি নম্বর
  voiceCallIntent=v.call;const my=seq;
  try{
   if(v.area){position={lat:v.area.lat,lon:v.area.lon};place.value=v.area.name}
   else if(v.place){position=await geocode(v.place);place.value=v.place}
   else if(!position){if(place.value.trim()&&place.value!==GPS_TEXT)position=await geocode(place.value.trim());else{setStatus('আপনার বর্তমান অবস্থান নেওয়া হচ্ছে…');await useGPS()}}
  }catch{setStatus('অবস্থান পাওয়া যায়নি। GPS অনুমতি দিন অথবা এলাকা লিখে সার্চ করুন।');return}
  if(my===seq)await searchPlaces();
 };
 $('#eh-voice',root).onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){setStatus('এই ব্রাউজারে ভয়েস শনাক্তকরণ নেই। Chrome-এ মাইক্রোফোন অনুমতি দিন, অথবা লিখে খুঁজুন।');return}const rec=new SR();rec.lang=country.value==='BD'?'bn-BD':'en-US';rec.interimResults=false;rec.maxAlternatives=3;let heard=false;rec.onresult=e=>{heard=true;const alts=Array.from(e.results[0],a=>a.transcript);handleVoice(alts.find(a=>parseVoice(a).type)||alts[0])};rec.onerror=()=>{heard=true;setStatus('ভয়েস বোঝা যায়নি। মাইক্রোফোন অনুমতি দিয়ে আবার চেষ্টা করুন।')};rec.onend=()=>{if(!heard)setStatus('কিছু শোনা যায়নি। আবার ভয়েস চাপুন।')};try{rec.start();setStatus('শুনছি… যেমন বলুন: “আমার কাছে অ্যাম্বুলেন্স কল দাও”।')}catch{setStatus('মাইক্রোফোন চালু করা যায়নি। আবার চাপুন।')}};
 country.onchange=()=>{
  seq++;voiceType=null;position=null;place.value='';
  try{localStorage.setItem('eh-country',country.value)}catch{}
  if(applyCountryLanguage())return;
  results.innerHTML='<p>এই দেশের শহর লিখে সার্চ করুন অথবা GPS চাপুন।</p>';loadNumbers()
 };
 $('#eh-fillgps',root).onclick=async()=>{try{const p=await getPosition();await syncCountryFromGPS(p);$('#eh-add [name=lat]',root).value=p.lat;$('#eh-add [name=lon]',root).value=p.lon}catch{alert('GPS অনুমতি দিন অথবা অক্ষাংশ-দ্রাঘিমাংশ লিখুন।')}};
 $('#eh-add',root).onsubmit=async e=>{e.preventDefault();const form=e.currentTarget;const u=await user();if(!u){$('#eh-add-status',root).textContent='জমা দিতে আগে লগইন করুন।';return}const f=new FormData(form),payload={country_code:country.value,name:String(f.get('name')).trim(),service_type:f.get('service_type'),phone:String(f.get('phone')).trim()||null,address:String(f.get('address')).trim(),latitude:+f.get('lat'),longitude:+f.get('lon'),source:'user_submitted',verification_status:'user_submitted',submitted_by:u.id,is_active:true};const msg=$('#eh-add-status',root);msg.textContent='জমা হচ্ছে…';const {error}=await db.from('emergency_places').insert(payload);if(error){console.error(error);msg.textContent='জমা হয়নি। তথ্য যাচাই করে আবার চেষ্টা করুন।'}else{msg.textContent='সবার জন্য জমা হয়েছে। “ব্যবহারকারী জমা” হিসেবে দেখানো হবে।';form.reset();if(position)searchPlaces()}};
 await fillCountries();drawFilters();await loadNumbers();await loadVerifiedSimCodes();
}};
