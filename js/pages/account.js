import {countrySelect,setCountry,getCountry,row} from '../country.js';
import {db,esc,opts,user,areaPicker} from '../core.js';
import {subs} from '../data/categories.js';
import {catOptions,searchBox} from '../data/groups.js';
export default {title:'অ্যাকাউন্ট',async render(el){
  const u=await user();
  if(!u){
    el.innerHTML=`<h2>লগইন বা অ্যাকাউন্ট খুলুন</h2><form><input type="email" required placeholder="ইমেইল" aria-label="ইমেইল"><input type="password" required minlength="6" placeholder="পাসওয়ার্ড" aria-label="পাসওয়ার্ড"><button value="in">লগইন</button><button value="up">নতুন অ্যাকাউন্ট</button></form><button type="button" id="google">Google দিয়ে লগইন</button><p role="status"></p>`;
    const f=el.querySelector('form'),m=el.querySelector('p');
    const land=countrySelect(getCountry(),setCountry);f.before(row('আপনার দেশ নির্বাচন করুন',land));
    el.querySelector('#google').onclick=async()=>{const {error}=await db.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}});if(error)m.textContent='হয়নি: '+error.message};
    f.onsubmit=async e=>{e.preventDefault();const c={email:f[0].value,password:f[1].value};
      const {data,error}=e.submitter.value==='up'?await db.auth.signUp({...c,options:{data:{country:land.value}}}):await db.auth.signInWithPassword(c);
      if(error)m.textContent='হয়নি: '+error.message;else if(!data.session)m.textContent='ইমেইলে পাঠানো লিংকে চাপ দিয়ে তারপর লগইন করুন।';else dispatchEvent(new HashChangeEvent('hashchange'))};
    return;
  }
  const {data:me}=await db.from('profiles').select('*').eq('id',u.id).maybeSingle();
  el.innerHTML=`<h2>আমার সেবা প্রোফাইল</h2><p><small>নাম, ফোন ও লোকেশন সবাই দেখতে পাবে।</small></p><input placeholder="নাম বা ব্যবসার নাম" value="${esc(me?.name)}"><input type="tel" placeholder="মোবাইল নম্বর" value="${esc(me?.phone)}"><select>${catOptions(me?.category)}</select><select></select><div></div><button>সেভ করুন</button><p role="status"></p><button>লগআউট</button>`;
  const [name,phone]=el.querySelectorAll(':scope>input'),[cat,sub]=el.querySelectorAll(':scope>select'),where=areaPicker(el.querySelector(':scope>div')),[save,out]=el.querySelectorAll(':scope>button'),m=el.querySelector(':scope>p[role]');
  const category=searchBox(cat);
  // বাংলাদেশে জেলা-উপজেলা, অন্য দেশে শহর লিখে দেওয়া
  const areaDiv=el.querySelector(':scope>div'),abroad=document.createElement('div');
  abroad.innerHTML='<input placeholder="রাজ্য / শহর / এলাকা (State, City)" maxlength="120"><button type="button">আমার বর্তমান লোকেশন নিন</button><small role="status"></small>';
  const [city,find]=abroad.querySelectorAll('input,button'),note=abroad.querySelector('small');let spot=me?.country&&me.country!=='BD'?{lat:me.lat,lng:me.lng}:null;
  city.value=spot?me.area||'':'';
  find.onclick=()=>navigator.geolocation.getCurrentPosition(p=>{spot={lat:+p.coords.latitude.toFixed(3),lng:+p.coords.longitude.toFixed(3)};note.textContent='লোকেশন যোগ হয়েছে।'},()=>note.textContent='ফোনের Location চালু করে অনুমতি দিন।');
  const land=countrySelect(me?.country&&(me.phone||me.country!=='BD')?me.country:getCountry(),v=>{spot=null;city.value='';toggle(v)});
  const toggle=v=>{areaDiv.hidden=v!=='BD';areaDiv.style.display=v==='BD'?'':'none';abroad.hidden=v==='BD'};
  areaDiv.before(row('দেশ',land),abroad);toggle(land.value);
  const fill=()=>sub.innerHTML=opts(subs[cat.value]||['অন্যান্য'],me?.sub);cat.addEventListener('change',fill);fill();
  save.onclick=async()=>{if(!name.value.trim()||phone.value.replace(/\D/g,'').length<(land.value==='BD'?11:7)){m.textContent='নাম ও সঠিক মোবাইল নম্বর দিন।';return}
    if(!category()){m.textContent='ক্যাটাগরি নির্বাচন করুন বা লিখুন।';return}
    if(land.value!=='BD'&&!city.value.trim()){m.textContent='আপনার শহর বা এলাকা লিখুন।';return}
    setCountry(land.value);
    const {error}=await db.from('profiles').upsert({id:u.id,name:name.value.trim(),phone:phone.value.trim(),category:category(),sub:sub.value,country:land.value,...(land.value==='BD'?where():{area:city.value.trim(),lat:spot?.lat??null,lng:spot?.lng??null})});
    m.textContent=error?'সেভ হয়নি, আবার চেষ্টা করুন।':'সেভ হয়েছে।'};
  out.onclick=async()=>{await db.auth.signOut();dispatchEvent(new HashChangeEvent('hashchange'))};
}};
