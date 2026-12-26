# portfolio2027

A 1:1 copy of [blakeschubert.com](https://blakeschubert.com) as plain, editable code. This branch is the baseline: nothing here has been redesigned.

```
npm install
npm run dev      # local site
npm run build    # type check + production build into dist/
npm run preview  # serve the build
```

The music player reads Spotify through `api/`. Its `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` keys are optional.

## Where things are

| Path | What it holds |
| --- | --- |
| `pages/` | One HTML file per page. The file name is the address: `pages/about.html` is `/about`. |
| `src/components/partials/` | Markup shared by several pages, pulled in with `<!-- include:name -->`. |
| `src/components/` | One small script per interactive piece, plus its CSS. |
| `src/motion/` | Shared motion: spring easing, reveal on scroll, reduced motion check. |
| `src/styles/tokens.css` | Colors and type tokens. |
| `src/styles/base.css` | Rules shared by all pages. `src/styles/pages/<page>.css` holds the rest. |
| `public/` | Original images (as WebP), video, fonts, audio and the resume. |

An element with `data-c="name"` is connected to `src/components/name.js` by `src/main.js`.

Pages, components, QA results and known differences: [docs/BASELINE.md](docs/BASELINE.md).
