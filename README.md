# Where to eat?

Spin the wheel and let it pick a restaurant inside a Singapore mall.

A pencil-sketch, luck-based restaurant picker: 30 picker modes, 87 Singapore
malls, live mall lists via a shared backend (Cloudflare Worker + KV) so the
Google Places API key never lives on anyone's phone.

- Live site: https://ghost-alson.github.io/where-to-eat/
- Backend: Cloudflare Worker (proxy + shared cache, 30-day cache)
- PWA: installable — Add to Home Screen from Safari/Chrome
