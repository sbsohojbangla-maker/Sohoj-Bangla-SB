import {db,esc,bn} from '../core.js';
const fields=[
  ['views_per_100','প্রতি ১০০ টাকায় কত ভিউ'],
  ['max_days','বিজ্ঞাপন সর্বোচ্চ কত দিন'],
  ['min_budget','দৈনিক বাজেট সর্বনিম্ন (টাকা)'],
  ['max_budget','দৈনিক বাজেট সর্বোচ্চ (টাকা)'],
  ['min_followers','কমপক্ষে ফলোয়ার'],
  ['min_hours','কমপক্ষে ওয়াচ টাইম (ঘণ্টা)'],
  ['share_percent','ক্রিয়েটর পাবে (বিজ্ঞাপন আয়ের %)']
];
const toggles=[
  ['ads_on','বিজ্ঞাপন চালু (দেখানো ও নতুন জমা)'],
  ['payment_on','পেমেন্ট চালু (ad-pay function deploy না হওয়া পর্যন্ত চালু করবেন না)']
];
const names={pending:'অপেক্ষায়',approved:'অনুমোদিত',rejected:'বাতিল'};
// বিজ্ঞাপনের নিয়ম আলাদা পাতায়, মনিটাইজেশন আলাদা
const adKeys=['views_per_100','max_days','min_budget','max_budget'];
export const adRules=el=>money(el,true);
export default async function money(el,ad=false){
  const [{data:s},{data:list}]=await Promise.all([db.from('settings').select('*').single(),db.rpc('admin_creators')]);
  const count=k=>(list||[]).filter(x=>x.s.status===k).length;
  el.innerHTML=`<h2>${ad?'বিজ্ঞাপনের নিয়ম':'মনিটাইজেশন'}</h2>
  ${fields.filter(([k])=>adKeys.includes(k)===ad).map(([k,t])=>`<label>${t}<input type="number" min="0" data-k="${k}" value="${s[k]??''}"></label>`).join('')}
  ${(ad?toggles:[]).map(([k,t])=>`<label><input type="checkbox" data-b="${k}" ${s[k]?'checked':''}> ${t}</label>`).join('')}
  <button id="msave">সেটিং সেভ করুন</button><p role="status"></p>
  ${ad?'':`<div class="card">অনুমোদিত ${bn(count('approved'))} জন, অপেক্ষায় ${bn(count('pending'))} জন</div>${(list||[]).map(x=>`<div class="card"><b>${esc(x.name)}</b> @${esc(x.handle)}<br><small>${bn(x.s.followers)} ফলোয়ার, ${bn(x.s.hours)} ঘণ্টা, ${names[x.s.status]}</small><button data-id="${x.id}" data-to="approved">অনুমোদন</button><button data-id="${x.id}" data-to="rejected">বাতিল</button></div>`).join('')}`}`;
  const m=el.querySelector('[role=status]');
  el.querySelector('#msave').onclick=async()=>{
    const row=Object.fromEntries([...el.querySelectorAll('[data-k]')].map(i=>[i.dataset.k,+i.value]));
    Object.assign(row,Object.fromEntries([...el.querySelectorAll('[data-b]')].map(i=>[i.dataset.b,i.checked])));
    if(ad&&(row.views_per_100<1||row.max_days<1||row.min_budget<1||row.min_budget>row.max_budget)){
      m.textContent='সংখ্যা ঠিক করুন: রেট ও দিন ১ বা তার বেশি, এবং সর্বনিম্ন বাজেট সর্বোচ্চের চেয়ে বেশি হবে না।';return}
    const {error}=await db.from('settings').update(row).eq('id',1);
    m.textContent=error?'সেভ হয়নি, আবার চেষ্টা করুন।':'সেভ হয়েছে।';
  };
  el.querySelectorAll('[data-to]').forEach(b=>b.onclick=async()=>{const {error}=await db.rpc('admin_decide',{uid:b.dataset.id,new_status:b.dataset.to});if(error)m.textContent='কাজটি হয়নি।';else await money(el,ad)});
}
