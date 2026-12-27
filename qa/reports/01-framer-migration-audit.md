# Framer migration audit

Twelve project pages, each opened next to its live Framer page at 1440, 1000 and 390 pixels wide. Compared: every text and picture, their order, place, size and type style, and the page length.

| Category | Checks | Pass 1 | Pass 2 | Pass 3 |
| --- | --- | --- | --- | --- |
| Migration fidelity | 358 | 327 passed, 23 failed, 1 not applicable | 346 passed, 2 not applicable | 346 passed, 2 not applicable |


## Result per page

| Page | Checks | Pass 2 | Pass 3 | Different on purpose |
| --- | --- | --- | --- | --- |
| /allcampus | 18 | 18 passed | 18 passed | 0 |
| /altrionconnect | 19 | 19 passed | 19 passed | 3 |
| /american-first-finance | 19 | 19 passed | 19 passed | 2 |
| /blossom | 21 | 18 passed | 18 passed | 1 |
| /buddy | 21 | 21 passed | 21 passed | 7 |
| /healthy-mind-map | 20 | 20 passed | 20 passed | 7 |
| /healthy-mind-map-summary | 19 | 19 passed | 19 passed | 6 |
| /iridium-outcomes | 19 | 19 passed | 19 passed | 2 |
| /robot-animation | 18 | 18 passed | 18 passed | 0 |
| /saturday-design-system | 21 | 18 passed | 18 passed | 0 |
| /vbss-2026 | 19 | 18 passed | 18 passed | 0 |
| /vendor-bridge-summary | 19 | 19 passed | 19 passed | 4 |



## Different on purpose

| Check | Why |
| --- | --- |
| PORT-ALTRIONCONNECT-1000-CONTENT | Framer’s tablet page showed the All Campus introduction by mistake; it now shows the right project. (5: text “Redesigning All Campus's Website to Drive Growth” / text “All Campus needed a website overhaul as its university partn” / text “We extended the design into a targeted email system to socia” / text “10/25” / text “Web Design, Brand Design”) |
| PORT-ALTRIONCONNECT-1000-EXTRA | Framer’s tablet page showed the All Campus introduction by mistake; it now shows the right project. (5: text “Modernizing how hundreds of healthcare f” / text “Altrion Connect is an enterprise platfor” / text “I led the modernization of the platform,” / text “9/26–11/26” / text “Lead Product Designer”) |
| PORT-ALTRIONCONNECT-1000-PLACE | Framer’s tablet page showed the All Campus introduction by mistake; it now shows the right project. (1: “Responsibilities” 22px to the side) |
| PORT-AMERICAN-FIRST-FINANCE-1000-CONTENT | Framer’s tablet page showed the All Campus introduction by mistake; it now shows the right project. (6: text “Redesigning All Campus's Website to Drive Growth” / text “All Campus needed a website overhaul as its university partn” / text “We extended the design into a targeted email system to socia” / text “10/25” / text “Responsibilities” / text “Web Design, Brand Design”) |
| PORT-AMERICAN-FIRST-FINANCE-1000-EXTRA | Framer’s tablet page showed the All Campus introduction by mistake; it now shows the right project. (6: text “Helping American First Finance build a m” / text “American First Finance went through a fu” / text “I helped bring the new direction to life” / text “8/25” / text “Role” / text “Brand Designer”) |
| PORT-BLOSSOM-1000-TYPE | Workflow labels were 11px on tablet, below the smallest size in the type scale; now 12px. (7: “Initial Concept & Design Ide” Roboto 11px 400 13.2px normal start → Roboto 12px 400 14.4px normal start / “Design Refinement & componen” Roboto 11px 400 13.2px normal start → Roboto 12px 400 14.4px normal start / “PRD/Requirements Doc Generat” Roboto 11px 400 13.2px normal start → Roboto 12px 400 14.4px normal start / “Code… |
| PORT-BUDDY-1000-CONTENT | The dot between “PET” and “CUDDLER” was a Japanese character that needs a system font; it is now a normal middle dot. (1: text “・”) |
| PORT-BUDDY-1000-EXTRA | The dot between “PET” and “CUDDLER” was a Japanese character that needs a system font; it is now a normal middle dot. (1: text “·”) |
| PORT-BUDDY-1440-CONTENT | The dot between “PET” and “CUDDLER” was a Japanese character that needs a system font; it is now a normal middle dot. (1: text “・”) |
| PORT-BUDDY-1440-EXTRA | The dot between “PET” and “CUDDLER” was a Japanese character that needs a system font; it is now a normal middle dot. (1: text “·”) |
| PORT-BUDDY-390-CONTENT | The dot between “PET” and “CUDDLER” was a Japanese character that needs a system font; it is now a normal middle dot. (1: text “・”) |
| PORT-BUDDY-390-EXTRA | The dot between “PET” and “CUDDLER” was a Japanese character that needs a system font; it is now a normal middle dot. (1: text “·”) |
| PORT-BUDDY-390-HEIGHT | The trading card was cut off on both sides on phones; it now fits, so the page is shorter. (Framer 2029px, here 1922px) |
| PORT-HEALTHY-MIND-MAP-1000-EXTRA | On Framer’s tablet page “The Starting Point” was cut off by the section below it, “Your Collection & Progress” was missing, and there was a blank gap where a second copy of the clip failed to show; both sections are readable and the clip is there once. (3: text “Your Collection & Progress” / text “The profile page brings customization an” / picture “pcEVGABnSuc37c5h1jBhU1aLO9A”) |
| PORT-HEALTHY-MIND-MAP-1000-HEIGHT | On Framer’s tablet page “The Starting Point” was cut off by the section below it, “Your Collection & Progress” was missing, and there was a blank gap where a second copy of the clip failed to show; both sections are readable and the clip is there once. (Framer 35916px, here 36942px) |
| PORT-HEALTHY-MIND-MAP-1000-ORDER | On Framer’s tablet page “The Starting Point” was cut off by the section below it, “Your Collection & Progress” was missing, and there was a blank gap where a second copy of the clip failed to show; both sections are readable and the clip is there once. (5: “Laying the Foundation” now comes after “Unlike newer wellness apps, ” / “Laying the Foundation” now comes after “Falling Behind the Category” / “Laying the Founda… |
| PORT-HEALTHY-MIND-MAP-1000-PLACE | On Framer the first line of the roadmap list was missing its bullet; it now lines up with the rest of the list. (1: “Complete the journey themed ” 21px to the side) |
| PORT-HEALTHY-MIND-MAP-1440-EXTRA | The clip is on the live page too, but Framer loads it from a service this test machine cannot reach. (1: picture “KGG9Moblz3yuiLr0rP9MQgZfaI”) |
| PORT-HEALTHY-MIND-MAP-1440-PLACE | On Framer the first line of the roadmap list was missing its bullet; it now lines up with the rest of the list. (1: “Complete the journey themed ” 32px to the side) |
| PORT-HEALTHY-MIND-MAP-390-ORDER | On Framer’s phone page “Beyond Gamification” came before gamification was introduced; it now sits where desktop has it. (114: “Beyond Gamification” now comes after “The Why Behind the Design” / “Beyond Gamification” now comes after “The following examples highl” / “Beyond Gamification” now comes after “Focus Area Selection” / “Beyond Gamification” now comes after “The original design relied o” / “Beyond Gamification”… |
| PORT-HEALTHY-MIND-MAP-SUMMARY-1000-CONTENT | Framer’s tablet page still had an older introduction without a link to the full case study; tablet now has the same introduction and button as desktop. (4: picture “cSmkPIgFT0Tru46TGo203A04Q” / picture “M7BtNn0aZkyiyICuRlEWDt3Xsa8” / text “Redesigning the Healthy Mind Map mobile app to support menta” / text “I helped transform Healthy Mind Map into a more intuitive me”) |
| PORT-HEALTHY-MIND-MAP-SUMMARY-1000-EXTRA | Framer’s tablet page still had an older introduction without a link to the full case study; tablet now has the same introduction and button as desktop. (4: text “Redesigning the Healthy Mind Map mobile ” / text “I helped transform Healthy Mind Map into” / text “Full Case Study” / text “View in App Store”) |
| PORT-HEALTHY-MIND-MAP-SUMMARY-1440-PLACE | The case study button uses the button style of the new home page. (1: “View in App Store” 26px to the side) |
| PORT-HEALTHY-MIND-MAP-SUMMARY-1440-TYPE | The case study button uses the button style of the new home page. (1: “Full Case Study” Inter 12px 500 14.4px normal start → Geist 14px 500 20px normal start) |
| PORT-HEALTHY-MIND-MAP-SUMMARY-390-PLACE | The case study button uses the button style of the new home page. (2: “Full Case Study” 60px to the side / “View in App Store” 69px to the side) |
| PORT-HEALTHY-MIND-MAP-SUMMARY-390-TYPE | The case study button uses the button style of the new home page. (1: “Full Case Study” Inter 12px 500 14.4px normal start → Geist 14px 500 20px normal start) |
| PORT-IRIDIUM-OUTCOMES-1000-CONTENT | Framer’s tablet page showed the All Campus introduction by mistake; it now shows the right project. (6: text “Redesigning All Campus's Website to Drive Growth” / text “All Campus needed a website overhaul as its university partn” / text “We extended the design into a targeted email system to socia” / text “10/25” / text “Responsibilities” / text “Web Design, Brand Design”) |
| PORT-IRIDIUM-OUTCOMES-1000-EXTRA | Framer’s tablet page showed the All Campus introduction by mistake; it now shows the right project. (6: text “Creating a new brand for a different kin” / text “Iridium Outcomes was launching a new hea” / text “I helped create the visual identity from” / text “8/25” / text “Role” / text “Brand Designer”) |
| PORT-VENDOR-BRIDGE-SUMMARY-1000-EXTRA | Tablet had no way to the full case study; it now has the same button as desktop. (1: text “Full Case Study”) |
| PORT-VENDOR-BRIDGE-SUMMARY-1440-TYPE | The case study button uses the button style of the new home page. (1: “Full Case Study” Inter 12px 500 14.4px normal start → Geist 14px 500 20px normal start) |
| PORT-VENDOR-BRIDGE-SUMMARY-390-PLACE | The case study button uses the button style of the new home page. (1: “Full Case Study” 88px to the side) |
| PORT-VENDOR-BRIDGE-SUMMARY-390-TYPE | The case study button uses the button style of the new home page. (1: “Full Case Study” Inter 12px 500 14.4px normal start → Geist 14px 500 20px normal start) |



## Redesigned since Framer, kept as they are

- **Home:** the gray full-screen hero, reviews and logos, four Selected Work projects, both design grids, the toolkit wheel, the arcade section, FAQ and Let’s Talk, in that order.
- **Playground** is its own endless-canvas page.
- **“Beyond Product Design”** stays off Home. Its project pages still exist.
- **One button per project,** in the animated style, also on the two summary pages.
- **Native music player** on Home, About and Playground instead of the embedded one.



## What this comparison cannot see

- Embedded prototypes: the network of the test machine blocks Netlify, Figma Sites, Vercel previews and Spotify. Their addresses match Framer’s; what loads inside them was not seen.
- Drifting rows are at a different point each time, so they were compared by content and by eye, not pixel by pixel.
- The live site was compared at 1440, 1000 and 390 wide. Other widths were checked on the new site only.
