import {db,esc,user,uploadPhoto,putFile,locate} from '../core.js';
import '../data/groups.js';
import {cats} from '../data/categories.js';
export default {title:'আপলোড',async render(el){
  const u=await user();
  if(!u){el.innerHTML='<div class="card"><p>ছবি বা ভিডিও আপলোড করতে আগে লগইন করুন।</p><a href="#account">লগইন / অ্যাকাউন্ট খুলুন</a></div>';return}
  el.className='upl';
  el.innerHTML=`<h2>ছবি বা ভিডিও আপলোড</h2>
    <label class="drop"><b aria-hidden="true">＋</b>সর্বোচ্চ ৪টি ছবি অথবা একটি ভিডিও নির্বাচন করুন
      <input id="media" type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" multiple>
    </label><small>একসাথে একাধিক ছবি দিতে পারবেন। ভিডিও দিতে হলে শুধু একটি ভিডিও নির্বাচন করুন।</small>
    <div class="preview"></div>
    <input id="body" placeholder="কিছু লিখুন (ঐচ্ছিক)">
    <label for="category">ক্যাটাগরি (নির্বাচন করুন বা নিজে লিখুন)</label>
    <input id="category" autocomplete="off" maxlength="60" placeholder="যেমন: ই লিখলে ইঞ্জিনিয়ার, ইলেকট্রিশিয়ান আসবে">
    <div id="suggest" style="max-height:220px;overflow-y:auto" hidden></div>
    <select id="role" aria-label="আপনি কে"><option value="">আপনি কে? (ঐচ্ছিক)</option><option>মালিক</option><option>কর্মচারী</option><option>স্বনিযুক্ত (নিজের কাজ)</option><option>গ্রাহক</option></select><select id="job" aria-label="কাজের অবস্থা"><option value="">কাজের অবস্থা (ঐচ্ছিক)</option><option>কাজ করছি</option><option>কাজ খুঁজছি</option><option>কর্মী খুঁজছি</option></select>
    <button type="button" id="gps">📍 আমার লোকেশন যোগ করুন</button><input id="area" placeholder="লোকেশন (ঐচ্ছিক)">
    <input id="phone" type="tel" placeholder="যোগাযোগ নম্বর (ঐচ্ছিক)">
    <label>ভিডিওর থাম্বনেইল (ঐচ্ছিক)<input id="thumb" type="file" accept="image/*"></label>
    <button type="button" id="more">ℹ️ ইনফরমেশন যোগ করুন (ঐচ্ছিক)</button>
    <div class="card" id="extra" hidden><small>এখানে যা দেবেন তা সবাই দেখতে পাবে। সার্টিফিকেটে পরিচয়পত্র নম্বর থাকলে ঢেকে দিন।</small>
      <input id="age" type="number" min="1" max="120" placeholder="বয়স">
      <input id="years" type="number" min="0" max="80" placeholder="কত বছর ধরে কাজ করছেন">
      <textarea id="exp" maxlength="600" rows="3" placeholder="অভিজ্ঞতা"></textarea>
      <label>সার্টিফিকেটের ছবি<input id="cert" type="file" accept="image/*"></label></div>
    <button id="go">আপলোড করুন</button><p role="status"></p>`;
  const file=el.querySelector('#media'),m=el.querySelector('[role=status]'),go=el.querySelector('#go'),$=s=>el.querySelector(s),cat=$('#category'),list=$('#suggest');
  $('#more').onclick=()=>$('#extra').hidden=!$('#extra').hidden;
  const suggest=()=>{const q=cat.value.trim().normalize().toLowerCase();
    const rank=c=>{const n=c.normalize().toLowerCase();return n.startsWith(q)?0:n.split(' ').some(w=>w.startsWith(q))?1:n.includes(q)?2:3};
    const found=Object.keys(cats).filter(c=>rank(c)<3).sort((a,b)=>rank(a)-rank(b));
    list.innerHTML=found.map(c=>`<button type="button" style="text-align:left;background:var(--card);color:var(--ink);border:1px solid var(--line)">${esc(c)}</button>`).join('')||'<small>তালিকায় নেই, যা লিখেছেন সেটাই ক্যাটাগরি হবে।</small>';
    list.hidden=false};
  cat.onfocus=cat.oninput=suggest;
  list.onclick=e=>{const b=e.target.closest('button');if(b){cat.value=b.textContent;list.hidden=true}};
  file.onchange=()=>{el.querySelector('.preview').innerHTML=[...file.files].map(f=>f.type.startsWith('video/')?`<video controls playsinline src="${URL.createObjectURL(f)}"></video>`:`<img alt="" src="${URL.createObjectURL(f)}">`).join('');m.textContent=''};
  // ওপরের ঘরেই প্রিভিউ, বদলানো ও ✏️ থাম্বনেইল
  const drop=el.querySelector('.drop'),hint=drop.nextElementSibling,pv=el.querySelector('.preview'),th=el.querySelector('#thumb');
  th.parentElement.style.display='none';
  const boxed=on=>{drop.style.display=hint.style.display=on?'none':''};
  const show=file.onchange;
  file.onchange=()=>{th.value='';show();const f=file.files[0];boxed(!!f);if(!f)return;
    pv.insertAdjacentHTML('beforeend','<button type="button" data-change style="grid-column:1/-1">ছবি/ভিডিও বদলান</button>');
    const v=pv.querySelector('video');if(!v)return;
    v.insertAdjacentHTML('afterend','<button type="button" data-pen style="grid-column:1/-1">✏️ থাম্বনেইল বদলান</button>');
    v.onloadedmetadata=()=>m.textContent=v.videoHeight>v.videoWidth?'লম্বালম্বি ভিডিও: শর্টে যাবে':'চওড়া ভিডিও: বড় ভিডিওতে যাবে'};
  pv.onclick=e=>{if(e.target.closest('[data-change]'))file.click();if(e.target.closest('[data-pen]'))th.click()};
  th.onchange=()=>{const v=pv.querySelector('video');if(v&&th.files[0])v.poster=URL.createObjectURL(th.files[0])};
  let spot=null;
  const areaBox=el.querySelector('#area'),gps=el.querySelector('#gps');
  areaBox.oninput=()=>spot=null;
  gps.onclick=()=>{m.textContent='লোকেশন খোঁজা হচ্ছে…';
    locate().then(x=>{areaBox.value=x.name;spot={lat:x.lat,lng:x.lng};m.textContent='লোকেশন যোগ হয়েছে।'},
    ()=>m.textContent='ফোনের Location চালু করে অনুমতি দিন, তারপর আবার চাপুন।')};
  areaBox.onfocus=()=>{if(!areaBox.value)gps.click()};
  go.onclick=async()=>{
    const files=[...file.files],body=el.querySelector('#body').value.trim(),category=cat.value.trim().normalize();
    const known=Object.keys(cats).find(c=>c.normalize()===category);
    if(!files.length){m.textContent='একটি বা একাধিক ছবি অথবা একটি ভিডিও বেছে নিন।';return}
    if(!category){m.textContent='একটি ক্যাটাগরি লিখুন বা তালিকা থেকে বেছে নিন।';return}
    const isVideo=files[0].type.startsWith('video/');
    if((isVideo&&files.length!==1)||(!isVideo&&files.some(f=>!f.type.startsWith('image/')))){m.textContent='একসাথে শুধু ছবি অথবা একটি ভিডিও দিতে পারবেন।';return}
    if(files.length>4){m.textContent='একবারে সর্বোচ্চ ৪টি ছবি দিন।';return}
    go.disabled=true;m.textContent='আপলোড হচ্ছে…';
    try{
      const urls=[];
      for(let i=0;i<files.length;i++){
        const f=files[i];
        const pct=x=>m.textContent=`আপলোড হচ্ছে… ${Math.round((i+x)/files.length*100)}% (${i+1}/${files.length})`;pct(0);
        if(f.type.startsWith('image/')) urls.push(await uploadPhoto(u.id,f,pct));
        else {const ext=f.name.split('.').pop().toLowerCase(),path=`${u.id}/${crypto.randomUUID()}.${ext}`;
          urls.push(await putFile(path,f,pct))}
      }
      const extra={};
      for(const k of ['age','years','exp','role','job']){const v=$('#'+k).value.trim();if(v)extra[k]=v}
      for(const k of ['cert','thumb']){const f=$('#'+k).files[0];if(f&&(k==='cert'||isVideo))extra[k]=await uploadPhoto(u.id,f)}
      const row={user_id:u.id,body,category:known||category,...(Object.keys(extra).length?{extra}:{}),area:areaBox.value.trim()||null,phone:el.querySelector('#phone').value.trim()||null,images:urls,...spot,media_type:isVideo?'video':'image'};
      const {error}=await db.from('posts').insert(row);if(error)throw error;
      m.textContent='সফলভাবে আপলোড হয়েছে।';file.value='';boxed(false);el.querySelector('.preview').innerHTML='';el.querySelector('#body').value='';cat.value='';list.hidden=true;for(const k of ['age','years','exp','cert','thumb','role','job'])$('#'+k).value='';$('#extra').hidden=true;areaBox.value='';spot=null;el.querySelector('#phone').value='';
    }catch(e){console.error(e);m.textContent='আপলোড হয়নি। লগইন ও ইন্টারনেট দেখে আবার চেষ্টা করুন।'}
    go.disabled=false;
  };
}};
