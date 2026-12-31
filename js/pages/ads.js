import {db,user,uploadPhoto,putFile} from '../core.js';
import {adCard} from '../adcard.js';
import {A} from '../data/locations.js';
const CATS=['ব্যবসা','শিক্ষা','প্রযুক্তি','স্বাস্থ্য','খাবার','কেনাবেচা','বাসা ও জমি','চাকরি','সেবা','ফ্যাশন','যানবাহন ও ভ্রমণ','কৃষি','বিনোদন','অন্যান্য'];
const PAY=['বিকাশ','নগদ','রকেট','উপায়','ব্যাংক','কার্ড'];
const opt=l=>l.map(x=>`<option>${x}</option>`).join('');
const num=n=>Math.floor(n).toLocaleString('bn-BD');
export default {title:'বিজ্ঞাপন',async render(el){
  const u=await user();
  if(!u){el.innerHTML='<p><a href="#account">বিজ্ঞাপন দিতে লগইন করুন</a></p>';return}
  const {data:st}=await db.from('settings').select('views_per_100,max_days,min_budget,max_budget,ads_on,uploads_on').single();
  const rate=st?.views_per_100||1000,maxDays=st?.max_days||90,minB=st?.min_budget||50,maxB=st?.max_budget||100000,adsOn=st?.ads_on??true,upOn=st?.uploads_on??true;
  if(!adsOn){el.innerHTML='<p>এখন নতুন বিজ্ঞাপন দেওয়া বন্ধ আছে।</p>';return}
  const startB=Math.min(maxB,Math.max(minB,100));
  el.innerHTML=`<h2>বিজ্ঞাপন দিন</h2><div class="adf">
  <input id="t" maxlength="200" placeholder="শিরোনাম">
  <textarea id="x" maxlength="600" rows="3" placeholder="বিস্তারিত (ঐচ্ছিক)"></textarea>
  <label>ক্যাটাগরি<select id="cat"><option value="">বাছাই করুন</option>${opt(CATS)}</select></label>
  <label>ছবি (৪টি পর্যন্ত) অথবা ১টি ভিডিও<input id="f" type="file" multiple accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"></label>
  <select id="c" aria-label="বাটন"><option value="">কোনো বাটন নয়</option><option value="install">অ্যাপ ইন্সটল</option><option value="visit">ওয়েবসাইট ভিজিট</option><option value="order">অর্ডার করুন</option><option value="whatsapp">হোয়াটসঅ্যাপ মেসেজ</option><option value="call">কল করুন</option></select>
  <input id="l" hidden aria-label="বাটনের লিংক বা নম্বর">
  <label>কত দিন<input id="d" type="number" min="1" max="${maxDays}" value="7"></label><label>দৈনিক বাজেট (টাকা)<input id="b" type="number" min="${minB}" max="${maxB}" value="${startB}"></label>
  <p id="est"></p>
  <label>কোথায় দেখাবে<select id="sc"><option value="d">নির্দিষ্ট জেলা</option><option>বাংলাদেশ</option><option>পুরো বিশ্ব</option></select></label>
  <select id="dist" aria-label="জেলা">${opt(A.map(d=>d[0]).sort((a,b)=>a.localeCompare(b,'bn')))}</select>
  <span>পেমেন্ট পদ্ধতি</span><div>${PAY.map(p=>`<button type="button" data-m>${p}</button>`).join(' ')}</div><small id="pm" role="alert"></small><button type="button" id="see">প্রিভিউ দেখুন</button><div id="pv"></div><button type="button" id="go"${upOn?'':' disabled'}>জমা দিন</button><p role="status">${upOn?'':'নতুন বিজ্ঞাপন জমা এখন বন্ধ আছে।'}</p></div><div id="wait"></div>`;
  const $=s=>el.querySelector(s),sc=$('#sc'),m=$('[role=status]'),c=$('#c'),l=$('#l');
  const phone=()=>c.value==='whatsapp'||c.value==='call';
  c.onchange=()=>{l.hidden=!c.value;l.value='';l.type=phone()?'tel':'url';l.placeholder=phone()?'মোবাইল নম্বর, যেমন 017XXXXXXXX':c.value==='install'?'Play Store বা অ্যাপের লিংক':'ওয়েবসাইটের লিংক'};
  sc.onchange=()=>$('#dist').hidden=sc.value!=='d';
  const est=()=>{const t=(+$('#b').value||0)*(+$('#d').value||0);$('#est').innerHTML=`মোট খরচ: <b>৳${num(t)}</b><br>সর্বোচ্চ ভিউ: <b>${num(t*rate/100)}</b> (প্রতি ৳১০০ = ${num(rate)} ভিউ)`};
  $('#b').oninput=$('#d').oninput=est;est();
  el.querySelectorAll('[data-m]').forEach(x=>x.onclick=()=>$('#pm').textContent=`${x.textContent} পেমেন্ট শীঘ্রই চালু হবে।`);
  const read=()=>{
    let link=l.value.trim();
    if(c.value&&phone())link=link.replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/[^\d+]/g,'');
    else if(c.value&&link&&!/^https?:\/\//i.test(link))link='https://'+link;
    link=link.replace(/^http:/i,'https:');
    const files=[...$('#f').files],video=files.find(f=>f.type.startsWith('video/'));
    const bud=+$('#b').value,days=+$('#d').value;
    const bad=!$('#t').value.trim()?'শিরোনাম দিন।':!$('#cat').value?'ক্যাটাগরি বাছাই করুন।':!(Number.isInteger(bud)&&bud>=minB&&bud<=maxB)?`দৈনিক বাজেট ${num(minB)} থেকে ${num(maxB)} টাকা দিন।`:!(Number.isInteger(days)&&days>=1&&days<=maxDays)?`১ থেকে ${num(maxDays)} দিন দিন।`:video&&files.length>1?'ভিডিও দিলে শুধু ১টি ভিডিও দিন।':files.length>4?'সর্বোচ্চ ৪টি ছবি দিন।':c.value&&!(phone()?/^\+?\d{6,15}$/.test(link):/^https:\/\/[^\s.]+\.\S+$/i.test(link))?'বাটনের সঠিক লিংক বা নম্বর দিন।':'';
    return {bad,files,video,row:{title:$('#t').value.trim(),body:$('#x').value.trim()||null,cta:c.value||null,link:c.value?link.replace(/^https:/i,'https:'):null,days,daily_budget:bud,category:$('#cat').value,area:sc.value==='d'?$('#dist').value:sc.value}}};
  $('#see').onclick=()=>{const {bad,files,video,row}=read();m.textContent=bad;if(bad)return;
    const urls=files.map(f=>URL.createObjectURL(f));
    $('#pv').innerHTML=adCard({...row,video:video?urls[0]:null,images:video?[]:urls})};
  $('#go').onclick=async e=>{
    if(!upOn){m.textContent='নতুন বিজ্ঞাপন জমা এখন বন্ধ আছে।';return}
    const {bad,files,video,row}=read();if(bad){m.textContent=bad;return}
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
