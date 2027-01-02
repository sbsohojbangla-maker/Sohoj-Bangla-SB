import {norm,near} from '../fuzzy.js';
import {cats,subs} from './categories.js';
import {esc} from '../core.js';
const G=(icon,name,list)=>[icon,name,list.split('|')];
// খাবারের ধরন। নতুন যোগ করতে এখানে লিখুন ("নাম:অন্য নাম,অন্য নাম")
export const foodCats='ভাত ও তরকারি:ভাত,তরকারি|বাংলা খাবার|বিরিয়ানি ও তেহারি:তেহারি,কাচ্চি|খিচুড়ি ও পোলাও:খিচুড়ি,পোলাও|মাছ ও শুঁটকি:শুঁটকি,ইলিশ|মাংস:গরুর মাংস,খাসির মাংস|চিকেন:মুরগি|কাবাব ও গ্রিল:কাবাব,গ্রিল|ভর্তা ও ভাজি:ভর্তা,ভাজি|ডাল ও স্যুপ:স্যুপ|রুটি ও পরোটা:রুটি,পরোটা,নান|সকালের নাস্তা:নাস্তা|সিঙ্গারা ও সমুচা:সিঙ্গারা,সমুচা|ফুচকা ও চটপটি:ফুচকা,চটপটি|ফাস্টফুড:ফাস্ট ফুড|বার্গার ও স্যান্ডউইচ:বার্গার,স্যান্ডউইচ|পিজ্জা ও পাস্তা:পিজ্জা,পাস্তা|চাইনিজ ও থাই:চাইনিজ,নুডলস,ফ্রাইড রাইস|মিষ্টি ও দই:মিষ্টি,রসগোল্লা|পিঠা ও পায়েস:পিঠা,পায়েস|কেক ও বেকারি:কেক,বেকারি|আইসক্রিম|চা ও কফি:কফি|জুস ও শরবত:জুস,শরবত,লাচ্ছি|ফল ও সালাদ:সালাদ|আচার ও মসলা:আচার,মসলা|ঘরে রান্না করা খাবার:হোম মেড,টিফিন|নিরামিষ|শিশুদের খাবার|অন্যান্য খাবার'
  .split('|').map(x=>{const [name,syn]=x.split(':');cats[name]??=[name,...(syn?syn.split(','):[])];return name});
export const groups=[
G('🏠','বাসা ও নির্মাণ','ইলেকট্রিশিয়ান|প্লাম্বার|কাঠমিস্ত্রি|রাজমিস্ত্রি|রং মিস্ত্রি|টাইলস মিস্ত্রি|এসি ও ফ্রিজ মিস্ত্রি|ওয়েল্ডার|গ্লাস মিস্ত্রি|ছাদ ও পানির ট্যাংক মেরামতকারী|বাড়ির ডিজাইনার|আর্কিটেক্ট|সিভিল ইঞ্জিনিয়ার|ইন্টেরিয়র ডিজাইনার|ভবন পরিদর্শক'),
G('🩺','চিকিৎসা ও স্বাস্থ্য','ডাক্তার|হাসপাতাল|ফার্মেসি|অ্যাম্বুলেন্স|নার্স|ফিজিওথেরাপিস্ট|পুষ্টিবিদ|মনোবিজ্ঞানী|মেডিকেল টেকনোলজিস্ট|ল্যাব টেকনিশিয়ান|অ্যাম্বুলেন্স কর্মী|পশু চিকিৎসক'),
G('📚','শিক্ষা','শিক্ষক|স্কুল শিক্ষক|কলেজ শিক্ষক|বিশ্ববিদ্যালয়ের অধ্যাপক|প্রাইভেট টিউটর|আরবি শিক্ষক|ভাষা শিক্ষক|কম্পিউটার প্রশিক্ষক|সংগীত শিক্ষক|চিত্রাঙ্কন শিক্ষক|ড্রাইভিং প্রশিক্ষক|কারিগরি প্রশিক্ষক|বিশেষ শিক্ষা শিক্ষক'),
G('🚗','গাড়ি ও পরিবহন','মেকানিক|মোটরসাইকেল মেকানিক|অটোমোবাইল ইঞ্জিনিয়ার|গাড়ির ইলেকট্রিশিয়ান|গাড়ির এসি মেকানিক|ড্রাইভার|বাস ও ট্রাক চালক|কুরিয়ার ও ডেলিভারি|পরিবহন ব্যবস্থাপক|সাইকেল মেকানিক|গাড়ির পেইন্টার|ডেন্টিং কর্মী|গাড়ি ভাড়া|ট্রাক ও পিকআপ|রিকশা ও অটো'),
G('🌾','কৃষি ও প্রাণিসম্পদ','কৃষক|কৃষি বিশেষজ্ঞ|কৃষি প্রকৌশলী|মৎস্য চাষি|মাছের খামার ব্যবস্থাপক|গবাদিপশু খামারি|পোলট্রি খামারি|মৌমাছি পালনকারী|নার্সারি কর্মী|বাগান পরিচর্যাকারী|কৃষি যন্ত্র মেরামতকারী|পশু খাদ্য বিশেষজ্ঞ'),
G('💻','প্রযুক্তি ও ডিজিটাল','সফটওয়্যার ডেভেলপার|ওয়েব ডেভেলপার|অ্যাপ ডেভেলপার|AI বিশেষজ্ঞ|সাইবার নিরাপত্তা বিশেষজ্ঞ|গ্রাফিক ডিজাইনার|ভিডিও এডিটর|ফটোগ্রাফার|Content Creator|ডিজিটাল মার্কেটার|ডেটা অ্যানালিস্ট|কম্পিউটার সার্ভিসিং|নেটওয়ার্ক ইঞ্জিনিয়ার|মোবাইল সার্ভিসিং|প্রিন্টিং ও ফটোকপি কর্মী'),
G('⚖️','আইন, অর্থ ও ব্যবসা','আইনজীবী|হিসাবরক্ষক|চার্টার্ড অ্যাকাউন্ট্যান্ট|কর পরামর্শক|অডিটর|ব্যবসায়িক পরামর্শক|ব্যাংকিং পেশাজীবী|বীমা পরামর্শক|উদ্যোক্তা|ব্যবসা ব্যবস্থাপক|আমদানি-রপ্তানি বিশেষজ্ঞ|দলিল লেখক|জমি ও সম্পত্তি পরামর্শক|ব্যবসা'),
G('🧹','ব্যক্তিগত ও পারিবারিক','পরিচ্ছন্নতা কর্মী|রাঁধুনি|গৃহকর্মী|হোম কেয়ার কর্মী|শিশু পরিচর্যাকারী|বয়স্ক পরিচর্যাকারী|লন্ড্রি|দর্জি|কাপড় ডিজাইনার|সেলুন ও পার্লার|বিউটিশিয়ান|হোম অর্গানাইজার'),
G('🍲','খাবার ও হোটেল',['রেস্টুরেন্ট|শেফ|সহকারী বাবুর্চি|বেকার|মিষ্টি প্রস্তুতকারক|ক্যাটারিং কর্মী|ওয়েটার|হোটেল ম্যানেজার|রেস্টুরেন্ট ম্যানেজার|খাদ্য নিরাপত্তা বিশেষজ্ঞ|ফুড ডেলিভারি কর্মী',...foodCats].join('|')),
G('🏭','শিল্প ও কারখানা','মেশিন অপারেটর|কারখানা সুপারভাইজার|ইন্ডাস্ট্রিয়াল ইঞ্জিনিয়ার|ইলেকট্রনিকস টেকনিশিয়ান|রেফ্রিজারেশন টেকনিশিয়ান|টেক্সটাইল ইঞ্জিনিয়ার|গার্মেন্টস কর্মী|কোয়ালিটি কন্ট্রোল অফিসার|মুদ্রণশিল্প কর্মী|প্যাকেজিং কর্মী|লেদ মেশিন অপারেটর'),
G('🎭','শিল্পকলা ও বিনোদন','গায়ক|সংগীতশিল্পী|অভিনেতা|উপস্থাপক|লেখক|সাংবাদিক|সংবাদ পাঠক|চিত্রশিল্পী|নৃত্যশিল্পী|ইভেন্ট ও ডেকোরেটর|ভিডিওগ্রাফার|মঞ্চসজ্জাকারী|অনুষ্ঠান পরিকল্পনাকারী'),
G('⭐','বিশেষায়িত সেবা','ট্রাভেল এজেন্ট|ট্যুর গাইড|লাইব্রেরিয়ান|গবেষক|পরিবেশ বিশেষজ্ঞ|বর্জ্য ব্যবস্থাপনা কর্মী|পানি ও স্যানিটেশন বিশেষজ্ঞ|অগ্নিনিরাপত্তা পরামর্শক|সোলার প্যানেল টেকনিশিয়ান|লিফট মেকানিক|পোষা প্রাণী পরিচর্যাকারী|দাফন ও সৎকার সেবা'),
G('🚨','জরুরি ও দৈনন্দিন','পুলিশ|ফায়ার সার্ভিস|গ্যাস সিলিন্ডার|ইন্টারনেট ও ডিশ লাইন|নলকূপ মিস্ত্রি|তালা-চাবি মিস্ত্রি|দিনমজুর|মুচি|নৌকা|টিকিট সেবা|ইমাম|কাজী|পুরোহিত')];
// অ্যাডমিন ডেস্ক থেকে ক্যাটাগরির পরিবর্তন
try{for(const [op,a,b] of JSON.parse(localStorage.getItem('sb-cats')||'[]')){
  if(op==='add'&&groups[a]){if(!groups[a][2].includes(b))groups[a][2].push(b);cats[b]??=[b]}
  else if(op==='rename'){for(const g of groups)g[2]=g[2].map(c=>c===a?b:c);cats[b]=[b,...(cats[a]||[a])];delete cats[a];if(subs[a]){subs[b]=subs[a];delete subs[a]}}
  else if(op==='hide'){for(const g of groups)g[2]=g[2].filter(c=>c!==a);delete cats[a]}
}}catch(e){console.error(e)}
const grouped=new Set(groups.flatMap(g=>g[2]));
const rest=Object.keys(cats).filter(c=>!grouped.has(c));
groups.push(['📦','অন্যান্য',rest]);
grouped.forEach(c=>cats[c]??=[c]);

export const groupTile=(g,i)=>`<a href="#find/g-${i}">${g[0]} ${esc(g[1])}</a>`;
export const itemTile=c=>`<a href="#find/${encodeURIComponent(c)}">${esc(c)}</a>`;
const opt=(c,sel)=>`<option value="${esc(c)}"${c===sel?' selected':''}>${esc(c)}</option>`;
export const catOptions=sel=>`<option value="">ক্যাটাগরি নির্বাচন করুন</option><option value="__new">✍️ নিজে লিখুন</option>${sel&&!cats[sel]?opt(sel,sel):''}`+groups.map(g=>`<optgroup label="${g[0]} ${esc(g[1])}">${g[2].map(c=>opt(c,sel)).join('')}</optgroup>`).join('');
// লিখলেই মিল থাকা ক্যাটাগরি দেখায়
export function searchBox(select){
  const q=document.createElement('input'),list=document.createElement('div');
  q.type='search';q.placeholder='ক্যাটাগরি লিখে খুঁজুন';q.setAttribute('aria-label','ক্যাটাগরি খুঁজুন');q.autocomplete='off';q.maxLength=60;
  list.style.cssText='max-height:260px;overflow-y:auto';select.hidden=true;select.style.display='none';select.before(q,list);
  q.value=select.value==='__new'?'':select.value;
  const all=[...new Set([...groups.flatMap(g=>g[2]),...Object.keys(cats)])];
  const choose=c=>{if(![...select.options].some(o=>o.value===c))select.add(new Option(c,c));select.value=c;q.value=c;list.replaceChildren();select.dispatchEvent(new Event('change'))};
  const row=(text,c)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.style.cssText='display:block;width:100%;margin:2px 0;text-align:left';b.onclick=()=>choose(c);return b};
  const show=()=>{const t=q.value.trim().normalize(),n=norm(t);
    const rank=c=>{const w=[c,...(cats[c]||[])];if(!n)return 1;if(w.some(x=>norm(x).startsWith(n)))return 3;if(w.some(x=>norm(x).includes(n)))return 2;return t.length>2&&w.some(x=>near(t,x))?1:0};
    const found=all.map(c=>[rank(c),c]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).slice(0,n?30:all.length);
    list.replaceChildren(...found.map(x=>row(x[1],x[1])),...(t&&!all.includes(t)?[row('✍️ "'+t+'" নতুন ক্যাটাগরি হিসেবে নিন',t)]:[]))};
  q.oninput=()=>{select.value='';show()};q.onfocus=()=>{q.select();show()};
  return ()=>select.value||q.value.trim().normalize();
}
export function customInput(select){
  const i=document.createElement('input');
  i.placeholder='আপনার ক্যাটাগরি লিখুন';i.maxLength=60;i.hidden=true;select.after(i);
  select.addEventListener('change',()=>{i.hidden=select.value!=='__new';if(!i.hidden)i.focus()});
  return ()=>select.value==='__new'?i.value.trim().normalize():select.value;
}
