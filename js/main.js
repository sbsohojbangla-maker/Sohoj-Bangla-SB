// নতুন পেজ: js/pages/ এ ফাইল বানিয়ে pages-এ যোগ করুন
import home from './pages/home.js';
import find from './pages/find.js';
import posts from './pages/posts.js';
import food from './pages/food.js';
import ads from './pages/ads.js';
import account from './pages/profile.js';
const pages={home,find,posts,food,ads,account};
const bar=[['home','🏠','হোম'],['posts','⬆️','আপলোড'],['ads','📢','অ্যাড দিন'],['account','👤','প্রোফাইল']];
async function route(){
  const [name,arg]=location.hash.slice(1).split('/').map(decodeURIComponent);
  const key=pages[name]?name:'home',el=document.createElement('div');
  document.body.dataset.page=key;
  document.getElementById('nav').innerHTML=bar.map(([k,i,t])=>`<a href="#${k}"${k===key?' aria-current="page"':''}><span>${i}</span>${t}</a>`).join('');
  document.getElementById('view').replaceChildren(el);
  try{await pages[key].render(el,arg)}catch(e){console.error(e);el.textContent='পেজটি লোড হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।'}
}
document.getElementById('search').onsubmit=e=>{e.preventDefault();const f=e.target;if(!f.classList.contains('open')){f.classList.add('open');f[0].focus();return}const q=e.target[0].value.trim();if(!q)return;const h='#find/'+encodeURIComponent(q);if(location.hash===h)route();else location.hash=h};
addEventListener('hashchange',route);route();
// স্ক্রল করলে সার্চের ঘর লুকাবে
const form=document.getElementById('search');
addEventListener('scroll',()=>{if(scrollY>40){form.classList.remove('open');document.activeElement?.blur?.()}},{passive:true});
