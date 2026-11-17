# Kanto Diyes (Kanto 10) website concept

A cinematic one-page site for **Kanto Diyes / Kanto 10**, the Bacolod chicken inasal and charcoal BBQ restaurant on Flores Rosa St, Garapan, Saipan.

**Live preview:** https://ayaboo0725.github.io/kanto-diyes-preview/

Every push to `main` rebuilds and redeploys the preview through GitHub Actions (`.github/workflows/deploy.yml`, free for public repos). The workflow sets `BASE_PATH=/<repo>/` because Pages serves the site from that sub-path. Locally the site runs at `/`.

## Run it

```bash
npm install
npm run dev        # http://127.0.0.1:5173
npm run build      # production build in dist/
npm run preview    # serve the build at http://127.0.0.1:4173
```

Stack (all free and open source): Vite, React 19, TypeScript, Tailwind CSS 4, three.js (3D hero), GSAP + ScrollTrigger + SplitText (motion), Lenis (smooth scroll). Fonts are self-hosted with Fontsource: Big Shoulders Display, Fraunces and Manrope.

## Where things live

| What | File |
| --- | --- |
| Restaurant facts (address, phones, hours, owner, Google rating, timeline, sources) | `src/data/restaurant.ts` |
| Menu items, categories and signature dishes | `src/data/menu.ts` |
| 3D hero scene (coals, embers, smoke, floating inasal aromatics) | `src/three/EmberScene.ts`, `src/three/textures.ts` |
| Page sections | `src/components/*` |
| Photo pipeline (crops to responsive WebP) | `scripts/process-images.mjs`, run with `node scripts/process-images.mjs` |
| SEO: title, meta, Open Graph, LocalBusiness JSON-LD | `index.html` |

## Needs the owner before launch

1. **Prices.** No prices are published anywhere online, so none are shown. Add `price: '$12.95'` to any item in `src/data/menu.ts` and it appears on the site.
2. **Photos.** These come from the Kanto 10 Facebook page and from diners' photos on Google Maps. Get permission, or swap in the owner's originals: drop them in `source-images/` and re-run the image script.
3. **Saipan Vegas phone.** The Sept 2026 flyer lists (670) 488-2227. The March 2026 Marianas Press article listed (670) 233-2227. Confirm which is current.
4. **Visayan classics.** Kansi, KBL, balbacua, paklay and puto & sikwate were on the 2023 opening lineup. They're marked "Ask today" until the owner confirms the current menu.
5. **Reservations.** The form opens the visitor's email app, addressed to dconlu30@gmail.com, the address the restaurant publishes. No data is stored and there's no backend. Swap this for a booking system later if the owner wants one.
6. **Domain.** Add a `<link rel="canonical">` and absolute `og:image` / JSON-LD URLs once a domain exists.

## Sources (checked 17 Nov 2026)

- Google Maps listing "Kanto Diyes": address, phone, hours, 4.9 rating / 346 reviews, review topics
- Kanto 10 Facebook page: logo, services, email, 3rd-anniversary flyer, batchoy and halo-halo posts
- Marianas Business Journal, 2 Oct 2023 and 8 Apr 2024: opening, dishes, 50-seat expansion, owner Dante Suarez Conlu
- Marianas Press, 16 Mar 2026: Saipan Vegas branch, hours, reservations
