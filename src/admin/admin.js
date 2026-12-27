// Core8tech yönetim paneli: Google ile giriş, sitedeki tüm yazılar (EN + FI), listeler,
// görseller, gizlilik sayfaları, yöneticiler ve geçmiş. Veriler Firestore'da tutulur.
import './admin.css';
import { getApp, getDb } from '../firebase.js';
import { LISTS, SETTINGS, PRIVACY } from '../content/defaults.js';
import { ICONS, ICON_LABELS, ARTS, ART_LABELS } from '../content/icons.js';
import { encodeTexts, decodeTexts } from '../content/content.js';
import { DICT, COMMON_KEYS } from '../i18n.js';

const SUPER = 'fikretblbl@gmail.com';
const app = document.getElementById('app');
const clone = o => JSON.parse(JSON.stringify(o));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const L = (en = '', fi = '') => ({ en, fi });
const rows = v => Math.min(10, Math.max(1, Math.ceil(String(v || '').length / 60) + (String(v || '').match(/\n/g) || []).length));

/* ---------- Sayfalar ve liste tanımları ---------- */
const PAGES = [
  { id: 'general', label: 'Genel', lists: ['socialLinks'], lead: 'Menü, alt bilgi, ortak düğmeler, e-posta adresi ve sosyal medya bağlantıları.' },
  { id: 'home', label: 'Giriş sayfası', html: 'index.html', lists: ['homeStrip'], lead: 'Giriş sayfasındaki oyun kartı, “Oyunlar ve Uygulamalar” bölümünde “Girişte göster” işaretli oyundan gelir.' },
  { id: 'tech', label: 'Teknoloji', html: 'technology.html', lists: ['techServices', 'techWhy', 'euPartners'] },
  { id: 'ads', label: 'Reklam', html: 'advertising.html', lists: ['adServices', 'adSteps'] },
  { id: 'games', label: 'Oyunlar ve Uygulamalar', html: 'games.html', lists: ['gamesFeatured', 'gamesSoon', 'gamesHow'] },
  { id: 'privacy', label: 'Gizlilik sayfaları' },
  { id: 'admins', label: 'Yöneticiler' },
  { id: 'history', label: 'Geçmiş' },
];

const cardFields = [
  { k: 'icon', type: 'icon', label: 'Simge' },
  { k: 'title', type: 'lang', label: 'Başlık' },
  { k: 'text', type: 'lang', label: 'Açıklama', multi: true },
  { k: 'bullets', type: 'langlist', label: 'Maddeler (isteğe bağlı)' },
];
const stepFields = [{ k: 'title', type: 'lang', label: 'Başlık' }, { k: 'text', type: 'lang', label: 'Açıklama', multi: true }];
const byTitle = it => it.title?.en || it.title?.fi;

const SCHEMA = {
  techServices: { title: 'Hizmet kartları', add: 'Yeni hizmet', fields: cardFields, summary: byTitle, blank: () => ({ icon: 'star', title: L(), text: L(), bullets: [] }) },
  techWhy: { title: '“Why Core8tech” kartları', add: 'Yeni kart', fields: stepFields, summary: byTitle, blank: () => ({ title: L(), text: L() }) },
  euPartners: { title: 'AB projesi ortakları', add: 'Yeni ortak', summary: it => it.name, blank: () => ({ name: '', note: L(), highlight: '' }), setting: 'showPartners',
    fields: [
      { k: 'name', type: 'text', label: 'Kurum adı' },
      { k: 'note', type: 'lang', label: 'Kısa not (ör. koordinatör)' },
      { k: 'highlight', type: 'select', label: 'Görünüm', options: [['', 'Normal'], ['coord', 'Yeşil çerçeve (koordinatör)'], ['us', 'Mavi çerçeve (Core8tech)']] },
    ] },
  adServices: { title: 'Reklam hizmetleri', add: 'Yeni hizmet', fields: cardFields, summary: byTitle, blank: () => ({ icon: 'star', title: L(), text: L(), bullets: [] }) },
  adSteps: { title: '“How it works” adımları', add: 'Yeni adım', fields: stepFields, summary: byTitle, blank: () => ({ title: L(), text: L() }) },
  gamesFeatured: { title: 'Yayındaki oyun ve uygulamalar', add: 'Yeni oyun / uygulama', summary: it => it.name,
    hint: 'Büyük kartlar. “Girişte göster” işaretli ilk oyun giriş sayfasında da görünür. Alt bilgideki “Apps” sütunu da bu listeden oluşur.',
    blank: () => ({ id: '', name: '', tag: L(), text: L(), ticks: [], banner: '', icon: '', storeUrl: '', storeLabel: L('Get it on Google Play', 'Lataa Google Playsta'), privacyUrl: '', onHome: false }),
    fields: [
      { k: 'name', type: 'text', label: 'Adı' },
      { k: 'id', type: 'text', label: 'Kısa adres adı (ör. castle-conquest)', help: 'Sayfa içi bağlantı: games.html#kısa-ad' },
      { k: 'tag', type: 'lang', label: 'Etiket (ör. Now on Google Play)' },
      { k: 'text', type: 'lang', label: 'Açıklama', multi: true },
      { k: 'ticks', type: 'langlist', label: 'Öne çıkan özellikler' },
      { k: 'banner', type: 'image', label: 'Büyük görsel (yatay)', maxW: 1600 },
      { k: 'icon', type: 'image', label: 'Simge (kare)', maxW: 512, square: true },
      { k: 'storeUrl', type: 'text', label: 'Mağaza bağlantısı (Google Play, App Store, Steam…)' },
      { k: 'storeLabel', type: 'lang', label: 'Mağaza düğmesinin yazısı' },
      { k: 'privacyUrl', type: 'text', label: 'Gizlilik sayfası (ör. privacy/castle-conquest)' },
      { k: 'onHome', type: 'bool', label: 'Girişte göster' },
    ] },
  gamesSoon: { title: 'Yakında gelecekler', add: 'Yeni kart', summary: it => it.name,
    blank: () => ({ name: '', tag: L('Coming soon', 'Tulossa pian'), text: L(), art: 'art:cc3d' }),
    fields: [
      { k: 'name', type: 'text', label: 'Adı' },
      { k: 'tag', type: 'lang', label: 'Etiket' },
      { k: 'text', type: 'lang', label: 'Açıklama', multi: true },
      { k: 'art', type: 'art', label: 'Görsel', maxW: 900 },
    ] },
  gamesHow: { title: '“How we make games” adımları', add: 'Yeni adım', fields: stepFields, summary: byTitle, blank: () => ({ title: L(), text: L() }) },
  homeStrip: { title: 'Rakamlar şeridi', add: 'Yeni rakam', summary: it => `${it.number} ${it.label?.en || ''}`, blank: () => ({ number: '', label: L() }),
    fields: [{ k: 'number', type: 'text', label: 'Rakam' }, { k: 'label', type: 'lang', label: 'Yazı' }] },
  socialLinks: { title: 'Sosyal medya bağlantıları', add: 'Yeni bağlantı', summary: it => it.label || it.url, blank: () => ({ label: '', url: '' }),
    hint: 'Alt bilgide “Follow us” başlığıyla görünür. Liste boşsa bu bölüm hiç görünmez.',
    fields: [{ k: 'label', type: 'text', label: 'Adı (ör. Instagram)' }, { k: 'url', type: 'text', label: 'Bağlantı (https://…)' }] },
};
const fieldDef = (list, k) => SCHEMA[list].fields.find(f => f.k === k);

const KIND = { TITLE: 'Sekme başlığı', META: 'Arama motoru açıklaması', H1: 'Ana başlık', H2: 'Bölüm başlığı', H3: 'Alt başlık', LI: 'Madde', B: 'Kalın yazı', SMALL: 'Küçük yazı' };
function kindOf(el) {
  if (el.classList.contains('eyebrow')) return 'Üst yazı';
  if (el.closest('a, button') || el.tagName === 'A') return 'Düğme / bağlantı';
  if (el.classList.contains('tag')) return 'Etiket';
  return KIND[el.tagName] || (el.tagName === 'P' ? 'Paragraf' : 'Yazı');
}
function commonKind(k) {
  if (k.startsWith('nav.')) return 'Menü';
  if (k.startsWith('foot.')) return 'Alt bilgi';
  if (k.startsWith('cc.')) return 'Oyun kartı düğmesi';
  if (k === 'eu2.partners') return 'Ortaklar başlığı';
  return 'Ortak yazı';
}

/* ---------- Durum ---------- */
const S = {
  user: null, page: 'general', q: '', open: new Set(),
  def: { en: {}, kind: {}, multi: {} },
  saved: null, draft: null, savedRaw: null, privacyDocs: new Set(), history: null,
};
const defaultsFor = k => ({ en: S.def.en[k] ?? '', fi: DICT.fi[k] ?? '' });

async function harvest() {
  const seen = new Set();
  for (const p of PAGES.filter(x => x.html)) {
    p.keys = [];
    const html = await fetch('/' + p.html, { cache: 'no-cache' }).then(r => r.text());
    const doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('[data-i18n], [data-i18n-content]').forEach(el => {
      const k = el.dataset.i18n || el.dataset.i18nContent;
      if (COMMON_KEYS.includes(k)) { S.def.multi[k] = true; return; }
      if (!(k in S.def.en)) {
        S.def.en[k] = el.dataset.i18n ? (el.tagName === 'TITLE' ? el.textContent : el.innerHTML.trim()) : el.getAttribute('content');
        S.def.kind[k] = el.dataset.i18n ? kindOf(el) : KIND.META;
      }
      if (seen.has(k)) { S.def.multi[k] = true; return; }
      seen.add(k); p.keys.push(k);
    });
  }
  const g = PAGES[0];
  g.keys = [...COMMON_KEYS];
  g.keys.forEach(k => { S.def.en[k] = DICT.en[k]; S.def.kind[k] = commonKind(k); });
}

async function loadAll() {
  const { db, fs } = await getDb();
  // Yetki denetimi: config/admins belgesini yalnızca yöneticiler okuyabilir
  const adm = await fs.getDoc(fs.doc(db, 'config', 'admins'));
  const [tx, ls, pv] = await Promise.all([
    fs.getDoc(fs.doc(db, 'content', 'texts')),
    fs.getDoc(fs.doc(db, 'content', 'lists')),
    fs.getDocs(fs.collection(db, 'privacy')),
  ]);
  const texts = decodeTexts(tx.exists() ? tx.data().texts : {});
  const lists = ls.exists() ? ls.data().lists || {} : {};
  const settings = ls.exists() ? ls.data().settings || {} : {};
  const privacy = clone(PRIVACY);
  S.privacyDocs = new Set();
  pv.forEach(d => { privacy[d.id] = { title: d.data().title || '', body: d.data().body || '' }; S.privacyDocs.add(d.id); });
  S.savedRaw = { texts: encodeTexts(texts), lists, settings };
  S.saved = {
    texts,
    lists: { ...clone(LISTS), ...clone(lists) },
    settings: { ...SETTINGS, ...settings },
    admins: adm.exists() ? adm.data().emails || [] : [],
    privacy,
  };
  S.draft = clone(S.saved);
}

/* ---------- Çizim ---------- */
function shell() {
  app.innerHTML = `
    <header class="top">
      <a class="logo" href="/" target="_blank"><img src="/img/logo.svg" alt=""><span>core<i>8</i>tech</span></a>
      <span class="hint">Yönetim paneli</span>
      <span class="who">${esc(S.user.email)}</span>
      <a class="btn small" href="/" target="_blank">Siteyi aç</a>
      <button class="btn small" data-act="logout">Çıkış</button>
    </header>
    <div class="layout">
      <nav class="side">
        ${PAGES.map(p => `<button data-page="${p.id}" class="${p.id === S.page ? 'on' : ''}">${p.label}</button>`).join('')}
        <select class="sel" data-act="page-select">${PAGES.map(p => `<option value="${p.id}" ${p.id === S.page ? 'selected' : ''}>${p.label}</option>`).join('')}</select>
      </nav>
      <main id="main"></main>
    </div>
    <div class="bar" id="bar">
      <span class="msg">Kaydedilmemiş değişiklikler var</span>
      <button class="btn" data-act="discard">Vazgeç</button>
      <button class="btn" data-act="preview">Önizle</button>
      <button class="btn primary" data-act="save">Kaydet</button>
    </div>`;
  renderPage();
  updateBar();
}

function renderPage() {
  const p = PAGES.find(x => x.id === S.page);
  document.querySelectorAll('.side button').forEach(b => b.classList.toggle('on', b.dataset.page === S.page));
  const main = document.getElementById('main');
  if (p.id === 'privacy') return (main.innerHTML = privacyPage());
  if (p.id === 'admins') return (main.innerHTML = adminsPage());
  if (p.id === 'history') { main.innerHTML = '<h1>Geçmiş</h1><p class="lead">Yükleniyor…</p>'; return loadHistory(); }
  const keys = (p.keys || []).filter(k => !S.q || (k + ' ' + JSON.stringify(S.draft.texts[k] || defaultsFor(k))).toLowerCase().includes(S.q.toLowerCase()));
  main.innerHTML = `
    <h1>${p.label}</h1>
    ${p.lead ? `<p class="lead">${p.lead}</p>` : ''}
    ${p.html ? `<p class="hint">Sayfayı görmek için: <a href="/${p.html.replace('.html', '').replace('index', '')}" target="_blank">sitede aç</a></p>` : ''}
    ${p.id === 'general' ? settingsBlock() : ''}
    ${(p.lists || []).map(listEditor).join('')}
    <h2>Yazılar</h2>
    <p class="hint">Her yazının İngilizcesi solda, Fincesi sağda. Satır atlamak için &lt;br&gt;, renkli yazı için &lt;span class="grad"&gt;…&lt;/span&gt; kullanılabilir.</p>
    <input class="search" type="search" placeholder="Yazılarda ara…" value="${esc(S.q)}" data-act="search">
    <div id="texts">${keys.map(textField).join('') || '<p class="hint">Bu aramada yazı bulunamadı.</p>'}</div>`;
  fillPreviews(main);
}

function settingsBlock() {
  return `<h2>Ayarlar</h2>
    <div class="field"><div class="one"><label>Sitedeki e-posta adresi</label><input type="email" data-setting="email" value="${esc(S.draft.settings.email)}"></div>
    <p class="hint">Bütün “Email us” düğmeleri ve alt bilgi bu adresi kullanır.</p></div>`;
}

function textField(k) {
  const d = defaultsFor(k), o = S.draft.texts[k] || {};
  const en = o.en ?? d.en, fi = o.fi ?? d.fi, changed = !!S.draft.texts[k];
  return `<div class="field ${changed ? 'changed' : ''}" data-key="${esc(k)}">
    <div class="head"><b>${esc(S.def.kind[k] || 'Yazı')}</b><code>${esc(k)}</code>
      ${S.def.multi[k] ? '<span class="badge grey">başka sayfalarda da görünür</span>' : ''}
      ${changed ? '<span class="badge">değişti</span><button class="btn small reset" data-act="reset-text">↺ Varsayılana dön</button>' : ''}</div>
    <div class="pair">
      <div><label>English</label><textarea data-lang="en" rows="${rows(en)}">${esc(en)}</textarea></div>
      <div><label>Suomi</label><textarea data-lang="fi" rows="${rows(fi)}">${esc(fi)}</textarea></div>
    </div></div>`;
}

function listEditor(name) {
  const sc = SCHEMA[name], items = S.draft.lists[name] || [];
  const toggle = sc.setting ? `<label class="check" style="margin:6px 0 10px"><input type="checkbox" data-setting="${sc.setting}" ${S.draft.settings[sc.setting] ? 'checked' : ''}> Sitede göster</label>` : '';
  return `<section data-list="${name}">
    <h2>${sc.title}</h2>${sc.hint ? `<p class="hint">${sc.hint}</p>` : ''}${toggle}
    <div class="list">${items.map((it, i) => itemHTML(name, it, i)).join('')}</div>
    <button class="btn add" data-act="add">+ ${sc.add}</button>
  </section>`;
}

function itemHTML(name, it, i) {
  const sc = SCHEMA[name];
  return `<details class="item" data-i="${i}" ${S.open.has(name + ':' + i) ? 'open' : ''}>
    <summary><span class="n">${i + 1}</span><span class="t">${esc(sc.summary(it) || '(boş)')}</span>
      <span class="tools">
        <button class="btn small" data-act="up" title="Yukarı taşı">↑</button>
        <button class="btn small" data-act="down" title="Aşağı taşı">↓</button>
        <button class="btn small" data-act="dup" title="Kopyasını ekle">Kopyala</button>
        <button class="btn small danger" data-act="del" title="Sil">Sil</button>
      </span></summary>
    <div class="body">${sc.fields.map(f => fieldHTML(f, it[f.k])).join('')}</div>
  </details>`;
}

function fieldHTML(f, v) {
  const head = `<label>${f.label}</label>`;
  if (f.type === 'text') return `<div class="one" data-f="${f.k}">${head}<input type="text" value="${esc(v)}">${f.help ? `<span class="hint">${f.help}</span>` : ''}</div>`;
  if (f.type === 'bool') return `<div class="one" data-f="${f.k}"><label class="check"><input type="checkbox" ${v ? 'checked' : ''}> ${f.label}</label></div>`;
  if (f.type === 'select') return `<div class="one" data-f="${f.k}">${head}<select>${f.options.map(([val, lab]) => `<option value="${val}" ${val === (v || '') ? 'selected' : ''}>${lab}</option>`).join('')}</select></div>`;
  if (f.type === 'lang') {
    const tag = f.multi ? 'textarea' : 'input';
    const box = lang => f.multi ? `<textarea data-lang="${lang}" rows="${rows(v?.[lang])}">${esc(v?.[lang])}</textarea>` : `<input type="text" data-lang="${lang}" value="${esc(v?.[lang])}">`;
    return `<div class="one" data-f="${f.k}" data-tag="${tag}">${head}<div class="pair"><div><label>English</label>${box('en')}</div><div><label>Suomi</label>${box('fi')}</div></div></div>`;
  }
  if (f.type === 'langlist') return `<div class="one" data-f="${f.k}">${head}<div class="sub">${(v || []).map((x, j) => `<div class="row" data-j="${j}"><input type="text" data-lang="en" placeholder="English" value="${esc(x.en)}"><input type="text" data-lang="fi" placeholder="Suomi" value="${esc(x.fi)}"><button class="btn small danger" data-act="sub-del">Sil</button></div>`).join('')}<button class="btn small" data-act="sub-add">+ Madde ekle</button></div></div>`;
  if (f.type === 'icon') return `<div class="one" data-f="${f.k}">${head}<div class="icons">${Object.keys(ICONS).map(n => `<button type="button" class="${n === v ? 'on' : ''}" data-act="icon" data-icon="${n}" title="${ICON_LABELS[n] || n}">${ICONS[n]}</button>`).join('')}</div></div>`;
  if (f.type === 'image' || f.type === 'art') {
    const arts = f.type === 'art' ? `<select data-act="art">${[['', 'Yüklenen görsel'], ...Object.keys(ARTS).map(a => ['art:' + a, 'Hazır çizim: ' + ART_LABELS[a]])].map(([val, lab]) => `<option value="${val}" ${(v || '').startsWith('art:') ? (val === v ? 'selected' : '') : (val === '' ? 'selected' : '')}>${lab}</option>`).join('')}</select>` : '';
    return `<div class="one" data-f="${f.k}" data-maxw="${f.maxW || 1200}">${head}<div class="img">
      <div class="prev ${f.square ? 'sq' : ''}" data-ref="${esc(v)}">${v ? '' : 'Görsel yok'}</div>
      <label class="btn small">Görsel yükle<input type="file" accept="image/*" hidden data-act="upload"></label>
      ${v ? '<button class="btn small danger" data-act="img-del">Kaldır</button>' : ''}${arts}
    </div><span class="hint">Görsel otomatik küçültülür. JPG, PNG ya da WebP olabilir.</span></div>`;
  }
  return '';
}

const imgMem = new Map();
async function fillPreviews(scope) {
  for (const el of scope.querySelectorAll('.prev[data-ref]')) {
    const ref = el.dataset.ref;
    if (!ref) continue;
    if (ref.startsWith('art:')) { el.innerHTML = ARTS[ref.slice(4)] || ''; continue; }
    let src = ref;
    if (ref.startsWith('fs:')) {
      const id = ref.slice(3);
      if (!imgMem.has(id)) {
        const { db, fs } = await getDb();
        imgMem.set(id, fs.getDoc(fs.doc(db, 'images', id)).then(d => (d.exists() ? d.data().data : '')).catch(() => ''));
      }
      src = await imgMem.get(id);
    }
    el.style.backgroundImage = src ? `url("${src}")` : '';
    el.textContent = src ? '' : 'Görsel bulunamadı';
  }
}

/* ---------- Gizlilik, yöneticiler, geçmiş ---------- */
function privacyPage() {
  const ids = Object.keys(S.draft.privacy);
  return `<h1>Gizlilik sayfaları</h1>
    <p class="lead">Mağazaların istediği gizlilik politikaları. Adres: core8tech.com/privacy/<i>kısa-ad</i>. Metin İngilizcedir.</p>
    <p class="hint">Biçim: “## ” ile başlayan satır başlık olur, boş satır yeni paragraf, “- ” ile başlayan satırlar madde olur, [yazı](adres) bağlantı olur.</p>
    ${ids.map(id => {
      const d = S.draft.privacy[id], isDef = !!PRIVACY[id];
      const changed = isDef ? !same(d, PRIVACY[id]) : true;
      return `<div class="field ${changed && isDef ? 'changed' : ''}" data-priv="${esc(id)}">
        <div class="head"><b>/privacy/${esc(id)}</b><a class="btn small" href="/privacy/${esc(id)}" target="_blank">Sayfayı aç</a>
          ${isDef ? (changed ? '<button class="btn small reset" data-act="priv-reset">↺ Varsayılana dön</button>' : '') : '<button class="btn small danger reset" data-act="priv-del">Sil</button>'}</div>
        <div class="one"><label>Başlık</label><input type="text" data-pf="title" value="${esc(d.title)}"></div>
        <div class="one" style="margin-top:8px"><label>Metin</label><textarea data-pf="body" rows="18">${esc(d.body)}</textarea></div>
      </div>`;
    }).join('')}
    <button class="btn add" data-act="priv-add">+ Yeni gizlilik sayfası</button>`;
}

function adminsPage() {
  return `<h1>Yöneticiler</h1>
    <p class="lead">Bu panele Google hesabıyla girebilecek kişiler.</p>
    <div class="chips">
      <span class="chip">${SUPER} <span class="badge grey">ana yönetici</span></span>
      ${S.draft.admins.map((e, i) => `<span class="chip">${esc(e)} <button class="btn small danger" data-act="admin-del" data-i="${i}">Kaldır</button></span>`).join('')}
    </div>
    <h2>Yönetici ekle</h2>
    <div class="field"><div class="one"><label>Google hesabının e-posta adresi</label><input type="email" id="newAdmin" placeholder="ornek@gmail.com"></div>
      <button class="btn" style="margin-top:10px" data-act="admin-add">Ekle</button></div>
    <p class="hint">Eklenen kişi, siz “Kaydet”e bastıktan sonra giriş yapabilir.</p>`;
}

async function loadHistory() {
  const { db, fs } = await getDb();
  const snap = await fs.getDocs(fs.query(fs.collection(db, 'history'), fs.orderBy('at', 'desc'), fs.limit(30)));
  S.history = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  const main = document.getElementById('main');
  if (S.page !== 'history') return;
  main.innerHTML = `<h1>Geçmiş</h1>
    <p class="lead">Her kaydetmeden önceki hâl burada saklanır. Bir sürüme dönmek için “Bu hâle dön”e basın, sonra kontrol edip “Kaydet”e basın.</p>
    ${S.history.length ? `<table class="hist"><tr><th>Ne zaman</th><th>Kim kaydetti</th><th></th></tr>
      ${S.history.map((h, i) => `<tr><td>${h.at?.toDate ? h.at.toDate().toLocaleString('tr-TR') : '—'}</td><td>${esc(h.by)}</td><td><button class="btn small" data-act="restore" data-i="${i}">Bu hâle dön</button></td></tr>`).join('')}</table>`
      : '<p class="hint">Henüz kayıt yok.</p>'}`;
}

/* ---------- Değişiklikler ---------- */
function isDirty() { return !same(S.draft, S.saved); }
function updateBar() { document.getElementById('bar')?.classList.toggle('show', isDirty()); }
function toast(msg, err = false) {
  const t = document.createElement('div');
  t.className = 'toast' + (err ? ' err' : '');
  t.textContent = msg;
  document.body.append(t);
  setTimeout(() => t.remove(), err ? 7000 : 3500);
}

function onInput(e) {
  const el = e.target;
  if (el.dataset.act === 'search') { S.q = el.value; const p = PAGES.find(x => x.id === S.page); const box = document.getElementById('texts'); const keys = (p.keys || []).filter(k => (k + ' ' + JSON.stringify(S.draft.texts[k] || defaultsFor(k))).toLowerCase().includes(S.q.toLowerCase())); box.innerHTML = keys.map(textField).join(''); return; }
  if (el.dataset.setting) { S.draft.settings[el.dataset.setting] = el.type === 'checkbox' ? el.checked : el.value.trim(); return updateBar(); }
  const tf = el.closest('[data-key]');
  if (tf) {
    const k = tf.dataset.key, d = defaultsFor(k);
    const v = { en: tf.querySelector('[data-lang=en]').value, fi: tf.querySelector('[data-lang=fi]').value };
    if (v.en === d.en && v.fi === d.fi) delete S.draft.texts[k]; else S.draft.texts[k] = v;
    tf.classList.toggle('changed', !!S.draft.texts[k]);
    return updateBar();
  }
  const pv = el.closest('[data-priv]');
  if (pv) { S.draft.privacy[pv.dataset.priv][el.dataset.pf] = el.value; return updateBar(); }
  const sec = el.closest('[data-list]');
  if (sec && el.closest('[data-f]') && el.type !== 'file' && el.dataset.act !== 'art') {
    const name = sec.dataset.list, i = +el.closest('.item').dataset.i, k = el.closest('[data-f]').dataset.f;
    const item = S.draft.lists[name][i], f = fieldDef(name, k);
    if (f.type === 'lang') item[k] = { ...(item[k] || {}), [el.dataset.lang]: el.value };
    else if (f.type === 'langlist') { const j = +el.closest('.row').dataset.j; item[k][j] = { ...item[k][j], [el.dataset.lang]: el.value }; }
    else if (f.type === 'bool') item[k] = el.checked;
    else item[k] = el.value;
    el.closest('.item').querySelector('.t').textContent = SCHEMA[name].summary(item) || '(boş)';
    updateBar();
  }
}

async function compress(file, maxW) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, maxW / bmp.width);
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  for (const q of [0.85, 0.75, 0.62, 0.5, 0.38]) {
    const data = c.toDataURL('image/webp', q);
    if (data.length < 900000) return { data, w: c.width, h: c.height };
  }
  throw new Error('Görsel çok büyük, daha küçük bir görsel deneyin.');
}

async function onChange(e) {
  const el = e.target;
  if (el.dataset.act === 'page-select') return go(el.value);
  if (el.dataset.act === 'upload' && el.files[0]) {
    const sec = el.closest('[data-list]'), name = sec.dataset.list, i = +el.closest('.item').dataset.i, fEl = el.closest('[data-f]');
    try {
      toast('Görsel yükleniyor…');
      const { data, w, h } = await compress(el.files[0], +fEl.dataset.maxw);
      const { db, fs } = await getDb();
      const ref = await fs.addDoc(fs.collection(db, 'images'), { data, w, h, name: el.files[0].name, at: fs.serverTimestamp(), by: S.user.email });
      imgMem.set(ref.id, Promise.resolve(data));
      S.draft.lists[name][i][fEl.dataset.f] = 'fs:' + ref.id;
      S.open.add(name + ':' + i);
      renderPage(); updateBar(); toast('Görsel yüklendi. Kalıcı olması için “Kaydet”e basın.');
    } catch (err) { toast(err.message || 'Görsel yüklenemedi', true); }
    return;
  }
  if (el.dataset.act === 'art') {
    const sec = el.closest('[data-list]'), name = sec.dataset.list, i = +el.closest('.item').dataset.i, k = el.closest('[data-f]').dataset.f;
    if (el.value) { S.draft.lists[name][i][k] = el.value; S.open.add(name + ':' + i); renderPage(); updateBar(); }
    return;
  }
  onInput(e);
}

function go(page) {
  S.page = page; S.q = '';
  renderPage();
  scrollTo({ top: 0 });
}

async function onClick(e) {
  const b = e.target.closest('[data-act], [data-page]');
  if (!b) return;
  if (b.dataset.page) return go(b.dataset.page);
  const act = b.dataset.act;
  if (b.closest('summary')) e.preventDefault();
  const sec = b.closest('[data-list]'), name = sec?.dataset.list, itemEl = b.closest('.item'), i = itemEl ? +itemEl.dataset.i : -1;
  const list = name ? S.draft.lists[name] : null;
  const rerender = () => { renderPage(); updateBar(); };
  switch (act) {
    case 'logout': if (!isDirty() || confirm('Kaydedilmemiş değişiklikler silinecek. Çıkılsın mı?')) { const { getAuth, signOut } = await import('firebase/auth'); await signOut(getAuth(await getApp())); } return;
    case 'save': return save();
    case 'discard': if (confirm('Kaydedilmemiş bütün değişiklikler silinsin mi?')) { S.draft = clone(S.saved); rerender(); } return;
    case 'preview': return preview();
    case 'reset-text': delete S.draft.texts[b.closest('[data-key]').dataset.key]; return rerender();
    case 'add': list.push(SCHEMA[name].blank()); S.open.add(name + ':' + (list.length - 1)); return rerender();
    case 'up': if (i > 0) { [list[i - 1], list[i]] = [list[i], list[i - 1]]; } return rerender();
    case 'down': if (i < list.length - 1) { [list[i + 1], list[i]] = [list[i], list[i + 1]]; } return rerender();
    case 'dup': list.splice(i + 1, 0, clone(list[i])); return rerender();
    case 'del': if (confirm('Bu öğe silinsin mi?')) { list.splice(i, 1); } return rerender();
    case 'sub-add': { const k = b.closest('[data-f]').dataset.f; list[i][k] = [...(list[i][k] || []), L()]; S.open.add(name + ':' + i); return rerender(); }
    case 'sub-del': { const k = b.closest('[data-f]').dataset.f, j = +b.closest('.row').dataset.j; list[i][k].splice(j, 1); S.open.add(name + ':' + i); return rerender(); }
    case 'icon': { const k = b.closest('[data-f]').dataset.f; list[i][k] = b.dataset.icon; S.open.add(name + ':' + i); return rerender(); }
    case 'img-del': { const k = b.closest('[data-f]').dataset.f; list[i][k] = ''; S.open.add(name + ':' + i); return rerender(); }
    case 'priv-add': {
      const n = prompt('Uygulamanın adı? (ör. Paws & Tidy)');
      if (!n) return;
      const id = n.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      if (!id || S.draft.privacy[id]) return toast('Bu adla bir sayfa zaten var.', true);
      S.draft.privacy[id] = { title: `${n} Privacy Policy`, body: `Effective date: ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}. Developer: Core8tech.\n\n## Data we collect\n\n- \n\n## Contact\n\nCore8tech — [info@core8tech.com](mailto:info@core8tech.com)` };
      return rerender();
    }
    case 'priv-reset': S.draft.privacy[b.closest('[data-priv]').dataset.priv] = clone(PRIVACY[b.closest('[data-priv]').dataset.priv]); return rerender();
    case 'priv-del': if (confirm('Bu gizlilik sayfası silinsin mi?')) delete S.draft.privacy[b.closest('[data-priv]').dataset.priv]; return rerender();
    case 'admin-add': {
      const v = document.getElementById('newAdmin').value.trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return toast('Geçerli bir e-posta adresi yazın.', true);
      if (v !== SUPER && !S.draft.admins.includes(v)) S.draft.admins.push(v);
      return rerender();
    }
    case 'admin-del': S.draft.admins.splice(+b.dataset.i, 1); return rerender();
    case 'restore': {
      const h = S.history[+b.dataset.i];
      S.draft.texts = decodeTexts(h.texts || {});
      S.draft.lists = { ...clone(LISTS), ...clone(h.lists || {}) };
      S.draft.settings = { ...SETTINGS, ...(h.settings || {}) };
      toast('Eski hâl yüklendi. Kontrol edip “Kaydet”e basın.');
      return updateBar();
    }
  }
}

function preview() {
  const d = { texts: S.draft.texts, lists: S.draft.lists, settings: S.draft.settings, privacy: S.draft.privacy };
  localStorage.setItem('c8-draft', JSON.stringify(d));
  const p = PAGES.find(x => x.id === S.page);
  const path = p.html ? '/' + p.html.replace('index.html', '') : '/';
  open(path + (path.includes('?') ? '&' : '?') + 'onizleme=1', '_blank');
}

async function save() {
  const btn = document.querySelector('[data-act=save]');
  btn.disabled = true; btn.textContent = 'Kaydediliyor…';
  try {
    const { db, fs } = await getDb();
    const stamp = { updatedAt: fs.serverTimestamp(), updatedBy: S.user.email };
    const listsOut = {};
    for (const [k, v] of Object.entries(S.draft.lists)) if (!same(v, LISTS[k])) listsOut[k] = v;
    const out = { texts: encodeTexts(S.draft.texts), lists: listsOut, settings: S.draft.settings };
    const contentChanged = !same(S.draft.texts, S.saved.texts) || !same(S.draft.lists, S.saved.lists) || !same(S.draft.settings, S.saved.settings);
    if (contentChanged) {
      await fs.addDoc(fs.collection(db, 'history'), { at: fs.serverTimestamp(), by: S.user.email, ...S.savedRaw });
      await fs.setDoc(fs.doc(db, 'content', 'texts'), { texts: out.texts, ...stamp });
      await fs.setDoc(fs.doc(db, 'content', 'lists'), { lists: out.lists, settings: out.settings, ...stamp });
      S.savedRaw = out;
    }
    // Gizlilik sayfaları
    for (const id of new Set([...Object.keys(S.draft.privacy), ...Object.keys(S.saved.privacy)])) {
      const d = S.draft.privacy[id], old = S.saved.privacy[id];
      if (same(d, old)) continue;
      if (!d || (PRIVACY[id] && same(d, PRIVACY[id]))) { if (S.privacyDocs.has(id)) { await fs.deleteDoc(fs.doc(db, 'privacy', id)); S.privacyDocs.delete(id); } }
      else { await fs.setDoc(fs.doc(db, 'privacy', id), { title: d.title, body: d.body, ...stamp }); S.privacyDocs.add(id); }
    }
    if (!same(S.draft.admins, S.saved.admins)) await fs.setDoc(fs.doc(db, 'config', 'admins'), { emails: S.draft.admins, ...stamp });
    S.saved = clone(S.draft);
    S.history = null;
    toast('Kaydedildi. Siteyi yenileyince değişiklikleri görürsünüz.');
  } catch (err) {
    console.error(err);
    toast('Kaydedilemedi: ' + (err.code === 'permission-denied' ? 'bu hesabın yetkisi yok.' : err.message), true);
  } finally {
    btn.disabled = false; btn.textContent = 'Kaydet';
    if (S.page !== 'history') renderPage();
    updateBar();
  }
}

/* ---------- Giriş ---------- */
function loginScreen(msg = '') {
  app.innerHTML = `<div class="login"><div class="box">
    <a class="logo" href="/"><img src="/img/logo.svg" alt=""><span>core<i>8</i>tech</span></a>
    <h1>Yönetim paneli</h1>
    <p>${msg || 'Devam etmek için Google hesabınızla giriş yapın.'}</p>
    <button class="btn primary big" data-act="login">Google ile giriş yap</button>
  </div></div>`;
}

function listeners() {
  document.addEventListener('input', e => S.user && onInput(e));
  document.addEventListener('change', e => S.user && onChange(e));
  document.addEventListener('click', e => S.user && onClick(e));
  document.addEventListener('toggle', e => {
    const d = e.target;
    if (!d.matches?.('details.item')) return;
    const key = d.closest('[data-list]').dataset.list + ':' + d.dataset.i;
    if (d.open) S.open.add(key); else S.open.delete(key);
  }, true);
  addEventListener('beforeunload', e => { if (S.draft && isDirty()) { e.preventDefault(); e.returnValue = ''; } });
}

async function start() {
  listeners();
  // Yalnızca bu bilgisayarda deneme: giriş yapmadan arayüzü göster (kaydetme çalışmaz)
  if (location.hostname === 'localhost' && new URLSearchParams(location.search).has('demo')) {
    S.user = { email: 'deneme@localhost' };
    await harvest();
    S.saved = { texts: {}, lists: clone(LISTS), settings: { ...SETTINGS }, admins: [], privacy: clone(PRIVACY) };
    S.savedRaw = { texts: {}, lists: {}, settings: {} };
    S.draft = clone(S.saved);
    return shell();
  }
  const [{ getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, onAuthStateChanged, signOut }, fb] = await Promise.all([import('firebase/auth'), getApp()]);
  const auth = getAuth(fb);
  auth.languageCode = 'tr';
  app.addEventListener('click', async e => {
    if (e.target.closest('[data-act=login]')) {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      try { await signInWithPopup(auth, provider); }
      catch (err) { if (err.code === 'auth/popup-blocked') signInWithRedirect(auth, provider); else if (err.code !== 'auth/popup-closed-by-user') loginScreen('Giriş yapılamadı: ' + esc(err.message)); }
    } else if (e.target.closest('[data-act=deny-out]')) await signOut(auth);
  });
  onAuthStateChanged(auth, async user => {
    if (!user) { S.user = null; return loginScreen(); }
    S.user = user;
    app.innerHTML = '<p class="boot">Yükleniyor…</p>';
    try {
      if (!S.def.en['home.title']) await harvest();
      await loadAll();
      shell();
    } catch (err) {
      console.error(err);
      if (err.code === 'permission-denied') {
        app.innerHTML = `<div class="login"><div class="box"><h1>Yetki yok</h1><p>${esc(user.email)} hesabı bu panele giremez. Ana yöneticiden sizi eklemesini isteyin.</p><button class="btn big" data-act="deny-out">Başka hesapla giriş yap</button></div></div>`;
      } else {
        app.innerHTML = `<div class="login"><div class="box"><h1>Bir sorun oldu</h1><p>${esc(err.message)}</p><button class="btn big" onclick="location.reload()">Yeniden dene</button></div></div>`;
      }
    }
  });
}
start();
