import {db,bn} from '../core.js';
const label={pending:'আবেদন অপেক্ষায় আছে',approved:'মনিটাইজেশন অনুমোদিত ✅',rejected:'আবেদন বাতিল হয়েছে'};
export default {async render(el){
  const {data:d,error}=await db.rpc('my_earn');
  if(error){el.textContent='তথ্য লোড হয়নি।';return}
  const bar=(t,v,n)=>`<div class="card">${t}: ${bn(v)} / ${bn(n)}<div class="meter"><i style="width:${n?Math.min(100,v/n*100):100}%"></i></div></div>`;
  const ok=d.followers>=d.min_followers&&d.hours>=d.min_hours,can=ok&&(!d.status||d.status==='rejected');
  el.innerHTML=`<h2>আয় ও মনিটাইজেশন</h2>${bar('ফলোয়ার',d.followers,d.min_followers)}${bar('ওয়াচ টাইম (ঘণ্টা)',d.hours,d.min_hours)}<div class="card">বিজ্ঞাপন আয়ের আপনার অংশ: <b>${bn(d.share_percent)}%</b><br>${label[d.status]||(ok?'আপনি আবেদন করতে পারবেন।':'শর্ত পূরণ হলে আবেদন করতে পারবেন।')}</div><button${can?'':' disabled style="opacity:.5"'}>মনিটাইজেশনের আবেদন করুন</button><p role="status"></p>`;
  el.querySelector('button').onclick=async()=>{const {error}=await db.rpc('apply_monetization');if(error)el.querySelector('[role=status]').textContent='আবেদন হয়নি।';else await this.render(el)};
}};
