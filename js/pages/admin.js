import {db,esc,bn} from '../core.js';
import money from './admin-money.js';
import {slideAdmin} from '../slides.js';
export default {async render(el){
  const [st,s,ads,posts,bl]=await Promise.all([db.rpc('admin_stats'),db.from('settings').select('*').single(),
    db.from('ads').select('*').eq('approved',false).limit(30),db.from('posts').select('id,user_id,body,images,created_at,extra').order('created_at',{ascending:false}).limit(30),db.from('blocked').select('user_id')]);
  if(st.error){el.textContent='অ্যাডমিন তথ্য লোড হয়নি।';return}
  const c=s.data,blocked=new Set((bl.data||[]).map(x=>x.user_id));
  el.innerHTML=`<h2>অ্যাডমিন ড্যাশবোর্ড</h2><p><a href="#account/me">আমার প্রোফাইল ›</a></p>
  <div class="stats">${[['ইউজার','users'],['পোস্ট','posts'],['অপেক্ষমাণ বিজ্ঞাপন','ads'],['অর্ডার','orders']].map(([t,k])=>`<div class="card">${t}<b>${bn(st.data[k])}</b></div>`).join('')}</div>
  <h2>নোটিশ ও নিয়মনীতি</h2><textarea id="notice" placeholder="হোম পেজের নোটিশ">${esc(c.notice)}</textarea><textarea id="rules" rows="6" placeholder="নিয়ম ও নীতিমালা">${esc(c.rules)}</textarea>
  <label><input type="checkbox" id="up"${c.uploads_on?' checked':''} style="width:auto"> আপলোড চালু</label><br><label><input type="checkbox" id="ad"${c.ads_on?' checked':''} style="width:auto"> নতুন বিজ্ঞাপন নেওয়া চালু</label><button id="save">সেভ করুন</button><p role="status"></p>
  <h2>বিজ্ঞাপন অনুমোদন</h2>${(ads.data||[]).map(a=>`<div class="card">${esc(a.title)}<br><small>${bn(a.days)} দিন, ${bn(a.daily_budget)} টাকা, ${esc(a.area)}</small><button data-do="ok" data-id="${a.id}">অনুমোদন</button><button data-do="noad" data-id="${a.id}">বাতিল</button></div>`).join('')||'<p>কিছু নেই।</p>'}
  <h2>সাম্প্রতিক পোস্ট</h2>${(posts.data||[]).map(p=>`<div class="card">${esc(p.body||'লেখা ছাড়া পোস্ট')}<br><a target="_blank" rel="noopener" href="${esc(p.images[0]||'')}">ফাইল দেখুন</a><button data-do="del" data-id="${p.id}">পোস্ট মুছুন</button><button data-do="ai" data-id="${p.id}">${p.extra?.ai?'AI লেবেল তুলুন':'AI লেবেল দিন'}</button><button data-do="${blocked.has(p.user_id)?'unblock':'block'}" data-id="${p.user_id}">${blocked.has(p.user_id)?'ব্লক তুলুন':'ইউজার ব্লক'}</button></div>`).join('')}`;
  const box=document.createElement('div');el.append(box);money(box);
  const slideBox=document.createElement('div');el.append(slideBox);slideAdmin(slideBox);
  const m=el.querySelector('[role=status]'),$=q=>el.querySelector(q);
  $('#save').onclick=async()=>{const {error}=await db.from('settings').update({notice:$('#notice').value,rules:$('#rules').value,uploads_on:$('#up').checked,ads_on:$('#ad').checked}).eq('id',1);m.textContent=error?'সেভ হয়নি।':'সেভ হয়েছে।'};
  const ai=id=>{const x=posts.data.find(p=>String(p.id)===id).extra||{};return db.from('posts').update({extra:{...x,ai:!x.ai}}).eq('id',id)};
  const act={ai,ok:id=>db.from('ads').update({approved:true}).eq('id',id),noad:id=>db.from('ads').delete().eq('id',id),del:id=>db.from('posts').delete().eq('id',id),
    block:id=>db.from('blocked').insert({user_id:id}),unblock:id=>db.from('blocked').delete().eq('user_id',id)};
  el.querySelectorAll('[data-do]').forEach(b=>b.onclick=async()=>{
    if(['noad','del','block'].includes(b.dataset.do)&&!confirm('আপনি কি নিশ্চিত?'))return;
    const {error}=await act[b.dataset.do](b.dataset.id);if(error){m.textContent='কাজটি হয়নি।';m.scrollIntoView();return}
    await this.render(el)});
}};
