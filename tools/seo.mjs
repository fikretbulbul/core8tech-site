// Derlemeden sonra çalışır (vite.config.js çağırır):
// - Fince sayfaları kendi adresleriyle üretir (/fi, /fi/teknologia, /fi/mainonta, /fi/pelit)
// - Menü, alt bilgi ve listeleri HTML'in içine yazar (JavaScript çalıştırmayan botlar da görür)
// - canonical, hreflang ve paylaşım etiketlerini, sitemap.xml ve robots.txt dosyalarını ekler
// Yalnızca koddaki varsayılan metinler yazılır; paneldeki değişiklikler sayfa açılınca uygulanır.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';

const FILES = { home: 'index', tech: 'technology', ads: 'advertising', games: 'games' };
const OG_IMAGE = { home: '/img/castle-conquest-banner.webp', games: '/img/castle-conquest-banner.webp' };
const PRIVACY = ['/privacy/castle-conquest'];

export async function seo(dist = 'dist') {
  globalThis.location = { search: '', pathname: '/' };
  globalThis.dispatchEvent = () => true;
  const open = f => new JSDOM(readFileSync(f, 'utf8'));
  globalThis.document = open(join(dist, 'index.html')).window.document;

  const { ROUTES, SITE_URL, pageHref } = await import('../src/routes.js');
  const { setLang, DICT } = await import('../src/i18n.js');
  const { headerHTML, footerHTML } = await import('../src/shell.js');
  const { merge, renderLists } = await import('../src/content/content.js');

  const abs = p => SITE_URL + p;
  const add = (doc, tag, attrs) => {
    const el = doc.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    doc.head.append(el, '\n');
  };

  for (const [page, file] of Object.entries(FILES)) {
    for (const lang of ['en', 'fi']) {
      const dom = open(join(dist, file + '.html')), doc = dom.window.document;
      globalThis.document = doc;
      const missing = [...doc.querySelectorAll('[data-i18n],[data-i18n-content]')]
        .map(e => e.dataset.i18n || e.dataset.i18nContent).filter(k => !(k in DICT.fi));
      if (missing.length) throw new Error(`Fincesi eksik (${file}): ${missing.join(', ')}`);

      doc.body.dataset.root = '/';
      const top = doc.getElementById('top');
      top.className = 'top';
      top.innerHTML = headerHTML({ root: '/', here: page, lang });
      doc.getElementById('foot').innerHTML = footerHTML({ root: '/', lang });
      setLang(lang);
      renderLists(merge(null));

      // Adresler: derlenen ./assets yolları alt klasörde de çalışsın, sayfa bağlantıları dile uysun
      doc.querySelectorAll('[src^="./"],[href^="./"]').forEach(el => {
        for (const a of ['src', 'href']) if (el.getAttribute(a)?.startsWith('./')) el.setAttribute(a, el.getAttribute(a).slice(1));
      });
      doc.querySelectorAll('a[data-page]').forEach(a => a.setAttribute('href', pageHref(a.dataset.page, lang, a.dataset.hash || '')));

      const url = abs(ROUTES[page][lang]);
      doc.querySelectorAll('meta[property^="og:"]').forEach(m => m.remove());
      add(doc, 'link', { rel: 'canonical', href: url });
      add(doc, 'link', { rel: 'alternate', hreflang: 'en', href: abs(ROUTES[page].en) });
      add(doc, 'link', { rel: 'alternate', hreflang: 'fi', href: abs(ROUTES[page].fi) });
      add(doc, 'link', { rel: 'alternate', hreflang: 'x-default', href: abs(ROUTES[page].en) });
      const og = {
        type: 'website', site_name: 'Core8tech', url, title: doc.title,
        description: doc.querySelector('meta[name=description]').content, locale: lang === 'fi' ? 'fi_FI' : 'en_GB',
      };
      if (OG_IMAGE[page]) og.image = abs(OG_IMAGE[page]);
      for (const [k, v] of Object.entries(og)) add(doc, 'meta', { property: 'og:' + k, content: v });

      const out = lang === 'en' ? file + '.html' : page === 'home' ? 'fi/index.html' : ROUTES[page].fi.slice(1) + '.html';
      mkdirSync(join(dist, 'fi'), { recursive: true });
      // İngilizce dosya Fincenin de kaynağı: en son yazılsın diye bekletilir
      (globalThis.__seoOut ||= []).push([join(dist, out), dom.serialize()]);
    }
  }
  for (const [f, html] of globalThis.__seoOut.splice(0)) writeFileSync(f, html);

  for (const p of PRIVACY) {
    const f = join(dist, p + '.html'), dom = open(f);
    add(dom.window.document, 'link', { rel: 'canonical', href: abs(p) });
    writeFileSync(f, dom.serialize());
  }

  const alt = r => ['en', 'fi'].map(l => `    <xhtml:link rel="alternate" hreflang="${l}" href="${abs(r[l])}"/>`).concat(`    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(r.en)}"/>`).join('\n');
  const urls = Object.values(ROUTES).flatMap(r => ['en', 'fi'].map(l => `  <url>\n    <loc>${abs(r[l])}</loc>\n${alt(r)}\n  </url>`))
    .concat(PRIVACY.map(p => `  <url>\n    <loc>${abs(p)}</loc>\n  </url>`));
  writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`);
  writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${abs('/sitemap.xml')}\n`);
  console.log(`seo: ${urls.length} adres, sitemap.xml ve robots.txt yazıldı`);
}
