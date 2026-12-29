import {db,esc,user,areaPicker,uploadPhoto} from '../core.js';
export default {async render(el){
  const u=await user(),{data:me}=await db.from('profiles').select('*').eq('id',u.id).maybeSingle();
  el.innerHTML=`<h2>প্রোফাইল তথ্য</h2><p><small>নাম, পদবী, নম্বর, এলাকা ও ছবি সবাই দেখতে পাবে।</small></p>
  <label>নাম<input id="name" value="${esc(me?.name)}"></label><label>পদবী<input id="title" placeholder="যেমন: ইলেকট্রিশিয়ান" value="${esc(me?.title)}"></label><label>মোবাইল নম্বর<input id="phone" type="tel" value="${esc(me?.phone)}"></label>
  <label>প্রোফাইল ছবি<input id="avatar" type="file" accept="image/*"></label><label>কভার ফটো<input id="cover" type="file" accept="image/*"></label>
  ${me?.area?`<p>বর্তমান এলাকা: ${esc(me.area)}</p><button type="button" id="move">লোকেশন বদলান</button>`:''}<div id="loc"${me?.area?' hidden':''}></div><button id="save">সেভ করুন</button><p role="status"></p>`;
  const $=s=>el.querySelector(s),where=areaPicker($('#loc')),m=$('[role=status]:last-of-type')||el.lastElementChild;
  if($('#move'))$('#move').onclick=()=>{$('#loc').hidden=false;$('#loc button').click()};
  $('#save').onclick=async()=>{
    const name=$('#name').value.trim(),phone=$('#phone').value.trim();
    if(!name||phone.length<11){m.textContent='নাম ও সঠিক মোবাইল নম্বর দিন।';return}
    $('#save').disabled=true;m.textContent='সেভ হচ্ছে…';
    try{const row={id:u.id,name,phone,title:$('#title').value.trim(),...($('#loc').hidden?{}:where())};
      for(const [id,col] of [['#avatar','avatar_url'],['#cover','cover_url']]){const f=$(id).files[0];if(f)row[col]=await uploadPhoto(u.id,f)}
      const {error}=me?await db.from('profiles').update(row).eq('id',u.id):await db.from('profiles').insert(row);if(error)throw error;
      location.hash='#account';
    }catch(e){m.textContent='সেভ হয়নি, আবার চেষ্টা করুন।';$('#save').disabled=false}
  };
}};
