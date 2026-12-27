# Core8tech web sitesi

Tek adreste üç bölüm, önem sırasıyla: **Technology**, **Advertising**, **Games & Apps**. İngilizce ve Fince.

- `index.html`, `technology.html`, `games.html`, `advertising.html`, `privacy/castle-conquest.html`
- `src/three/` – 3D sahneler (three.js): `hub.js` giriş, `sections.js` teknoloji ve reklam, `games3d.js` oyunlar
- `src/i18n.js` – Fince metinler (İngilizceler HTML'in içinde)
- `public/app-ads.txt` – AdMob doğrulaması

## Çalıştırma

```bash
npm ci
npx vite          # geliştirme
npx vite build    # dist/ klasörüne derler
```

## Yayın

`main` dalına her gönderimde `.github/workflows/deploy.yml` siteyi derleyip Firebase Hosting'e (proje `core8tech`) yükler.
Gizli bilgi (secret) gerekmez.

Eski Ofisimo adresi `/page/castle-conquest-privacy-policy`, `firebase.json` içinde yeni gizlilik sayfasına yönlendirilir (Play Console bu adresi kullanıyor).

Yükleme anahtarsızdır: `tools/yukle.mjs`, Workload Identity Federation ile alınan kısa ömürlü jetonla çalışır
(Google Cloud projesi `core8tech`, havuz `github`, hesap `github-yukleme@core8tech.iam.gserviceaccount.com`,
yalnızca `fikretbulbul/core8tech-site` deposu kullanabilir; hesabın tek yetkisi Firebase Hosting Admin).
