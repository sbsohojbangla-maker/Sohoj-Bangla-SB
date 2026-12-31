import {db,esc,user} from '../core.js';
const D='বাগেরহাট|বান্দরবান|বরগুনা|বরিশাল|ভোলা|বগুড়া|ব্রাহ্মণবাড়িয়া|চাঁদপুর|চট্টগ্রাম|চুয়াডাঙ্গা|কুমিল্লা|কক্সবাজার|ঢাকা|দিনাজপুর|ফরিদপুর|ফেনী|গাইবান্ধা|গাজীপুর|গোপালগঞ্জ|হবিগঞ্জ|জামালপুর|যশোর|ঝালকাঠি|ঝিনাইদহ|জয়পুরহাট|খাগড়াছড়ি|খুলনা|কিশোরগঞ্জ|কুড়িগ্রাম|কুষ্টিয়া|লক্ষ্মীপুর|লালমনিরহাট|মাদারীপুর|মাগুরা|মানিকগঞ্জ|মেহেরপুর|মৌলভীবাজার|মুন্সিগঞ্জ|ময়মনসিংহ|নওগাঁ|নড়াইল|নারায়ণগঞ্জ|নরসিংদী|নাটোর|চাঁপাইনবাবগঞ্জ|নেত্রকোনা|নীলফামারী|নোয়াখালী|পাবনা|পঞ্চগড়|পটুয়াখালী|পিরোজপুর|রাজবাড়ী|রাজশাহী|রাঙামাটি|রংপুর|সাতক্ষীরা|শরীয়তপুর|শেরপুর|সিরাজগঞ্জ|সুনামগঞ্জ|সিলেট|টাঙ্গাইল|ঠাকুরগাঁও'.split('|');
const B=['A+','A-','B+','B-','AB+','AB-','O+','O-'],K={need:'দরকার',give:'বিনামূল্যে দেব',sell:'বিক্রি'};
const opts=a=>a.map(x=>`<option>${x}</option>`).join('');
const gps=()=>new Promise((ok,no)=>navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>ok({lat:p.coords.latitude,lng:p.coords.longitude}),no,{timeout:10000}):no());
const km=(a,b)=>{const r=Math.PI/180,x=(b.lng-a.lng)*r*Math.cos((a.lat+b.lat)*r/2),y=(b.lat-a.lat)*r;return Math.hypot(x,y)*6371};
const map=p=>`https://www.google.com/maps/dir/?api=1&destination=${+p.lat},${+p.lng}`;
export default {title:'দেওয়া-নেওয়া ও রক্ত',async render(el){
 const me=await user();
 if(!me){el.innerHTML='<div class="card">নম্বরের নিরাপত্তার জন্য আগে <a href="#account">লগইন করুন</a>।</div>';return}
 let tab='items',here=null,seq=0;
 el.innerHTML=`<style>.sh{max-width:520px;margin:auto;padding:10px}.sh input,.sh select,.sh textarea,.sh button{font:inherit;min-height:44px;border-radius:10px;border:1px solid var(--line,#888);background:var(--card,#fff);color:var(--ink,#111);padding:8px;box-sizing:border-box;max-width:100%}.sh form{display:grid;gap:8px}.sh .two{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}.sh [aria-pressed=true]{background:#c62828;color:#fff}</style>
 <div class="sh"><div class="two"><button data-tab="items">🤝 দেওয়া-নেওয়া</button><button data-tab="blood">🩸 রক্তদাতা</button></div>
 <div class="two"><select data-f aria-label="ধরন"></select><select data-district aria-label="জেলা"><option value="">সব জেলা</option>${opts(D)}</select></div>
 <button data-near style="width:100%">📍 আমার কাছেরগুলো আগে দেখাও</button><p data-msg role="status"></p>
 <details class="card"><summary>➕ নতুন যোগ করুন</summary><form></form></details><div data-list></div><div data-req></div></div>`;
 const $=s=>el.querySelector(s),form=$('form'),f=$('[data-f]'),list=$('[data-list]'),msg=t=>$('[data-msg]').textContent=t;
 const table=()=>tab==='items'?'sb_items':'sb_donors';
 const setup=()=>{
  el.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab));
  f.innerHTML=tab==='items'?'<option value="">সব পোস্ট</option>'+Object.entries(K).map(([k,v])=>`<option value="${k}">${v}</option>`).join(''):'<option value="">সব গ্রুপ</option>'+opts(B);
  form.innerHTML=(tab==='items'?`<select name="kind">${Object.entries(K).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select><input name="title" placeholder="পণ্যের নাম" required minlength="2" maxlength="100"><input name="price" type="number" min="0" placeholder="দাম (বিক্রি হলে)">`:`<input name="name" placeholder="দাতার নাম" required minlength="2" maxlength="60"><select name="blood" required><option value="">রক্তের গ্রুপ</option>${opts(B)}</select>`)
  +`<textarea name="details" placeholder="সাধারণ তথ্য" maxlength="${tab==='items'?500:300}"></textarea><select name="district" required><option value="">জেলা</option>${opts(D)}</select><input name="phone" type="tel" placeholder="যোগাযোগ নম্বর" required minlength="6" maxlength="20"><label><input type="checkbox" name="loc"> আমি এখন যেখানে আছি, সেই লোকেশন যোগ করুন</label>`
  +(tab==='blood'?'<label><input type="checkbox" name="consent" required> দাতার অনুমতি আছে; লগইন করা সবাই নম্বর ও তথ্য দেখতে পাবেন</label>':'<small>লগইন করা সবাই আপনার নম্বর দেখতে পাবেন।</small>')+'<button>সংরক্ষণ</button>';
  load();};
 const load=async()=>{const id=++seq;list.textContent='লোড হচ্ছে…';
  let q=db.from(table()).select('*').order('created_at',{ascending:false}).limit(1000);
  if(f.value)q=q.eq(tab==='items'?'kind':'blood',f.value);
  if($('[data-district]').value)q=q.eq('district',$('[data-district]').value);
  const {data,error}=await q;if(id!==seq)return;
  if(error){list.textContent='তথ্য আনা যায়নি।';return}
  const rows=data.map(x=>({...x,d:here&&x.lat!=null?km(here,x):null}));
  if(here)rows.sort((a,b)=>(a.d??1e9)-(b.d??1e9));
  list.innerHTML=rows.map(x=>`<div class="card"><b>${tab==='items'?`${K[x.kind]}: ${esc(x.title)}`:`${esc(x.blood)} · ${esc(x.name)}`}</b>${x.price!=null?` · ৳${+x.price}`:''}<br><small>${esc(x.district)}${x.d!=null?` · প্রায় ${x.d.toFixed(1)} কিমি`:''}</small><p>${esc(x.details||'')}</p><a href="tel:${esc(String(x.phone).replace(/[^\d+]/g,''))}">📞 ${esc(x.phone)}</a>${x.lat!=null?` · <a href="${map(x)}" target="_blank" rel="noopener">🗺️ পথ</a>`:''}${x.owner_id===me.id?` <button data-del="${x.id}">মুছুন</button>`:tab==='blood'?` <button data-send="${x.id}" data-owner="${x.owner_id}">📤 আমার লোকেশন পাঠান</button>`:''}</div>`).join('')||'<p>কিছু পাওয়া যায়নি।</p>';};
 const requests=async()=>{const {data}=await db.from('sb_blood_requests').select('*').eq('donor_owner',me.id).order('created_at',{ascending:false}).limit(20);
  $('[data-req]').innerHTML=data?.length?'<h3>🩸 আপনার কাছে আসা অনুরোধ</h3>'+data.map(r=>`<div class="card">📞 <a href="tel:${esc(r.phone.replace(/[^\d+]/g,''))}">${esc(r.phone)}</a> · <a href="${map(r)}" target="_blank" rel="noopener">রোগীর লোকেশনে যান</a><br><small>${new Date(r.created_at).toLocaleString('bn-BD')}</small></div>`).join(''):''};
 el.querySelector('.sh').onclick=async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.tab){tab=b.dataset.tab;msg('');setup()}
  else if(b.hasAttribute('data-near')){msg('লোকেশন নেওয়া হচ্ছে…');try{here=await gps();msg('কাছের থেকে দূরের ক্রমে দেখানো হচ্ছে।');load()}catch{msg('লোকেশন পাওয়া যায়নি। জেলা বেছে নিন।')}}
  else if(b.dataset.del){if(!confirm('মুছে ফেলবেন?'))return;const {error}=await db.from(table()).delete().eq('id',b.dataset.del);if(error)msg('মোছা যায়নি।');else load()}
  else if(b.dataset.send){const phone=prompt('আপনার যোগাযোগ নম্বর (দাতা আপনার নম্বর ও লোকেশন দেখবেন)');if(!phone?.trim())return;b.disabled=true;
   try{const at=await gps();const {error}=await db.from('sb_blood_requests').insert({donor_id:+b.dataset.send,donor_owner:b.dataset.owner,phone:phone.trim().slice(0,20),...at});if(error)throw error;msg('লোকেশন পাঠানো হয়েছে।')}catch{b.disabled=false;msg('পাঠানো যায়নি। লোকেশন অনুমতি দিন।')}}};
 f.onchange=$('[data-district]').onchange=load;
 form.onsubmit=async e=>{e.preventDefault();const v=Object.fromEntries(new FormData(form)),button=form.querySelector('button');button.disabled=true;
  try{if(v.loc){const at=await gps();v.lat=Math.round(at.lat*100)/100;v.lng=Math.round(at.lng*100)/100}
   delete v.loc;if('consent' in v)v.consent=true;if('price' in v)v.price=v.price||null;
   const {error}=await db.from(table()).insert(v);if(error)throw error;msg('যোগ হয়েছে।');form.reset();load()}
  catch{msg('সংরক্ষণ হয়নি। তথ্য ও লোকেশন অনুমতি দেখে আবার চেষ্টা করুন।')}button.disabled=false};
 setup();requests();
}};
