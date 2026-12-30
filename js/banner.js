// ব্যানারের ঘরে লেখা। সব মাপ আসল ছবির (1728x576) পিক্সেলে, পুরো স্তরটা ছবির সাথে ছোট-বড় হয়
const box=document.querySelector('header');
const layer=document.createElement('div');layer.id='bt';
// [বাঁ, ওপর, চওড়া, উঁচু, লেখা, ক্লাস]
const spots=[
  [524,134,680,106,'Sheba Tube','title notranslate'],
  [0,492,1728,70,'এক অ্যাপে সব পেয়ে যান, যখন যা প্রয়োজন তা খুঁজে পান','tag'],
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
  const logo='<img src="logo-pin.png?v=1" alt="">';
  if(cls?.includes('title'))s.innerHTML='Sheba'+logo+'Tube';else s.textContent=text;
  if(cls==='tag'){const pill=document.createElement('p');pill.innerHTML=logo;pill.append(s);d.append(pill)}else d.append(s);
  layer.append(d);
}
box.append(layer);
// অনুবাদে লেখা লম্বা হলে ঘরে না ধরা পর্যন্ত ছোট করা
const fit=()=>{for(const d of layer.children){
  const s=d.querySelector('span'),pill=d.querySelector('p');
  let size=Math.floor(d.clientHeight*(pill?.62:.72));
  const big=()=>pill?pill.offsetWidth>1180:s.offsetHeight>d.clientHeight||s.scrollWidth>d.clientWidth;
  s.style.fontSize=size+'px';
  while(size>10&&big())s.style.fontSize=--size+'px';
}};
const scale=()=>{layer.style.transform=`scale(${box.clientWidth/1728})`;fit()};
new ResizeObserver(scale).observe(box);
let wait;new MutationObserver(()=>{clearTimeout(wait);wait=setTimeout(fit,100)}).observe(layer,{childList:true,subtree:true,characterData:true});
document.fonts?.ready.then(fit);
layer.addEventListener('load',fit,true);
