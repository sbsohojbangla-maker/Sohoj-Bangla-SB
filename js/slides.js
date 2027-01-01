import {db,esc,putFile} from './core.js';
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
  const {data:rows,error}=await db.from('home_slides').select('url').order('sort',{ascending:true}).order('id',{ascending:true});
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
    if(Math.abs(dx)>40)go(idx+(dx<0?1:-1));
    restart();
  };
  wrap.onpointercancel=wrap.onpointerleave=()=>{if(sx!==null){sx=null;restart()}};
  restart();
}

// অ্যাডমিন ড্যাশবোর্ডে ছবি আপলোড ও মোছার অংশ
export async function slideAdmin(box){
  const {data}=await db.from('home_slides').select('id,path,url').order('sort',{ascending:true}).order('id',{ascending:true});
  const list=data||[];
  box.innerHTML=`<h2>হোম পেজের ছবি স্লাইড</h2>
  <p>এই ছবিগুলো হোম পেজের ওপরের ঘরে প্রতি ৫ সেকেন্ড পর পর বদলে দেখাবে। টেনে বা ফোটায় চাপ দিয়েও আগে-পরে দেখা যাবে। ছবি ৩:১ অনুপাতে কেটে দেখানো হবে। কোনো ছবি না থাকলে ওই ঘরটি দেখাবে না।</p>
  <div class="posts">${list.map(s=>`<div class="card"><img src="${esc(s.url)}" alt=""><button type="button" data-del="${s.id}" data-path="${esc(s.path)}">মুছুন</button></div>`).join('')||'<p>এখন কোনো ছবি নেই।</p>'}</div>
  <label>নতুন ছবি (একাধিক বাছাই করা যাবে)<input id="sfile" type="file" multiple accept="image/jpeg,image/png,image/webp"></label>
  <button type="button" id="supload">আপলোড করুন</button><p role="status"></p>`;
  const m=box.querySelector('[role=status]');
  box.querySelector('#supload').onclick=async e=>{
    const files=[...box.querySelector('#sfile').files];
    if(!files.length){m.textContent='আগে ছবি বাছাই করুন।';return}
    e.target.disabled=true;
    try{
      for(let n=0;n<files.length;n++){
        m.textContent=`আপলোড হচ্ছে… ${n+1}/${files.length}`;
        const path=`slides/${crypto.randomUUID()}.jpg`;
        const url=await putFile(path,await shrink(files[n]));
        const {error}=await db.from('home_slides').insert({path,url,sort:list.length+n});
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
  box.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{
    if(!confirm('এই ছবিটি মুছবেন?'))return;
    const {error}=await db.from('home_slides').delete().eq('id',b.dataset.del);
    if(error){box.querySelector('[role=status]').textContent='মোছা হয়নি।';return}
    await db.storage.from('photos').remove([b.dataset.path]);
    await slideAdmin(box);
  });
}
