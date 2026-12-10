# Kırıntı

Türkiye'de restoran, kafe, fırın, manav, market vb. mekânların kapanış öncesi artan ürünlerini "sürpriz paket" olarak harita üzerinden satan platform (Too Good To Go benzeri). Statik site + PWA, arka uç Supabase. Uygulama yayında (Google Play: `com.kirinti_app.twa`).

## Yerelde çalıştırma
- `python3 -m http.server 8765` → http://localhost:8765 (uygulama: `/app/`)
- JS sözdizimi kontrolü: `node --check app/app.js` ve `node --check script.js`

## Yapı
- `index.html`, `styles.css`, `script.js` — tanıtım sitesi
- `app/` — PWA (app.js, app.css, sw.js, manifest.webmanifest)
- `supabase/` — SQL, edge functions, ödeme/hakediş notları
- `design/`, `assets/` — tasarım kaynakları, logo, fotoğraflar
- `PROJE.md`, `sosyal-medya/`, `PLAY/`, `destek-botu/` — gitignore'da; yerel proje/pazarlama notları. Güncel durum için `sosyal-medya/UEBERGABE.md` oku.

## Kurallar
- `app/` altında bir dosya değişince `app/sw.js` içindeki `CACHE` sürümünü artır (şu an `kirinti-v49`) ve commit mesajına yaz.
- `service_role` ve iyzico gizli anahtarlarını asla koda koyma; uygulamada yalnızca publishable anahtar olur.
- Kullanıcıya dönük metinler Türkçe. Marka renkleri: yeşil `#0B4F4A`, krem `#F8F2E8`, mercan `#F26B4E`, sarı `#EDE36B`; yazı: Barlow Condensed (başlık), DM Sans (gövde).
- Ticari kurallar (komisyon vb.) tek yerde değil: sunucu, panel, açılış sayfası ve SSS birlikte güncellenir (bkz. `git log`).
- Veritabanı değişikliği, hukuki metinler ve yeni sürüm yayını öncesi kullanıcıya sor; geri kalanını sormadan uygula.
- Demo Kadıköy mekânları üretimden önce kaldırılır veya "Örnek" işaretlenir.

@.claude/rules/supabase.md
