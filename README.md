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

## Arama motorları (SEO)

- Her dilin kendi adresi var (`src/routes.js`): `/technology` ve `/fi/teknologia` gibi. EN/FI düğmesi öbür adrese gider.
- Derlemenin sonunda `tools/seo.mjs` çalışır: Fince sayfaları üretir, metinleri ve listeleri HTML'e yazar,
  canonical/hreflang/paylaşım etiketlerini, `sitemap.xml` ve `robots.txt` dosyalarını ekler.
- HTML'e koddaki varsayılan metinler yazılır; paneldeki değişiklikler sayfa açılınca JavaScript ile uygulanır.
- HTML'e yeni bir `data-i18n` metni eklenirse Fincesi `src/i18n.js` içinde olmalı; yoksa derleme durur.

## Yayın

`main` dalına her gönderimde `.github/workflows/deploy.yml` siteyi derleyip Firebase Hosting'e (proje `core8tech`) yükler.
Gizli bilgi (secret) gerekmez.

Eski Ofisimo adresi `/page/castle-conquest-privacy-policy`, `firebase.json` içinde yeni gizlilik sayfasına yönlendirilir (Play Console bu adresi kullanıyor).

Yükleme anahtarsızdır: `tools/yukle.mjs`, Workload Identity Federation ile alınan kısa ömürlü jetonla çalışır
(Google Cloud projesi `core8tech`, havuz `github`, hesap `github-yukleme@core8tech.iam.gserviceaccount.com`,
yalnızca `fikretbulbul/core8tech-site` deposu kullanabilir; hesabın tek yetkisi Firebase Hosting Admin).

## Yönetim paneli

`core8tech.com/admin` (şimdilik `core8tech.web.app/admin`): Google hesabıyla girilir. Ana yönetici `fikretblbl@gmail.com`;
diğer yöneticiler panelin "Yöneticiler" bölümünden eklenir (Firestore `config/admins`).

- Bütün yazılar (EN + FI), listeler (hizmet kartları, oyunlar, ortaklar, rakamlar, sosyal medya), görseller,
  e-posta adresi ve gizlilik sayfaları panelden değişir. Kaydedilince site hemen güncellenir, yeniden yayın gerekmez.
- Veriler Firestore'da (europe-north1): `content/texts`, `content/lists`, `images/*`, `privacy/*`, `history/*`.
  Varsayılanlar kodda: `src/content/defaults.js` ve sayfaların HTML'i. Panelde değiştirilmeyen her şey varsayılandan gelir.
- Güvenlik: `firestore.rules` (herkes okur, yalnızca yöneticiler yazar). Kurallar her yayında `tools/yukle.mjs` ile yüklenir.
- "Önizle" düğmesi kaydetmeden önce değişiklikleri `?onizleme=1` ile gösterir. "Geçmiş" her kaydetmeden önceki hâli saklar.
- Yerel deneme: `npx vite build && npx vite preview`, sonra `http://localhost:4173/admin.html?demo=1` (giriş yapmadan arayüz, kaydetme çalışmaz).
- Tasarım, 3D sahneler ve yeni sayfa türleri hâlâ koddan değişir.
