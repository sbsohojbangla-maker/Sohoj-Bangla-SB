import {db,esc,bn} from '../core.js';
const fields=[['min_followers','কমপক্ষে ফলোয়ার'],['min_hours','কমপক্ষে ওয়াচ টাইম (ঘণ্টা)'],['share_percent','ক্রিয়েটর পাবে (বিজ্ঞাপন আয়ের %)']];
const names={pending:'অপেক্ষায়',approved:'অনুমোদিত',rejected:'বাতিল'};
export default async function money(el){
  const [{data:s},{data:list}]=await Promise.all([db.from('settings').select('*').single(),db.rpc('admin_creators')]);
  const count=k=>(list||[]).filter(x=>x.s.status===k).length;
  el.innerHTML=`<h2>মনিটাইজেশন</h2>${fields.map(([k,t])=>`<label>${t}<input type="number" min="0" data-k="${k}" value="${s[k]}"></label>`).join('')}<button id="msave">শর্ত সেভ করুন</button><p role="status"></p>
  <div class="card">অনুমোদিত ${bn(count('approved'))} জন, অপেক্ষায় ${bn(count('pending'))} জন</div>${(list||[]).map(x=>`<div class="card"><b>${esc(x.name)}</b> @${esc(x.handle)}<br><small>${bn(x.s.followers)} ফলোয়ার, ${bn(x.s.hours)} ঘণ্টা, ${names[x.s.status]}</small><button data-id="${x.id}" data-to="approved">অনুমোদন</button><button data-id="${x.id}" data-to="rejected">বাতিল</button></div>`).join('')}`;
  const m=el.querySelector('[role=status]');
  el.querySelector('#msave').onclick=async()=>{const row=Object.fromEntries([...el.querySelectorAll('[data-k]')].map(i=>[i.dataset.k,+i.value]));
    const {error}=await db.from('settings').update(row).eq('id',1);m.textContent=error?'সেভ হয়নি, সংখ্যা ঠিক করুন।':'সেভ হয়েছে।'};
  el.querySelectorAll('[data-to]').forEach(b=>b.onclick=async()=>{const {error}=await db.rpc('admin_decide',{uid:b.dataset.id,new_status:b.dataset.to});if(error)m.textContent='কাজটি হয়নি।';else await money(el)});
}
