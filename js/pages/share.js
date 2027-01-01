import {db,esc,user,ago} from '../core.js';
import {badges,panel} from '../helprec.js';
import {parseHelp} from '../helpq.js';
const D='বাগেরহাট|বান্দরবান|বরগুনা|বরিশাল|ভোলা|বগুড়া|ব্রাহ্মণবাড়িয়া|চাঁদপুর|চট্টগ্রাম|চুয়াডাঙ্গা|কুমিল্লা|কক্সবাজার|ঢাকা|দিনাজপুর|ফরিদপুর|ফেনী|গাইবান্ধা|গাজীপুর|গোপালগঞ্জ|হবিগঞ্জ|জামালপুর|যশোর|ঝালকাঠি|ঝিনাইদহ|জয়পুরহাট|খাগড়াছড়ি|খুলনা|কিশোরগঞ্জ|কুড়িগ্রাম|কুষ্টিয়া|লক্ষ্মীপুর|লালমনিরহাট|মাদারীপুর|মাগুরা|মানিকগঞ্জ|মেহেরপুর|মৌলভীবাজার|মুন্সিগঞ্জ|ময়মনসিংহ|নওগাঁ|নড়াইল|নারায়ণগঞ্জ|নরসিংদী|নাটোর|চাঁপাইনবাবগঞ্জ|নেত্রকোনা|নীলফামারী|নোয়াখালী|পাবনা|পঞ্চগড়|পটুয়াখালী|পিরোজপুর|রাজবাড়ী|রাজশাহী|রাঙামাটি|রংপুর|সাতক্ষীরা|শরীয়তপুর|শেরপুর|সিরাজগঞ্জ|সুনামগঞ্জ|সিলেট|টাঙ্গাইল|ঠাকুরগাঁও'.split('|');
const B=['A+','A-','B+','B-','AB+','AB-','O+','O-'],K={need:'দরকার',give:'বিনামূল্যে দেব',sell:'বিক্রি',help:'সাহায্য চাই'};
const opts=a=>a.map(x=>`<option>${x}</option>`).join('');
const gps=()=>new Promise((ok,no)=>navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>ok({lat:p.coords.latitude,lng:p.coords.longitude}),no,{timeout:10000}):no());
const km=(a,b)=>{const r=Math.PI/180,x=(b.lng-a.lng)*r*Math.cos((a.lat+b.lat)*r/2),y=(b.lat-a.lat)*r;return Math.hypot(x,y)*6371};
const map=p=>`https://www.google.com/maps/dir/?api=1&destination=${+p.lat},${+p.lng}`;
const okPhoto=p=>typeof p==='string'&&p.startsWith('data:image/jpeg;base64,');
const shrink=async file=>{const img=await createImageBitmap(file);for(const [max,q] of [[700,.6],[500,.5],[360,.4]]){const k=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);const u=c.toDataURL('image/jpeg',q);if(u.length<=200000)return u}throw 0};
const tel=p=>esc(String(p).replace(/[^\d+]/g,''));
export default {title:'দেওয়া-নেওয়া ও রক্ত',async render(el,arg){
 const me=await user();
 if(!me){el.innerHTML='<div class="card">নম্বরের নিরাপত্তার জন্য আগে <a href="#account">লগইন করুন</a>।</div>';return}
 let type='all',add='item',here=null,all=[];
 el.innerHTML=`<style>.sh{max-width:520px;margin:auto;padding:8px}.sh input,.sh select,.sh textarea,.sh button{font:inherit;min-height:40px;border-radius:10px;border:1px solid var(--line,#888);background:var(--card,#fff);color:var(--ink,#111);padding:6px 10px;box-sizing:border-box;min-width:0;max-width:100%}.sh form{display:grid;gap:8px}.sh .top{position:sticky;top:0;z-index:20;display:grid;grid-template-columns:1fr repeat(3,58px);gap:5px;padding:6px 0;background:var(--bg,#0b1020);transition:transform .25s}.sh .top.hide{transform:translateY(-120%)}.sh .top button{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2px}.sh .top small{font-size:10px;white-space:nowrap}.sh .chips{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-bottom:8px}.sh img{display:block;width:100%;max-height:260px;object-fit:cover;border-radius:10px;margin:6px 0}.sh .row{display:flex;gap:6px;margin-bottom:8px}.sh .row>*{flex:1}.sh [aria-pressed=true]{background:#c62828;color:#fff}.sh [hidden]{display:none!important}
.sh .top{grid-template-columns:repeat(3,1fr);gap:8px}.sh .top input{grid-column:1/-1}.sh .top button{min-height:74px;font-size:26px;border-radius:16px}.sh .top small{font-size:13px;font-weight:600}
.sh .top button[data-near]{background:#1457d9}
.sh .row>[data-type],.sh .row>[data-add-type]{min-height:48px;font-weight:600;background:var(--card,#fff);color:var(--ink,#111);border:1px solid var(--line,#ddd)}
.sh .row>[aria-pressed=true]{background:#c8102e;color:#fff}
.sh .card a[href^=tel],.sh .card a[target]{display:inline-flex;align-items:center;min-height:44px;margin:3px 0;padding:0 14px;border-radius:14px;background:#0a7f45;color:#fff;text-decoration:none;font-weight:600}
.sh .card a[target]{background:#1457d9}</style>
 <div class="sh"><div class="top"><input type="search" data-q placeholder="🔍 নাম বা এলাকা" aria-label="খুঁজুন"><button data-up>➕<small>আপলোড</small></button><button data-blood>🩸<small>রক্ত খুঁজুন</small></button><button data-near>📍<small>লোকেশন</small></button></div>
 <div data-groups class="chips" hidden>${B.map(g=>`<button data-group="${g}">${g}</button>`).join('')}</div>
 <section data-add hidden><div class="row"><button data-add-type="blood" aria-pressed="false">🩸 রক্তদাতা</button><button data-add-type="item" aria-pressed="true">📦 পণ্য</button><button data-add-type="help" aria-pressed="false">🙏 সাহায্য</button><button data-add-type="lost" aria-pressed="false">🔎 হারানো/পাওয়া</button></div><form></form></section>
 <div class="row"><button data-type="all" aria-pressed="true">সব</button><button data-type="item" aria-pressed="false">📦 পণ্য</button><button data-type="blood" aria-pressed="false">🩸 রক্ত</button><button data-type="help" aria-pressed="false">🙏 সাহায্য</button></div>
 <div class="row"><select data-district aria-label="জেলা"><option value="">সব জেলা</option>${opts(D)}</select></div>
 <p data-msg role="status"></p>${arg&&!arg.startsWith('ok-')?`<p><a href="#find/${encodeURIComponent(arg)}">🔍 আপলোড করা পোস্ট ও ভিডিওতেও খুঁজুন</a></p>`:''}<div data-mine-help></div><div data-req></div><div data-list></div></div>`;
 const $=s=>el.querySelector(s),form=$('form'),list=$('[data-list]'),msg=t=>$('[data-msg]').textContent=t;
 const wait=p=>Promise.race([p,new Promise((_,no)=>setTimeout(no,20000))]);
 const isBlood=x=>x.blood||x.title?.includes('🩸'),urgent=x=>x.title?.startsWith('🚨')?1:0;
 const draw=()=>{const words=$('[data-q]').value.trim().toLowerCase().split(/\s+/).filter(Boolean),dist=$('[data-district]').value;
  const rows=all.filter(x=>(type==='all'||type===(isBlood(x)?'blood':x.kind==='help'?'help':'item'))&&(!dist||x.district===dist)&&words.every(w=>/^(a|b|ab|o)[+-]$/.test(w)?(x.blood?x.blood.toLowerCase()===w:(x.title||'').toLowerCase().split(' ').includes(w)):[x.title,x.name,x.blood,x.details,x.district].join(' ').toLowerCase().includes(w)))
   .map(x=>({...x,d:here&&x.lat!=null?km(here,x):null}));
  rows.sort((a,b)=>urgent(b)-urgent(a)||(here?(a.d??1e9)-(b.d??1e9):b.created_at.localeCompare(a.created_at)));
  list.innerHTML=rows.map(x=>`<div class="card"><b>${x.blood?`🩸 ${esc(x.blood)} রক্তদাতা · ${esc(x.name)}`:`${isBlood(x)||/^(🚨|🔎)/u.test(x.title)?'':K[x.kind]+': '}${esc(x.title)}`}</b>${x.price!=null?` · ৳${+x.price}`:''}<br><small>${ago(x.created_at)} · ${esc(x.district)}${x.d!=null?` · প্রায় ${x.d.toFixed(1)} কিমি`:''}</small><p>${esc(x.details||'')}</p><div data-h="${x.owner_id}"></div>${okPhoto(x.photo)?`<img src="${esc(x.photo)}" alt="পোস্টের ছবি" loading="lazy">`:''}<a href="tel:${tel(x.phone)}">📞 ${esc(x.phone)}</a>${x.lat!=null?` · <a href="${map(x)}" target="_blank" rel="noopener">🗺️ এখানে যাওয়ার পথ</a>`:''}${x.owner_id===me.id?` <button data-del="${x.id}" data-t="${x.blood?'sb_donors':'sb_items'}">মুছুন</button>`:x.blood?` <button data-send="${x.id}" data-owner="${x.owner_id}">📤 লোকেশন পাঠান</button>`:''}</div>`).join('')||'<p>কোনো পোস্ট পাওয়া যায়নি।</p>';badges(list);};
 const load=async()=>{list.textContent='লোড হচ্ছে…';
  try{const r=await wait(Promise.all(['sb_items','sb_donors'].map(t=>db.from(t).select('*').order('created_at',{ascending:false}).limit(60))));
   if(r.some(x=>x.error))throw 0;all=r.flatMap(x=>x.data);draw()}
  catch{list.innerHTML='<p>পোস্ট আনা যায়নি। ইন্টারনেট দেখুন।</p><button data-retry>আবার চেষ্টা</button>'}};
 const pick=t=>{type=t;if(t!=='blood'){$('[data-groups]').hidden=true;$('[data-q]').value=''}el.querySelectorAll('[data-type]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.type===t));draw()};
 const setForm=()=>{el.querySelectorAll('[data-add-type]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.addType===add));
  form.innerHTML=(add==='lost'?`<select name="found"><option value="হারানো">হারিয়েছি</option><option value="পাওয়া গেছে">পেয়েছি</option></select><input name="title" placeholder="কী বা কে? (মানুষ, কাগজ, জিনিস)" required minlength="2" maxlength="80">`:add==='help'?`<input name="title" placeholder="কী সাহায্য লাগবে?" required minlength="2" maxlength="80">`:add==='item'?`<select name="kind"><option value="give">ফ্রি দেব</option><option value="sell">মূল্যে বিক্রি করব</option><option value="need">আমার দরকার</option></select><input name="title" placeholder="পণ্যের নাম" required minlength="2" maxlength="100"><input name="price" type="number" min="0" placeholder="মূল্য (৳)" hidden>`:`<select name="mode"><option value="donor">রক্ত দিতে চাই (দাতা)</option><option value="need">রক্ত দরকার</option></select><select name="blood" required><option value="">রক্তের গ্রুপ</option>${opts(B)}</select><input name="name" placeholder="দাতার নাম" required minlength="2" maxlength="60">`)
  +(add==='help'||add==='blood'?'<label><input type="checkbox" name="urgent"> 🚨 খুব জরুরি</label>':'')
  +`<label>📷 ছবি (ইচ্ছা হলে)<input name="pic" type="file" accept="image/*"></label><select name="district" required><option value="">জেলা</option>${opts(D)}</select><input name="area" placeholder="এলাকার নাম" maxlength="60"><textarea name="details" placeholder="বিস্তারিত" maxlength="200"></textarea><input name="phone" type="tel" placeholder="যোগাযোগ নম্বর" required minlength="6" maxlength="20"><label><input type="checkbox" name="loc"> আমার এখনকার লোকেশন যোগ করুন</label><label><input type="checkbox" required> নম্বর সবাইকে (লগইন করা) দেখাতে অনুমতি আছে</label><button data-save>পোস্ট করুন</button>`};
 const requests=async()=>{const {data}=await db.from('sb_blood_requests').select('*').eq('donor_owner',me.id).order('created_at',{ascending:false}).limit(5);
  $('[data-req]').innerHTML=data?.length?'<b>🩸 আপনার কাছে আসা অনুরোধ</b>'+data.map(r=>`<div class="card">📞 <a href="tel:${tel(r.phone)}">${esc(r.phone)}</a> · <a href="${map(r)}" target="_blank" rel="noopener">রোগীর লোকেশন</a></div>`).join(''):''};
 form.onchange=()=>{const e=form.elements;if(add==='help'||add==='lost')return;if(add==='item')e.price.hidden=!(e.price.required=e.kind.value==='sell');else e.name.hidden=!(e.name.required=e.mode.value==='donor')};
 el.querySelector('.sh').onclick=async e=>{const b=e.target.closest('button');if(!b||b.closest('[data-mine-help]')||b.hasAttribute('data-save'))return;
  if(b.hasAttribute('data-up')){$('[data-add]').hidden=!$('[data-add]').hidden}
  else if(b.dataset.addType){add=b.dataset.addType;setForm()}
  else if(b.dataset.type){pick(b.dataset.type)}
  else if(b.hasAttribute('data-blood')){$('[data-groups]').hidden=!$('[data-groups]').hidden;pick('blood')}
  else if(b.dataset.group){$('[data-q]').value=b.dataset.group;pick('blood')}
  else if(b.hasAttribute('data-retry'))load();
  else if(b.hasAttribute('data-near')){msg('লোকেশন নেওয়া হচ্ছে…');try{here=await gps();msg('কাছের থেকে দূরে দেখানো হচ্ছে।');draw()}catch{msg('লোকেশন পাওয়া যায়নি। এলাকার নাম লিখে খুঁজুন।')}}
  else if(b.dataset.del){if(!confirm('মুছে ফেলবেন?'))return;const {error}=await db.from(b.dataset.t).delete().eq('id',b.dataset.del);if(error)msg('মোছা যায়নি।');else load()}
  else if(b.dataset.send){const phone=prompt('আপনার নম্বর (দাতা আপনার নম্বর ও লোকেশন দেখবেন)')?.trim();if(!phone)return;b.disabled=true;
   try{const at=await gps();const {error}=await db.from('sb_blood_requests').insert({donor_id:+b.dataset.send,donor_owner:b.dataset.owner,phone:phone.slice(0,20),...at});if(error)throw error;msg('লোকেশন পাঠানো হয়েছে।')}catch{b.disabled=false;msg('পাঠানো যায়নি। লোকেশন অনুমতি ও নম্বর দেখুন।')}}};
 $('[data-q]').oninput=$('[data-district]').onchange=draw;
 form.onsubmit=async e=>{e.preventDefault();const v=Object.fromEntries(new FormData(form)),btn=$('[data-save]');btn.disabled=true;
  try{const photo=v.pic?.size?await shrink(v.pic):null,at=v.loc?await gps():null,pos=at?{lat:Math.round(at.lat*100)/100,lng:Math.round(at.lng*100)/100}:{};
   const base={district:v.district,phone:v.phone,details:[v.area&&'এলাকা: '+v.area,v.details].filter(Boolean).join(' · '),photo,...pos};
   const donor=add==='blood'&&v.mode==='donor';
   const u=v.urgent?'🚨 ':'';
   const row=add==='lost'?{...base,kind:'help',title:`🔎 ${v.found}: ${v.title}`}:add==='help'?{...base,kind:'help',title:u+v.title}:donor?{...base,name:v.name,blood:v.blood,consent:true}:add==='blood'?{...base,kind:'need',title:`${u}🩸 ${v.blood} রক্ত দরকার`}:{...base,kind:v.kind,title:v.title,price:v.kind==='sell'?v.price:null};
   const {error}=await db.from(donor?'sb_donors':'sb_items').insert(row);if(error)throw error;
   setForm();$('[data-add]').hidden=true;msg('পোস্ট হয়েছে।');load()}
  catch{msg('পোস্ট হয়নি। তথ্য, ইন্টারনেট ও লোকেশন অনুমতি দেখুন।');btn.disabled=false}};
 let last=scrollY;const top=$('.top');const onScroll=()=>{if(!el.isConnected){removeEventListener('scroll',onScroll);return}const y=scrollY;if(Math.abs(y-last)<8)return;top.classList.toggle('hide',y>last&&y>80&&document.activeElement!==$('[data-q]'));last=y};
 addEventListener('scroll',onScroll,{passive:true});
 setForm();
 panel($('[data-mine-help]'),me,D,arg);
 if(arg&&!arg.startsWith('ok-')){const h=parseHelp(arg),n=s=>s.normalize(),dist=D.find(d=>h.text.includes(n(d)));
  if(dist)$('[data-district]').value=dist;
  const rest=h.text.split(/\s+/).filter(w=>w&&!(dist&&w.startsWith(n(dist)))&&w.toUpperCase()!==h.group&&!/^(রক্ত|রক্তের|গ্রুপ|দরকার|লাগবে|লাগেছে|চাই|সাহায্য|আমার|blood)$/.test(w.normalize('NFC')));
  $('[data-q]').value=[h.group,...rest].filter(Boolean).join(' ');
  if(h.type){type=h.type;el.querySelectorAll('[data-type]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.type===type))}}
 load();requests();
}};
