import {db,esc,putFile,user} from './core.js';
import {ADMIN_PHONE} from './bannerconfig.js';
const toLink=raw=>!raw?null:raw.startsWith('https://')?raw:/^\+?[\d\s-]{6,}$/.test(raw)?'tel:'+raw.replace(/[\s-]/g,''):'';
// ব্যানারের নিচে হোয়াটসঅ্যাপ ও ছবি জমা দেওয়ার বাটন
function contact(host){
  document.getElementById('bcontact')?.remove();
  const d=ADMIN_PHONE.replace(/\D/g,''),p=document.createElement('div');p.id='bcontact';
  p.style.cssText='display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;padding:6px;font-size:14px';
  p.innerHTML=`<span>📢 আপনার ব্যানার দিন:</span><a target="_blank" rel="noopener" href="https://wa.me/88${d}" style="background:#25d366;color:#000;padding:6px 14px;border-radius:99px;text-decoration:none">WhatsApp</a><button type="button" style="width:auto;margin:0;padding:6px 14px">ছবি জমা দিন</button>`;
  p.querySelector('button').onclick=submit;host.after(p);
}
async function submit(){
  const u=await user();if(!u)return alert('ছবি জমা দিতে প্রোফাইল থেকে লগইন করুন।');
  const {data:mine}=await db.from('home_slides').select('approved,ends_at,days').eq('owner',u.id);
  const w=document.createElement('div');w.style.cssText='position:fixed;inset:0;z-index:30;background:#0008;display:flex;align-items:center;justify-content:center;padding:16px';
  w.innerHTML=`<div class="card" style="width:100%;max-width:420px;max-height:90vh;overflow:auto"><b>ব্যানার জমা দিন</b><p>আগে WhatsApp-এ কথা বলে পেমেন্ট করুন। অ্যাডমিন অনুমতি দিলে ব্যানার দেখাবে।</p>
  ${(mine||[]).map(x=>`<small style="display:block">${x.days||''} দিন: ${!x.approved?'অনুমোদনের অপেক্ষায়':!x.ends_at||new Date(x.ends_at)>new Date()?'চলছে':'মেয়াদ শেষ'}</small>`).join('')}
  <label>ব্যানার ছবি (৩:১)<input type="file" accept="image/jpeg,image/png,image/webp"></label><label>কত দিন<input type="number" min="1" max="365"></label><label>চাপ দিলে কোথায় যাবে (https:// লিংক বা ফোন, ঐচ্ছিক)<input></label><p role="status"></p><button type="button" data-send>জমা দিন</button><button type="button" data-shut>বন্ধ করুন</button></div>`;
  const [file,days,to]=w.querySelectorAll('input'),m=w.querySelector('[role=status]'),send=w.querySelector('[data-send]');
  w.querySelector('[data-shut]').onclick=()=>w.remove();
  send.onclick=async()=>{
    const n=+days.value,link=toLink(to.value.trim());
    if(!file.files[0]||!(n>=1&&n<=365)){m.textContent='ছবি ও দিন দিন।';return}
    if(link===''){m.textContent='লিংক https:// দিয়ে শুরু করুন, অথবা ফোন নম্বর দিন।';return}
    send.disabled=true;m.textContent='জমা হচ্ছে…';
    try{const path=`${u.id}/banner-${crypto.randomUUID()}.jpg`,url=await putFile(path,await shrink(file.files[0]));
      const {error}=await db.from('home_slides').insert({path,url,days:Math.round(n),link});if(error)throw error;
      m.textContent='জমা হয়েছে। অ্যাডমিনের অনুমোদনের অপেক্ষায় আছে।'}
    catch(e){console.error(e);m.textContent='জমা হয়নি, আবার চেষ্টা করুন।';send.disabled=false}};
  document.body.append(w);
}
const INTERVAL=5000;
let timer=null;
// স্লাইডের CSS: মাপ ও আকৃতি (৩:১, একই ঘর) আগের মতোই থাকবে
const css=`header.has-slides{background:none}
header.no-slides{display:none!important}
.hslides{position:absolute;inset:0;overflow:hidden;touch-action:pan-y;user-select:none;-webkit-user-select:none}
.htrack{display:flex;height:100%;transition:transform .5s ease}
.htrack img{flex:0 0 100%;width:100%;height:100%;object-fit:cover;margin:0;border-radius:0;pointer-events:none}
.hdots{position:absolute;left:0;right:0;bottom:8px;display:flex;justify-content:center;align-items:center;gap:6px}
.hdots button{width:8px;min-height:8px;height:8px;padding:0;margin:0;border:0;border-radius:99px;background:#ffffffaa;box-shadow:0 0 3px #0006;transition:width .3s ease,background .3s ease}
.hdots button[aria-current=true]{width:22px;background:#fff}`;
if(!document.getElementById('slides-css')){const s=document.createElement('style');s.id='slides-css';s.textContent=css;document.head.append(s)}

// বড় ছবি ছোট করে JPG বানায়, যাতে ফোনের বড় ছবিও দ্রুত আপলোড হয়
async function shrink(file){
  const b=await createImageBitmap(file),r=Math.min(1,1728/b.width),c=document.createElement('canvas');
  c.width=Math.round(b.width*r);c.height=Math.round(b.height*r);
  c.getContext('2d').drawImage(b,0,0,c.width,c.height);
  return new Promise((ok,fail)=>c.toBlob(x=>x?ok(x):fail(new Error('blob')),'image/jpeg',.85));
}

// প্রত্যেক ফোনে এলোমেলো ক্রম; আগেরবার যেটি প্রথমে ছিল, এবার সেটি প্রথমে থাকবে না
function mix(rows){
  const a=[...rows];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  try{if(a.length>1&&a[0].url===localStorage.getItem('sb-banner'))a.push(a.shift());localStorage.setItem('sb-banner',a[0].url)}catch{}
  return a}

// হোম পেজের ওপরের ঘরে স্লাইড বসায়। পুরোনো স্থির ছবি/লেখা সরিয়ে দেয়।
// ছবি না থাকলে ঘরটিই দেখাবে না।
export async function mountSlides(host){
  clearInterval(timer);
  host.querySelector('#bt')?.remove();
  host.querySelector('.hslides')?.remove();
  host.classList.remove('has-slides','no-slides');
  contact(host);
  const {data:rows,error}=await db.from('home_slides').select('url,link').eq('approved',true).eq('hidden',false).or('ends_at.is.null,ends_at.gt.'+new Date().toISOString()).order('sort',{ascending:true}).order('id',{ascending:true});
  if(error||!rows?.length){host.classList.add('no-slides');return}
  const data=mix(rows),n=data.length;
  const wrap=document.createElement('div');wrap.className='hslides';
  wrap.innerHTML=`<div class="htrack">${data.map(s=>`<img alt="" draggable="false" src="${esc(s.url)}">`).join('')}</div>`+
    (n>1?`<div class="hdots" role="tablist">${data.map((_,k)=>`<button type="button" aria-label="ছবি ${k+1}" aria-current="${k?'false':'true'}"></button>`).join('')}</div>`:'');
  host.append(wrap);host.classList.add('has-slides');
  const track=wrap.querySelector('.htrack'),dots=[...wrap.querySelectorAll('.hdots button')];
  let idx=0,sx=null;
  const go=i=>{
    idx=(i+n)%n;
    track.style.transform=`translateX(${-idx*100}%)`;
    dots.forEach((d,k)=>d.setAttribute('aria-current',k===idx?'true':'false'));
  };
  const restart=()=>{
    clearInterval(timer);
    if(n>1)timer=setInterval(()=>{if(host.offsetParent)go(idx+1)},INTERVAL);
  };
  dots.forEach((d,k)=>d.onclick=()=>{go(k);restart()});
  // আঙুল বা মাউস দিয়ে টানলে আগে/পরে যাবে
  wrap.onpointerdown=e=>{sx=e.clientX;clearInterval(timer)};
  wrap.onpointerup=e=>{
    if(sx===null)return;
    const dx=e.clientX-sx;sx=null;
    const link=data[idx].link;
    if(Math.abs(dx)>40)go(idx+(dx<0?1:-1));
    else if(Math.abs(dx)<8&&link&&!e.target.closest('.hdots'))link.startsWith('tel:')?location.href=link:open(link,'_blank','noopener');
    restart();
  };
  wrap.onpointercancel=wrap.onpointerleave=()=>{if(sx!==null){sx=null;restart()}};
  restart();
}

// অ্যাডমিন ড্যাশবোর্ডে ছবি আপলোড ও মোছার অংশ
export async function slideAdmin(box){
  const {data}=await db.from('home_slides').select('id,path,url,ends_at,link,approved,days,hidden').order('sort',{ascending:true}).order('id',{ascending:true});
  const list=data||[];
  box.innerHTML=`<h2>হোম পেজের ছবি স্লাইড</h2><button type="button" id="sopen">⬆ নতুন ব্যানার আপলোড</button><div id="sform" hidden></div>
  <p>এই ছবিগুলো হোম পেজের ওপরের ঘরে প্রতি ৫ সেকেন্ড পর পর বদলে দেখাবে। টেনে বা ফোটায় চাপ দিয়েও আগে-পরে দেখা যাবে। ছবি ৩:১ অনুপাতে কেটে দেখানো হবে। কোনো ছবি না থাকলে ওই ঘরটি দেখাবে না।</p>
  <div class="posts">${list.map(s=>`<div class="card"><img src="${esc(s.url)}" alt=""><small>${!s.approved?`<b>অনুমোদন বাকি · ${s.days} দিন · ${esc(s.link||'লিংক নেই')}</b><button type="button" data-ok="${s.id}">অনুমতি দিন</button>`:!s.ends_at?'মেয়াদ নেই':new Date(s.ends_at)>new Date()?'বাকি '+Math.ceil((new Date(s.ends_at)-Date.now())/864e5).toLocaleString('bn-BD')+' দিন':'মেয়াদ শেষ'}</small><button type="button" data-del="${s.id}" data-path="${esc(s.path)}">মুছুন</button></div>`).join('')||'<p>এখন কোনো ছবি নেই।</p>'}</div>
  <p role="status"></p>`;
  const m=box.querySelector('[role=status]'),sform=box.querySelector('#sform');
  sform.innerHTML=`  <label>নতুন ছবি (একাধিক বাছাই করা যাবে)<input id="sfile" type="file" multiple accept="image/jpeg,image/png,image/webp"></label>
  <label>কত দিন দেখাবে (খালি রাখলে সবসময়)<input id="sdays" type="number" min="1" max="365"></label>
  <label>চাপ দিলে কোথায় যাবে (https:// লিংক বা ফোন নম্বর, ঐচ্ছিক)<input id="slink"></label>
  <button type="button" id="supload">আপলোড করুন</button>`;sform.append(m);
  box.querySelector('#sopen').onclick=()=>sform.hidden=!sform.hidden;
  box.querySelectorAll('[data-del]').forEach(x=>{const row=list.find(r=>r.path===x.dataset.path),h=document.createElement('button');if(!row)return;h.type='button';h.textContent=row.hidden?'👁 আবার দেখান':'🙈 হাইড করুন';
    if(row.hidden)x.parentElement.prepend('হাইড করা আছে ');x.before(h);h.onclick=async()=>{const {error}=await db.from('home_slides').update({hidden:!row.hidden}).eq('id',row.id);if(error)alert('হয়নি।');else await slideAdmin(box)}});
  box.querySelector('#supload').onclick=async e=>{
    const files=[...box.querySelector('#sfile').files];
    if(!files.length){m.textContent='আগে ছবি বাছাই করুন।';return}
    const days=+box.querySelector('#sdays').value,raw=box.querySelector('#slink').value.trim();
    const link=!raw?null:raw.startsWith('https://')?raw:/^\+?[\d\s-]{6,}$/.test(raw)?'tel:'+raw.replace(/[\s-]/g,''):'';
    if(link===''){m.textContent='লিংক https:// দিয়ে শুরু করুন, অথবা ফোন নম্বর দিন।';return}
    const ends_at=days>0?new Date(Date.now()+days*864e5).toISOString():null;
    e.target.disabled=true;
    try{
      for(let n=0;n<files.length;n++){
        m.textContent=`আপলোড হচ্ছে… ${n+1}/${files.length}`;
        const path=`slides/${crypto.randomUUID()}.jpg`;
        const url=await putFile(path,await shrink(files[n]));
        const {error}=await db.from('home_slides').insert({path,url,sort:list.length+n,ends_at,link,approved:true});
        if(error)throw error;
      }
    }catch(err){
      console.error(err);
      m.textContent='আপলোড হয়নি, আবার চেষ্টা করুন।';
      e.target.disabled=false;
      return;
    }
    await slideAdmin(box);
  };
  // অনুমতি দিলে ছবির কপি অ্যাডমিনের ঘরে যায়, যাতে পরে কেউ বদলাতে না পারে
  box.querySelectorAll('[data-ok]').forEach(b=>b.onclick=async()=>{
    if(!confirm('পেমেন্ট পেয়েছেন? অনুমতি দিলে ব্যানারটি চালু হবে।'))return;b.disabled=true;
    const x=list.find(s=>String(s.id)===b.dataset.ok);
    try{const path=`slides/${crypto.randomUUID()}.jpg`,url=await putFile(path,await (await fetch(x.url)).blob());
      const {error}=await db.from('home_slides').update({path,url,approved:true,ends_at:new Date(Date.now()+x.days*864e5).toISOString()}).eq('id',x.id);
      if(error)throw error;await slideAdmin(box)}
    catch(e){console.error(e);alert('অনুমোদন হয়নি।');b.disabled=false}});
  box.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{
    if(!confirm('এই ছবিটি মুছবেন?'))return;
    const {error}=await db.from('home_slides').delete().eq('id',b.dataset.del);
    if(error){alert('মোছা হয়নি।');return}
    await db.storage.from('photos').remove([b.dataset.path]);
    await slideAdmin(box);
  });
}
