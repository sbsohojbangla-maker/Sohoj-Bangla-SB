// ভাষা: ডিফল্ট ফোনের ভাষা, প্রোফাইল থেকে বদলানো যায় (Google Translate দিয়ে)
(()=>{
  if(window.sbLang)return;window.sbLang=true;
  const langs={auto:'📱 Phone default',bn:'বাংলা',en:'English',hi:'हिन्दी',ur:'اردو',ar:'العربية',es:'Español',fr:'Français',de:'Deutsch',pt:'Português',it:'Italiano',ru:'Русский',tr:'Türkçe',id:'Indonesia',ms:'Melayu',th:'ไทย',vi:'Tiếng Việt',ne:'नेपाली',ta:'தமிழ்','zh-CN':'中文',ja:'日本語',ko:'한국어'};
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
  const view=document.getElementById('view');if(!view)return;
  const place=()=>{
    if(!view.querySelector('.cover')||view.querySelector('.lang'))return;
    const d=document.createElement('div');d.className='card lang notranslate';
    d.innerHTML='<label>🌐 ভাষা / Language <select style="font:inherit;padding:8px;max-width:100%"></select></label>';
    const sel=d.querySelector('select');
    for(const [k,n] of Object.entries(langs))sel.add(new Option(n,k,false,k===saved));
    sel.onchange=()=>{try{localStorage.setItem('sb-lang',sel.value)}catch{}location.reload()};
    const out=view.querySelector(':scope > button');out?out.before(d):view.append(d);
  };
  new MutationObserver(place).observe(view,{childList:true,subtree:true});place();
})();
