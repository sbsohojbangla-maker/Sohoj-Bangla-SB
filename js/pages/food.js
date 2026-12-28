import {db,bn,user} from '../core.js';
const menu={'ভাত ও মাছ':120,'চিকেন বিরিয়ানি':180,'খিচুড়ি ও ডিম':100,'চা':15}; // নমুনা দাম
export default {title:'খাবার',async render(el){
  if(!await user()){el.innerHTML='<p><a href="#account">অর্ডার করতে লগইন করুন</a></p>';return}
  el.innerHTML=`<h2>খাবার অর্ডার (ডেমো মেনু)</h2>${Object.entries(menu).map(([n,p])=>`<label>${n}, ${bn(p)} টাকা<input type="number" min="0" value="0" data-n="${n}"></label>`).join('')}<input placeholder="ঠিকানা"><input type="tel" placeholder="মোবাইল"><button>অর্ডার করুন</button><p role="status"></p>`;
  const [a,ph]=el.querySelectorAll(':scope>input'),m=el.querySelector('p');
  el.querySelector('button').onclick=async()=>{const items=[...el.querySelectorAll('[data-n]')].map(i=>({name:i.dataset.n,qty:Math.floor(+i.value)})).filter(i=>i.qty>0);
    if(!items.length||!a.value.trim()||!ph.value.trim()){m.textContent='খাবার, ঠিকানা ও মোবাইল দিন।';return}
    const total=items.reduce((s,i)=>s+i.qty*menu[i.name],0),{error}=await db.from('orders').insert({restaurant:'ডেমো',items,total,address:a.value,phone:ph.value});
    m.textContent=error?'অর্ডার হয়নি।':`অর্ডার সেভ হয়েছে, মোট ${bn(total)} টাকা। এখনো কোনো রেস্টুরেন্টে যায় না।`};
}};
