import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { applyLang, getLang, setLang, t, setOverrides } from './i18n.js';
import { readCache, fetchContent, merge, renderLists, isPreview } from './content/content.js';
import { sound } from './sound.js';
import { ROUTES, pageHref } from './routes.js';
import { headerHTML, footerHTML } from './shell.js';

gsap.registerPlugin(ScrollTrigger);

const I = {
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  on: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
  off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
};
export const icons = I;

// Klasör derinliği (gizlilik sayfası bir alt klasörde)
const root = document.body.dataset.root || '';
const here = document.body.dataset.section;
// Fince karşılığı olan sayfa (home, tech, ads, games)
const page = document.body.dataset.page;

// Aynı sayfanın diğer dildeki adresine git; önizleme bilgisi ve #bölüm korunur
function goLang(lang, replace) {
  try { localStorage.setItem('c8-lang', lang); } catch (e) { /* depolama yok */ }
  const q = new URLSearchParams(location.search);
  q.delete('lang');
  const url = ROUTES[page][lang] + (q.size ? '?' + q : '') + location.hash;
  if (replace) location.replace(url); else location.href = url;
}
// Eski ?lang=fi bağlantıları yeni adrese gitsin
const asked = new URLSearchParams(location.search).get('lang');
if (page && (asked === 'fi' || asked === 'en') && asked !== getLang()) goLang(asked, true);

function header() {
  const el = document.getElementById('top');
  if (!el) return;
  el.className = 'top';
  el.innerHTML = headerHTML({ root, here, lang: getLang() });
  const nav = el.querySelector('#nav'), mb = el.querySelector('#menuBtn');
  mb.onclick = () => { const o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', o); };
  nav.addEventListener('click', e => { if (e.target.closest('a')) nav.classList.remove('open'); });
  const lb = el.querySelector('#langBtn');
  const paintLang = () => lb.querySelectorAll('b').forEach(b => b.classList.toggle('on', b.dataset.l === getLang()));
  lb.onclick = () => {
    const next = getLang() === 'en' ? 'fi' : 'en';
    sound.play('click');
    if (page) return goLang(next);
    setLang(next); paintLang();
    document.querySelectorAll('a[data-page]').forEach(a => { a.setAttribute('href', pageHref(a.dataset.page, next, a.dataset.hash || '')); });
  };
  paintLang();
  const sb = el.querySelector('#sndBtn');
  const paintSnd = () => { sb.innerHTML = sound.enabled ? I.on : I.off; sb.setAttribute('aria-pressed', sound.enabled); };
  sb.onclick = () => { sound.toggle(); paintSnd(); sound.play('open'); };
  paintSnd();
}

function footer() {
  const el = document.getElementById('foot');
  if (!el) return;
  el.innerHTML = footerHTML({ root, lang: getLang() });
}

function reveals() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { document.documentElement.classList.add('rm'); return; }
  // Kahraman yazıları sırayla gelir
  const heroItems = document.querySelectorAll('.hero .rv');
  if (heroItems.length) gsap.to(heroItems, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.12, delay: 0.25 });
  document.querySelectorAll('section.block .rv').forEach(el => {
    gsap.to(el, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  // Kart grupları ardışık gelsin
  document.querySelectorAll('[data-stagger]').forEach(g => {
    const kids = g.children;
    gsap.set(kids, { opacity: 0, y: 30 });
    gsap.to(kids, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: g, start: 'top 85%' } });
  });
  // Sayılar sayarak artsın
  document.querySelectorAll('[data-count]').forEach(el => {
    const end = +el.dataset.count, o = { v: 0 };
    gsap.to(o, { v: end, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%' }, onUpdate: () => { el.textContent = Math.round(o.v); } });
  });
}

function hoverSounds() {
  document.addEventListener('pointerover', e => {
    const el = e.target.closest('.btn, .door, .nav a, .orbit-labels a');
    if (el && !el.contains(e.relatedTarget)) sound.play('hover');
  });
  document.addEventListener('click', e => { if (e.target.closest('.btn, .door')) sound.play('click'); });
}

// Panelde yapılan değişiklikleri uygula (yazılar, listeler, e-posta)
let content = merge(null), revealed = false;
function apply(data) {
  content = merge(data);
  setOverrides(content.texts);
  renderLists(content);
  applyLang();
  if (revealed) {
    // Açılış animasyonundan sonra yeniden çizilen kartlar doğrudan görünsün
    document.querySelectorAll('[data-list] > *, [data-list] .rv').forEach(el => { el.style.opacity = 1; el.style.transform = 'none'; });
  }
  dispatchEvent(new CustomEvent('c8-content', { detail: content }));
}
export const getContent = () => content;

export async function boot() {
  window.__c8 = 1;
  document.documentElement.classList.remove('no-js');
  header();
  footer();
  applyLang();
  if (isPreview) {
    const b = document.createElement('div');
    b.className = 'preview-bar';
    b.textContent = 'Önizleme: bu değişiklikler henüz kaydedilmedi.';
    document.body.append(b);
  }
  const cached = readCache();
  apply(cached);
  const fresh = fetchContent().then(d => d && JSON.stringify(d) !== JSON.stringify(cached) && apply(d)).catch(() => {});
  // İlk ziyarette en fazla 1,2 sn yeni içeriği bekle, sonra açılış animasyonuna geç
  if (!cached) await Promise.race([fresh, new Promise(r => setTimeout(r, 1200))]);
  reveals();
  revealed = true;
  hoverSounds();
  addEventListener('c8-lang', () => apply({ texts: content.texts, lists: content.lists, settings: content.settings }));
}
