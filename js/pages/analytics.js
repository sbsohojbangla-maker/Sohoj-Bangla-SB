import {db,esc,bn} from '../core.js';
export default {async render(el){
  const {data,error}=await db.rpc('my_analytics');
  if(error){el.textContent='অ্যানালিটিক্স লোড হয়নি।';return}
  const max=Math.max(1,...data.days.map(d=>d.n));
  el.innerHTML=`<h2>ভিডিও অ্যানালিটিক্স</h2><div class="stats"><div class="card">মোট ভিউ<b>${bn(data.total)}</b></div><div class="card">গড়ে দেখা হয়েছে<b>${bn(data.avg)}%</b></div></div>
  <div class="card">শেষ ৭ দিনের ভিউ<div class="chart">${data.days.map(d=>`<div><small>${bn(d.n)}</small><i style="height:${d.n/max*100}px"></i><small>${new Date(d.day).toLocaleDateString('bn-BD',{weekday:'short',timeZone:'UTC'})}</small></div>`).join('')}</div></div>
  <h2>ভিডিও অনুযায়ী</h2>${data.videos.map(v=>`<div class="card">${esc(v.body||'ভিডিও')}<br><small>${bn(v.n)} ভিউ, গড়ে ${bn(v.avg)}% দেখা</small><div class="meter"><i style="width:${+v.avg}%"></i></div></div>`).join('')||'<p>এখনো কোনো ভিউ নেই। অন্য কেউ আপনার ভিডিও দেখলে এখানে আসবে।</p>'}`;
}};
