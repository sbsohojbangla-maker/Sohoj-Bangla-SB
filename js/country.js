// দেশ ও ভাষার পছন্দ
const CODES='BD IN PK NP LK MY SG ID TH JP KR CN SA AE QA OM KW BH JO IQ IR TR EG LY GB IT FR DE ES PT GR RO PL RU US CA BR MX AU NZ ZA NG KE MV BT MM AF PH VN BN LB MA DZ TN SD NL BE SE NO DK FI IE CH AT MU CY MT AR CO'.split(' ');
const get=k=>{try{return localStorage.getItem(k)}catch{return null}},set=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
export const LANGS={bn:'বাংলা',en:'English',hi:'हिन्दी',ur:'اردو',ar:'العربية',ms:'Bahasa Melayu',id:'Bahasa Indonesia',es:'Español',fr:'Français',other:'অন্যান্য / Other'};
export const getCountry=()=>get('sb-country')||'BD';
export const setCountry=c=>set('sb-country',c);
export const getLang=()=>get('sb-lang')||(getCountry()==='BD'?'bn':(navigator.language||'en').slice(0,2));
export const setLang=l=>set('sb-lang',l);
const name=c=>{try{return new Intl.DisplayNames(['bn'],{type:'region'}).of(c)+' · '+new Intl.DisplayNames(['en'],{type:'region'}).of(c)}catch{return c}};
const make=(label,list,value,change)=>{const s=document.createElement('select');s.setAttribute('aria-label',label);
  for(const [v,t] of list)s.add(new Option(t,v));s.value=value;if(!s.value)s.value=list[0][0];s.onchange=()=>change?.(s.value);return s};
export const countrySelect=(value=getCountry(),change)=>make('দেশ',CODES.map(c=>[c,name(c)]),value,change);
export const langSelect=(value=getLang(),change)=>make('ভাষা',Object.entries(LANGS),value,change);
export const row=(text,select)=>{const l=document.createElement('label');l.style.display='block';l.append(text,select);return l};
