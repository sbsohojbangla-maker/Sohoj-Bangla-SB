// রেস্টুরেন্টের নতুন অর্ডার এলে জানানো (সাইট খোলা থাকলে)
import {db,user} from './core.js';
let seen=0;
const bar=document.createElement('a');
bar.href='#food/shop';bar.hidden=true;
bar.style.cssText='position:fixed;left:10px;right:10px;bottom:70px;z-index:30;padding:12px;border-radius:12px;background:#c8102e;color:#fff;text-align:center;font-weight:700';
document.body.append(bar);
async function check(){
  const u=await user();if(!u){bar.hidden=true;return}
  const {data}=await db.from('orders').select('id').eq('restaurant_id',u.id).eq('status','new').order('id',{ascending:false}).limit(20);
  if(!data)return;
  bar.textContent=`🔔 ${data.length}টি নতুন অর্ডার, দেখুন`;
  bar.hidden=!data.length||location.hash==='#food/shop';
  if(data[0]?.id>seen){seen=data[0].id;navigator.vibrate?.([200,100,200])}
}
check();setInterval(check,20000);addEventListener('hashchange',check);
