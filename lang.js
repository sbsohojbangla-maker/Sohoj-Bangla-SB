// ভাষা: ডিফল্ট ফোনের ভাষা, প্রোফাইল থেকে বদলানো যায় (Google Translate দিয়ে)
(()=>{
  if(window.sbLang)return;window.sbLang=true;
  const langs={auto:'📱 Phone default',bn:'বাংলা',en:'English',hi:'हिन्दी',ur:'اردو',ar:'العربية',es:'Español',fr:'Français',de:'Deutsch',pt:'Português',it:'Italiano',ru:'Русский',tr:'Türkçe',id:'Indonesia',ms:'Melayu',th:'ไทย',vi:'Tiếng Việt',ne:'नेपाली',ta:'தமிழ்','zh-CN':'中文',ja:'日本語',ko:'한국어'};
  // ইউজারের লেখা টাইটেল ও পোস্ট যেমন আছে তেমনই থাকবে, অনুবাদ হবে না
  const keep=()=>{
    let q='.vcard .row b,.watch .info>b,article.card>p,#feed article p';
    if(location.hash==='#account/myposts')q+=',#view .card';
    document.querySelectorAll(q).forEach(e=>{if(!e.classList.contains('notranslate')){e.classList.add('notranslate');e.setAttribute('translate','no')}});
  };
  new MutationObserver(keep).observe(document.body,{childList:true,subtree:true});keep();
  let saved='auto';try{saved=localStorage.getItem('sb-lang')||'auto'}catch{}
  const phone=(navigator.language||'bn').split('-')[0];
  const target=saved==='auto'?(phone==='zh'?'zh-CN':phone):saved;
  const cookie=v=>document.cookie='googtrans='+v+';path=/'+(v?'':';max-age=0');
  if(target==='bn')cookie('');
  else{
    cookie('/bn/'+target);
    const box=document.createElement('div');box.id='gt';box.hidden=true;document.body.append(box);
    const css=document.createElement('style');css.textContent='.skiptranslate iframe,#goog-gt-tt{display:none!important}body{top:0!important}';document.head.append(css);
    window.gtReady=()=>new google.translate.TranslateElement({pageLanguage:'bn',autoDisplay:false},'gt');
    const s=document.createElement('script');s.src='https://translate.google.com/translate_a/element.js?cb=gtReady';document.head.append(s);
  }
  // ইংরেজির বোতাম ও মেনুর লেখা ফোনেই রাখা, তাই সাথে সাথে বদলায়; বাকিটা Google করে
  if(target==='en'){
    const EN={"হোম":"Home","ভিডিও":"Video","আপলোড":"Upload","প্রোফাইল":"Profile","দেওয়া-নেওয়া ও রক্ত":"Share & blood","ক্যাটাগরি":"Categories","খুঁজুন":"Search","সব দেখুন":"See all","কম দেখুন":"See less","সব দেখুন ›":"See all ›","সাম্প্রতিক পোস্ট ও ভিডিও":"Recent posts and videos","নিয়ম ও নীতিমালা":"Rules and policy","👍 লাইক":"👍 Like","💬 কমেন্ট":"💬 Comment","↗ শেয়ার":"↗ Share","শেয়ার":"Share","সাউন্ড":"Sound","ফলো করুন":"Follow","ফলো করছেন":"Following","+ ফলো":"+ Follow","ফলো করছেন ✓":"Following ✓","🔖 সেভ":"🔖 Save","🔖 সেভ হয়েছে":"🔖 Saved","📞 কল":"📞 Call","📍 রাস্তা":"📍 Directions","পরিচিত হতে পারেন":"People you may know","সরান":"Remove","বন্ধ করুন":"Close","পাঠান":"Send","কমেন্ট লিখুন":"Write a comment","রিপোর্ট বা অভিযোগ করুন":"Report or complain","ভুয়া বা প্রতারণা":"Fake or scam","অশ্লীল বা আপত্তিকর":"Obscene or offensive","হয়রানি বা ঘৃণা":"Harassment or hate","সহিংসতা":"Violence","অন্যের কনটেন্ট চুরি":"Stolen content","✍️ অন্য কিছু লিখে জানান":"✍️ Something else","🙈 এই পোস্ট আর দেখতে চাই না":"🙈 Hide this post","🔗 লিংক কপি করুন":"🔗 Copy link","শর্ট ভিডিও":"Short videos","শর্ট":"Shorts","বড় ভিডিও":"Long videos","পোস্ট":"Posts","ব্যবহারকারী":"User","বিজ্ঞাপন":"Ad","স্কিপ করুন ⏭":"Skip ⏭","⬇️ ইন্সটল করুন":"⬇️ Install","🌐 ওয়েবসাইট দেখুন":"🌐 Visit website","🛒 অর্ডার করুন":"🛒 Order now","📢 আপনার ব্যানার দিন:":"📢 Place your banner:","ছবি জমা দিন":"Submit image","জমা দিন":"Submit","আমার প্রোফাইল":"My profile","প্রোফাইল পরিবর্তন":"Edit profile","সেবা প্রোফাইল":"Service profile","সেভ করা":"Saved","চ্যাট (শিগগির আসছে)":"Chat (coming soon)","সেটিংস (শিগগির আসছে)":"Settings (coming soon)","থিম: অটো (ফোনের মতো)":"Theme: Auto","থিম: সাদা":"Theme: Light","থিম: কালো":"Theme: Dark","কী খুঁজছেন?":"What are you looking for?","লোড হচ্ছে…":"Loading…","আবার চেষ্টা করুন":"Try again","বাসা ও নির্মাণ":"Home & construction","ইলেকট্রিশিয়ান":"Electrician","প্লাম্বার":"Plumber","কাঠমিস্ত্রি":"Carpenter","রাজমিস্ত্রি":"Mason","চিকিৎসা ও স্বাস্থ্য":"Health","ডাক্তার":"Doctor","হাসপাতাল":"Hospital","শিক্ষা":"Education","শিক্ষক":"Teacher","গাড়ি ও পরিবহন":"Vehicles & transport","মেকানিক":"Mechanic","ড্রাইভার":"Driver","কৃষি ও প্রাণিসম্পদ":"Agriculture","প্রযুক্তি ও ডিজিটাল":"Tech & digital","আইন, অর্থ ও ব্যবসা":"Law, finance & business","ব্যবসা":"Business","ব্যক্তিগত ও পারিবারিক":"Personal & family","খাবার ও হোটেল":"Food & hotels","রেস্টুরেন্ট":"Restaurant","শিল্প ও কারখানা":"Industry","শিল্পকলা ও বিনোদন":"Arts & entertainment","বিশেষায়িত সেবা":"Special services","জরুরি ও দৈনন্দিন":"Emergency & daily","অন্যান্য":"Others"};
    const attrs=['placeholder','aria-label','title'];
    const text=n=>{const t=n.nodeValue.trim();if(EN[t]&&!n.parentElement?.closest('.vcard .row b,.cap,article.card>p'))n.nodeValue=n.nodeValue.replace(t,EN[t])};
    const el=e=>attrs.forEach(k=>{const v=e.getAttribute(k);if(EN[v])e.setAttribute(k,EN[v])});
    const walk=r=>{if(r.nodeType===3)return text(r);if(r.nodeType!==1)return;el(r);r.querySelectorAll('*').forEach(el);
      const w=document.createTreeWalker(r,4);let n;while(n=w.nextNode())text(n)};
    new MutationObserver(l=>l.forEach(x=>x.type==='characterData'?text(x.target):x.addedNodes.forEach(walk))).observe(document.body,{childList:true,subtree:true,characterData:true});
    walk(document.body);
  }
  const view=document.getElementById('view');if(!view)return;
  // হোম পেজে "সব দেখুন"-এর পাশের ছোট ভাষা বাটন
  const quick=()=>{
    const row=view.querySelector('.head .all')?.parentElement;
    if(!row||row.querySelector('.lang-quick'))return;
    const w=document.createElement('label');w.className='lang-quick notranslate';w.title='ভাষা / Language';
    w.style.cssText='position:relative;display:inline-block;padding:4px 10px;font-size:1.2rem;cursor:pointer;vertical-align:middle';
    w.innerHTML='<span aria-hidden="true">🌐</span><select aria-label="ভাষা / Language" style="position:absolute;inset:0;width:100%;height:100%;margin:0;padding:0;opacity:0;cursor:pointer"></select>';
    fill(w.querySelector('select'));
    row.append(w);
  };
  const fill=sel=>{
    for(const [k,n] of Object.entries(langs))sel.add(new Option(n,k,false,k===saved));
    sel.onchange=()=>{try{localStorage.setItem('sb-lang',sel.value)}catch{}location.reload()};
  };
  const place=()=>{
    quick();
    if(!view.querySelector('.cover')||view.querySelector('.lang'))return;
    const d=document.createElement('div');d.className='card lang notranslate';
    d.innerHTML='<label>🌐 ভাষা / Language <select style="font:inherit;padding:8px;max-width:100%"></select></label>';
    const sel=d.querySelector('select');
    fill(sel);
    const out=view.querySelector(':scope > button');out?out.before(d):view.append(d);
  };
  new MutationObserver(place).observe(view,{childList:true,subtree:true});place();
})();
