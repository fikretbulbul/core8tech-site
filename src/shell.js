// Üst menü ve alt bilgi. Hem tarayıcıda hem derlemede (tools/seo.mjs) kullanılır.
import { t } from './i18n.js';
import { pageHref } from './routes.js';

const MENU = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
const brand = (root, lang, label = '') => `<a class="brand" data-page="home" href="${pageHref('home', lang)}"${label}><img src="${root}img/logo.svg" alt=""><b>core<i>8</i>tech</b></a>`;

export function headerHTML({ root, here, lang }) {
  const link = (page, key) => `<a data-page="${page}" href="${pageHref(page, lang)}" data-i18n="${key}"${here === page ? ' aria-current="page"' : ''}>${t(key, lang)}</a>`;
  return `<div class="wrap">
    ${brand(root, lang, ' aria-label="Core8tech"')}
    <nav class="nav" id="nav">
      ${link('tech', 'nav.tech')}
      ${link('ads', 'nav.ads')}
      ${link('games', 'nav.games')}
      <a data-page="home" data-hash="#contact" href="${pageHref('home', lang, '#contact')}" data-i18n="nav.contact">${t('nav.contact', lang)}</a>
    </nav>
    <div class="tools">
      <button class="chip lang" id="langBtn" type="button" aria-label="Language / Kieli"><b data-l="en">EN</b><b data-l="fi">FI</b></button>
      <button class="chip" id="sndBtn" type="button" aria-label="Sound"></button>
      <button class="chip menu-btn" id="menuBtn" type="button" aria-label="Menu" aria-expanded="false">${MENU}</button>
    </div>
  </div>`;
}

export function footerHTML({ root, lang }) {
  const a = (page, key) => `<a data-page="${page}" href="${pageHref(page, lang)}" data-i18n="${key}">${t(key, lang)}</a>`;
  return `<div class="wrap">
    <div class="cols">
      <div>
        ${brand(root, lang)}
        <p style="margin-top:16px;max-width:320px" data-i18n="foot.about">${t('foot.about', lang)}</p>
      </div>
      <div><h4 data-i18n="foot.worlds">${t('foot.worlds', lang)}</h4>${a('tech', 'nav.tech')}${a('ads', 'nav.ads')}${a('games', 'nav.games')}</div>
      <div><h4 data-i18n="foot.apps">${t('foot.apps', lang)}</h4><div data-list="footApps"></div></div>
      <div><h4 data-i18n="foot.contact">${t('foot.contact', lang)}</h4><a href="mailto:info@core8tech.com">info@core8tech.com</a><span style="display:block;padding:4px 0" data-i18n="foot.city">${t('foot.city', lang)}</span></div>
      <div data-list="socialCol" data-hide-empty hidden></div>
    </div>
    <p class="copy">© 2026 Core8tech · <span data-i18n="foot.rights">${t('foot.rights', lang)}</span></p>
  </div>`;
}
