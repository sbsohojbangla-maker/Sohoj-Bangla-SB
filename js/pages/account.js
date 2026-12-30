import {db,esc,opts,user,areaPicker} from '../core.js';
import {subs} from '../data/categories.js';
import {catOptions,customInput} from '../data/groups.js';
export default {title:'অ্যাকাউন্ট',async render(el){
  const u=await user();
  if(!u){
    el.innerHTML=`<h2>লগইন বা অ্যাকাউন্ট খুলুন</h2><form><input type="email" required placeholder="ইমেইল" aria-label="ইমেইল"><input type="password" required minlength="6" placeholder="পাসওয়ার্ড" aria-label="পাসওয়ার্ড"><button value="in">লগইন</button><button value="up">নতুন অ্যাকাউন্ট</button></form><button type="button" id="google">Google দিয়ে লগইন</button><p role="status"></p>`;
    const f=el.querySelector('form'),m=el.querySelector('p');
    el.querySelector('#google').onclick=async()=>{const {error}=await db.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}});if(error)m.textContent='হয়নি: '+error.message};
    f.onsubmit=async e=>{e.preventDefault();const c={email:f[0].value,password:f[1].value};
      const {data,error}=e.submitter.value==='up'?await db.auth.signUp(c):await db.auth.signInWithPassword(c);
      if(error)m.textContent='হয়নি: '+error.message;else if(!data.session)m.textContent='ইমেইলে পাঠানো লিংকে চাপ দিয়ে তারপর লগইন করুন।';else dispatchEvent(new HashChangeEvent('hashchange'))};
    return;
  }
  const {data:me}=await db.from('profiles').select('*').eq('id',u.id).maybeSingle();
  el.innerHTML=`<h2>আমার সেবা প্রোফাইল</h2><p><small>নাম, ফোন ও লোকেশন সবাই দেখতে পাবে।</small></p><input placeholder="নাম বা ব্যবসার নাম" value="${esc(me?.name)}"><input type="tel" placeholder="মোবাইল নম্বর" value="${esc(me?.phone)}"><select>${catOptions(me?.category)}</select><select></select><div></div><button>সেভ করুন</button><p role="status"></p><button>লগআউট</button>`;
  const [name,phone]=el.querySelectorAll(':scope>input'),[cat,sub]=el.querySelectorAll(':scope>select'),where=areaPicker(el.querySelector(':scope>div')),[save,out]=el.querySelectorAll(':scope>button'),m=el.querySelector(':scope>p[role]');
  const category=customInput(cat);
  const fill=()=>sub.innerHTML=opts(subs[cat.value]||['অন্যান্য'],me?.sub);cat.addEventListener('change',fill);fill();
  save.onclick=async()=>{if(!name.value.trim()||phone.value.trim().length<11){m.textContent='নাম ও সঠিক মোবাইল নম্বর দিন।';return}
    if(!category()){m.textContent='ক্যাটাগরি নির্বাচন করুন বা লিখুন।';return}
    const {error}=await db.from('profiles').upsert({id:u.id,name:name.value.trim(),phone:phone.value.trim(),category:category(),sub:sub.value,...where()});
    m.textContent=error?'সেভ হয়নি, আবার চেষ্টা করুন।':'সেভ হয়েছে।'};
  out.onclick=async()=>{await db.auth.signOut();dispatchEvent(new HashChangeEvent('hashchange'))};
}};
