# Pass 1: discovery

The site as it was before this review, compared with the live Framer site. Nothing was fixed during this pass.

- **Build:** d7b8b06
- **When:** 2026-12-27 21:22 to 2026-12-27 23:37 UTC
- **Checks:** 8084 passed, 797 failed, 44 blocked, 2 not applicable

## By category

| Category | Checks run | Result |
| --- | --- | --- |
| Migration fidelity | 351 | 327 passed, 23 failed, 1 not applicable |
| Responsive design | 1769 | 1712 passed, 57 failed |
| Mobile usability | 354 | 344 passed, 10 failed |
| Visual design | 618 | 575 passed, 43 failed |
| Content and copy | 232 | 198 passed, 34 failed |
| Images and assets | 2526 | 2464 passed, 62 failed |
| Navigation | 281 | 228 passed, 9 failed, 44 blocked |
| Interactive components | 39 | 38 passed, 1 not applicable |
| Animation | 11 | 11 passed |
| Performance | 196 | 191 passed, 5 failed |
| Accessibility | 1981 | 1567 passed, 414 failed |
| Browser compatibility | 128 | 113 passed, 15 failed |
| SEO | 318 | 221 passed, 97 failed |
| Engineering | 38 | 36 passed, 2 failed |
| Resilience | 44 | 42 passed, 2 failed |
| Security | 41 | 17 passed, 24 failed |



## What failed

| Area | What should be true | Checks | Pages | Example |
| --- | --- | --- | --- | --- |
| Accessibility | No other axe finding (all WCAG A/AA and best practice rules) | 82 | 28 pages | landmark-one-main (moderate) 1: html Document does not have a main landmark // page-has-heading-one (moderate) 1: html Page must have a level-one head… |
| Accessibility | Main content is marked as main | 48 | 16 pages | 0 main elements |
| Accessibility | Large pictures are described | 42 | 14 pages | 10 without a description: hhyBScLSoBPjs3jAWe7LaKnikOQ.webp, nsH8fDKT0gbSp0z4LbmN4XVjw28.webp, nsH8fDKT0gbSp0z4LbmN4XVjw28.webp, nsH8fDKT0gbSp0z4LbmN4X… |
| Accessibility | One descriptive main heading | 40 | 14 pages | 0 main headings |
| Accessibility | Links have a name | 39 | 13 pages | 1: .framer-mu1kql Element does not have text that is visible to screen readers |
| Accessibility | First stop is a skip link | 34 | 18 pages | a:Back to home |
| Accessibility | Accessibility score: 95 or more | 30 | 15 pages | 94 (3 runs) |
| SEO | Its own description, 50 to 170 characters | 27 | 27 pages | Shared by 27 pages, 244 characters |
| SEO | Its own title, 15 to 65 characters | 27 | 27 pages | “Blake Schubert Portfolio” is shared by 27 pages |
| Images and assets | No stretched or squashed pictures | 26 | /about, /blossom | I2ofOSfZ5O2tJk7g2xIf0GnMzd8.webp 200×250; enYl86wJsSEuiNsVI0wTwAPeOGc.webp 200×250; dDUQlpegBYOdTsMvEL7ufRSAa8.webp 200×250 |
| SEO | Exactly one main heading | 25 | 25 pages | 0:  |
| Images and assets | At least 1.8 file pixels per CSS pixel | 24 | 8 pages | 533×697 drawn at 328×496 (cover): 1.41x on a 2x screen |
| Security | Links that open a new tab carry rel="noopener" or "noreferrer" | 24 | 14 pages |  |
| Responsive design | No text cut off or running out of its box | 22 | /about, /healthy-mind-map-summary, /healthy-mind-map, /, /vbss-2026 | p.framer-text "Design is a Party (Elizabeth Lin)" runs 5px off screen; p.framer-text "Two Truths One Lie" is cut by div.framer-ktcddh |
| Accessibility | Every link has a name | 19 | 13 pages | A link with this address has no name for screen readers |
| Accessibility | Every embedded page has a name | 18 | 6 pages | https://open.spotify.com/embed/track/3Y4rUyw7XBCK6hGHCOt6rp?theme=0, https://open.spotify.com/embed/track/4SqWKzw0CbA05TGszDgMlc?theme=0, https://open… |
| Accessibility | Text survives wider spacing (WCAG 1.4.12) | 15 | 15 pages | “Nielsen Norman Group”, “Design is a Party (Elizabeth Lin)” |
| Content and copy | Curly quotes and apostrophes throughout | 15 | 15 pages | “…Why I'm looking…” “…Hey, I'm Blake.…” “…I'm…” “…What I'm Listening To…” “…What I'm Reading…” and 3 more |
| Responsive design | No text is cut off by the box around it | 15 | /about, /buddy, /healthy-mind-map, /healthy-mind-map-summary, / | “Design is a Party (Elizabeth Lin)” 53px, “Two Truths One Lie” 8px (added later, run on the original build) |
| SEO | No id is used twice | 15 | 15 pages | paper, overlay |
| Visual design | All text is drawn in the site’s own fonts, open menus included | 15 | 6 pages | 279 pieces of text. “About” in Liberation Sans, “” in Liberation Sans, “A” in Liberation Sans, “U” in Liberation Sans, “M” in Liberation Sans |
| Responsive design | No sideways scroll | 14 | /test | 10px wider than the screen; div.helix-item |
| Accessibility | Heading levels do not skip | 13 | /about, /, /test, /vbss-2026, /vendor-bridge-summary | h2 "The Creative Act" |
| Browser compatibility | Loads with fonts and pictures, no script errors, no sideways scroll, nothing left invisible | 13 | /buddy, /test, /vbss-2026, /why-im-looking | fonts failed: Inter Placeholder |
| Visual design | Nothing that is marked hidden is displayed | 12 | /about, /, /playground, /vbss-2026 | mp-icon-btn mp-collapsed-shuffle (added later, run on the original build) |
| Accessibility | Text contrast is at least 4.5:1 (3:1 when large) | 11 | /about, /test, /vbss-2026, /vendor-bridge-summary | 3: .framer-17znt2q > p[dir="auto"] Element has insufficient color contrast of 4.41 (foreground color: #757575, background color: #fafafa, font size: 9… |
| Visual design | No text under 12px | 10 | /blossom | p.framer-text "Initial Concept & Design Ideation" 11px; p.framer-text "Design Refinement & components/tokens creation" 11px; p.framer-text "PRD/Requir… |
| Migration fidelity | Every text and picture on the Framer page is here | 8 | /blossom, /saturday-design-system, /vbss-2026 | 3: text “Design Refinement & components/tokens creation” / text “Chat GPT” / text “Take Aways & Learnings” (added later, run on the original build) |
| Migration fidelity | Nothing here that Framer does not have | 7 | /blossom, /saturday-design-system, /vbss-2026 | 3: text “Design Refinement & components/tokens cr” / text “Chat GPT” / text “Take Aways & Learnings” (added later, run on the original build) |
| Content and copy | Date ranges use an en dash without spaces | 6 | 6 pages | “…2025 - Current…” “…2022 - Current…” “…2021-2022…” “…2020-2021…” |
| Content and copy | No spelling mistakes | 6 | 6 pages | Aways |
| Images and assets | File loads and is not distorted | 6 | /about | Shape 0.80 from 0.71 |
| Images and assets | At least 0.9 file pixels per CSS pixel | 6 | /healthy-mind-map | 304×355 drawn at 377×441 (cover): 0.80x on a 1x screen |
| Mobile usability | Touch targets are 24px or have room around them | 6 | /about | button 20×30 |
| Responsive design | No text on top of other text | 6 | /healthy-mind-map | p.framer-text "Limited User Engagement" and p.framer-text "Before redesigning individual screens, we establis"; p.framer-text "Unlike newer wellness a… |
| Visual design | The letter boxes are tall enough for y, g and p | 6 | /about, /, /playground | Letter box 1.00 times the font size |
| Accessibility | Buttons have a name | 3 | / | 4: .framer-xyoqdk-container > .framer-lwUAe.framer-hdm86j.framer-v-hdm86j > .framer-1v2syz0-container[data-framer-name="Question 1"][name="Question 1"… |
| Accessibility | No control inside another control | 3 | / | 4: .framer-xyoqdk-container > .framer-lwUAe.framer-hdm86j.framer-v-hdm86j > .framer-1v2syz0-container[data-framer-name="Question 1"][name="Question 1"… |
| Accessibility | Works by keyboard: Enter opens, Tab reaches the links, Escape closes and returns focus | 3 | /about, /, /playground | The next Tab does not reach the menu |
| Content and copy | Names are written the way their owners write them | 3 | /blossom, /vbss-2026, /vendor-bridge-summary | “…video generation with kling ai…” “…Chat GPT…” “…Github…” |
| Mobile usability | The + turns into an X, and tapping the X closes the menu | 3 | /about, /, /playground | The X does nothing |
| Navigation | The X goes back to somewhere that shows this project | 3 | /buddy, /robot-animation, /saturday-design-system | It goes to / |
| Navigation | “Work” opens the Selected Work section | 3 | /about, /, /playground | #new-home-work is covered by another layer after the jump |
| Performance | Largest paint: 2.5s or less | 3 | /about, /allcampus, /playground | 3.15s (3 runs) |
| Accessibility | Hidden content cannot take focus | 2 | /about | 5: li[aria-label="4 of 8"] Focusable content should have tabindex="-1", be removed from the DOM, or not be hidden with aria-hidden / li[aria-label="5 … |
| Accessibility | Pictures have alternative text | 2 | /about | 2: button[aria-label="Previous"] > img[width="50"][height="50"] Element does not have an alt attribute / button[aria-label="Next"] > img[width="50"][h… |
| Accessibility | Targets are 24px or spaced (WCAG 2.2) | 2 | /about | 2: button[aria-label="Scroll to page 2"] Target has insufficient size (20px by 30px, should be at least 24px by 24px) / button[aria-label="Scroll to p… |
| Browser compatibility | Loads | 2 | /healthy-mind-map | The operation was aborted due to timeout |
| Content and copy | No double spaces, no space before punctuation, a space after a colon | 2 | /blossom, /saturday-design-system | “…Tool Exploration:Learned where AI accelerat…” |
| Migration fidelity | At the same place across the page (within 12px) | 2 | /healthy-mind-map-summary, /vbss-2026 | 9: “cSmkPIgFT0Tru46TGo203A04Q” 809px to the side / “M7BtNn0aZkyiyICuRlEWDt3Xsa8” 809px to the side / “Redesigning the Healthy Mind” 91px to the side /… |
| Navigation | Every link has a destination | 2 | /about, /test | “Animal Person I'm a big animal person and I have a black cat named Buddy. View Learn More” goes nowhere |
| Resilience | If pictures fail to load the page still stands | 2 | /buddy, /why-im-looking | Event |
| Accessibility | Albums can be reached and played by keyboard | 1 | /about | It cannot take focus |
| Accessibility | Enter and Space open and close each question, and the state is announced | 1 | / | 2 Tab stops in one question |
| Accessibility | Focus is always visible | 1 | / | div "Vertical project carousel. Scroll, swipe" |
| Accessibility | Enter opens it and Tab reaches the links inside | 1 | /altrionconnect | The next Tab does not reach the menu |
| Accessibility | Books and games can be opened without a mouse | 1 | /about | Books cannot take focus |
| Accessibility | With “reduce motion” on, nothing moves by itself | 1 | / | DIV, 1 clips playing |
| Accessibility | With “reduce motion” on, everything is still shown | 1 | /vbss-2026 | 3 blocks stay invisible |
| Accessibility | At 400% zoom everything reflows into one column | 1 | /test | 116px of sideways scroll |
| Content and copy | No stray double full stops | 1 | /healthy-mind-map-summary | “…dates already underway..…” |
| Content and copy | No template or placeholder text | 1 | / | “…https://framer.link/isaacdsign…” “…https://framer.link/isaacdsign…” |
| Engineering | Every published file is used | 1 | All | 51 unused: /img/4BLyCM0S4CNYGQnDdPdzvy17CIY-1024.webp, /img/4tVk3PEmvBg91NowDwVWAP5hnAw-1024.webp, /img/B1iwx8WgQUULxPY2g3M80YrA0-1024.webp, /img/B1iw… |
| Engineering | Every partial is used | 1 | All | projects.html |
| Migration fidelity | Every Framer sentence is still here at 1000px, or its change is written down | 1 | / | “Selected Product Design Work”; “Mobile Design”; “Interaction Design”; “Legacy Redesign”; “Partnering with Cooper Carlo's creative director to reimagi… |
| Migration fidelity | Every Framer sentence is still here at 1440px, or its change is written down | 1 | / | “Selected Product Design Work”; “Mobile Design”; “Interaction Design”; “Legacy Redesign”; “Partnering with Cooper Carlo's creative director to reimagi… |
| Migration fidelity | Every Framer sentence is still here at 390px, or its change is written down | 1 | / | “Selected Product Design Work”; “Mobile Design”; “Interaction Design”; “Partnering with Cooper Carlo's creative director to reimagine the Healthy Mind… |
| Migration fidelity | Page length within 2% | 1 | /healthy-mind-map-summary | Framer 9480px, here 17603px (added later, run on the original build) |
| Migration fidelity | In the same order | 1 | /vbss-2026 | 28: “dhvJYrNmzy8HIglzWB60jdAIuE” now comes after “The New Contract Details & C” / “dhvJYrNmzy8HIglzWB60jdAIuE” now comes after “The original page comb… |
| Migration fidelity | Drawn at the same size (within 3%) | 1 | /vbss-2026 | 1: dhvJYrNmzy 800×533 → 600×400 (added later, run on the original build) |
| Mobile usability | On a card that is also a link, the first tap shows the answer and the second opens the page | 1 | /about | page.waitForURL: Timeout 4000ms exceeded. (added later, run on the original build) |
| Navigation | The section it points to exists | 1 | /why-im-looking | There is no #reel on / |
| SEO | /favicon.ico answers, for search results and old browsers | 1 | All | 404 |
| SEO | Listed in the sitemap if public, left out and marked noindex if not | 1 | /test | Listed: false, robots: “” |
| Performance | Best practices score: 95 or more | 1 | /about | 92 (3 runs) |
| SEO | SEO score: 95 or more | 1 | /about | 92 (3 runs) |
| Performance | Blocking time: 200ms or less | 1 | /buddy | 213ms (3 runs) |



## Blocked or not verified

| Area | What should be true | Checks | Pages | Example |
| --- | --- | --- | --- | --- |
| Navigation | The embedded address answers | 25 | 16 pages | beautiful-tapioca-2340ce.netlify.app is not reachable from this environment |
| Navigation | The page exists | 19 | 15 pages | This environment’s network does not allow the host |



## Looked at by eye

Full-page and first-screen pictures of every page at seven widths, next to pictures of the live Framer site.

| Pages | Widths | Verdict |
| --- | --- | --- |
| All 18 pages | 320, 390, 768, 1000, 1280, 1440, 1920 | Defects found: blank column and wrong introductions on tablet, overlapping section on Healthy Mind Map, cut Buddy card, squashed book covers, cut letters in the nav |
| Project pages against Framer | 390, 1000, 1440 | Same content and order; differences went into the defect tracker |



## Notes

- Two checks were too kind on this build. The before / after flip check read a setting instead of what is on screen and passed a broken flip; the accessibility check skipped embedded frames. Both were made stricter later.
- The stricter and new checks (side by side with Framer, cut headings, hidden parts, frame names) were run on this original build afterwards. Their records carry a later time and are marked “added later”.
- The full-page pictures show drifting rows and scroll effects at one moment only.
