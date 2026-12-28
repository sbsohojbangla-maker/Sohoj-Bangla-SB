import {db,esc,user,uploadPhoto} from '../core.js';
export default {title:'পোস্ট',async render(el){
  const u=await user();
  const me=u?(await db.from('profiles').select('*').eq('id',u.id).maybeSingle()).data:null;
  const ready=me&&me.name&&me.phone&&me.area;
  el.innerHTML=(!u?'<p><a href="#account">পোস্ট দিতে লগইন করুন</a></p>':!ready?'<div class="card">পোস্ট দিতে আগে নাম, নম্বর ও লোকেশন দিন।<br><a href="#account/edit">প্রোফাইল পূরণ করুন ›</a></div>':`<h2>পোস্ট দিন</h2><textarea placeholder="কিছু লিখুন"></textarea><input id="price" placeholder="ভাড়া বা দাম (ঐচ্ছিক)"><input id="pics" type="file" accept="image/*" multiple aria-label="ছবি, সর্বোচ্চ ৪টি"><button>পোস্ট করুন</button><p role="status"></p>`)+'<div class="posts"></div>';
  const list=el.querySelector('.posts');
  const load=async()=>{const {data,error}=await db.from('posts').select('*').order('created_at',{ascending:false}).limit(30);
    if(error){list.textContent='পোস্ট লোড হয়নি।';return}
    const {data:people}=await db.from('profiles').select('id,name,title,avatar_url').in('id',[...new Set(data.map(p=>p.user_id))]);
    const who=Object.fromEntries((people||[]).map(x=>[x.id,x]));
    list.innerHTML=data.map(p=>{const w=who[p.user_id]||{};return `<article class="card"><div class="row">${w.avatar_url?`<img class="avatar small" alt="" src="${esc(w.avatar_url)}">`:''}<div><b>${esc(w.name)}</b><br><small>${esc([w.title,p.area].filter(Boolean).join(', '))}</small></div></div><p>${esc(p.body)}</p>${p.price?`<b>${esc(p.price)}</b><br>`:''}${p.phone?`<a href="tel:${esc(p.phone)}">কল করুন</a>`:''}${p.images.map(i=>`<img loading="lazy" alt="" src="${esc(i)}">`).join('')}</article>`}).join('')||'<p>প্রথম পোস্টটি আপনি দিন।</p>'};
  if(ready){
    const text=el.querySelector('textarea'),price=el.querySelector('#price'),file=el.querySelector('#pics'),go=el.querySelector('button'),m=el.querySelector('[role=status]');
    go.onclick=async()=>{const files=[...file.files].slice(0,4);if(!text.value.trim()&&!files.length){m.textContent='লেখা বা ছবি দিন।';return}
      go.disabled=true;
      try{const images=[];for(const f of files)images.push(await uploadPhoto(u.id,f));
        const {error}=await db.from('posts').insert({body:text.value.trim(),price:price.value,phone:me.phone,area:me.area,lat:me.lat,lng:me.lng,images});if(error)throw error;
        text.value=price.value=file.value='';m.textContent='পোস্ট হয়েছে।';await load();
      }catch(e){m.textContent='পোস্ট হয়নি, আবার চেষ্টা করুন।'}
      go.disabled=false};
  }
  await load();
}};
