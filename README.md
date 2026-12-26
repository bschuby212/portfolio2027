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
| Case study page layout | `scripts/build-work.mjs` (writes `work/`, don't edit those by hand) |
| All styles except the nav | `src/style.css` |
| Glass nav and music player | `src/nav/`, from `portfoliomusic` |
| Tornado | `src/helix/`, from `fixedtornado`. Settings are in `config.ts` |
| Stacking sections, sideways scroll, image walls, closing wave | `src/modules/`, from the Fable Creative site |

Home shows the same three case studies twice so the two versions can be compared: sideways (`#work`) and tornado (`#case-studies`).
Each has one link, to the summary at `/work/<id>`. The summary links to `/work/<id>/full`.

## Music

The player asks `/api/playlist` and `/api/spotify` (in `api/`) for the songs in the Spotify playlist and plays 30 second previews.
Those run in `npm run dev` and as functions on Vercel. A host that only serves static files, or a failed request, gets two bundled
stand-in tracks instead. `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` are optional.
The playlist link is at the top of `src/nav/player.js`.

## Images

The page grey and the tornado background have to match: `--grey` in `src/style.css` and `background` in `src/helix/config.ts`.
The build stops if a case study page uses an image twice.
