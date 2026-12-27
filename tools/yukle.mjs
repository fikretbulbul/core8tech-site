// dist/ klasörünü Firebase Hosting'e (site: core8tech) yükler.
// GitHub Actions'ta çalışır; anahtar dosyası yoktur: TOKEN, Workload Identity Federation ile
// alınan kısa ömürlü erişim jetonudur. Yönlendirme ve başlık ayarları firebase.json'dan okunur.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';

const SITE = 'core8tech';
const KOK = 'dist';
const TOKEN = process.env.TOKEN;
if (!TOKEN) throw new Error('TOKEN yok');
if (!existsSync(KOK)) throw new Error('dist/ yok: önce derleyin (npx vite build)');

async function api(yontem, url, govde, tur = 'application/json') {
  const r = await fetch(url, {
    method: yontem,
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': tur },
    body: govde === undefined ? undefined : (tur === 'application/json' ? JSON.stringify(govde) : govde),
  });
  const metin = await r.text();
  if (!r.ok) throw new Error(`${yontem} ${url} -> ${r.status} ${metin.slice(0, 500)}`);
  return metin ? JSON.parse(metin) : {};
}

function dosyalar(dizin) {
  return readdirSync(dizin).flatMap(ad => {
    if (ad.startsWith('.')) return [];
    const yol = join(dizin, ad);
    return statSync(yol).isDirectory() ? dosyalar(yol) : [yol];
  });
}

// firebase.json → Hosting REST ayarı
const fj = JSON.parse(readFileSync('firebase.json', 'utf8')).hosting;
const config = {
  cleanUrls: !!fj.cleanUrls,
  trailingSlashBehavior: fj.trailingSlash === false ? 'REMOVE' : fj.trailingSlash === true ? 'ADD' : 'TRAILING_SLASH_BEHAVIOR_UNSPECIFIED',
  redirects: (fj.redirects || []).map(r => ({ glob: r.source, location: r.destination, statusCode: r.type || 301 })),
  headers: (fj.headers || []).map(h => ({ glob: h.source, headers: Object.fromEntries(h.headers.map(x => [x.key, x.value])) })),
  rewrites: (fj.rewrites || []).map(r => ({ glob: r.source, path: r.destination })),
};

const H = 'https://firebasehosting.googleapis.com/v1beta1';
const surum = await api('POST', `${H}/sites/${SITE}/versions`, { config });
console.log('sürüm:', surum.name);

const icerik = {}, harita = {};
for (const yol of dosyalar(KOK)) {
  const gz = gzipSync(readFileSync(yol), { level: 9 });
  const ozet = createHash('sha256').update(gz).digest('hex');
  harita['/' + relative(KOK, yol).split('\\').join('/')] = ozet;
  icerik[ozet] = gz;
}
const doldur = await api('POST', `${H}/${surum.name}:populateFiles`, { files: harita });
for (const ozet of doldur.uploadRequiredHashes || []) {
  await api('POST', `${doldur.uploadUrl}/${ozet}`, icerik[ozet], 'application/octet-stream');
}
console.log('dosya:', Object.keys(harita).length, 'yüklenen:', (doldur.uploadRequiredHashes || []).length);

await api('PATCH', `${H}/${surum.name}?update_mask=status`, { status: 'FINALIZED' });
const yayin = await api('POST', `${H}/sites/${SITE}/releases?versionName=${encodeURIComponent(surum.name)}`, {});
console.log('yayında:', yayin.name, `https://${SITE}.web.app`);

// Firestore güvenlik kuralları (firestore.rules)
const R = 'https://firebaserules.googleapis.com/v1';
const PROJE = 'core8tech';
const kural = await api('POST', `${R}/projects/${PROJE}/rulesets`, {
  source: { files: [{ name: 'firestore.rules', content: readFileSync('firestore.rules', 'utf8') }] },
});
const ad = `projects/${PROJE}/releases/cloud.firestore`;
try {
  await api('PATCH', `${R}/${ad}`, { release: { name: ad, rulesetName: kural.name } });
} catch (h) {
  if (!String(h.message).includes(' 404 ')) throw h;
  await api('POST', `${R}/projects/${PROJE}/releases`, { name: ad, rulesetName: kural.name });
}
console.log('kurallar yayında:', kural.name);
