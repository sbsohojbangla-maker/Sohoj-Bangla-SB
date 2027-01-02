// প্রতিটি পেজ আলাদাভাবে লোড হবে, যাতে একটি ফিচারের ত্রুটিতে পুরো সাইট বন্ধ না হয়।
import {parseHelp} from './helpq.js';
const pages={
  user:()=>import('./pages/user.js'),
  home:()=>import('./pages/home.js?v=13'),
  find:()=>import('./pages/find.js?v=6'),
  posts:()=>import('./pages/posts.js?v=17'),
  video:()=>import('./pages/video.js'),
  food:()=>import('./pages/food.js'),
  ads:()=>import('./pages/ads.js'),
    account:()=>import('./pages/profile.js?v=3'),
  share:()=>import('./pages/share.js?v=5'),
  chat:()=>import('./pages/chat.js'),
  settings:()=>import('./pages/settings.js')
};
const bar=[['home','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/></svg>','হোম'],['video','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5h18v14H3zM10 9v6l5-3z"/></svg>','ভিডিও'],['share','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.9-3.9a3 3 0 0 0-4.2 0l-.9.9a1 1 0 1 1-3-3l2.8-2.8a5.8 5.8 0 0 1 7-.9l.5.3a2 2 0 0 0 1.400.2L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/></svg>','দেওয়া-নেওয়া ও রক্ত'],['posts','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17V5M6 11l6-6 6 6M4 21h16"/></svg>','আপলোড'],['account','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-9 15-9 16 0"/></svg>','প্রোফাইল']];
const tools=[['home','⌂','হোম'],['account','▦','ড্যাশবোর্ড'],['account/analytics','📊','অ্যানালিটিক্স'],['account/myposts','▤','কনটেন্ট'],['account/community','☺','কমিউনিটি'],['account/earn','৳','আয়'],['ads','📢','অ্যাড']];
const view=document.getElementById('view'),nav=document.getElementById('nav'),form=document.getElementById('search');
// হোম পেজ মনে রাখা: ফিরে এলে আগের জায়গাতেই থাকবে
history.scrollRestoration='manual';
let home=null,homeY=0,homeAt=0,current=null;
// মেনু বা অন্য পর্দা খোলা থাকলে পেছনের পেজ স্ক্রল হবে না
document.head.insertAdjacentHTML('beforeend','<style>html:has(dialog[open],.watch,#sv,.sheet),html:has(dialog[open],.watch,#sv,.sheet) body{overflow:hidden!important}dialog,.sheet,.watch,#sv .list{overscroll-behavior:contain}</style>');
async function route(){
  const [name,arg]=location.hash.slice(1).split('/').map(decodeURIComponent);
  const key=pages[name]?name:'home';
  if(current?.dataset.key==='home'&&current.dataset.ready&&current.isConnected){home=current;homeY=scrollY;homeAt=Date.now()}
  if(key==='posts')home=null; // নতুন আপলোডের পর হোম নতুন করে লোড হবে
  const saved=key==='home'&&home&&Date.now()-homeAt<6e5?home:null,el=saved||document.createElement('div');
  current=el;el.dataset.key=key;
  document.body.dataset.page=key;
  const banner=document.querySelector('header');if(banner)form.before(banner); // ব্যানার আগের জায়গায় রেখে পেজ বদলানো
  view.replaceChildren(el);
  if(saved){const b=document.querySelector('header'),g=el.querySelector('.grid');if(b&&g)g.after(b)}else scrollTo(0,0);
  nav.innerHTML=bar.map(([k,i,t])=>`<a href="#${k}" aria-label="${t}" title="${t}" ${k===key?'aria-current="page"':''}><span aria-hidden="true">${i}</span></a>`).join('');
  try{
    let studio=false;
    if(key==='account'){
      const {user}=await import('./core.js');
      studio=!!(await user());
    }
    nav.innerHTML=(studio?tools:bar).map(([k,i,t])=>`<a href="#${k}" aria-label="${t}" title="${t}" ${k===(studio?[key,arg].filter(Boolean).join('/'):key)?'aria-current="page"':''}><span aria-hidden="true">${i}</span>${studio?`<small>${t}</small>`:''}</a>`).join('');
    if(saved){scrollTo(0,homeY);requestAnimationFrame(()=>{if(current===el)scrollTo(0,homeY);dispatchEvent(new Event('scroll'))});return}
    const module=await pages[key]();
    if(!module.default||typeof module.default.render!=='function')throw new Error('পেজ মডিউল সঠিকভাবে লোড হয়নি');
    await module.default.render(el,arg);
    if(el.isConnected)el.dataset.ready='1';
  }catch(error){
    console.error('Page load failed:',key,error);
    const message=error?.message||'অজানা সমস্যা';
    el.innerHTML=`<section class="card" role="alert"><h2>পেজটি লোড হয়নি</h2><p>ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।</p><small style="display:block;overflow-wrap:anywhere">সমস্যা: ${String(message).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')}</small><button type="button" id="retry-page">আবার চেষ্টা করুন</button><a href="#home">হোম পেজে ফিরে যান</a></section>`;
    el.querySelector('#retry-page')?.addEventListener('click',()=>route());
  }
}
// আপলোড বাটনে চাপ দিলে সরাসরি ফোনের গ্যালারি খোলে
const pick=Object.assign(document.createElement('input'),{type:'file',id:'sbpick',multiple:true,hidden:true,accept:'image/jpeg,image/png,image/webp,video/mp4,video/webm'});
document.body.append(pick);
nav.addEventListener('click',e=>{if(e.target.closest('a[href="#posts"]')&&Object.keys(localStorage).some(k=>/^sb-.*-auth-token$/.test(k))){pick.value='';pick.click()}});
form.onsubmit=e=>{e.preventDefault();const q=form[0].value.trim();if(!q)return;if(window.sbLocalSearch?.()){form[0].blur();return}const h=(parseHelp(q).type?'#share/':'#find/')+encodeURIComponent(q);form[0].blur();if(location.hash===h)route();else location.hash=h};
addEventListener('hashchange',()=>{if(!/^#(find|share)\//.test(location.hash))form.hidden=true;route()});
route();
// ক্যাটাগরির নতুন পরিবর্তন এনে রাখা
import('./core.js').then(({db})=>db.from('settings').select('cat_edits').single()).then(({data})=>{if(!data)return;const v=JSON.stringify(data.cat_edits),old=localStorage.getItem('sb-cats')||'[]';if(v!==old){localStorage.setItem('sb-cats',v);if(!sessionStorage.getItem('sb-cr')){sessionStorage.setItem('sb-cr','1');location.reload()}}}).catch(console.error);
import('./menu.js').catch(e=>console.error('Menu unavailable:',e));
addEventListener('scroll',()=>{if(scrollY>40&&document.activeElement!==form[0])form.hidden=true},{passive:true});
addEventListener('play',e=>document.querySelectorAll('video').forEach(v=>v!==e.target&&v.pause()),true);
// ঐচ্ছিক UI স্ক্রিপ্ট ব্যর্থ হলেও মূল অ্যাপ চলবে।
import('./upbar.js?v=3').catch(e=>console.error('Top bar unavailable:',e));
import('./button-style.js').catch(e=>console.error('Buttons unavailable:',e));
import('./suggest.js?v=2').catch(e=>console.error('Suggestions unavailable:',e));
