import {esc} from './core.js';
const L={install:'⬇️ ইন্সটল করুন',visit:'🌐 ওয়েবসাইট দেখুন',order:'🛒 অর্ডার করুন',whatsapp:'💬 হোয়াটসঅ্যাপে মেসেজ দিন',call:'📞 কল করুন'};
export const adCard=a=>{
  const wa=n=>{const d=n.replace(/\D/g,'');return 'https://wa.me/'+(d.startsWith('0')?'88'+d:d)};
  const href=!a.link?'':a.cta==='call'?'tel:'+a.link:a.cta==='whatsapp'?wa(a.link):a.link.startsWith('https://')?a.link:'';
  const media=a.video?`<video controls playsinline preload="metadata" src="${esc(a.video)}"></video>`:(a.images||[]).map(u=>`<img alt="" loading="lazy" src="${esc(u)}">`).join('');
  return `<div class="card adc"${a.id?` data-ad="${+a.id}"`:''} data-area="${esc(a.area||'')}"><small>বিজ্ঞাপন, ${esc(a.area||'')}${a.category?' · '+esc(a.category):''}</small><br><b>${esc(a.title)}</b>${a.body?`<p>${esc(a.body)}</p>`:''}${media?`<div class="m">${media}</div>`:''}${href&&L[a.cta]?`<a class="cta" href="${esc(href)}" target="_blank" rel="noopener sponsored">${L[a.cta]}</a>`:''}</div>`};
import('./adslot.js').catch(e=>console.error('Ad slot unavailable:',e));
