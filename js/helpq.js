// সার্চের লেখা থেকে রক্তের গ্রুপ ও সাহায্য-সংক্রান্ত শব্দ বোঝা
const M={'এবি':'AB','এ':'A','বি':'B','ও':'O'};
export function parseHelp(raw){
  let t=String(raw||'').replace(/\b(rokto|rakto|rakta|roktho)\b/gi,'রক্ত').replace(/\b(shahajjo|sahajjo|sahajyo|shahajyo)\b/gi,'সাহায্য').normalize().replace(/(^|\s)(এবি|এ|বি|ও)\s*(পজিটিভ|নেগেটিভ)/g,(m,a,g,s)=>a+M[g]+s);
  t=t.replace(/(^|[^a-z])(ab|a|b|o)\s*(\+|-|পজিটিভ|নেগেটিভ|positive|negative|\+ve|-ve)(ve)?/i,(m,a,g,s)=>a+' '+g+(/^(\+|পজ|pos)/i.test(s)?'+':'-')+' ');
  const group=(t.match(/(?:^|\s)((?:ab|a|b|o)[+-])(?=\s|$)/i)||[])[1]?.toUpperCase()||'';
  const type=group||/রক্ত|blood/i.test(t)?'blood':/সাহায্য|হারানো|হারিয়ে|পাওয়া গেছে/.test(t.normalize('NFC'))?'help':'';
  return {group,type,text:t};
}
