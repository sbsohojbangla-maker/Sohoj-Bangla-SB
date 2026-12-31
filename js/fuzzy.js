// ভুল বানানেও মিল খোঁজা
export const norm=s=>String(s??'').normalize('NFD').toLowerCase()
  .replace(/[\u09a1\u09a2]\u09bc/g,'র').replace(/[\u09bc\u0981\u09cd\u200c\u200d]/g,'')
  .replace(/ী/g,'ি').replace(/ূ/g,'ু').replace(/ঈ/g,'ই').replace(/ঊ/g,'উ').replace(/[শষ]/g,'স').replace(/ণ/g,'ন').replace(/ৎ/g,'ত').replace(/ঙ/g,'ং').normalize('NFC');
// দুই শব্দের পার্থক্য কয় অক্ষরের (পাশাপাশি অক্ষর উল্টে গেলে ১)
function dist(a,b){const d=[[...Array(b.length+1).keys()]];
  for(let i=1;i<=a.length;i++){d[i]=[i];for(let j=1;j<=b.length;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]!==b[j-1]));
    if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}}
  return d[a.length][b.length]}
export function near(word,text){
  const w=norm(word),t=norm(text);if(!w)return false;if(t.includes(w)||latinNear(word,text))return true;
  const max=w.length>=7?2:w.length>=3?1:0;if(!max)return false;
  // শব্দের শেষে বিভক্তি থাকলেও মিলবে
  return t.split(/[\s,.?!।:()\-]+/).some(x=>[-1,0,1].some(k=>x.length>=w.length+k&&dist(w,x.slice(0,w.length+k))<=max)||dist(w,x)<=max);
}
export const score=(words,text)=>words.filter(w=>near(w,text)).length;
// ইংরেজি হরফে লেখা বাংলা (daktar, goru, gari)
const C=Object.fromEntries('ক:k খ:kh গ:g ঘ:gh ঙ:ng চ:c ছ:c জ:j ঝ:jh ঞ:n ট:t ঠ:th ড:d ঢ:dh ণ:n ত:t থ:th দ:d ধ:dh ন:n প:p ফ:f ব:b ভ:bh ম:m য:j র:r ল:l শ:s ষ:s স:s হ:h ৎ:t ং:ng আ:a ই:i ঈ:i উ:u ঊ:u এ:e ঐ:i ও:a ঔ:u অ:a া:a ি:i ী:i ু:u ূ:u ে:e ৈ:i ৌ:u'.split(' ').map(x=>x.split(':')));
export const toLatin=s=>[...String(s).normalize('NFD').replace(/ক\u09cdষ/g,'kkh').replace(/[\u09a1\u09a2]\u09bc/g,'র').replace(/\u09af\u09bc/g,'')].map(c=>C[c]??(/[a-z]/i.test(c)?c:'')).join('');
export const key=s=>{const t=s.toLowerCase().replace(/chh|ch/g,'c').replace(/sh/g,'s').replace(/ph/g,'f').replace(/v/g,'bh').replace(/z/g,'j').replace(/ee/g,'i').replace(/oo/g,'u').replace(/q/g,'k').replace(/y/g,'');
  return t.slice(0,1).replace(/o/,'a')+t.slice(1).replace(/[ao]/g,'')};
// ইংরেজি শব্দ লিখলে বাংলাটিও ধরা
const EN=Object.fromEntries('doctor:ডাক্তার electrician:ইলেকট্রিশিয়ান plumber:প্লাম্বার mechanic:মেকানিক driver:ড্রাইভার teacher:শিক্ষক lawyer:আইনজীবী police:পুলিশ hospital:হাসপাতাল pharmacy:ফার্মেসি ambulance:অ্যাম্বুলেন্স mobile:মোবাইল computer:কম্পিউটার car:গাড়ি house:বাসা rent:ভাড়া cow:গরু rice:চাল food:খাবার job:চাকরি land:জমি blood:রক্ত fridge:ফ্রিজ'.split(' ').map(x=>x.split(':')));
export function latinNear(word,text){
  const w=word.toLowerCase();if(!/^[a-z]{3,}$/.test(w))return false;
  if(EN[w]&&norm(text).includes(norm(EN[w])))return true;
  const k=key(w);if(k.length<2)return false;
  return String(text).split(/[\s,.?!।:()\-]+/).some(x=>{const y=key(toLatin(x));return y===k||(k.length>=3&&y.startsWith(k))||(k.length>=4&&(dist(k,y)<=1||dist(k,y.slice(0,k.length))<=1))});
}
