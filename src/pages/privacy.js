import { boot } from '../common.js';
import { loadPrivacy, markdown, esc } from '../content/content.js';
import { getLang } from '../i18n.js';

boot();
const main = document.querySelector('main.doc');
const id = document.body.dataset.privacy
  || new URLSearchParams(location.search).get('app')
  || (location.pathname.match(/privacy\/([^/?#.]+)/) || [])[1];

function draw(doc) {
  if (!doc) {
    main.innerHTML = '<h1>Page not found</h1><p><a href="/">core8tech.com</a></p>';
    return;
  }
  const note = getLang() === 'fi' ? '<p class="note">Tämä tietosuojaseloste on saatavilla englanniksi.</p>' : '';
  main.innerHTML = `${note}<h1>${esc(doc.title)}</h1>${markdown(doc.body)}`;
  document.title = `${doc.title} – Core8tech`;
}
let current = null;
loadPrivacy(id).then(doc => { current = doc; draw(doc); });
addEventListener('c8-lang', () => current && draw(current));
