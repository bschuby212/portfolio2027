# Performance

Lighthouse 13.9.1 on the production build, three runs per page and device, medians shown (96 + 96 + 96 runs). The numbers after the scores are from the latest pass.

## Phone (slow 4G, 4x slower CPU)

| Page | Pass 1: score | Pass 2: score | Pass 3: score | First paint | Largest paint | Blocking | Shift | Download | Access. / Best pr. / SEO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| /about | 93 | 94 | 97 | 1.20s | 2.55s (was 3.15s) | 0ms | 0.000 | 345KB (was 1710KB) | 100 / 96 / 100 |
| /allcampus | 94 | 97 | 93 | 1.06s | 3.23s (was 3.15s) | 0ms | 0.000 | 1006KB (was 1026KB) | 100 / 100 / 100 |
| /altrionconnect | 99 | 99 | 99 | 1.05s | 2.10s (was 2.03s) | 0ms | 0.000 | 634KB (was 654KB) | 100 / 100 / 100 |
| /american-first-finance | 100 | 100 | 100 | 1.05s | 1.05s (was 1.05s) | 0ms | 0.000 | 732KB (was 752KB) | 100 / 100 / 100 |
| /blossom | 99 | 99 | 99 | 1.06s | 2.11s (was 2.18s) | 0ms | 0.000 | 411KB (was 431KB) | 100 / 100 / 100 |
| /buddy | 96 | 97 | 90 | 1.05s | 1.05s (was 1.05s) | 409ms | 0.002 | 933KB (was 931KB) | 100 / 100 / 100 |
| /healthy-mind-map-summary | 100 | 100 | 100 | 1.05s | 1.05s (was 1.05s) | 0ms | 0.000 | 468KB (was 524KB) | 100 / 100 / 100 |
| /healthy-mind-map | 99 | 99 | 99 | 1.20s | 1.95s (was 1.95s) | 5ms | 0.000 | 413KB (was 431KB) | 100 / 100 / 100 |
| / | 100 | 100 | 100 | 1.25s | 1.25s (was 1.24s) | 1ms | 0.002 | 4838KB (was 5923KB) | 100 / 96 / 100 |
| /iridium-outcomes | 100 | 100 | 100 | 1.05s | 1.05s (was 1.05s) | 0ms | 0.000 | 565KB (was 585KB) | 100 / 100 / 100 |
| /playground | 95 | 94 | 94 | 1.05s | 2.70s (was 2.70s) | 0ms | 0.095 | 464KB (was 462KB) | 100 / 96 / 100 |
| /robot-animation | 100 | 100 | 100 | 1.06s | 1.06s (was 1.05s) | 0ms | 0.021 | 1974KB (was 1784KB) | 100 / 100 / 100 |
| /saturday-design-system | 100 | 100 | 100 | 1.05s | 1.80s (was 1.73s) | 0ms | 0.000 | 264KB (was 284KB) | 100 / 100 / 100 |
| /vbss-2026 | 99 | 99 | 99 | 1.20s | 1.88s (was 1.88s) | 0ms | 0.000 | 325KB (was 345KB) | 100 / 100 / 100 |
| /vendor-bridge-summary | 100 | 100 | 100 | 1.05s | 1.66s (was 1.65s) | 0ms | 0.000 | 425KB (was 445KB) | 100 / 100 / 100 |
| /why-im-looking | 100 | 100 | 100 | 1.05s | 1.05s (was 1.05s) | 0ms | 0.000 | 163KB (was 148KB) | 100 / 100 / 100 |


## Desktop

| Page | Pass 1: score | Pass 2: score | Pass 3: score | First paint | Largest paint | Blocking | Shift | Download | Access. / Best pr. / SEO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| /about | 99 | 100 | 100 | 0.29s | 0.58s (was 0.88s) | 0ms | 0.000 | 2344KB (was 3568KB) | 100 / 96 / 100 |
| /allcampus | 100 | 100 | 100 | 0.26s | 0.63s (was 0.64s) | 0ms | 0.000 | 990KB (was 1010KB) | 100 / 100 / 100 |
| /altrionconnect | 100 | 100 | 100 | 0.26s | 0.44s (was 0.46s) | 0ms | 0.000 | 674KB (was 694KB) | 100 / 100 / 100 |
| /american-first-finance | 100 | 100 | 100 | 0.25s | 0.30s (was 0.40s) | 0ms | 0.000 | 669KB (was 689KB) | 100 / 100 / 100 |
| /blossom | 100 | 100 | 100 | 0.27s | 0.56s (was 0.58s) | 0ms | 0.000 | 509KB (was 529KB) | 100 / 100 / 100 |
| /buddy | 100 | 100 | 100 | 0.27s | 0.27s (was 0.40s) | 12ms | 0.000 | 933KB (was 931KB) | 100 / 100 / 100 |
| /healthy-mind-map-summary | 100 | 100 | 100 | 0.25s | 0.38s (was 0.42s) | 0ms | 0.000 | 459KB (was 514KB) | 100 / 100 / 100 |
| /healthy-mind-map | 100 | 100 | 100 | 0.30s | 0.52s (was 0.55s) | 0ms | 0.000 | 488KB (was 4241KB) | 100 / 100 / 100 |
| / | 100 | 100 | 100 | 0.29s | 0.29s (was 0.31s) | 0ms | 0.009 | 4816KB (was 5887KB) | 100 / 96 / 100 |
| /iridium-outcomes | 100 | 100 | 100 | 0.25s | 0.31s (was 0.40s) | 0ms | 0.000 | 565KB (was 585KB) | 100 / 100 / 100 |
| /playground | 100 | 100 | 100 | 0.24s | 0.54s (was 0.54s) | 0ms | 0.000 | 442KB (was 426KB) | 100 / 96 / 100 |
| /robot-animation | 100 | 100 | 100 | 0.26s | 0.40s (was 0.40s) | 0ms | 0.009 | 1777KB (was 1784KB) | 100 / 100 / 100 |
| /saturday-design-system | 100 | 100 | 100 | 0.25s | 0.47s (was 0.48s) | 0ms | 0.000 | 302KB (was 322KB) | 100 / 100 / 100 |
| /vbss-2026 | 100 | 100 | 100 | 0.28s | 0.50s (was 0.52s) | 0ms | 0.000 | 393KB (was 413KB) | 100 / 100 / 100 |
| /vendor-bridge-summary | 100 | 100 | 100 | 0.28s | 0.36s (was 0.40s) | 0ms | 0.000 | 395KB (was 415KB) | 100 / 100 / 100 |
| /why-im-looking | 100 | 100 | 100 | 0.26s | 0.26s (was 0.40s) | 0ms | 0.000 | 163KB (was 148KB) | 100 / 100 / 100 |



## Notes

- Phone scores come from a simulated slow 4G phone. They move by a few points between runs, which is why medians are used.
- Best-practice scores below 100 come from embedded sites and Spotify covers that the test machine may not reach. They cause console errors here only.
- Largest gains: Home’s hero video from 4.9MB to 2.0MB, and smaller copies of the About covers.
- Three pages paint their main picture later than 2.5s on the simulated phone: About 2.55s, Playground 2.7s, All Campus 3.2s. The only step left is lower picture quality, which was not taken.
- Buddy blocks the simulated slow phone for about 0.4s while the 3D card starts (0.2s on the original build; single runs range from 0.16 to 0.44s). Kept, because the card is the page.
- These are lab numbers. There is no real-visitor data because no analytics were added.


## Targets missed in the latest pass

| Area | What should be true | Checks | Pages | Example |
| --- | --- | --- | --- | --- |
| Performance | Largest paint: 2.5s or less | 3 | /about, /allcampus, /playground | 2.55s (3 runs) |
| Performance | Blocking time: 200ms or less | 1 | /buddy | 409ms (3 runs) |
