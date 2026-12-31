// প্রয়োজন বোঝা: "গাড়ি নষ্ট" হলে মেকানিক, "গাড়ি দরকার" হলে ভাড়া ও ড্রাইভার
const BAD=/নষ্ট|খারাপ|পাংচার|মেরামত|সমস্যা|সার্ভিসিং|ঠিক করা|মারা গে|nosto|noshto|kharap/,NEED=/দরকার|লাগবে|লাগেছে|চাই|ভাড়া|dorkar|lagbe|chai|vara|bhara/;
const FIX=[[/বাইক|মোটরসাইকেল|bike/,['মোটরসাইকেল মেকানিক','বাইক মেকানিক']],[/গাড়ি|গাড়ী|বাস(?!া)|ট্রাক|gari/,['মেকানিক','গাড়ির ইলেকট্রিশিয়ান','গাড়ির এসি মেকানিক']],[/মোবাইল|ফোন|mobile/,['মোবাইল সার্ভিসিং']],[/কম্পিউটার|ল্যাপটপ|computer/,['কম্পিউটার সার্ভিসিং']],[/ফ্রিজ|এসি|fridge/,['এসি ও ফ্রিজ মিস্ত্রি']]];
export function intent(raw){
  const t=String(raw).normalize('NFC').toLowerCase(),has=r=>new RegExp(r.source.normalize('NFC')).test(t);
  if(/মেকানিক|ড্রাইভার/.test(t))return null;
  if(has(BAD))return FIX.find(([r])=>has(r))?.[1]||null;
  return has(/গাড়ি|গাড়ী|gari/)&&has(NEED)?['গাড়ি ভাড়া','ড্রাইভার','ট্রাক ও পিকআপ','রিকশা ও অটো']:null;
}
export const inList=(want,x)=>{const s=[x.category,x.sub,x.title].filter(Boolean).join(' | ').normalize('NFC');return want.some(n=>s.includes(n.normalize('NFC')))};
