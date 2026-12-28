import {db,esc,user,areaPicker} from '../core.js';
const shrink=async f=>{const b=await createImageBitmap(f),r=Math.min(1,1000/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*r;c.height=b.height*r;c.getContext('2d').drawImage(b,0,0,c.width,c.height);return new Promise(ok=>c.toBlob(ok,'image/jpeg',.8))};
export default {title:'পোস্ট',async render(el){
  const u=await user();
  el.innerHTML=(u?`<h2>পোস্ট দিন</h2><textarea placeholder="কিছু লিখুন"></textarea><input placeholder="ভাড়া বা দাম (ঐচ্ছিক)"><input type="tel" placeholder="যোগাযোগের নম্বর"><input type="file" accept="image/*" multiple aria-label="ছবি, সর্বোচ্চ ৪টি"><div></div><button>পোস্ট করুন</button><p role="status"></p>`:`<p><a href="#account">পোস্ট দিতে লগইন করুন</a></p>`)+`<div class="posts"></div>`;
  const list=el.querySelector('.posts');
  const load=async()=>{const {data,error}=await db.from('posts').select('*').order('created_at',{ascending:false}).limit(30);
    list.innerHTML=error?'পোস্ট লোড হয়নি।':data.map(p=>`<article class="card"><small>${esc(p.area)}</small><p>${esc(p.body)}</p>${p.price?`<b>${esc(p.price)}</b><br>`:''}${p.phone?`<a href="tel:${esc(p.phone)}">কল করুন</a>`:''}${p.images.map(i=>`<img loading="lazy" alt="" src="${esc(i)}">`).join('')}</article>`).join('')||'<p>প্রথম পোস্টটি আপনি দিন।</p>'};
  if(u){
    const text=el.querySelector('textarea'),[price,phone,file]=el.querySelectorAll(':scope>input'),where=areaPicker(el.querySelector(':scope>div')),go=el.querySelector(':scope>button'),m=el.querySelector(':scope>p');
    go.onclick=async()=>{const files=[...file.files].slice(0,4);if(!text.value.trim()&&!files.length){m.textContent='লেখা বা ছবি দিন।';return}
      go.disabled=true;
      try{const images=[];
        for(const f of files){const path=`${u.id}/${crypto.randomUUID()}.jpg`,{error}=await db.storage.from('photos').upload(path,await shrink(f));if(error)throw error;images.push(db.storage.from('photos').getPublicUrl(path).data.publicUrl)}
        const {error}=await db.from('posts').insert({body:text.value.trim(),price:price.value,phone:phone.value,images,...where()});if(error)throw error;
        text.value=price.value=file.value='';m.textContent='পোস্ট হয়েছে।';await load();
      }catch(e){m.textContent='পোস্ট হয়নি, আবার চেষ্টা করুন।'}
      go.disabled=false};
  }
  await load();
}};
