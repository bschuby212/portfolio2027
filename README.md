# Portfolio 2027

A test of a new portfolio for Blake Schubert. Static pages built with Vite, no framework.

```
npm install
npm run dev      # http://localhost:5173
npm run build    # writes dist/
```

## Where things are

| Part | File |
| --- | --- |
| Home page, nav, contact and footer | `index.html` |
| Case study text and image lists | `src/content/projects.js` |
| Other projects, live tools and the About page | `src/content/more.js` |
| Page layouts | `scripts/build-work.mjs` (writes `work/`, `live/`, `about.html` and `why-im-looking.html`, don't edit those by hand) |
| All styles except the nav | `src/style.css` |
| Glass nav and music player | `src/nav/`, from `portfoliomusic` |
| Tornado | `src/helix/`, from `fixedtornado`. Settings are in `config.ts` |
| Stacking sections, sideways scroll, image walls, closing wave | `src/modules/`, from the Fable Creative site |

The three case studies on home are the tornado. The `claude/horizontal-case-studies` branch has the same site with a sideways scroll instead.
Each has one link, to the summary at `/work/<id>`. The summary links to `/work/<id>/full`.

## Music

The player asks `/api/playlist` and `/api/spotify` (in `api/`) for the songs in the Spotify playlist and plays 30 second previews.
Those run in `npm run dev` and as functions on Vercel. A host that only serves static files, or a failed request, gets two bundled
stand-in tracks instead. `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` are optional.
The playlist link is at the top of `src/nav/player.js`.

## Tornado sizing

The values in `src/helix/config.ts` were worked out together so no two images touch and none is cut off at any scroll position.
The zoom is then fitted to the free space beside the text, so it holds on any screen. Image sizes: `cardWidth` and `cardMaxHeight`.

## Page transitions

Clicking a project grows its picture into the next page (`src/modules/transition.js`, and the end of `src/style.css`).
It works in Chrome, Edge and Safari 18.2 or newer. Other browsers and reduced motion get a normal page load.

## Live tools

`/live/<id>` shows Blake's own apps in a frame. They are still hosted where they were, on Netlify and Vercel.

## Images

The page grey and the tornado background have to match: `--grey` in `src/style.css` and `background` in `src/helix/config.ts`.
The build stops if a case study page uses an image twice.
