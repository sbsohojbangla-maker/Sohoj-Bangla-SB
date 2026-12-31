// প্রতিটি পেজ আলাদাভাবে লোড হবে, যাতে একটি ফিচারের ত্রুটিতে পুরো সাইট বন্ধ না হয়।
import {parseHelp} from './helpq.js';
const pages={
  user:()=>import('./pages/user.js'),
  home:()=>import('./pages/home.js'),
  find:()=>import('./pages/find.js?v=6'),
  posts:()=>import('./pages/posts.js?v=12'),
  video:()=>import('./pages/video.js'),
  food:()=>import('./pages/food.js'),
  ads:()=>import('./pages/ads.js'),
    account:()=>import('./pages/profile.js'),
  share:()=>import('./pages/share.js?v=4')
};
const bar=[['home','⌂','হোম'],['video','▶','ভিডিও'],['share','🤝','দেওয়া-নেওয়া ও রক্ত'],['posts','＋','আপলোড'],['account','♙','প্রোফাইল']];
const tools=[['home','⌂','হোম'],['account','▦','ড্যাশবোর্ড'],['account/analytics','📊','অ্যানালিটিক্স'],['account/myposts','▤','কনটেন্ট'],['account/community','☺','কমিউনিটি'],['account/earn','৳','আয়'],['ads','📢','অ্যাড']];
const view=document.getElementById('view'),nav=document.getElementById('nav'),form=document.getElementById('search');
async function route(){
  const [name,arg]=location.hash.slice(1).split('/').map(decodeURIComponent);
  const key=pages[name]?name:'home',el=document.createElement('div');
  document.body.dataset.page=key;
  view.replaceChildren(el);
  nav.innerHTML=bar.map(([k,i,t])=>`<a href="#${k}" aria-label="${t}" title="${t}" ${k===key?'aria-current="page"':''}><span aria-hidden="true">${i}</span></a>`).join('');
  try{
    let studio=false;
    if(key==='account'){
      const {user}=await import('./core.js');
      studio=!!(await user());
    }
    nav.innerHTML=(studio?tools:bar).map(([k,i,t])=>`<a href="#${k}" aria-label="${t}" title="${t}" ${k===(studio?[key,arg].filter(Boolean).join('/'):key)?'aria-current="page"':''}><span aria-hidden="true">${i}</span>${studio?`<small>${t}</small>`:''}</a>`).join('');
    const module=await pages[key]();
    if(!module.default||typeof module.default.render!=='function')throw new Error('পেজ মডিউল সঠিকভাবে লোড হয়নি');
    await module.default.render(el,arg);
  }catch(error){
    console.error('Page load failed:',key,error);
    const message=error?.message||'অজানা সমস্যা';
    el.innerHTML=`<section class="card" role="alert"><h2>পেজটি লোড হয়নি</h2><p>ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।</p><small style="display:block;overflow-wrap:anywhere">সমস্যা: ${String(message).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')}</small><button type="button" id="retry-page">আবার চেষ্টা করুন</button><a href="#home">হোম পেজে ফিরে যান</a></section>`;
    el.querySelector('#retry-page')?.addEventListener('click',()=>route());
  }
}
form.onsubmit=e=>{e.preventDefault();const q=form[0].value.trim();if(!q)return;const h=(parseHelp(q).type?'#share/':'#find/')+encodeURIComponent(q);form[0].blur();if(location.hash===h)route();else location.hash=h};
addEventListener('hashchange',()=>{if(!/^#(find|share)\//.test(location.hash))form.hidden=true;route()});
route();
addEventListener('scroll',()=>{if(scrollY>40&&document.activeElement!==form[0])form.hidden=true},{passive:true});
addEventListener('play',e=>document.querySelectorAll('video').forEach(v=>v!==e.target&&v.pause()),true);
// ঐচ্ছিক UI স্ক্রিপ্ট ব্যর্থ হলেও মূল অ্যাপ চলবে।
import('./upbar.js').catch(e=>console.error('Top bar unavailable:',e));
import('./banner.js').catch(e=>console.error('Banner unavailable:',e));
import('./suggest.js').catch(e=>console.error('Suggestions unavailable:',e));
