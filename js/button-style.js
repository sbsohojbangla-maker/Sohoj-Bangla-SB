// Sheba Tube বাটন ডিজাইন: বাটনের ইমোজি আইকনকে একই লাইন-আইকনে বদলায়, লেখা ও কাজ একই থাকে।
// নিচের নেভিগেশন (#nav) ও সার্চ বার (#search) এখানে বদলায় না।

const SVG = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

const ICON = {
  '👍': SVG('<path d="M7 10v11H3V10h4z"/><path d="M7 10l4-7a2 2 0 0 1 2 2v3h6.2a2 2 0 0 1 2 2.3l-1.3 8a2 2 0 0 1-2 1.7H7"/>'),
  '💬': SVG('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>'),
  '↗': SVG('<path d="M14 4l6 6-6 6"/><path d="M20 10H10a6 6 0 0 0-6 6v4"/>'),
  '🔖': SVG('<path d="M6 3h12v18l-6-4-6 4z"/>'),
  '🔊': SVG('<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>'),
  '🔇': SVG('<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M22 9l-6 6"/><path d="M16 9l6 6"/>'),
  '🔍': SVG('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M16 16l5 5"/>'),
  '🔎': SVG('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M16 16l5 5"/>'),
  '➕': SVG('<path d="M12 5v14M5 12h14"/>'),
  '🩸': SVG('<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>'),
  '📦': SVG('<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4"/><path d="M12 11v10"/>'),
  '🙏': SVG('<path d="M12 21s-7-4.5-9.5-9A5 5 0 0 1 12 6a5 5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z"/>'),
  '🤝': SVG('<path d="M12 21s-7-4.5-9.5-9A5 5 0 0 1 12 6a5 5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z"/>'),
  '📍': SVG('<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
  '📷': SVG('<path d="M4 7h3l2-3h6l2 3h3v12H4z"/><circle cx="12" cy="13" r="3.5"/>'),
  '🚩': SVG('<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>'),
  '🗑': SVG('<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>'),
  '✏️': SVG('<path d="M4 20h4L19 9l-4-4L4 16z"/>'),
  'ℹ️': SVG('<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><path d="M12 7.5h.01"/>'),
  '📢': SVG('<path d="M3 10v4h4l8 4V6L7 10z"/><path d="M18 9a4 4 0 0 1 0 6"/>'),
  '📤': SVG('<path d="M12 16V4"/><path d="M7 9l5-5 5 5"/><path d="M4 20h16"/>'),
  '✅': SVG('<path d="M5 12l4 4 10-10"/>'),
  '✍️': SVG('<path d="M4 20h4L19 9l-4-4L4 16z"/>'),
  '📊': SVG('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  '▦': SVG('<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>'),
  '←': SVG('<path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/>'),
  '📞': SVG('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>'),
  '🔔': SVG('<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>'),
  '⌂': SVG('<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>'),
};

const EMOJI=new RegExp(Object.keys(ICON).join('|'),'gu');
function paint(b){
  const w=document.createTreeWalker(b,NodeFilter.SHOW_TEXT),nodes=[];
  while(w.nextNode())if(!w.currentNode.parentElement.closest('.sb-ic,svg')&&w.currentNode.nodeValue.search(EMOJI)>-1)nodes.push(w.currentNode);
  nodes.forEach(n=>{const t=document.createElement('template');
    t.innerHTML=n.nodeValue.replace(/[&<>]/g,c=>'&#'+c.charCodeAt(0)+';').replace(EMOJI,e=>`<i class="sb-ic" aria-hidden="true">${ICON[e]}</i>`);
    n.replaceWith(t.content)});
  const x=b.textContent.trim();
  b.classList.toggle('sb-danger',/(বাতিল|মুছুন|ডিলিট|লগআউট|রিপোর্ট)/.test(x));
  b.classList.toggle('sb-soft',/ফলো করছেন|লোকেশন (পাওয়া|যোগ হয়েছে)|সেভ হয়েছে/.test(x));
}
const SEL='button,.acts a';
const scan=n=>{const own=n.closest?.(SEL);if(own&&!own.closest('#nav,#search'))paint(own);
  n.querySelectorAll?.(SEL).forEach(b=>b.closest('#nav,#search')||paint(b))};
scan(document.body);
new MutationObserver(r=>r.forEach(m=>{m.addedNodes.length&&scan(m.target.nodeType===1?m.target:m.target.parentElement)})).observe(document.body,{childList:true,subtree:true});
