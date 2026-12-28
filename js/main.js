// নতুন ফিচার: js/pages/ এ ফাইল বানিয়ে নিচে এক লাইন যোগ করুন
import home from './pages/home.js';
import find from './pages/find.js';
import posts from './pages/posts.js';
import food from './pages/food.js';
import ads from './pages/ads.js';
import account from './pages/account.js';
const pages={home,find,posts,food,ads,account};
async function route(){
  const [name,arg]=decodeURIComponent(location.hash.slice(1)).split('/');
  const key=pages[name]?name:'home',el=document.createElement('div');
  document.getElementById('nav').innerHTML=Object.entries(pages).map(([k,p])=>`<a href="#${k}"${k===key?' aria-current="page"':''}>${p.title}</a>`).join('');
  document.getElementById('view').replaceChildren(el);
  try{await pages[key].render(el,arg)}catch(e){console.error(e);el.textContent='পেজটি লোড হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।'}
}
addEventListener('hashchange',route);route();
