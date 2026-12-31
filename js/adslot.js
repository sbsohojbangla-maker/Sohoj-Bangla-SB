import {db,esc,bn,user} from './core.js';
import {adCard} from './adcard.js';
let me;
try{me=localStorage.getItem('viewer');if(!me){me=crypto.randomUUID();localStorage.setItem('viewer',me)}}catch{me=crypto.randomUUID()}
const hit=(id,kind)=>db.rpc('ad_hit',{p_ad:+id,p_viewer:me,p_kind:kind}).then();
const eye=new IntersectionObserver(l=>l.forEach(x=>{if(x.isIntersecting){hit(x.target.dataset.ad,'view');eye.unobserve(x.target)}}),{threshold:.5});
addEventListener('click',e=>{const c=e.target.closest('.adc[data-ad] a.cta');if(c)hit(c.closest('.adc').dataset.ad,'click')},true);

const inBD=Intl.DateTimeFormat().resolvedOptions().timeZone==='Asia/Dhaka';
const myDistrict=(async()=>{try{const u=await user();if(!u)return '';const {data}=await db.from('profiles').select('area').eq('id',u.id).single();return (data?.area||'').split(',').pop().trim()}catch{return ''}})();
const fits=(a,d)=>!a||a==='পুরো বিশ্ব'||(a==='বাংলাদেশ'?inBD:a===d);
async function homeAd(card){
  card.hidden=true;
  if(fits(card.dataset.area,await myDistrict)){card.hidden=false;eye.observe(card)}else card.remove();
}
async function watchAd(related){
  const {data:st}=await db.from('settings').select('ads_on').single();
  if(st&&!st.ads_on)return;
  const {data}=await db.from('ads').select('id,title,body,images,video,cta,link,area').eq('approved',true).gt('ends_at',new Date().toISOString()).limit(50);
  const d=await myDistrict,list=(data||[]).filter(a=>fits(a.area,d));
  if(list.length)related.insertAdjacentHTML('beforebegin',adCard(list[Math.floor(Math.random()*list.length)]));
}
async function myAds(anchor){
  const u=await user();if(!u)return;
  const [{data},{data:s}]=await Promise.all([db.from('ads').select('*').eq('user_id',u.id).order('created_at',{ascending:false}),db.from('settings').select('payment_on').single()]);
  if(!data?.length)return;
  const state=a=>!a.approved?'অনুমোদনের অপেক্ষায়':!a.starts_at?'পেমেন্ট বাকি':new Date(a.ends_at)>new Date()?'চলছে':'শেষ হয়েছে';
  const box=document.createElement('div');
  box.innerHTML='<h3>আমার বিজ্ঞাপন</h3>'+data.map(a=>`<div class="card"><b>${esc(a.title)}</b><br><small>${state(a)} · দেখা ${bn(a.views)}${a.target_views?' / '+bn(a.target_views):''} · ক্লিক ${bn(a.clicks)}</small>${s?.payment_on&&a.approved&&!a.starts_at?`<button data-pay="${a.id}">৳${bn(a.days*a.daily_budget)} পেমেন্ট করুন</button>`:''}</div>`).join('');
  anchor.after(box);
  box.querySelectorAll('[data-pay]').forEach(b=>b.onclick=async()=>{
    const phone=prompt('আপনার মোবাইল নম্বর দিন');if(!phone)return;
    b.disabled=true;
    const {data,error}=await db.functions.invoke('ad-pay',{body:{ad_id:+b.dataset.pay,phone}});
    if(error||!data?.url){b.disabled=false;b.textContent='হয়নি, আবার চেষ্টা করুন';return}
    location.href=data.url;
  });
}
const once=(el,fn)=>{if(el&&!el.dataset.done){el.dataset.done=1;fn(el)}};
const scan=()=>{
  document.querySelectorAll('.adc[data-ad]').forEach(c=>once(c,x=>x.closest('.ads')?homeAd(x):eye.observe(x)));
  once(document.querySelector('.watch .related'),watchAd);
  once(document.getElementById('wait'),myAds);
};
new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});
scan();
