import {db,user,areaPicker,uploadPhoto,putFile} from '../core.js';
import {adCard} from '../adcard.js';
export default {title:'বিজ্ঞাপন',async render(el){
  const u=await user();
  if(!u){el.innerHTML='<p><a href="#account">বিজ্ঞাপন দিতে লগইন করুন</a></p>';return}
  el.innerHTML=`<h2>বিজ্ঞাপন দিন</h2><div class="adf">
  <input id="t" maxlength="200" placeholder="শিরোনাম">
  <textarea id="x" maxlength="600" rows="3" placeholder="বিস্তারিত (ঐচ্ছিক)"></textarea>
  <label>ছবি (৪টি পর্যন্ত) অথবা ১টি ভিডিও<input id="f" type="file" multiple accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"></label>
  <select id="c" aria-label="বাটন"><option value="">কোনো বাটন নয়</option><option value="install">অ্যাপ ইন্সটল</option><option value="visit">ওয়েবসাইট ভিজিট</option><option value="order">অর্ডার করুন</option><option value="whatsapp">হোয়াটসঅ্যাপ মেসেজ</option><option value="call">কল করুন</option></select>
  <input id="l" hidden aria-label="বাটনের লিংক বা নম্বর">
  <label>কত দিন<input id="d" type="number" min="1" value="7"></label><label>দৈনিক বাজেট (টাকা)<input id="b" type="number" min="1" value="100"></label>
  <span>আপনার এলাকা</span><div id="area"></div><button type="button" id="see">প্রিভিউ দেখুন</button><div id="pv"></div><button type="button" id="go">জমা দিন</button><p role="status"></p></div><div id="wait"></div>`;
  const $=s=>el.querySelector(s),where=areaPicker($('#area')),m=$('[role=status]'),c=$('#c'),l=$('#l');
  const phone=()=>c.value==='whatsapp'||c.value==='call';
  c.onchange=()=>{l.hidden=!c.value;l.value='';l.type=phone()?'tel':'url';l.placeholder=phone()?'মোবাইল নম্বর, যেমন 017XXXXXXXX':c.value==='install'?'Play Store বা অ্যাপের লিংক':'ওয়েবসাইটের লিংক'};
  const read=()=>{
    let link=l.value.trim();
    if(c.value&&phone())link=link.replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/[^\d+]/g,'');
    else if(c.value&&link&&!/^https?:\/\//i.test(link))link='https://'+link;
    link=link.replace(/^http:/i,'https:');
    const files=[...$('#f').files],video=files.find(f=>f.type.startsWith('video/'));
    const bad=!$('#t').value.trim()?'শিরোনাম দিন।':video&&files.length>1?'ভিডিও দিলে শুধু ১টি ভিডিও দিন।':files.length>4?'সর্বোচ্চ ৪টি ছবি দিন।':c.value&&!(phone()?/^\+?\d{6,15}$/.test(link):/^https:\/\/[^\s.]+\.\S+$/i.test(link))?'বাটনের সঠিক লিংক বা নম্বর দিন।':'';
    return {bad,files,video,row:{title:$('#t').value.trim(),body:$('#x').value.trim()||null,cta:c.value||null,link:c.value?link.replace(/^https:/i,'https:'):null,days:+$('#d').value,daily_budget:+$('#b').value,area:where().area}}};
  $('#see').onclick=()=>{const {bad,files,video,row}=read();m.textContent=bad;if(bad)return;
    const urls=files.map(f=>URL.createObjectURL(f));
    $('#pv').innerHTML=adCard({...row,video:video?urls[0]:null,images:video?[]:urls})};
  $('#go').onclick=async e=>{const {bad,files,video,row}=read();if(bad){m.textContent=bad;return}
    e.target.disabled=true;m.textContent='জমা হচ্ছে…';
    try{
      if(video)row.video=await putFile(`${u.id}/${crypto.randomUUID()}.${video.name.split('.').pop().toLowerCase()}`,video,p=>m.textContent=`ভিডিও আপলোড হচ্ছে… ${Math.round(p*100)}%`);
      else if(files.length){row.images=[];for(const f of files)row.images.push(await uploadPhoto(u.id,f))}
      const {error}=await db.from('ads').insert(row);if(error)throw error;
      m.textContent='জমা হয়েছে, অনুমোদনের পর দেখা যাবে।';
    }catch(err){console.error(err);m.textContent='জমা হয়নি, তথ্য ও ইন্টারনেট দেখে আবার চেষ্টা করুন।';e.target.disabled=false}
  };
  // অ্যাডমিন অনুমোদনের আগে ছবি ও লিংক দেখে নিতে পারবেন
  if((await db.rpc('is_admin')).data){const {data}=await db.from('ads').select('*').eq('approved',false).order('created_at',{ascending:false}).limit(20);
    if(data?.length)$('#wait').innerHTML='<h3>অনুমোদনের অপেক্ষায়</h3>'+data.map(a=>adCard(a)+`<small style="overflow-wrap:anywhere">লিংক: ${String(a.link||'নেই').replace(/[<>&"]/g,'')}</small>`).join('')}
}};
