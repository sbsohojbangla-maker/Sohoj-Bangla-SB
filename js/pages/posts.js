import {db,esc,user,uploadPhoto,putFile} from '../core.js';
import {A} from '../data/locations.js';
import {km} from '../core.js';
import {cats} from '../data/categories.js';
export default {title:'আপলোড',async render(el){
  const u=await user();
  if(!u){el.innerHTML='<div class="card"><p>ছবি বা ভিডিও আপলোড করতে আগে লগইন করুন।</p><a href="#account">লগইন / অ্যাকাউন্ট খুলুন</a></div>';return}
  el.innerHTML=`<h2>ছবি বা ভিডিও আপলোড</h2>
    <label>যত ইচ্ছা ছবি অথবা একটি ভিডিও নির্বাচন করুন
      <input id="media" type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" multiple>
    </label><small>একসাথে একাধিক ছবি দিতে পারবেন। ভিডিও দিতে হলে শুধু একটি ভিডিও নির্বাচন করুন।</small>
    <div class="preview"></div>
    <input id="body" placeholder="কিছু লিখুন (ঐচ্ছিক)">
    <label for="category">ক্যাটাগরি (একটি নির্বাচন করুন)</label>
    <select id="category" size="6" required style="height:220px;overflow-y:auto">
      <option value="">ক্যাটাগরি নির্বাচন করুন</option>${Object.keys(cats).map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('')}
    </select>
    <small>সব ক্যাটাগরি দেখতে এই তালিকাটি ওপর-নিচে স্ক্রল করুন।</small>
    <button type="button" id="gps">📍 আমার লোকেশন যোগ করুন</button><input id="area" placeholder="লোকেশন (ঐচ্ছিক)">
    <input id="phone" type="tel" placeholder="যোগাযোগ নম্বর (ঐচ্ছিক)">
    <button id="go">আপলোড করুন</button><p role="status"></p>`;
  const file=el.querySelector('#media'),m=el.querySelector('[role=status]'),go=el.querySelector('#go');
  file.onchange=()=>{el.querySelector('.preview').innerHTML=[...file.files].map(f=>f.type.startsWith('video/')?`<video controls playsinline src="${URL.createObjectURL(f)}"></video>`:`<img alt="" src="${URL.createObjectURL(f)}">`).join('');m.textContent=''};
  let spot=null;
  const areaBox=el.querySelector('#area'),gps=el.querySelector('#gps');
  areaBox.oninput=()=>spot=null;
  gps.onclick=()=>{m.textContent='লোকেশন খোঁজা হচ্ছে…';
    navigator.geolocation.getCurrentPosition(p=>{const me=[p.coords.latitude,p.coords.longitude];let best=null,min=Infinity;
      for(const [district,thanas] of A)for(const t of thanas)for(const x of [t,...t[3]]){const d=km(me,[x[1],x[2]]);if(d<min){min=d;best=[...new Set([x[0],t[0],district])].join(', ')}}
      areaBox.value=best;spot={lat:+me[0].toFixed(3),lng:+me[1].toFixed(3)};m.textContent='লোকেশন যোগ হয়েছে। ভুল হলে ঠিক করে লিখুন।'},
    ()=>m.textContent='লোকেশন পাওয়া যায়নি। ফোনের Location চালু করে অনুমতি দিন।',{enableHighAccuracy:true,timeout:15000})};
  go.onclick=async()=>{
    const files=[...file.files],body=el.querySelector('#body').value.trim();
    const category=el.querySelector('#category').value;
    if(!files.length){m.textContent='একটি বা একাধিক ছবি অথবা একটি ভিডিও বেছে নিন।';return}
    if(!category){m.textContent='একটি ক্যাটাগরি নির্বাচন করুন।';el.querySelector('#category').focus();return}
    const isVideo=files[0].type.startsWith('video/');
    if((isVideo&&files.length!==1)||(!isVideo&&files.some(f=>!f.type.startsWith('image/')))){m.textContent='একসাথে শুধু ছবি অথবা একটি ভিডিও দিতে পারবেন।';return}
    if(files.some(f=>f.size>100*1024*1024)){m.textContent='প্রতিটি ফাইল ১০০ MB-এর কম হতে হবে।';return}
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
      const row={user_id:u.id,body,category,area:el.querySelector('#area').value.trim()||null,phone:el.querySelector('#phone').value.trim()||null,images:urls,...spot,media_type:isVideo?'video':'image'};
      const {error}=await db.from('posts').insert(row);if(error)throw error;
      m.textContent='সফলভাবে আপলোড হয়েছে।';file.value='';el.querySelector('.preview').innerHTML='';el.querySelector('#body').value='';el.querySelector('#category').value='';el.querySelector('#area').value='';spot=null;el.querySelector('#phone').value='';
    }catch(e){console.error(e);m.textContent='আপলোড হয়নি। লগইন ও ইন্টারনেট দেখে আবার চেষ্টা করুন।'}
    go.disabled=false;
  };
}};