import {db,esc} from '../core.js';
import {cats} from '../data/categories.js';
export default {title:'হোম',async render(el){
  const {data}=await db.from('ads').select('title,area').eq('approved',true).limit(5);
  el.innerHTML=`<h1>আজ আপনার কী লাগবে?</h1><div class="grid">${Object.keys(cats).map(c=>`<a href="#find/${encodeURIComponent(c)}">${esc(c)}</a>`).join('')}</div>`+(data||[]).map(a=>`<div class="card"><b>${esc(a.title)}</b><br><small>বিজ্ঞাপন, ${esc(a.area)}</small></div>`).join('');
}};
