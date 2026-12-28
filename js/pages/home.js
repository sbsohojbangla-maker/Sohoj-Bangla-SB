import {db,esc} from '../core.js';
import {cats} from '../data/categories.js';
const FIRST=8; // হোমে কয়টি ক্যাটাগরি দেখাবে
const tile=c=>`<a href="#find/${encodeURIComponent(c)}">${esc(c)}</a>`;
export default {title:'হোম',async render(el){
  const all=Object.keys(cats);
  el.innerHTML=`<div class="head"><h2>ক্যাটাগরি</h2><button class="more">সব দেখুন</button></div><div class="grid">${all.slice(0,FIRST).map(tile).join('')}</div><div></div>`;
  const grid=el.querySelector('.grid'),btn=el.querySelector('button');let open=false;
  btn.onclick=()=>{open=!open;grid.innerHTML=(open?all:all.slice(0,FIRST)).map(tile).join('');btn.textContent=open?'কম দেখুন':'সব দেখুন'};
  const {data}=await db.from('ads').select('title,area').eq('approved',true).limit(5);
  el.lastElementChild.innerHTML=(data||[]).map(a=>`<div class="card"><b>${esc(a.title)}</b><br><small>বিজ্ঞাপন, ${esc(a.area)}</small></div>`).join('');
}};
