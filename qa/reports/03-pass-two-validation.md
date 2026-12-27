# Pass 2: fixes and full retest

Every finding of pass 1 was fixed or handed to Blake, then all checks started again from the beginning. New findings were fixed here too.

- **Build:** ee31bb0, f08fbca, 2d16217+changes, 527ce0a
- **When:** 2026-12-27 21:54 to 2026-12-27 22:55 UTC
- **Checks:** 8751 passed, 39 failed, 44 blocked, 3 not applicable

## By category

| Category | Checks run | Result |
| --- | --- | --- |
| Migration fidelity | 348 | 346 passed, 2 not applicable |
| Responsive design | 1769 | 1769 passed |
| Mobile usability | 354 | 354 passed |
| Visual design | 618 | 618 passed |
| Content and copy | 232 | 232 passed |
| Images and assets | 2526 | 2496 passed, 30 failed |
| Navigation | 307 | 263 passed, 44 blocked |
| Interactive components | 39 | 38 passed, 1 not applicable |
| Animation | 11 | 11 passed |
| Performance | 196 | 193 passed, 3 failed |
| Accessibility | 1868 | 1866 passed, 2 failed |
| Browser compatibility | 128 | 126 passed, 2 failed |
| SEO | 318 | 318 passed |
| Engineering | 38 | 36 passed, 2 failed |
| Resilience | 44 | 44 passed |
| Security | 41 | 41 passed |



## What failed

| Area | What should be true | Checks | Pages | Example |
| --- | --- | --- | --- | --- |
| Images and assets | At least 1.8 file pixels per CSS pixel | 24 | 8 pages | 533×697 drawn at 328×496 (cover): 1.41x on a 2x screen |
| Images and assets | At least 0.9 file pixels per CSS pixel | 6 | /healthy-mind-map | 304×355 drawn at 377×441 (cover): 0.80x on a 1x screen |
| Performance | Largest paint: 2.5s or less | 3 | /about, /allcampus, /playground | 3.00s (3 runs) |
| Accessibility | Large pictures are described | 2 | /about | 14 without a description: nsH8fDKT0gbSp0z4LbmN4XVjw28.webp, nsH8fDKT0gbSp0z4LbmN4XVjw28.webp, nsH8fDKT0gbSp0z4LbmN4XVjw28.webp, nsH8fDKT0gbSp0z4LbmN4X… |
| Browser compatibility | Loads | 2 | /healthy-mind-map | The operation was aborted due to timeout |
| Engineering | Every published file is used | 1 | All | 53 unused: /img/4BLyCM0S4CNYGQnDdPdzvy17CIY-1024.webp, /img/4tVk3PEmvBg91NowDwVWAP5hnAw-1024.webp, /img/B1iwx8WgQUULxPY2g3M80YrA0-1024.webp, /img/B1iw… |
| Engineering | Every partial is used | 1 | All | projects.html |



## Blocked or not verified

| Area | What should be true | Checks | Pages | Example |
| --- | --- | --- | --- | --- |
| Navigation | The embedded address answers | 25 | 16 pages | beautiful-tapioca-2340ce.netlify.app is not reachable from this environment |
| Navigation | The page exists | 19 | 15 pages | This environment’s network does not allow the host |



## Looked at by eye

The same pictures after the fixes, plus 24 pictures of menus, hover, focus and open states, and 314 scroll stops side by side with the live site.

| Pages | Widths | Verdict |
| --- | --- | --- |
| All 18 pages | 320, 390, 768, 1000, 1280, 1440, 1920 | Good. Found here and fixed: stacked before / after flips on VendorBridge, two cut headings, a cut list |
| Project pages, scroll stops | 390, 1000, 1440 | 206 of 314 stops practically identical. The other 108 were each looked at: drifting rows, corrected copy and the new button |
| Menus, hover, focus, answers, sliders | 390, 1440 | 24 of 24 good |



## Notes

- The frame-name check was added after this pass, so it has results for passes 1 and 3 only.
- Three regressions were caused by this review itself: two cut headings and a cut list on phones and tablets. They are in the defect tracker, fixed and retested, and there is now a check for each kind.
- Healthy Mind Map timed out in WebKit in the first run. The clip was encoded again and the retest passed 5 of 5.
