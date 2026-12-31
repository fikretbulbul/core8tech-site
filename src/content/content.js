// İçerik: varsayılanlar + Firestore'daki değişiklikler (content/texts, content/lists).
// Sayfa önce son görülen içerikle (tarayıcı önbelleği) açılır, yenisi arkadan gelir.
import { getDb } from '../firebase.js';
import { LISTS, SETTINGS, PRIVACY } from './defaults.js';
import { ICONS, ARTS } from './icons.js';
import { t, getLang } from '../i18n.js';
import { pageHref } from '../routes.js';

const CACHE = 'c8-content-v1';
const DRAFT = 'c8-draft';
export const isPreview = new URLSearchParams(location.search).has('onizleme');

// Firestore alan adlarında nokta sorun çıkarmasın diye anahtarlar "|" ile saklanır
export const encodeTexts = o => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k.replace(/\./g, '|'), v]));
export const decodeTexts = o => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k.replace(/\|/g, '.'), v]));

export function readCache() {
  try { return JSON.parse(localStorage.getItem(isPreview ? DRAFT : CACHE)); } catch (e) { return null; }
}

export async function fetchContent() {
  if (isPreview) return readCache();
  const { db, fs } = await getDb();
  const [tx, ls] = await Promise.all([fs.getDoc(fs.doc(db, 'content', 'texts')), fs.getDoc(fs.doc(db, 'content', 'lists'))]);
  const data = {
    texts: tx.exists() ? decodeTexts(tx.data().texts) : {},
    lists: ls.exists() ? ls.data().lists || {} : {},
    settings: ls.exists() ? ls.data().settings || {} : {},
  };
  try { localStorage.setItem(CACHE, JSON.stringify(data)); } catch (e) { /* yer yok */ }
  return data;
}

export function merge(data) {
  return {
    texts: data?.texts || {},
    lists: { ...LISTS, ...(data?.lists || {}) },
    settings: { ...SETTINGS, ...(data?.settings || {}) },
  };
}

/* ---------- yardımcılar ---------- */
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const tx = v => esc(typeof v === 'string' ? v : (v?.[getLang()] || v?.en || ''));
const root = () => document.body.dataset.root || '';
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const href = u => (/^(https?:|mailto:|tel:|#|\/)/.test(u || '') ? u : root() + (u || ''));

// Görseller: "/img/..." gibi adresler, "fs:<kimlik>" (panelden yüklenen) ya da "art:<ad>" (hazır çizim)
const imgCache = new Map();
function imgAttr(ref) {
  if (!ref) return '';
  if (ref.startsWith('fs:')) return `data-fs="${esc(ref.slice(3))}" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="`;
  return `src="${esc(ref.startsWith('/') ? root() + ref.slice(1) : ref)}"`;
}
export async function fillImages(scope = document) {
  const els = [...scope.querySelectorAll('img[data-fs]')];
  if (!els.length) return;
  const { db, fs } = await getDb();
  await Promise.all(els.map(async el => {
    const id = el.dataset.fs;
    if (!imgCache.has(id)) imgCache.set(id, fs.getDoc(fs.doc(db, 'images', id)).then(d => (d.exists() ? d.data().data : '')).catch(() => ''));
    const src = await imgCache.get(id);
    if (src) el.src = src;
  }));
}
function art(ref, name) {
  if (ref?.startsWith('art:')) return ARTS[ref.slice(4)] || '';
  if (ref) return `<img ${imgAttr(ref)} alt="${esc(name)}" loading="lazy">`;
  return '';
}

/* ---------- liste çiziciler ---------- */
const serviceCards = items => items.map(it => `<article class="card"><div class="ico">${ICONS[it.icon] || ICONS.star}</div><h3>${tx(it.title)}</h3>${tx(it.text) ? `<p>${tx(it.text)}</p>` : ''}${(it.bullets || []).filter(b => tx(b)).length ? `<ul>${it.bullets.filter(b => tx(b)).map(b => `<li>${tx(b)}</li>`).join('')}</ul>` : ''}</article>`).join('');
const plainCards = items => items.map(it => `<article class="card"><h3>${tx(it.title)}</h3>${tx(it.text) ? `<p>${tx(it.text)}</p>` : ''}</article>`).join('');

function feature(g, mode) {
  const ticks = (g.ticks || []).filter(x => tx(x));
  const second = mode === 'home'
    ? `<a class="btn ghost" href="${pageHref('games', getLang())}">${esc(t('cc.more'))}</a>`
    : (g.privacyUrl ? `<a class="btn ghost" href="${esc(href(g.privacyUrl))}">${esc(t('cc.privacy'))}</a>` : '');
  return `<div class="feature" id="${esc(g.id || '')}">
    <div class="media">${g.banner ? `<img ${imgAttr(g.banner)} alt="${esc(g.name)}" loading="lazy" width="1200" height="630">` : ''}</div>
    <div class="body">
      ${tx(g.tag) ? `<span class="tag">${tx(g.tag)}</span>` : ''}
      <div class="title-row">${g.icon ? `<img class="icon" ${imgAttr(g.icon)} alt="" width="64" height="64">` : ''}<h2>${esc(g.name)}</h2></div>
      ${tx(g.text) ? `<p>${tx(g.text)}</p>` : ''}
      ${mode !== 'home' && ticks.length ? `<ul class="ticks">${ticks.map(x => `<li>${tx(x)}</li>`).join('')}</ul>` : ''}
      <div class="actions">
        ${g.storeUrl ? `<a class="btn primary" href="${esc(g.storeUrl)}" target="_blank" rel="noopener"><span>${tx(g.storeLabel) || esc(t('cc.play'))}</span>${ARROW}</a>` : ''}
        ${second}
      </div>
    </div>
  </div>`;
}

export const RENDER = {
  techServices: (c) => serviceCards(c.lists.techServices),
  adServices: (c) => serviceCards(c.lists.adServices),
  techWhy: (c) => c.lists.techWhy.map((it, i) => `<article class="card"><span class="meta">${String(i + 1).padStart(2, '0')}</span><h3>${tx(it.title)}</h3>${tx(it.text) ? `<p>${tx(it.text)}</p>` : ''}</article>`).join(''),
  adSteps: (c) => plainCards(c.lists.adSteps),
  gamesHow: (c) => plainCards(c.lists.gamesHow),
  euPartners: (c) => (c.settings.showPartners && c.lists.euPartners.length
    ? `<h3 style="margin-top:12px">${esc(t('eu2.partners'))}</h3><div class="partners">${c.lists.euPartners.map(p => `<span class="${esc(p.highlight || '')}">${esc(p.name)}${tx(p.note) ? ` <small>${tx(p.note)}</small>` : ''}</span>`).join('')}</div>`
    : ''),
  gamesFeatured: (c) => c.lists.gamesFeatured.map(g => feature(g, 'games')).join(''),
  homeFeature: (c) => c.lists.gamesFeatured.filter(g => g.onHome).slice(0, 1).map(g => feature(g, 'home')).join(''),
  gamesSoon: (c) => c.lists.gamesSoon.map(a => `<article class="card app"><div class="art">${art(a.art, a.name)}</div>${tx(a.tag) ? `<span class="tag soon">${tx(a.tag)}</span>` : ''}<h3>${esc(a.name)}</h3>${tx(a.text) ? `<p>${tx(a.text)}</p>` : ''}</article>`).join(''),
  homeStrip: (c) => c.lists.homeStrip.map(s => {
    const n = String(s.number ?? '').trim();
    return `<div><b class="grad"${/^\d+$/.test(n) ? ` data-count="${n}"` : ''}>${esc(n)}</b><span>${tx(s.label)}</span></div>`;
  }).join(''),
  footApps: (c) => c.lists.gamesFeatured.map(g => `<a href="${pageHref('games', getLang())}#${esc(g.id || '')}">${esc(g.name)}</a>${g.privacyUrl ? `<a href="${esc(href(g.privacyUrl))}">${esc(g.name)} – ${esc(t('cc.privacy'))}</a>` : ''}`).join(''),
  socialCol: (c) => { const links = RENDER.socialLinks(c); return links ? `<h4>${esc(t('foot.follow'))}</h4>${links}` : ''; },
  socialLinks: (c) => c.lists.socialLinks.filter(s => s.url).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label || s.url)}</a>`).join(''),
};

export function renderLists(c, scope = document) {
  scope.querySelectorAll('[data-list]').forEach(el => {
    const fn = RENDER[el.dataset.list];
    if (!fn) return;
    el.innerHTML = fn(c);
    if (el.hasAttribute('data-hide-empty')) el.hidden = !el.innerHTML.trim();
  });
  // E-posta adresi
  const mail = c.settings.email || SETTINGS.email;
  scope.querySelectorAll('a[href^="mailto:"]').forEach(a => {
    a.href = a.getAttribute('href').replace(/^mailto:[^?]*/, 'mailto:' + mail);
    if (/@/.test(a.textContent) && !a.children.length) a.textContent = mail;
  });
  scope.querySelectorAll('.mail').forEach(s => { s.textContent = mail; });
  fillImages(scope).catch(() => {});
}

/* ---------- gizlilik sayfaları ---------- */
export function markdown(src) {
  const inline = s => esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, a, u) => `<a href="${u.replace(/"/g, '%22')}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ''}>${a}</a>`);
  const out = [];
  for (const block of String(src || '').replace(/\r/g, '').split(/\n\s*\n/)) {
    const lines = block.split('\n').filter(l => l.trim());
    if (!lines.length) continue;
    if (lines.every(l => /^\s*-\s+/.test(l))) out.push('<ul>' + lines.map(l => `<li>${inline(l.replace(/^\s*-\s+/, ''))}</li>`).join('') + '</ul>');
    else if (/^##\s+/.test(lines[0])) { out.push(`<h2>${inline(lines[0].replace(/^##\s+/, ''))}</h2>`); if (lines.length > 1) out.push(`<p>${lines.slice(1).map(inline).join('<br>')}</p>`); }
    else if (/^#\s+/.test(lines[0])) out.push(`<h1>${inline(lines[0].replace(/^#\s+/, ''))}</h1>`);
    else out.push(`<p>${lines.map(inline).join('<br>')}</p>`);
  }
  return out.join('\n');
}

export async function loadPrivacy(id) {
  let doc = null;
  if (isPreview) { try { doc = JSON.parse(localStorage.getItem(DRAFT))?.privacy?.[id] || null; } catch (e) { /* yok */ } }
  if (!doc && !isPreview) {
    try {
      const { db, fs } = await getDb();
      const d = await fs.getDoc(fs.doc(db, 'privacy', id));
      if (d.exists()) doc = d.data();
    } catch (e) { /* çevrimdışı */ }
  }
  return doc || PRIVACY[id] || null;
}
