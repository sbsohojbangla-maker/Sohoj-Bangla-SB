// ব্যানারের ঘরে লেখা। সব মাপ আসল ছবির (1728x576) পিক্সেলে, পুরো স্তরটা ছবির সাথে ছোট-বড় হয়
const box=document.querySelector('header');
const layer=document.createElement('div');layer.id='bt';
// [বাঁ, ওপর, চওড়া, উঁচু, লেখা, ক্লাস]
const spots=[
  [360,100,680,132,'Sheba Tube','title notranslate'],
  [232,495,1152,58,'এক অ্যাপে সব পেয়ে যান, যখন যা প্রয়োজন তা খুঁজে পান','tag'],
  [216,188,126,56,'বাসা ভাড়া'],
  [16,258,190,48,'ফ্রিজ ও এসি মেরামত'],
  [453,236,102,38,'গোডাউন'],
  [436,353,108,25,'গাড়ি ভাড়া'],
  [650,274,216,44,'খাবার ডেলিভারি'],
  [965,315,72,42,'ডাক্তার'],
  [1121,343,142,38,'ইঞ্জিনিয়ার']
];
for(const [x,y,w,h,text,cls] of spots){
  const d=document.createElement('div'),s=document.createElement('span');
  d.className=cls||'';if(cls?.includes('notranslate'))d.setAttribute('translate','no');
  d.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
  s.textContent=text;d.append(s);layer.append(d);
  if(cls==='tag')d.insertAdjacentHTML('afterbegin','<svg width="36" height="48" viewBox="0 0 24 32" aria-hidden="true"><path fill="#ff2d2d" stroke="#fff" stroke-width="1.5" d="M12 1C6 1 1.500 5.500 1.500 11.500C1.500 19 12 31 12 31s10.500-12 10.500-19.500C22.500 5.500 18 1 12 1z"/><circle cx="12" cy="11.500" r="4" fill="#fff"/></svg>');
}
box.append(layer);
// অনুবাদে লেখা লম্বা হলে ঘরে না ধরা পর্যন্ত ছোট করা
const fit=()=>{for(const d of layer.children){
  const s=d.querySelector('span'),icon=d.querySelector('svg'),room=d.clientWidth-(icon?50:0);let size=Math.floor(d.clientHeight*.72);
  s.style.fontSize=size+'px';
  while(size>10&&(s.offsetHeight>d.clientHeight||s.offsetWidth>room||s.scrollWidth>s.clientWidth))s.style.fontSize=--size+'px';
}};
const scale=()=>{layer.style.transform=`scale(${box.clientWidth/1728})`;fit()};
new ResizeObserver(scale).observe(box);
let wait;new MutationObserver(()=>{clearTimeout(wait);wait=setTimeout(fit,100)}).observe(layer,{childList:true,subtree:true,characterData:true});
document.fonts?.ready.then(fit);
