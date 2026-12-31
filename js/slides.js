import {db,esc,putFile} from './core.js';
const INTERVAL=5000;
let timer=null;
// স্লাইডের CSS: ব্যানারের মাপ ও আকৃতি আগের মতোই থাকবে (header, ৩:১)
const css=`header.has-slides{background-image:none}
header.has-slides #bt{display:none}
.hslides{position:absolute;inset:0}
.hslides img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;margin:0;border-radius:0;opacity:0;transition:opacity .6s ease}
.hslides img.on{opacity:1}`;
if(!document.getElementById('slides-css')){const s=document.createElement('style');s.id='slides-css';s.textContent=css;document.head.append(s)}

// বড় ছবি ছোট করে JPG বানায়, যাতে ফোনের বড় ছবিও দ্রুত আপলোড হয়
async function shrink(file){
  const b=await createImageBitmap(file),r=Math.min(1,1728/b.width),c=document.createElement('canvas');
  c.width=Math.round(b.width*r);c.height=Math.round(b.height*r);
  c.getContext('2d').drawImage(b,0,0,c.width,c.height);
  return new Promise((ok,fail)=>c.toBlob(x=>x?ok(x):fail(new Error('blob')),'image/jpeg',.85));
}

// হোম পেজের ব্যানারের ভেতরে স্লাইড বসায়। ছবি না থাকলে পুরোনো ব্যানারই থাকবে।
export async function mountSlides(host){
  clearInterval(timer);
  host.classList.remove('has-slides');
  host.querySelector('.hslides')?.remove();
  const {data,error}=await db.from('home_slides').select('url').order('sort',{ascending:true}).order('id',{ascending:true});
  if(error||!data?.length)return;
  const wrap=document.createElement('div');wrap.className='hslides';
  wrap.innerHTML=data.map((s,i)=>`<img alt="" src="${esc(s.url)}" class="${i?'':'on'}">`).join('');
  host.append(wrap);host.classList.add('has-slides');
  const imgs=[...wrap.children];
  if(imgs.length<2)return;
  let i=0;
  timer=setInterval(()=>{
    if(!host.offsetParent)return; // হোম পেজ ছাড়া অন্য পেজে থাকলে বদলাবে না
    imgs[i].classList.remove('on');
    i=(i+1)%imgs.length;
    imgs[i].classList.add('on');
  },INTERVAL);
}

// অ্যাডমিন ড্যাশবোর্ডে ছবি আপলোড ও মোছার অংশ
export async function slideAdmin(box){
  const {data}=await db.from('home_slides').select('id,path,url').order('sort',{ascending:true}).order('id',{ascending:true});
  const list=data||[];
  box.innerHTML=`<h2>হোম পেজের ছবি স্লাইড</h2>
  <p>এই ছবিগুলো হোম পেজের ব্যানারের জায়গায় প্রতি ৫ সেকেন্ড পর পর বদলে দেখাবে। ছবি ৩:১ অনুপাতে কেটে দেখানো হবে। কোনো ছবি না থাকলে পুরোনো ব্যানার দেখাবে।</p>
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
