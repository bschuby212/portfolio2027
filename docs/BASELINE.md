# Baseline of blakeschubert.com

## Pages

- **Home** `/`
- **About** `/about`, **Why I'm looking** `/why-im-looking`
- **Case studies** `/vbss-2026`, `/healthy-mind-map`, `/allcampus`, `/american-first-finance`, `/iridium-outcomes`, `/altrionconnect`, `/blossom`, `/saturday-design-system`
- **Summaries** `/vendor-bridge-summary`, `/healthy-mind-map-summary`
- **Playground** `/buddy`, `/robot-animation`, `/test` (unlisted)
- **Full-window embeds** `/blossom-full`, `/saturday-design-system-full`, `/promentor`, `/digital-bookshelf`, `/retrotv`, `/invoicegenerator`, `/glyph`, `/inspect`, `/uirate`, `/inspo`, `/commands`. These show a tool hosted elsewhere, as on the live site.

## Components

| Component | Used for |
| --- | --- |
| `nav/` | Glass nav and music player (desktop) |
| `mobile-menu`, `copy-email` | "+" menu (Home, About, Work; no Playground) and email pill (phone and tablet) |
| `button`, `next-menu`, `section-index` | Buttons, the Next menu, the black index pill |
| `marquee`, `logo-row` | Moving image rows and client logos |
| `toolkit` | Building My Toolkit, pinned while you scroll |
| `projects`, `faq` | Beyond Product Design row, questions |
| `flip`, `compare`, `testimonials`, `loop-video` | Case study pieces |
| `covers`, `album`, `book`, `game`, `truth-card` | About page |
| `buddy-card`, `depth-scan`, `helix` | Buddy card, its scanning light, the `/test` spiral |
| `view-cursor` | The white "View" pill that follows the pointer |

## Checked against the live site

- **Layout:** all 15 content pages at 1920, 1440, 1280, 1024, 768 and 390 px, full page, overlaid on live. Page heights are the same everywhere. Differing pixels: 1.8% or less per page, mostly image compression along edges. Home was compared one screen at a time (2.6% or less).
- **`/test`:** compared at four scroll positions at 1440, 1024, 768 and 390 px. 0.05% or less.
- **Links:** every visible link matches live, every internal link opens, no broken images, no script errors, no sideways scroll at any of the six widths.
- **Interactions:** nav, menus, index, toolkit, filters, drag, FAQ, sliders, flips, albums, books, games, truth cards, testimonials, videos and Buddy were each operated in a browser. Hover states were compared element by element.

## Known differences

- **Nav:** live embeds it from Netlify in a frame. Here it is real page code, built from the same source repo. The hosted version could not be opened during QA, so compare it by eye.
- **Embeds** on Netlify, Figma Sites, Vercel and Spotify were also blocked during QA. Their addresses are the live ones.
- **Albums:** live swaps in a second Spotify player while a record is out. Here the first player stays.
- **Analytics:** Framer, Google and Hotjar scripts were removed.
- **Reduced motion:** visitors who ask for less motion get still rows and paused videos.
- **Images** are WebP made from the full-size originals: 1024, 1600, 2400 (no suffix) and 3840 px wide where the original is that big, and `srcset` picks one. To fetch an original from Framer, add `?lossless=1` and send `Accept: image/webp`: without that header Framer returns a 256-colour copy with washed-out greens and blues.

## Kept from the live site

- `/digital-bookshelf` has a back button that sits off screen on live, so visitors never see it. It is left out here.

## Added after the baseline (home page only)
- Selected Work: a stack of four projects (All Campus added). Logo, title, description and one button on the left; on the right a row of screens, cropped where the arrows below it end. Swipe, drag, mouse wheel, arrow keys and buttons all move it. `selected-work.*`, logos in `public/img/logos/`
- Case study buttons: one animated button (`go.css`), its colour set per project with `--go`. Home says "View Project"; the Healthy Mind Map and VendorBridge summaries say "Full Case Study". Altrion Connect and All Campus have no full study yet.
- Two 3-row design grids from the Fable Creative site, same designs as its approved walls. Animated ones are silent loops recorded from the live pages in that repo's `explore-showcase` branch. `showcase.*`, `public/video/showcase/`. Five of the cards are small moving UI studies (`motion-*`): spending ring and activity landscape on the first grid; globe, botanical cards and audio editor on the second. Their numbers are sample data. Any row can be dragged with a mouse or a finger. On phones the FAQ sits between the two grids
- Design Playground is its own page, `/playground`: an endless canvas of nine experiments, from the `playground` repo. The old home section is saved on the branch `archive/design-playground`. `playground.*`, `public/img/playground/`
- Building My Toolkit: the scroll wheel shows above 1200px, the basic grid at 1200px and below. Phones (under 810px) do not show it. The live site switches at 1440px. `toolkit.css`
- Layered sections: the hero stays pinned and the page slides over it; the reviews are a full screen that holds still while Selected Work slides over them; sections slide over and off the design grids. CSS only, `src/motion/layers.css`
- Hero: full-width gray instead of a card, one full screen tall
- Removed: "Beyond Product Design" and its carousel. The project pages themselves are still there.

## Quality review
Three full passes over every page, with reports, records and pictures in `qa/`. Start with `qa/reports/12-final-production-readiness.md`. What differs from Framer on purpose is listed in `qa/reports/01-framer-migration-audit.md`. How to run the checks: `qa/README.md`.

The 1:1 version is commit `7079a3b`.
