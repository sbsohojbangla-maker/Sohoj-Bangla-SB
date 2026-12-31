// সাহায্যের হিসাব: যোগ করা, গ্রহীতার নিশ্চিতকরণ, পোস্টে দেখানো
import {db,esc} from './core.js';
const I={blood:['🩸','বার রক্ত'],item:['📦','টি পণ্য'],help:['🙏','টি সাহায্য']};
const n=x=>Number(x).toLocaleString('bn-BD');
const line=r=>`${I[r.kind][0]} ${esc(r.what)} × ${n(r.qty)} · ${esc(r.district)} · ${esc(r.helped_on)}`;
let cache={};
// প্রতিটি পোস্টের নিচে পোস্টদাতার নিশ্চিত হিসাব
export async function badges(root){
  const boxes=[...root.querySelectorAll('[data-h]')],need=[...new Set(boxes.map(b=>b.dataset.h))].filter(id=>!cache[id]);
  if(need.length){const {data,error}=await db.rpc('sb_help_history',{ids:need});if(error)return;
    need.forEach(id=>cache[id]=data.filter(r=>r.helper_id===id))}
  boxes.forEach(b=>{const rows=cache[b.dataset.h]||[];if(!rows.length){b.innerHTML='';return}
    const sum=Object.keys(I).map(k=>{const q=rows.filter(r=>r.kind===k).reduce((a,r)=>a+r.qty,0);return q?`${I[k][0]} ${n(q)} ${I[k][1]}`:''}).filter(Boolean).join(' · ');
    b.innerHTML=`<details><summary>${sum}</summary>${rows.map(r=>`<div><small>${line(r)}</small></div>`).join('')}</details>`});
}
export async function panel(box,me,districts,arg){
  if(arg?.startsWith('ok-')){const t=arg.slice(3),{data}=await db.rpc('sb_help_preview',{t}),r=data?.[0];
    box.innerHTML=r?`<div class="card"><b>আপনি কি এই সাহায্য পেয়েছেন?</b><p>${line(r)}</p><button data-yes>হ্যাঁ, পেয়েছি</button></div>`:'<div class="card">লিংকটি ঠিক নয়, আগেই নিশ্চিত হয়েছে, অথবা এটি আপনার নিজের রেকর্ড।</div>';
    box.querySelector('[data-yes]')?.addEventListener('click',async()=>{const {data:ok}=await db.rpc('sb_help_confirm',{t});box.textContent=ok?'ধন্যবাদ, নিশ্চিত হয়েছে।':'নিশ্চিত করা যায়নি।';cache={}});return}
  box.innerHTML=`<details class="card"><summary>🤝 সাহায্য করেছি (আমার হিসাব)</summary><form><select name="kind"><option value="blood">রক্ত দিয়েছি</option><option value="item">পণ্য দিয়েছি</option><option value="help">অন্য সাহায্য</option></select><input name="what" placeholder="কী দিয়েছেন? (যেমন: A+ রক্ত, চাল)" required maxlength="100"><input name="qty" type="number" min="1" max="1000" value="1" aria-label="পরিমাণ" required><select name="district" required><option value="">জেলা</option>${districts.map(d=>`<option>${d}</option>`).join('')}</select><input name="helped_on" type="date" aria-label="তারিখ" required><button>রেকর্ড রাখুন</button></form><p role="status"></p><div data-mine></div></details>`;
  const form=box.querySelector('form'),mine=box.querySelector('[data-mine]'),say=t=>box.querySelector('[role=status]').textContent=t;
  const load=async()=>{const {data}=await db.from('sb_help_records').select('*').eq('helper_id',me.id).order('helped_on',{ascending:false}).limit(50);
    mine.innerHTML=(data||[]).map(r=>`<div class="card"><small>${line(r)}</small><br>${r.confirmed_at?'✅ নিশ্চিত':`<button type="button" data-link="${r.token}">📤 গ্রহীতাকে লিংক পাঠান</button>`} <button type="button" data-rm="${r.id}">মুছুন</button></div>`).join('')};
  form.onsubmit=async e=>{e.preventDefault();const v=Object.fromEntries(new FormData(form));if(v.kind==='blood')v.qty=1;
    const {error}=await db.from('sb_help_records').insert(v);say(error?'রাখা যায়নি, তথ্য দেখুন।':'রাখা হয়েছে। গ্রহীতা নিশ্চিত করলে সবাই দেখবে।');if(!error){form.reset();load()}};
  mine.onclick=async e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;
    if(b.dataset.link){const url=location.href.split('#')[0]+'#share/ok-'+b.dataset.link;
      try{if(navigator.share)await navigator.share({url,text:'সাহায্য পেয়ে থাকলে নিশ্চিত করুন'});else{await navigator.clipboard.writeText(url);say('লিংক কপি হয়েছে।')}}catch{say(url)}}
    else if(confirm('মুছে ফেলবেন?')){await db.from('sb_help_records').delete().eq('id',b.dataset.rm);cache={};load()}};
  form.onclick=box.querySelector('summary').onclick=e=>e.stopPropagation();
  load();
}
