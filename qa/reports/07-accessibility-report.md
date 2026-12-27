# Accessibility

Target: WCAG 2.2 AA.

| Category | Checks | Pass 1 | Pass 2 | Pass 3 |
| --- | --- | --- | --- | --- |
| Accessibility | 2013 | 1567 passed, 414 failed | 1866 passed, 2 failed | 1955 passed |

## How it was tested

- axe on every page at phone, tablet and desktop size.
- Keyboard only: skip link, menus, FAQ, shelves, sliders, carousels, Playground.
- Reduced motion, 200% zoom, widened text spacing, target size and frame names.
- Not tested with an actual screen reader (VoiceOver, NVDA) or by people with disabilities.


## Fixed

| ID | Defect | Fix |
| --- | --- | --- |
| DEF-005 | Three blocks never appear | Blocks fade in like the rest of the page |
| DEF-020 | Next menu cannot be used by keyboard | Keyboard handling added |
| DEF-021 | Two Tab stops per question and a hidden link from a template | One button per question |
| DEF-022 | Could not be used by keyboard | Real buttons, with visible focus |
| DEF-023 | No main area, main heading or skip link | Proper structure on every page; looks unchanged |
| DEF-024 | Pictures without a description | Descriptions written; decoration is marked as such |
| DEF-025 | Close and arrow links have no name | Names added |
| DEF-029 | Dots too small to tap | Larger tap area, same look |
| DEF-032 | “Reduce motion” ignored in places | Respected everywhere; the interactions stay for everyone else |
| DEF-033 | Text cut off when a visitor widens letter spacing | Heights follow the text |
| DEF-053 | Embedded pages have no name | Named; the check now covers them |


## Still open

- Moving rows and looping clips have no pause button (WCAG 2.2.2). The system setting “reduce motion” stops them.
- Embedded prototypes were blocked, so their own accessibility is unknown.


## Failing in the latest pass

_None._
