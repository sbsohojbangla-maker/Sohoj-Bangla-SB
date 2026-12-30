import home from './pages/home.js';
import find from './pages/find.js';
import posts from './pages/posts.js?v=11';
import {user} from './core.js';
import video from './pages/video.js';
import food from './pages/food.js';
import ads from './pages/ads.js';
import account from './pages/profile.js';
import person from './pages/user.js';
import emergency from './pages/emergency.js';
const pages={user:person,home,find,posts,video,food,ads,account,emergency};
const bar=[['home','⌂','হোম'],['video','▶','ভিডিও'],['posts','＋','আপলোড'],['emergency','🆘','Emergency Help'],['account','♙','প্রোফাইল']];
const tools=[['home','⌂','হোম'],['emergency','🆘','Emergency Help'],['account','▦','ড্যাশবোর্ড'],['account/analytics','📊','অ্যানালিটিক্স'],['account/myposts','▤','কনটেন্ট'],['account/community','☺','কমিউনিটি'],['account/earn','৳','আয়'],['ads','📢','অ্যাড']];
async function route(){
  const [name,arg]=location.hash.slice(1).split('/').map(decodeURIComponent);
  const key=pages[name]?name:'home',el=document.createElement('div');
  document.body.dataset.page=key;
  const studio=key==='account'&&await user();
  document.getElementById('nav').innerHTML=(studio?tools:bar).map(([k,i,t])=>`<a href="#${k}" aria-label="${t}" title="${t}" ${k===(studio?[key,arg].filter(Boolean).join('/'):key)?'aria-current="page"':''}><span aria-hidden="true">${i}</span>${studio?`<small>${t}</small>`:''}</a>`).join('');
  document.getElementById('view').replaceChildren(el);
  try{await pages[key].render(el,arg)}catch(e){console.error(e);el.textContent='পেজটি লোড হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।'}
}
const form=document.getElementById('search');
form.onsubmit=e=>{e.preventDefault();const q=form[0].value.trim();if(!q)return;const h='#find/'+encodeURIComponent(q);form[0].blur();if(location.hash===h)route();else location.hash=h};
addEventListener('hashchange',()=>{if(!location.hash.startsWith('#find'))form.hidden=true;route()});route();
addEventListener('scroll',()=>{if(scrollY>40&&document.activeElement!==form[0])form.hidden=true},{passive:true});
// একসাথে একটি ভিডিওই চলবে
addEventListener('play',e=>document.querySelectorAll('video').forEach(v=>v!==e.target&&v.pause()),true);
import './upbar.js';
import './banner.js';
