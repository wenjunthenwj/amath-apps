# Math Apps

Interactive revision apps for Singapore O-Level Additional Mathematics (Sec 3 and 4), with a hub that tracks progress across every topic.

**Live site:** https://wenjunthenwj.github.io/amath-apps/

## What's here

| Folder | App |
|---|---|
| `index.html` | The hub: topic map, progress, suggested next topic, backup/restore |
| `progress.js` | Small tracker every app loads; saves visits, time, checks and Test yourself scores in the browser |
| `lookback.js` | Loaded by `progress.js`: a finished step keeps its question, options and pictures one click away. Same file in emath-apps; change one, copy it to the other |
| `answer-picture.js` | Loaded by `progress.js`: `HubPic` draws the picture that a finished question shows on visual topics (graphs, number lines, dot diagrams). Same file in emath-apps; change one, copy it to the other |
| `confetti.js` | Loaded by `progress.js`: a silent half-second confetti burst when a student solves a question. Same file in emath-apps; change one, copy it to the other |
| `save.js` | Loaded by `progress.js` and the hub: keeps each student's progress in Firebase and brings it back on any device. Holds the reset (`YEAR`). Same file in both repos; change one, copy it to the other |
| `live.js` | Loaded by `progress.js` and the hub: sends signed-in students' practice to the teacher dashboard and shows assigned units. Same file in emath-apps, which also holds the dashboard (`teacher/`, see its SETUP.md) |
| `battle-bridge.js` | Loaded by `progress.js` only inside a Math Battles battle (`?mb=1`): same question for everyone, no menus, reports progress. Same file in emath-apps and amath-apps |
| `kit/` | Shared house style, Explore, progress bar and cheat sheet code, built into every app |
| `amath/quadratic/` | Ch 1 Quadratic Functions Lab |
| `amath/discriminant/` | Ch 2 Discriminant Lab |
| `amath/surds/` | Ch 3 Surds Manipulator |
| `amath/polynomials/` | Ch 4 Polynomial Quest |
| `amath/partial-fractions/` | Ch 4 Partial Fractions Lab |
| `amath/binomial/` | Ch 5 Binomial Theorem Sniper |
| `amath/logarithms/` | Ch 6 Logarithms Lab |
| `amath/coordinate-geometry/` | Ch 7 Coordinate Geometry Explorer |
| `amath/linear-law/` | Ch 8 Linear Law Lab |
| `amath/trigonometry/` | Ch 9–10 Trigo Master |
| `amath/calculus/` | Ch 11–16 Calculus Step by Step |
| `amath/plane-geometry/` | Ch 17 Circle Theorems and Proofs |
| `amath/battles/` | A Math Battles class game (Firebase; see its SETUP.md) |

## Updating an app

Replace the app's `index.html` with the new version. Keep two things so the hub keeps tracking it:

1. `<script src="../../progress.js"></script>` right after `<head>`.
2. In the Test yourself finish code, after the score is saved: `window.HubProgress && HubProgress.test(score, maxMarks, 'optional test name');`

The part of each app between `<!-- KIT -->` and `<!-- /KIT -->` comes from `kit/`. Change `kit/house.js`, `kit/house.css`
or the app's own `kit/x-<app>.js` and `kit/x-<app>.css`, then run `python3 kit/build.py` (or `python3 kit/build.py surds`).
Do not edit that block by hand.

## Adding a new subject later

Make a folder such as `emath/<topic>/index.html`, add the same script tag, and add the topic to the `TOPICS` list in `index.html`.

## Progress

Progress is kept in `localStorage` (key `mathhub.v1`) and, for signed-in students, in Firebase (`save.js`), so it comes back on any device. It is erased only when the owner asks: change `YEAR` in `save.js`, in both repos. For signed-in students, Test yourself stars go to the Star Tracker (see below) and practice goes to the teacher dashboard (`live.js`). Use **Back up progress** and **Restore from backup** on the hub to move between devices.

## Stars and the Star Tracker

After every Test yourself the app shows a star rating: 3 stars above 90%, 2 stars above 50%, 1 star above 20%.
The hub shows each topic's best stars.

If the student signed in on the hub, a new best is also sent to the Star Tracker spreadsheet through the
Google Apps Script in `stars-sync.gs`. The script writes the stars in the student's row under the column
`<chapter>A` (for example `11A` for Chapter 11) on the ` data` tabs for the student's level (the first digit of the class: 4E1 goes to the `S4` tabs, 1C2 to `S1`), only if it beats what
is there. Names that are not in the sheet, and chapters with no column, are skipped. Every attempt is listed
on a `Stars log` tab.

The same script also takes G1 Computing stars from the G1 Computing hub on the personal website
(`wenjunthenwj.github.io/g1-computing`). Those arrive with `subject: "G1 Comp"` and a column such as `PHONEBILL`
(a Mark My Sheet homework) or `Theory Excel` (a Theory Tester topic tab), and go to the `S4 G1 Comp data` tab
whatever class the student typed.

Setup: open the sheet, Extensions > Apps Script, paste `stars-sync.gs`, Deploy > New deployment > Web app,
Execute as Me, Who has access Anyone. Put the `/exec` URL in `STARS_URL` near the top of the stars section in `progress.js`.

## Owner mode

Sign in on the hub with name **WONJON** and class **axolotl** to get an Owner toolbar in every app (`owner.js`):
reveal the next step, solve the whole question (so every part and step can be revisited in any order),
swap a Test yourself question for a new example, and a Question types overview of every tab and level.
This is a convenience switch, not security: the check runs in the browser.
