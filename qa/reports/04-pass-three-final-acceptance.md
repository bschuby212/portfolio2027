# Pass 3: final acceptance

The final build, new browser sessions, every check once more.

- **Build:** 361b82f
- **When:** 2026-12-27 23:13 to 2026-12-27 23:26 UTC
- **Checks:** 8831 passed, 34 failed, 44 blocked, 3 not applicable

## By category

| Category | Checks run | Result |
| --- | --- | --- |
| Migration fidelity | 348 | 346 passed, 2 not applicable |
| Responsive design | 1769 | 1769 passed |
| Mobile usability | 354 | 354 passed |
| Visual design | 618 | 618 passed |
| Content and copy | 232 | 232 passed |
| Images and assets | 2514 | 2486 passed, 28 failed |
| Navigation | 307 | 263 passed, 44 blocked |
| Interactive components | 39 | 38 passed, 1 not applicable |
| Animation | 11 | 11 passed |
| Performance | 196 | 192 passed, 4 failed |
| Accessibility | 1955 | 1955 passed |
| Browser compatibility | 128 | 128 passed |
| SEO | 318 | 318 passed |
| Engineering | 38 | 36 passed, 2 failed |
| Resilience | 44 | 44 passed |
| Security | 41 | 41 passed |



## What failed

| Area | What should be true | Checks | Pages | Example |
| --- | --- | --- | --- | --- |
| Images and assets | At least 1.8 file pixels per CSS pixel | 22 | 8 pages | 533×697 drawn at 328×496 (cover): 1.41x on a 2x screen |
| Images and assets | At least 0.9 file pixels per CSS pixel | 6 | /healthy-mind-map | 304×355 drawn at 377×441 (cover): 0.80x on a 1x screen |
| Performance | Largest paint: 2.5s or less | 3 | /about, /allcampus, /playground | 2.55s (3 runs) |
| Engineering | Every published file is used | 1 | All | 53 unused: /img/4BLyCM0S4CNYGQnDdPdzvy17CIY-1024.webp, /img/4tVk3PEmvBg91NowDwVWAP5hnAw-1024.webp, /img/B1iwx8WgQUULxPY2g3M80YrA0-1024.webp, /img/B1iw… |
| Engineering | Every partial is used | 1 | All | projects.html |
| Performance | Blocking time: 200ms or less | 1 | /buddy | 409ms (3 runs) |



## Blocked or not verified

| Area | What should be true | Checks | Pages | Example |
| --- | --- | --- | --- | --- |
| Navigation | The embedded address answers | 25 | 16 pages | beautiful-tapioca-2340ce.netlify.app is not reachable from this environment |
| Navigation | The page exists | 19 | 15 pages | This environment’s network does not allow the host |



## Looked at by eye

New pictures of the final build, all looked at again.

| Pages | Widths | Verdict |
| --- | --- | --- |
| All 18 pages | 320, 390, 768, 1000, 1280, 1440, 1920 | Good. 234 of 252 pictures are practically the same as in pass 2; the others are the pages that were fixed, drifting rows and the Buddy animation |
| Menus, hover, focus, answers, sliders | 390, 1440 | 24 of 24 good |
| Healthy Mind Map, tablet | 810, 1000, 1199 | The crop found on the first candidate is gone |



## Notes

- A first candidate build went through this pass. Its records are kept in `qa/data/pass3-candidate`.
- Two checks reported errors on it that were not real: a scroll counter read before it had settled, and pictures named by their group. The checks were corrected, not the expected results.
- Looking at the pictures turned up one real fault: a cropped picture on tablet. It was fixed, and all of pass 3 was run again on the new build.
- **After pass 3** five animated cards were added to Home’s design grids at Blake’s request, and slowed to two thirds of their speed. All suites were run again on that build (fb761a0), Firefox, WebKit and Lighthouse for Home only: 8,544 checks, no result got worse, Home still scores 100 on phone and desktop. Records: `qa/data/after-cards`.
- In that run Spotify and LinkedIn were reachable. All 8 Spotify players answer. LinkedIn refuses automated visitors (405, recorded as 15 failures), so the profile link needs one click by a person. 21 embed checks stay blocked.
