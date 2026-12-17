# Kamdhenu Adhesive: content and asset register

## Publishing content

### Mobile van

Drop `mobile-van.webp`, `mobile-van-interior.webp` and `mobile-van-sampling.webp` into `public/images/`, and `mobile-van.glb` into `public/models/`, then rebuild. Files are detected independently. `van-site.webp`, `van-backdrop.webp` and `van-visit.webp` are cropped frames from the supplied Kamdhenu film at 6.95 s and 9.55 s. Use a wide exterior photograph with the vehicle centred, allowing margin around the wheels and roof.

For animated wheels, export the vehicle Y-up with the nose facing −X. Centre each pivot on its axle and name the wheel groups `Wheel_FL`, `Wheel_FR`, `Wheel_RL`, `Wheel_RR`. Rotation uses the measured rolling radius and world travel. Export a closed-to-open `OpenCompartment` clip using the authored hinges. Include the interior display in the model. Without these nodes or the clip the viewer leaves those parts rigid. Review camera framing against the final model in `src/van/Vehicle.tsx`.

Set `SITE_VISIT_ENDPOINT` on the server to the booking service URL and optionally `SITE_VISIT_TOKEN` for a Bearer token. `POST /api/site-visits` validates and sends JSON `{fullName,mobile,city,location,date,time,requirements,timeZone}`. Mobile is E.164, date `YYYY-MM-DD`, time `HH:mm`, zone `Asia/Kolkata`. The service must acknowledge receipt with a 2xx JSON response `{"received":true}`. Unconfigured, timed-out and unacknowledged submissions return an error. No bookings are stored by Next.js.

`src/content.ts` controls catalogue entries, related applications, hero slides, statistics, FAQs, videos and customer stories. Slugs are also used in `/calculator?product=…`. Keep them stable. `src/library.ts` contains editorial copy and research methods; the method descriptions are educational summaries, not reports of completed experiments. Review editorial copy and dates before launch.

| Input | Where to put it |
| --- | --- |
| Technical data sheet | Place the approved PDF in `public/documents/tds/` and set `tds: '/documents/tds/file.pdf'` on the matching product. Until then the action requests a sheet by email. Never substitute the generated packaging guide for a TDS. |
| Approved figures | Set `value` on each statistic, optionally `suffix: '+'`. Nulls do not render. 11 SKUs refers to the published range including variants, not 11 separate product families. |
| Customer stories | Add approved `name`, `role`, `quote` and a `/images/testimonials/...` path to `stories`. The section hides when empty. |
| Lab results | Add `results` with units, sample conditions and attribution, plus an optional `diagram` image path, to each approved study. |
| Films | Replace YouTube IDs and titles with approved brand videos. Current entries are independent educational videos; thumbnails come from YouTube. Only opening the dialog mounts the privacy-enhanced player. |
| Photographs | Replace the corresponding file under `public/images` with an optimised WebP. Check all crops. Record author, rights and source here. Confirm Indian locations and project credits before making location claims. |

## Rebuilding product media

1. Retain original packaging and filenames in `source-assets/models/products/`, or update the mapping in `scripts/prepare.mjs`. The wordmark is extracted from `K90_White`'s original `Front` artwork. Check its crop if the artwork changes.
2. Run `node scripts/prepare.mjs` for downsampled textures and Meshopt geometry in `public/models/web/`. Confirm each model faces the positive Z axis. Use `npx playwright install chromium` if the browser is missing.
3. Run `node scripts/render.mjs`. Chromium renders the same models used by the product viewer to transparent WebP. The script exports original pack panels to PDFs under `public/documents`. Check both sides and the bucket wrap before publishing. Tile Grout uses the original 1 kg still from the calculator source; it has no supplied matching GLB in this project.
4. With the app running, execute `BASE_URL=http://localhost:3000 node scripts/check.mjs`. Captures are written to `.next/inspection/` and are cleared by a new build. Run `npx tsc --noEmit`, `npm run lint` and `npm run build` for release checks.

## Sources and rights

- [KC Prajapati reference](https://github.com/akki-ankiiit/kcprajapati/tree/bc0c13563d2b446c0031bd8ca4e943189e1831b8): the scroll-aware header, gold action palette, framed photography and split-line treatment are adapted from the supplied repository. Its fonts are not used. `public/images/logo.svg` is the supplied primary logo.

- The locally supplied `public/videos/tejas website video.mp4` plays in the video dialog; `onsite.jpg` is its 4.4-second frame. Confirm publishing rights with the brand. The alternate film-header experiment is retained behind `NEXT_PUBLIC_SITE_FILM=true` for preview only. The default uses the architectural carousel.

- **Kamdhenu**: [official product page](https://www.kamdhenulimited.com/product/kamdhenu-adhesive) for company information, SKUs, applications and research. Logo, GLBs, renders and packaging guides are brand assets derived from client-supplied artwork. Support phone and email are transcribed from the K90 rear panel. These are proprietary, for authorised Kamdhenu use only.
- **Kamdhenu photographs**: `https://www.kamdhenulimited.com/front/images/` + filename below. Proprietary brand-site material, no public stock licence identified. Confirm rights for republication or replace with commissioned files. `application1.png` → `marble.webp`, `application2.png` → `cladding.webp`, `application4.png` → `joints.webp`, `rd1.png` → `research/lab.webp`, `rd2.png` → `chemist.webp`, `rd3.png` → `team.webp`, `fb1.png` → `mortar.webp`, `fb2.png` → `trowel.webp`, `fb3.png` → `installer.webp`, `fb4.png` → `test.webp`.
- **Calculator and grout pack**: [client-referenced repository](https://github.com/akki-ankiiit/calculator/tree/387e0a200686ea31a0e284b1ee3e8c9e9ad799c5), upstream `src/lib/calculators` → `src/engine/`, `public/assets/products/grout1kg.webp` → `images/products/grout.webp`. No separate redistribution licence assumed. Rates and supported applications follow `src/data/adhesiveProducts.ts` and `groutProducts.ts`. Kamdhenu X deliberately requires a user-entered rate. Sync the upstream calculator as a unit and recheck estimates on any update.
- **Architectural photography**: locally resized and converted to WebP under the [Unsplash licence](https://unsplash.com/license). Illustrative stock; not documented Kamdhenu installations or confirmed Indian locations.

| Local WebP | Source |
| --- | --- |
| villa | https://images.unsplash.com/photo-1600607688969-a5bfcd646154 |
| living | https://images.unsplash.com/photo-1600607687939-ce8a6c25118c |
| bath | https://images.unsplash.com/photo-1600566752355-35792bedcfea |
| wall | https://images.unsplash.com/photo-1600607687920-4e2a09cf159d |
| stone | https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3 |
| facade | https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde |
| interior | https://images.unsplash.com/photo-1600210492486-724fe5c67fb0 |

- `limestone.webp` and `layers.svg` are procedural and original project graphics. The Three.js cross-section is illustrative and not a specification.
- DM Sans (all text) and Crimson Pro (display headings, italic accent words, loading screen) load through `next/font/local` from the Fontsource packages (SIL OFL). Hairline figures use `@lucasmarkes/hairline/react` (MIT). React Bits [CountUp](https://github.com/DavidHDev/react-bits/blob/main/src/ts-default/TextAnimations/CountUp/CountUp.tsx) is used under `react-bits-license.txt`.
- Video IDs `Way5bMh-eYg`, `3oUVpjDzhKY`, `1mRcSycdtpI`: links and embeds only under YouTube terms, rights retained by their respective publishers.
