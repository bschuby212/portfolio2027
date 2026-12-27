# Production readiness

**Published on the Vercel address; ready for the domain. No critical or serious defect is open. Embedded sites and real devices could not be tested here.**

## Dashboard

| Category | Checks | Pass 1 | Pass 2 | Pass 3 |
| --- | --- | --- | --- | --- |
| Migration fidelity | 358 | 327 passed, 23 failed, 1 not applicable | 346 passed, 2 not applicable | 346 passed, 2 not applicable |
| Responsive design | 1769 | 1712 passed, 57 failed | 1769 passed | 1769 passed |
| Mobile usability | 354 | 344 passed, 10 failed | 354 passed | 354 passed |
| Visual design | 618 | 575 passed, 43 failed | 618 passed | 618 passed |
| Content and copy | 240 | 198 passed, 34 failed | 232 passed | 232 passed |
| Images and assets | 2554 | 2464 passed, 62 failed | 2496 passed, 30 failed | 2486 passed, 28 failed |
| Navigation | 339 | 228 passed, 9 failed, 44 blocked | 263 passed, 44 blocked | 263 passed, 44 blocked |
| Interactive components | 39 | 38 passed, 1 not applicable | 38 passed, 1 not applicable | 38 passed, 1 not applicable |
| Animation | 11 | 11 passed | 11 passed | 11 passed |
| Performance | 196 | 191 passed, 5 failed | 193 passed, 3 failed | 192 passed, 4 failed |
| Accessibility | 2013 | 1567 passed, 414 failed | 1866 passed, 2 failed | 1955 passed |
| Browser compatibility | 128 | 113 passed, 15 failed | 126 passed, 2 failed | 128 passed |
| SEO | 327 | 221 passed, 97 failed | 318 passed | 318 passed |
| Engineering | 39 | 36 passed, 2 failed | 36 passed, 2 failed | 36 passed, 2 failed |
| Resilience | 44 | 42 passed, 2 failed | 44 passed | 44 passed |
| Security | 42 | 17 passed, 24 failed | 41 passed | 41 passed |



## Totals

|  |  |
| --- | --- |
| Pages | 28 (17 pages, 11 full-screen embeds) |
| Components | 30 |
| Pictures | 341 |
| Different links | 47 |
| Screen widths | 29 |
| Browser engines | Chromium, Firefox, WebKit |
| Checks | 9071 different; Pass 1 8927, Pass 2 8837, Pass 3 8912 |
| Screenshots looked at | About 480 full-page and state pictures, on contact sheets. First-screen pictures were compared automatically between passes |
| Screenshots kept | 70 framer-reference, 151 pass-one, 153 pass-two, 255 pass-three |
| Defects | 60 found, 55 resolved, 5 open |
| Blocked or not verified in pass 3 | 44 |
| Lighthouse performance, phone | Pass 1 93–100, Pass 2 94–100, Pass 3 90–100 |
| Lighthouse performance, desktop | Pass 1 99–100, Pass 2 100–100, Pass 3 100–100 |



## Open

| ID | Severity | Page | What | Why it is open |
| --- | --- | --- | --- | --- |
| DEF-054 | P3 | /about, /allcampus, /playground | Main picture later than 2.5s on a slow phone connection | About went from 3.15s to 2.55s; All Campus (3.2s) and Playground (2.7s) did not improve. Only lower picture quality would change that |
| DEF-056 | P2 | /healthy-mind-map, /altrionconnect, /allcampus, /blossom, /about, /buddy, /playground, /vbss-2026 | 19 pictures are smaller than a sharp screen needs | needs new exports from Blake |
| DEF-057 | P3 | Repository | Unused pictures and one unused partial | Blake’s decision |
| DEF-058 | P3 | /, project pages | No pause button for things that move by themselves | Blake’s decision |
| DEF-059 | P3 | /commands, /inspo, /glyph, /uirate, /invoicegenerator and other full-screen pages | No way back | Blake’s decision |



## Not verified

- What loads inside the embedded sites (Netlify, Figma Sites, Vercel): blocked by the network of the test machine. Their addresses are the ones Framer uses.
- The LinkedIn link: LinkedIn refuses automated visitors. Spotify links and players were confirmed after pass 3.
- Real phones, Safari on a Mac, Edge, and a screen reader.
- Live music with Spotify keys: needs keys that are not in this repository.
- Behaviour on blakeschubert.com itself: the domain has not been switched.
- Whether claims, dates and numbers are true: only Blake can say.



## Definition of done

|  | Status | Note |
| --- | --- | --- |
| Every route has been audited individually. | Yes |  |
| Every applicable QA requirement has three separately documented results. | Yes | 8,681 of 9,071. The rest exist on one version only: renamed pages and links, new picture sizes, and one check added after pass 2 |
| Every original content item has been accounted for. | Yes | Text, pictures and order compared with Framer on all 12 project pages |
| Every image has been evaluated for visual quality. | Yes | 28 results on 19 pictures need new exports; listed |
| All required responsive configurations have been tested. | Yes | Simulated devices |
| Mobile navigation and touch interactions work correctly. | Yes | Simulated touch |
| All intended interactions and animations work. | Yes | Except inside blocked embeds |
| All internal links and required external links work. | Partly | All internal links work. 21 embeds are blocked here and LinkedIn refuses robots |
| All identified spelling and grammar errors are corrected. | Yes | Questions about facts are left to Blake |
| No unresolved critical or high-severity defects remain. | Yes |  |
| No unexplained console errors or broken assets remain. | Yes | Errors from blocked hosts are explained |
| Performance targets are met or justified exceptions are documented. | Yes | Three phone pages paint later than 2.5s; Buddy blocks longer than 200ms. Every score is 90 or more |
| Accessibility checks have been completed with limitations documented. | Yes | No screen reader test |
| Cross-browser testing has been completed to the extent possible. | Yes | Three engines; no real devices |
| The production build succeeds. | Yes |  |
| Final screenshots have been captured and individually reviewed. | Yes |  |
| All introduced regressions have been corrected and retested. | Yes | Four, all caused by this review |
| The master QA report and supporting evidence are complete. | Yes |  |



## Design review

Average 8.3 out of 10. Judged as a hiring design lead would, not as the person who tested it.

|  | Score | Why | To raise it |
| --- | --- | --- | --- |
| First impression | 9 | Calm hero, a clear sentence and a personal illustration | – |
| Overall visual polish | 8.5 | Consistent and careful; some soft pictures | New exports from the list |
| Professional credibility | 8 | Named reviews and real clients, but dates and years contradict the resume | Settle the facts listed in the content report |
| Typography | 8.5 | Good pairing and hierarchy; small gray text in places | Raise the smallest captions by a step |
| Layout composition | 8.5 | Strong rhythm on Home; summary pages leave the right column empty after the first screen | Use that column for short notes |
| Responsive design | 8.5 | Works from 320 to 1920; tablet is the plainest layout | Two-column cards on tablets |
| Image quality | 7.5 | Most are sharp; 19 are smaller than a sharp screen needs | New exports from the list |
| Interaction quality | 8.5 | Toolkit wheel, flips, canvas and shelves feel considered; two different music players | Use the new player on project pages |
| Motion quality | 8.5 | Smooth and restrained; no way to pause rows | A small pause button |
| Case study storytelling | 7 | VendorBridge and Healthy Mind Map tell a story; the other two are galleries, and results are missing | One result per project |
| Consistency | 8 | One system throughout; project pages differ from the new Home in nav and player | Bring the project pages closer to Home |
| Attention to detail | 8.5 | Copy and small states are clean; a few facts are open | Answer the questions in the content report |
| Ease of navigation | 8 | Next menu and index work well; several pages have no link to them and embeds have no way back | Link or retire those pages |
| Perceived performance | 9 | Fast first paint, no jumps | – |
| Memorability | 9 | Arcade, Buddy, shelves and van stickers stay in mind | – |



## Before going live

- Published on the Vercel address on 27 December 2026, with Blake’s approval. The domain still points at Framer.
- Set `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` on Vercel if the player should play your music.
- Open the site on your own phone and click through the embedded prototypes.
- Change the domain: `docs/GO-LIVE.md`. Not done yet.
