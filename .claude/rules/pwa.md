---
paths:
  - "app/**"
---
# PWA (app/)
- `app/sw.js` `CACHE` sürümünü her değişiklikte artır.
- `manifest.webmanifest` içindeki `android_package_name` = `com.kirinti_app.twa` kalmalı.
- Commit öncesi `node --check app/app.js`.
