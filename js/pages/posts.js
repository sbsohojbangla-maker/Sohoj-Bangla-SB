import {getCountry,langSelect,setLang,row as pref} from '../country.js';
import {db,esc,user,uploadPhoto,putFile,locate} from '../core.js';
import '../data/groups.js';
import {cats} from '../data/categories.js';
export default {title:'আপলোড',async render(el){
  const u=await user();
  if(!u){el.innerHTML='<div class="card"><p>ছবি বা ভিডিও আপলোড করতে আগে লগইন করুন।</p><a href="#account">লগইন / অ্যাকাউন্ট খুলুন</a></div>';return}
  el.className='yt';
  el.innerHTML=`<style>.yt{max-width:600px;margin:auto;padding-bottom:12px}.yt .hd{display:flex;align-items:center;gap:12px;padding:6px 10px}.yt .hd h2{margin:0;font-size:20px}body .yt .hd a{font-size:26px;color:var(--ink);text-decoration:none;padding:6px}
.yt .drop{display:block;position:relative;text-align:center;padding:56px 16px;background:var(--card)}.yt .drop input{position:absolute;inset:0;opacity:0;width:100%;height:100%}.yt .drop b{display:block;font-size:40px}
.yt .preview{display:grid;gap:4px}.yt .preview:empty{display:none}.yt .preview video,.yt .preview img{width:100%;max-height:45vh;object-fit:contain;background:#000;margin:0;border-radius:0}
.yt .r{display:block;padding:10px 14px;border-bottom:1px solid var(--line)}.yt .r>span{display:block;font-size:13px;opacity:.7}.yt .r input,.yt .r select,.yt .r textarea{width:100%;margin:4px 0 0;box-sizing:border-box}.yt .two{display:flex;gap:8px}
body .yt #go{display:block;width:calc(100% - 28px);margin:14px;min-height:50px;border-radius:99px;background:var(--ink);color:var(--card)}.yt [role=status]{padding:0 14px}</style>
    <div class="hd"><a href="#home" aria-label="ফিরে যান">←</a><h2>বিস্তারিত দিন</h2></div>
    <label class="drop"><b aria-hidden="true">＋</b>ছবি (সর্বোচ্চ ৪টি) বা একটি ভিডিও বেছে নিন
      <input id="media" type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" multiple>
    </label><small></small>
    <div class="preview"></div>
    <div class="r"><input id="body" maxlength="100" placeholder="টাইটেল লিখুন (১০০ অক্ষর)"></div>
    <label class="r"><span>🌐 কে দেখবে, কখন</span><select id="when"><option value="now">পাবলিক (এখনই)</option><option value="later">সময় সেট করে পাবলিক</option><option value="private">প্রাইভেট (শুধু আমি)</option></select><input id="at" type="datetime-local" aria-label="প্রকাশের সময়" hidden></label>
    <div class="r"><span>▦ ক্যাটাগরি</span><input id="category" autocomplete="off" maxlength="60" placeholder="লিখুন বা বেছে নিন" aria-label="ক্যাটাগরি"><div id="suggest" style="max-height:220px;overflow-y:auto" hidden></div></div>
    <label class="r"><span>🤖 AI দিয়ে তৈরি বা বদলানো?</span><select id="real"><option value="">বেছে নিন</option><option value="yes">হ্যাঁ</option><option value="no">না</option></select><small style="display:block;margin-top:6px;opacity:.75">বাস্তব কোনো মানুষকে নকল করে কথা বলালে, বা সে যা করেনি তা AI দিয়ে করালে অবশ্যই "হ্যাঁ" দিন।</small></label>
    <label class="r"><span>☰ বিবরণ</span><textarea id="desc" maxlength="5000" rows="3" placeholder="বিবরণ যোগ করুন (ঐচ্ছিক)"></textarea></label>
    <div class="r"><span>📍 লোকেশন</span><input id="area" placeholder="লোকেশন (ঐচ্ছিক)" aria-label="লোকেশন"><button type="button" id="gps">📍 আমার লোকেশন যোগ করুন</button></div>
    <div class="r two"><select id="role" aria-label="আপনি কে"><option value="">আপনি কে? (ঐচ্ছিক)</option><option>মালিক</option><option>কর্মচারী</option><option>স্বনিযুক্ত (নিজের কাজ)</option><option>গ্রাহক</option></select><select id="job" aria-label="কাজের অবস্থা"><option value="">কাজের অবস্থা (ঐচ্ছিক)</option><option>কাজ করছি</option><option>কাজ খুঁজছি</option><option>কর্মী খুঁজছি</option></select></div>
    <div class="r"><input id="phone" type="tel" placeholder="যোগাযোগ নম্বর (ঐচ্ছিক)"></div>
    <label>ভিডিওর থাম্বনেইল<input id="thumb" type="file" accept="image/*"></label>
    <button type="button" id="more">ℹ️ ইনফরমেশন যোগ করুন (ঐচ্ছিক)</button>
    <div class="card" id="extra" hidden><small>এখানে যা দেবেন তা সবাই দেখতে পাবে। সার্টিফিকেটে পরিচয়পত্র নম্বর থাকলে ঢেকে দিন।</small>
      <input id="age" type="number" min="1" max="120" placeholder="বয়স">
      <input id="years" type="number" min="0" max="80" placeholder="কত বছর ধরে কাজ করছেন">
      <textarea id="exp" maxlength="600" rows="3" placeholder="অভিজ্ঞতা"></textarea>
      <label>সার্টিফিকেটের ছবি<input id="cert" type="file" accept="image/*"></label></div>
    <button type="button" id="go">আপলোড করুন</button><p role="status"></p>`;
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
  const when=$('#when'),at=$('#at');
  when.onchange=()=>{at.hidden=when.value!=='later'};
  // নিচের আপলোড বাটনে চাপ দিয়ে বাছাই করা ফাইল এখানে চলে আসে
  const pick=document.getElementById('sbpick');
  const take=()=>{if(!el.isConnected){pick.removeEventListener('change',take);return}if(pick.files.length){file.files=pick.files;file.onchange()}};
  pick?.addEventListener('change',take);
  // শর্ট থেকে সাউন্ড নিয়ে বানানো ভিডিও
  let sound=null;
  if(window.sbPending){const t=new DataTransfer();t.items.add(window.sbPending);sound=window.sbSound;window.sbPending=null;setTimeout(()=>{file.files=t.files;file.onchange()})}
  let spot=null;
  const areaBox=el.querySelector('#area'),gps=el.querySelector('#gps');
  areaBox.oninput=()=>spot=null;
  const lang=langSelect(undefined,setLang);when.closest('label').before(pref('ভিডিও বা পোস্টের ভাষা',lang));
  gps.onclick=()=>{m.textContent='লোকেশন খোঁজা হচ্ছে…';
    locate().then(x=>{areaBox.value=x.name;spot={lat:x.lat,lng:x.lng};m.textContent='লোকেশন যোগ হয়েছে।'},
    ()=>m.textContent='ফোনের Location চালু করে অনুমতি দিন, তারপর আবার চাপুন।')};
  areaBox.onfocus=()=>{if(!areaBox.value)gps.click()};
  const rules=()=>new Promise(done=>{const d=document.createElement('dialog');
    d.innerHTML='<h3>⚠️ এখানে অশ্লীল ভিডিও বা ছবি চলে না</h3><p>খোলামেলা বা অশালীন পোশাক, মাথা না ঢাকা বা খোলা চুলে নারীর ছবি ও ভিডিও আপলোড করা যাবে না। নিয়ম ভাঙলে পোস্ট সরিয়ে দেওয়া হবে।</p><button type="button" value="yes">আমার পোস্ট নিয়ম মেনে তৈরি, আপলোড করুন</button><button type="button" value="no">বাতিল</button>';
    d.onclick=e=>{const b=e.target.closest('button');if(b)d.close(b.value)};
    d.onclose=()=>{d.remove();done(d.returnValue==='yes')};document.body.append(d);d.showModal()});
  go.onclick=async()=>{
    if(go.disabled||document.querySelector('dialog[open]'))return;
    const files=[...file.files],body=el.querySelector('#body').value.trim(),category=cat.value.trim().normalize();
    const known=Object.keys(cats).find(c=>c.normalize()===category);
    if(!files.length){m.textContent='একটি বা একাধিক ছবি অথবা একটি ভিডিও বেছে নিন।';return}
    if(!category){m.textContent='একটি ক্যাটাগরি লিখুন বা তালিকা থেকে বেছে নিন।';return}
    const isVideo=files[0].type.startsWith('video/');
    if((isVideo&&files.length!==1)||(!isVideo&&files.some(f=>!f.type.startsWith('image/')))){m.textContent='একসাথে শুধু ছবি অথবা একটি ভিডিও দিতে পারবেন।';return}
    if(files.length>4){m.textContent='একবারে সর্বোচ্চ ৪টি ছবি দিন।';return}
    const real=$('#real').value,later=when.value==='later'?new Date(at.value):null;
    if(!real){m.textContent='AI দিয়ে তৈরি কিনা হ্যাঁ বা না বেছে নিন।';return}
    if(later&&!(later>new Date())){m.textContent='সামনের কোনো তারিখ ও সময় দিন।';return}
    if((await db.rpc('upload_banned')).data){m.textContent='বারবার নিয়ম ভাঙার কারণে আপনার আপলোড বন্ধ আছে। আপত্তি থাকলে কর্তৃপক্ষের সাথে যোগাযোগ করুন।';return}
    if(!await rules()){m.textContent='আপলোড বাতিল হয়েছে।';return}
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
      // ফাইলের ভেতরে AI টুলের চিহ্ন থাকলে নিজে থেকেই AI ধরা হবে
      let ai=real==='yes';
      for(const f of files){if(ai)break;const t=await new Blob([f.slice(0,1048576),f.slice(-1048576)]).text();ai=/trainedAlgorithmicMedia|compositeWithTrainedAlgorithmicMedia|Midjourney|Stable Diffusion|DALL-E|"AIGC"/i.test(t)}
      const extra=ai?{ai:true}:{};
      extra.lang=lang.value;extra.country=getCountry();
      if(sound&&files[0].name.startsWith('sound.'))extra.sound=sound;
      if($('#desc').value.trim())extra.desc=$('#desc').value.trim();
      for(const k of ['age','years','exp','role','job']){const v=$('#'+k).value.trim();if(v)extra[k]=v}
      for(const k of ['cert','thumb']){const f=$('#'+k).files[0];if(f&&(k==='cert'||isVideo))extra[k]=await uploadPhoto(u.id,f)}
      const row={user_id:u.id,body,category:known||category,...(Object.keys(extra).length?{extra}:{}),area:areaBox.value.trim()||null,phone:el.querySelector('#phone').value.trim()||null,images:urls,...spot,...(when.value==='private'?{hidden:true}:{}),media_type:isVideo?'video':'image',...(later?{created_at:later.toISOString()}:{})};
      const {error}=await db.from('posts').insert(row);if(error)throw error;
      m.textContent=when.value==='private'?'প্রাইভেট হিসেবে সেভ হয়েছে, শুধু আপনি দেখবেন।':later?'সেভ হয়েছে। '+later.toLocaleString('bn-BD')+' সময়ে সবাই দেখবে।':'সফলভাবে আপলোড হয়েছে।';$('#desc').value='';$('#real').value='';when.value='now';at.value='';at.hidden=true;file.value='';boxed(false);el.querySelector('.preview').innerHTML='';el.querySelector('#body').value='';cat.value='';list.hidden=true;for(const k of ['age','years','exp','cert','thumb','role','job'])$('#'+k).value='';$('#extra').hidden=true;areaBox.value='';spot=null;el.querySelector('#phone').value='';
    }catch(e){console.error(e);m.textContent='আপলোড হয়নি। লগইন ও ইন্টারনেট দেখে আবার চেষ্টা করুন।'}
    go.disabled=false;
  };
}};
