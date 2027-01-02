import {countrySelect,langSelect,setCountry,setLang,row} from '../country.js';
import {db,esc,user} from '../core.js';
const get=k=>{try{return localStorage.getItem(k)}catch{return null}};
export default {title:'সেটিংস',async render(el){
  const me=await user(),names={auto:'অটো (ফোনের মতো)',light:'সাদা',dark:'কালো'};
  el.innerHTML=`<style>.set{max-width:600px;margin:auto;padding:8px 12px}.set h3{margin:18px 0 4px;font-size:13px;opacity:.65}.set .s{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;min-height:50px;padding:6px 0;border-bottom:1px solid var(--line);color:var(--ink);text-decoration:none}body .set button{background:var(--card);color:var(--ink);width:auto;margin:0;padding:0 14px}.set select,.set input{width:auto;margin:0}</style>
  <div class="set"><h2><a href="#home" style="color:var(--ink);text-decoration:none">←</a> সেটিংস</h2>
  <h3>দেখা</h3><label class="s">থিম<select data-theme-pick>${Object.entries(names).map(([k,t])=>`<option value="${k}">${t}</option>`).join('')}</select></label>
  <label class="s">ভিডিও নিজে থেকে চলবে (ডাটা বাঁচাতে বন্ধ রাখুন)<input type="checkbox" data-auto></label>
  <h3>অ্যাকাউন্ট</h3>${me?`<a class="s" href="#account/edit">প্রোফাইল পরিবর্তন <span>›</span></a><a class="s" href="#account/saved">সেভ করা <span>›</span></a><div data-blocks></div><div class="s">লগআউট<button type="button" data-out>লগআউট</button></div><a class="s" href="contact.html">অ্যাকাউন্ট মুছতে যোগাযোগ করুন <span>›</span></a>`:'<a class="s" href="#account">লগইন করুন <span>›</span></a>'}
  <h3>অ্যাপ</h3><div class="s">ক্যাশ মুছে নতুন সংস্করণ আনুন<button type="button" data-clear>আপডেট</button></div><a class="s" href="privacy.html">গোপনীয়তা নীতি <span>›</span></a></div>`;
  const th=el.querySelector('[data-theme-pick]'),au=el.querySelector('[data-auto]');
  el.querySelector('.set h3').before(row('দেশ',countrySelect(undefined,setCountry)),row('আমার ভাষা',langSelect(undefined,setLang)));
  th.value=window.sbTheme?.()||'auto';th.onchange=()=>window.sbTheme?.(th.value);
  au.checked=!get('sb-noauto');au.onchange=()=>{try{au.checked?localStorage.removeItem('sb-noauto'):localStorage.setItem('sb-noauto','1')}catch{}};
  el.querySelector('[data-clear]').onclick=async()=>{for(const k of await caches?.keys()||[])await caches.delete(k);location.reload()};
  const out=el.querySelector('[data-out]');if(out)out.onclick=async()=>{if(confirm('লগআউট করবেন?')){await db.auth.signOut();location.hash='#home'}};
  if(!me)return;
  const box=el.querySelector('[data-blocks]');
  const {data}=await db.from('chat_blocks').select('blocked');if(!data?.length)return;
  const {data:p}=await db.from('profiles').select('id,name').in('id',data.map(x=>x.blocked));
  box.innerHTML=data.map(x=>`<div class="s">ব্লক করা: ${esc(p?.find(y=>y.id===x.blocked)?.name||'ব্যবহারকারী')}<button type="button" data-un="${x.blocked}">আনব্লক</button></div>`).join('');
  box.onclick=async e=>{const b=e.target.closest('[data-un]');if(b&&!(await db.from('chat_blocks').delete().eq('blocked',b.dataset.un)).error)b.parentElement.remove()};
}};
