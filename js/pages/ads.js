import {db,user,areaPicker} from '../core.js';
export default {title:'বিজ্ঞাপন',async render(el){
  if(!await user()){el.innerHTML='<p><a href="#account">বিজ্ঞাপন দিতে লগইন করুন</a></p>';return}
  el.innerHTML=`<h2>বিজ্ঞাপন দিন</h2><input placeholder="বিজ্ঞাপনের লেখা"><label>কত দিন<input type="number" min="1" value="7"></label><label>দৈনিক বাজেট (টাকা)<input type="number" min="1" value="100"></label><div></div><button>জমা দিন</button><p role="status"></p>`;
  const [t,d,b]=el.querySelectorAll('input'),where=areaPicker(el.querySelector('div')),m=el.querySelector('p');
  el.querySelector(':scope>button').onclick=async()=>{if(!t.value.trim()){m.textContent='বিজ্ঞাপনের লেখা দিন।';return}const {error}=await db.from('ads').insert({title:t.value.trim(),days:+d.value,daily_budget:+b.value,area:where().area});
    m.textContent=error?'জমা হয়নি, তথ্য ঠিক করে দিন।':'জমা হয়েছে, অনুমোদনের পর দেখা যাবে।'};
}};
