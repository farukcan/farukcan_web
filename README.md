# farukcan_web

Static personal website for **Faruk Can**, generated with [Astro](https://astro.build).
All content is pulled from `https://old.farukcan.dev/api.json` at build time, so the site
re-syncs itself on every build. Design language is Apple-style dark theme,
Tailwind, and GSAP + Lenis scroll choreography.

## Commands

```bash
npm install      # install dependencies
npm run dev      # local dev server
npm run build    # static build into dist/ (re-fetches api.json)
npm run preview  # preview the production build
npm run icons3d  # rebuild public/icons3d/*.glb from assets-src/icons3d/*.sculta
```

## How it self-updates

Both `dev` and `build` fetch live data from `https://old.farukcan.dev/api.json`. If the
endpoint is unreachable, the command fails — there is no local snapshot fallback.

```mermaid
flowchart LR
    A[npm run build] --> B[getSiteData]
    B -->|fetch| C[old.farukcan.dev/api.json]
    C -->|ok| E[transform]
    C -->|fail| X[build fails]
    E --> F[Astro renders sections]
    F --> G[dist/ static site]
```

## Data mapping

| Site section | Source in api.json |
| ------------ | ------------------ |
| Hero tagline, About, page title, meta description | Hand-written in [`src/lib/copy.ts`](src/lib/copy.ts) (not Notion); description and About use the live project / game counts |
| Services grid | `databases[9f578cf4-…].list` (Name, Description, Priority) + `nav` Services frontmatter (`hideTitle`, title, desc); icons from row `icon`. A card with a [service page](#service-pages) links to it (**See work →**) |
| Skills cards | `homePage.content` `<details>` blocks; links to old-site pages become hashes (`/games` → `#games`) |
| Tech marquee (3-row endless scroll) | project `Tags` (deduped, shuffled per row) |
| Featured showcase | First 5 `Published` projects (same sort as the grid). If fewer than 3 are Published, falls back to the first 5 overall. Rendered by [`FeaturedProjects.astro`](src/components/FeaturedProjects.astro); card click opens the [project page](#project-pages) |
| Projects grid | `databases[59410d89-…].list` (Name, Status, Tags, Link, Date, cover/icon, description); card `description` is `frontmatter.firstParagraphs` run through `htmlToPlainText` (decode entities, strip tags); Status `Removed` is filtered out; `Published` first, then by `Priority` desc; each filter tab shows 21 cards then **Load More N Projects** for the rest. Card click opens the [project page](#project-pages). Icons: file/emoji via `iconURL`; Notion library icons via row `icon` → `NotionIcon` |
| Socials | anchors in `homePage.content` + `configuration.twitter_username` |
| Head / OG / Twitter meta | `title` and `description` from `copy.ts`; `configuration.title` (name) and `twitter_username` (+ static `/og.png`). Canonical and OG URLs use `site` from [`astro.config.mjs`](astro.config.mjs), not `configuration.site_url` (that is the data source, `old.farukcan.dev`) |

Services rows are sorted by `Priority` ascending (per `[DatabaseSort=Priority]`), with name as a stable tie-break. Row icons use Notion native `icon.name` → [`public/notion-icons/{name}.svg`](public/notion-icons) via [`NotionIcon.astro`](src/components/NotionIcon.astro). Projects use the same path when `iconURL` is empty (`icon.type === "icon"`). API names that differ from local SVG filenames are remapped in [`src/lib/notionIcons.ts`](src/lib/notionIcons.ts) (`ICON_ALIASES`); unknown names fall back to `sparkle`. If data looks stale, check the root `timestamp` on `api.json` — Notion rebuilds lag ~10–15 minutes.

The transform lives in [`src/lib/data.ts`](src/lib/data.ts). Images use the stable
`/assets/...` paths served from `https://old.farukcan.dev` (Notion S3 signed URLs expire and
are intentionally not used).

## Project pages

Every project gets a static page at `/projects/{slug}/`, built by [`src/pages/projects/[slug].astro`](src/pages/projects/%5Bslug%5D.astro); cards link to it. The slug follows the Notion name, so renaming a project changes its URL. Two projects with the same slug, or a name without a Latin letter or digit, fail the build (`assertUniqueSlugs`).

```mermaid
flowchart LR
  N[Notion row via api.json] --> D[data.ts mapProjects]
  C[caseStudies.ts] -->|problem, role, result| D
  D --> P["/projects/{slug}/"]
  P --> W{100+ words in Notion?}
  W -->|yes| I[indexed, in sitemap]
  W -->|no| X[noindex, not in sitemap]
```

- **Indexing:** pages under 100 words are thin content, so they get `noindex` ([`src/lib/projectPage.ts`](src/lib/projectPage.ts)) and the sitemap skips them (`isIndexed` in [`astro.config.mjs`](astro.config.mjs)). A project that grows past the limit in Notion is indexed on the next build.
- **Hand-written copy:** title, description, problem, role and result of selected projects live in [`src/lib/caseStudies.ts`](src/lib/caseStudies.ts), keyed by Notion row id. Without an entry the page shows only the Notion text.

## Service pages

Services with an entry in [`src/lib/servicePages.ts`](src/lib/servicePages.ts) (keyed by Notion row id) get a static page at `/services/{slug}/`, built by [`src/pages/services/[slug].astro`](src/pages/services/%5Bslug%5D.astro). The name comes from Notion; title, description, scope, example work and the shared `PROCESS` steps are hand-written there. The slug is fixed in that file, not taken from the Notion name, so links sent in proposals survive a rename.

```mermaid
flowchart LR
  N[Notion service row] --> D[data.ts mapServices]
  S[servicePages.ts] -->|page by row id| D
  D --> P["/services/{slug}/"]
  P -->|example work by project id| J["/projects/{slug}/"]
  P -->|Book a call| C[cal.com link from Notion home page]
```

- **Book a call** uses the `cal.com` link of the Notion home page (social labelled Contact). Without it the build fails. Both buttons carry `data-contact`, so `?no-contact-info=yes` hides them.
- The build fails when an example project id is missing from Notion (or `Removed`), when a page's Notion service row is gone, or when two pages share a slug (`assertServicePages`).
- `public/_redirects` sends only the exact `/services` path to `/#services`; the pages under it are served normally.

## Motion

Scroll choreography lives in [`src/scripts/motion`](src/scripts/motion) and is
imported from [`src/layouts/Base.astro`](src/layouts/Base.astro). GSAP (core +
ScrollTrigger + SplitText) and Lenis share one `gsap.ticker` loop. If init
throws, the `js` class is removed so every motion target stays visible.

```mermaid
flowchart TD
  Base[Base.astro] --> Entry[motion/index.ts]
  Entry --> Smooth[Lenis plus gsap.ticker]
  Entry --> MM[gsap.matchMedia]
  MM --> Nav[nav]
  MM --> Hero[hero]
  MM --> Text[text-reveal]
  MM --> Sections[sections]
  MM --> Featured[featured]
  MM --> Marquee[marquee]
  MM --> Pointer[pointer]
  Projects[Projects filter / load more] -->|motion:refresh| Entry
```

| matchMedia | What it enables |
| ---------- | --------------- |
| `(min-width: 768px)` | Hero pin, featured horizontal pin, char-level splits |
| `(max-width: 767px)` | Mobile menu, snap-x featured, word-level splits, no pins |
| `(pointer: fine)` | Custom cursor, magnetic buttons, 3D tilt |
| `(prefers-reduced-motion: reduce)` | Lenis and all scroll tweens are skipped |

`motion:refresh` is a `window` event. The projects filter / load-more script
dispatches it after changing `display` so ScrollTrigger recomputes positions.
`motion:scroll-to` is a `CustomEvent` (`detail.id`, `detail.immediate`) from the
projects hash handler; motion scrolls that element with Lenis after a
ScrollTrigger refresh. `motion:ready` fires when motion has booted or was
skipped, so that scroll does not run before pins exist.

| Attribute | Role |
| --------- | ---- |
| `data-reveal` | Fade/rise on enter; reverses on the way back up |
| `data-reveal-group` | Staggered `ScrollTrigger.batch` for child `data-reveal` |
| `data-split="words\|chars\|lines"` | SplitText scrub reveal |
| `data-parallax="<px>"` | Vertical drift while the section crosses the viewport |
| `data-magnetic` | Pull toward the pointer (also `.btn-primary` / `.btn-ghost`) |
| `data-tilt` | 3D tilt + spotlight (`--mx` / `--my`) |
| `data-cursor="Open"` | Custom cursor grows and shows the label |
| `data-marquee` | Endless row; `data-direction`, `data-duration`, `data-phase`. Paused while the rows are off screen |
| `data-featured` | Pinned horizontal showcase (desktop) / scroll-snap (mobile) |

## 3D service icons

Service card icons are [Sculta](https://github.com/wrong-nebula/sculta) models rendered by three.js.

```mermaid
flowchart LR
  A[assets-src/icons3d/*.sculta] -->|npm run icons3d, strict watertight| B[public/icons3d/*.glb]
  C[ServiceCard.astro + resolveIcon3dUrl] -->|data-icon3d slot| D[src/scripts/icons3d]
  B --> D
  D -->|one shared fixed canvas, scissor per slot| E[Animated icons]
```

- One transparent canvas (`z-20`) draws every `[data-icon3d]` slot via viewport/scissor; three.js starts loading in idle time after page load (every visitor downloads it, about 577 KB raw plus 84 KB of glb) and its shaders are compiled then, so this work is usually done before the first scroll. The 2D icon hides only after compile succeeds.
- Animation: idle sway + float, scale/yaw reveal driven by the host card's GSAP opacity (appears and hides with its card), spin + pop on card hover. `prefers-reduced-motion` renders a still pose; no WebGL or a failed model keeps the 2D `NotionIcon` inside the slot.
- Models are Z-up in Sculta and face `-Y` (glb front). Keep them centered; the loader auto-fits scale.
- Add an icon: write `assets-src/icons3d/<notion-icon-name>.sculta`, run `npm run icons3d`, add the name to `ICONS_3D` in `src/lib/icons3d.ts`.

## Hero live portrait

The hero's right column is a 2.5D rig of an anime portrait, split into 21 layers with [See-through](https://github.com/shitagaki-lab/see-through) (LayerDiff3D + Marigold depth) in the separate `anime-faruk` project and copied to `public/portrait/` (`layers.json` + `layers/*.webp`, ~240 KB). Chair, both trouser legs and both arms are separate layers so they can be skinned; `topwear front` (the jacket panel over the desk arm) is drawn above that arm so it slides underneath.

```mermaid
flowchart LR
  A[layers.json + webp layers] --> B[rig.ts: load + buildRig]
  B --> K[skin.ts + skin-gl.ts + mesh.ts: limb meshes on WebGL]
  B --> C[index.ts: rAF loop while on screen, capped at 30 fps]
  P[pointermove] --> F[follow.ts: goal + easing]
  F --> C
  T[timing.ts: intro, blink] --> C
  C --> D[frame.ts: per-layer parallax, head turn, breath, blink]
  O[pose.ts + limbs.ts + ik.ts: chair sway, two-bone IK] --> D
  K --> D
  D --> E[parts.ts: eyes, screens, steam]
```

- Intro (~3 s): dark room, screens power on one by one, the light flickers on, the character stops typing and turns to the viewer.
- Then: blink, breathing, head/gaze follow the pointer, layers shift by Marigold depth, the canvas tilts in CSS 3D, steam rises from the mug. Touch/pen keep the gaze 2.5 s after the last move.
- Limb skeleton: the chair sways gently and the sitting body goes with it, while the feet stay on the floor, the desk hand on the desk and the lap hand on the front thigh; knees and elbows are solved by two-bone IK and the front knee sways now and then. Limb layers are grid meshes skinned on a shared offscreen WebGL canvas (linear blend skinning, ≤4 bones each), then composited into the 2D frame. No WebGL → the portrait fails to start and logs the error.
- `prefers-reduced-motion`: one still frame, intro skipped. The loop only runs while the stage is on screen and redraws at most 30 fps; the steam is blurred on its own small canvas, since a canvas filter costs the whole canvas area (both measured as the main GPU cost on weak devices).
- Measured pixel constants (`SCREENS`, `STEAM`, `HAND` in `src/scripts/portrait/config.ts`; joints, `CHAIR`, `KNEE` in `limbs.ts`) belong to this exact image; re-measure them if the layers change.
- Scroll: `hero.ts` drifts `[data-hero-portrait]` slower than the headline while the hero unpins.

## Analytics (Umami)

Privacy-friendly pageviews + click events via self-hosted [Umami](https://umami.is) at `umami.puhulab.com`. The tracker script is injected in [`src/layouts/Base.astro`](src/layouts/Base.astro).

```mermaid
flowchart LR
    A[Visitor click] --> B[delegated listener on document]
    B -->|closest a or button| C[umami.track]
    C --> D[umami.puhulab.com]
    E[Page load] --> F[Umami script.js]
    F --> D
```

| What | How |
| ---- | --- |
| Pageviews | Automatic (`data-auto-track` default) |
| `<a>` / `<button>` clicks | Global delegated listener → `umami.track(name, data)` |
| Event name | `{tag}: {label}` (max 50 chars; label from aria-label, `data-filter`, id, `h3`, or text) |
| Event data | `tag`, `label`, optional `href` / `id` / `filter` |

JS tracking is used instead of `data-umami-event` so other click handlers (project filters, load more) keep working. Skills Notion HTML links are covered by the same listener. The tracker only runs on `farukcan.dev` / `www` / `old.farukcan.dev` (`data-domains`), so local `astro dev` does not pollute analytics.

## Performance

Build-time optimizations keep the static site on a single origin at runtime:

| Topic | Approach |
| ----- | -------- |
| Motion (GSAP + Lenis) | One deferred module; pins / cursor / tilt disabled on small screens and `prefers-reduced-motion`; only `transform` / `opacity` are animated. Marquee pauses off screen. Headline gradient and ambient glows are static (no per-frame main-thread paint) |
| Project embeds | Notion HTML iframes get `loading="lazy"` |
| Handwriting font (Caveat) | Self-hosted via `@fontsource/caveat` (latin 400 only); no Google Fonts |
| Project covers / icons | Astro `<Image>` + `sharp`; remote URLs from `old.farukcan.dev` and `raw.githubusercontent.com/farukcan` authorized in [`astro.config.mjs`](astro.config.mjs) and optimized into `dist/_astro/` at build |
| Cache | [`public/_headers`](public/_headers) for Cloudflare Pages: hashed `/_astro/*` immutable; HTML short TTL; branding assets 1 week; manifest 1 day (no catch-all `/*`, so rules do not merge) |
| SEO | [`@astrojs/sitemap`](astro.config.mjs) + [`public/robots.txt`](public/robots.txt); `ProfilePage`/`Person` JSON-LD built in [`index.astro`](src/pages/index.astro) (`sameAs` = socials except Contact, `knowsAbout` from `copy.ts`) and printed by [`Base.astro`](src/layouts/Base.astro); project pages print `CreativeWork` and service pages `Service` JSON-LD |

Each deploy still needs `api.json` **and** reachable cover/icon URLs; a missing remote image fails the build.

## Branding assets

Logo and favicons mirror [farukcan.dev](https://farukcan.dev) (sourced from
`farukcan/farukcan.github.io` images). They live in [`public/`](public/):

| File | Use |
| ---- | --- |
| `logo.png` / `android-chrome-512x512.png` | Brand mark (also keep `src/assets/logo.png` in sync for optimized Nav `<Image>`) |
| `og.png` | Open Graph / Twitter share image (1200×630) |
| `favicon.ico`, `favicon-16x16.png`, `favicon-32x32.png` | Browser favicon |
| `apple-touch-icon.png` | iOS home screen |
| `android-chrome-192x192.png` / `android-chrome-512x512.png` | Web app manifest icons |
| `manifest.webmanifest` | Install / Add to Home Screen metadata |
| `robots.txt` | Crawler rules + sitemap URL |
| `notion-icons/*.svg` | Notion page icons (`{name}.svg`); used by `NotionIcon.astro` |

## Cloudflare Pages

Static Astro output (`dist/`) deploys directly to Cloudflare Pages. No adapter required.

1. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Connect to Git**
2. Select this repo and use the build settings below
3. (Optional) Attach a custom domain and point DNS at Cloudflare

| Setting | Value |
| ------- | ----- |
| Framework preset | Astro (or None) |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | `/` (repo root) |
| Node version | `20` (via [`.nvmrc`](.nvmrc) or env `NODE_VERSION=20`) |

[`public/_headers`](public/_headers) is copied into `dist/` and applied by Cloudflare Pages automatically (security headers globally; long-cache for `/_astro/*`; 1h for HTML; 1 week for branding assets).

Each deploy re-fetches `https://old.farukcan.dev/api.json` and optimizes remote project images. If the API or those images are down, the build fails.

### Scheduled redeploy (Saima sync)

Two GitHub Actions run daily so the API refreshes before the site rebuilds:

1. [`.github/workflows/daily-api-deploy.yml`](.github/workflows/daily-api-deploy.yml) at **23:50 UTC** (02:50 Turkey) GETs `API_DEPLOY_HOOK`
2. [`.github/workflows/daily-deploy.yml`](.github/workflows/daily-deploy.yml) at **00:00 UTC** (03:00 Turkey) POSTs to `GH_DEPLOY_HOOK` so Cloudflare Pages rebuilds against the latest `api.json`

You can also run either manually via **Actions → … → Run workflow**.

1. Create the deploy hooks for the API and for Cloudflare Pages
2. GitHub repo → **Settings → Secrets and variables → Actions** → add secrets `API_DEPLOY_HOOK` and `GH_DEPLOY_HOOK` with the hook URLs

```mermaid
flowchart LR
    A[GitHub Actions 23:50 UTC] -->|GET| B[API_DEPLOY_HOOK]
    B --> C[API refresh]
    D[GitHub Actions 00:00 UTC] -->|POST| E[GH_DEPLOY_HOOK]
    E --> F[Cloudflare Pages build]
    F -->|fetch| G[old.farukcan.dev/api.json]
    G --> H[Live site]
```

### Path → hash redirects

Paths of the old site (`/projects`, `/services`, `/automation`, `/games`, …) get a 301 from [`public/_redirects`](public/_redirects), so search engines see a redirect instead of a 404. Other unknown paths are handled by [`src/pages/404.astro`](src/pages/404.astro): `/$x` redirects client-side to `/#$x` (e.g. `/contact` → `/#contact`). Paths that look like files (contain a `.`) fall back to `/`. This avoids a catch-all `_redirects` rule, which on Cloudflare Pages would override real static assets.

### Project filter hashes

On load, on `hashchange`, and on a click on a link to the current hash, [`Projects.astro`](src/components/Projects.astro) reads the fragment. If it matches a project filter chip, that tab is selected and the page jumps to `#project-archive` (the archive heading and filters, past the pinned featured scroller). Matching ignores case and punctuation (`Desktop App` ≡ `#desktop-app`) and accepts one trailing plural `s` when the stem is at least 3 characters (`#games` → `Game`). Page-section hashes (`#hero`, `#services`, `#projects`, `#about`, `#skills`, `#contact`) and any fragment that is already an element id keep normal in-page scrolling and do not change the active tab.

```mermaid
flowchart TD
  H[location.hash] --> N{Page section or element id?}
  N -->|yes| S[Leave the tab alone]
  N -->|no| F{Matches a filter chip?}
  F -->|yes| A[Select tab and jump to the archive]
  F -->|no| I[Keep the current tab]
```

### Hide contact UI

Append `?no-contact-info=yes` to the URL to hide Contact nav/CTA links, the Contact section, and footer social links (replaced with “Contact Info is hidden”). [`Base.astro`](src/layouts/Base.astro) adds the parameter to internal links, so contact UI stays hidden on project pages too. Example: `/?no-contact-info=yes`. The `/games` path redirects to `/?no-contact-info=yes#projects` for the same effect (that hash is the projects section, so it does not select the Game tab; `/#games` does).
