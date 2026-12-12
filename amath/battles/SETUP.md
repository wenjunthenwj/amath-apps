# A Math Battles · Slatebrook City

A classroom game. Students walk around a pixel-art stone town, challenge each other, and race through the **same A Math question inside your own apps**. Whoever finishes every step first wins 1 point. You host on the projector. It is a plain website (Netlify) plus a free Firebase database. There is no server code.

## One-time setup (about 15 minutes)

### 1. Make a Firebase project
1. Go to https://console.firebase.google.com and click **Add project**. Call it something like `amath-battles`. You can turn Analytics off.
2. **Build → Authentication → Get started → Sign-in method → Anonymous → Enable → Save.** (Students never make accounts.)
3. **Build → Realtime Database → Create database.** Pick the Singapore region (asia-southeast1) and **Start in locked mode**.
4. Open the **Rules** tab. Delete everything, paste the whole of `database.rules.json`, and click **Publish**.
   *Paste the rules again every time this file changes.*
5. **Project settings (gear) → General → Your apps → Web (</>)**. Register an app (no hosting needed). Copy the `firebaseConfig` block.
6. Open `index.html` in a text editor. Near the top find `const firebaseConfig = {...}` and replace it with yours. Make sure it includes the `databaseURL` line (copy it from the Realtime Database page if it is missing). Save.

### 2. Put it online with Netlify
1. Go to https://app.netlify.com → **Add new site → Deploy manually**.
2. Drag the **whole folder** (`index.html`, `database.rules.json`, `SETUP.md` and the **`apps/` folder**) onto the page. Without `apps/` the battles cannot open your apps.
3. **Site configuration → Change site name** → e.g. `amath-battles` (gives `amath-battles.netlify.app`).
4. Back in Firebase: **Authentication → Settings → Authorised domains → Add domain** → `amath-battles.netlify.app`.

To update later, drag the folder onto **Deploys** again.

## Running a lesson
1. On the projector open the site and click **Host a new game**. A 6-character code appears.
2. Students open the same site on their Chromebooks, type the code and their name, make a character and click **Join**. Up to 40 students.
3. Students can explore straight away. Click **Start game** to switch battles on (it works with 1 student or more).
4. **Lock joining** stops late or unknown joins (anyone already in can rejoin). **End game** (click twice) shows everyone the final leaderboard.
5. The projector shows the live map (students drawn large), the leaderboard and every live battle.

If the host tab is closed, the game keeps running. Use the same browser to come back.

## How students play
- **Walk:** arrow keys or WASD. Touch screens get an on-screen pad.
- **Challenge:** walk up to a classmate and press **E** (or click them). Pick a topic → a section (or ⚡ Quick-fire) → a level → **Send**. They have 20 seconds to Accept or Decline. Players already battling show "⚔️ In a battle".
- **Battle:** both players see the identical question in the real app (same numbers, same steps). The progress bars show how many steps each player has done. The first to finish every step wins that question and gets **1 point**. If time runs out, nobody scores. Hints still work. "Show me / Show answer / Solve / New question / Test yourself" are switched off during battles.
- **Out of tries:** some apps (Circle Theorems) lock a question after too many wrong tries. That player is out for that question only.
- **Battle Arena (south-west):** 2–4 players stand in the same ring and one presses **E** to start a group battle.
- **Give up** ends your part of a battle (tap twice).

## Battle length

| Choice | Questions | Time per question | Longest possible |
|---|---|---|---|
| 1st level (Easy, Basic, Algebra) | 3 | 2 min 30 s | about 8 min |
| 2nd level (Medium, Improper, lg / ln) | 3 | 3 min | about 9.5 min |
| 3rd level (Hard, O-Level, Mixed) | 2 | 5 min | about 10.5 min |
| ⚡ Quick-fire (typed answers, 3 tries each) | 5 | 45 s | about 4.5 min |

Change these in `index.html` under **GAME SETTINGS** (`APP_LEVELS`, `QUICK`).

## Anti-spam cooldown

Guessing is slowed down so random tapping does not pay off. After a wrong answer, the question locks for **4 s**, with a "Not quite. Read the feedback" banner and a countdown. Each further wrong answer in the same battle adds **2 s** (4, 6, 8 …), up to **15 s**. While locked, every tap, click and key press in the app is ignored. The question timer keeps running, so spamming wastes the student's own time.

- It only fires on a real wrong answer. Pressing Check with an empty box, or typing something the app can't read, shows the usual hint with no lock.
- Quick-fire does the same: the answer box and Submit are disabled for the cooldown, on top of the 3-tries limit.
- Change it in `index.html` under **GAME SETTINGS**: `const COOLDOWN = { first: 4, add: 2, max: 15 };`. Set `first: 0` to turn it off.

## Topics included (12)
Binomial Theorem, Differentiation, Integration (both use Calculus Drag and Drop), Circle Theorems (drills + proof builder), Discriminant, Linear Law, Logarithms, Partial Fractions, Polynomials, Connected Rates, Trigonometry (TrigLab), Trig Graphs. Each has a ⚡ Quick-fire option.

The `apps/` folder holds **battle copies** of your apps. Your original apps are not changed. Each copy has one extra line after `<meta charset>`:
```
<script src="battle-bridge.js"></script>
```
Calculus has one extra line near the end that lets the bridge read its progress. Circle Theorems has one extra word (`revealed`) in its existing test hook.
The bridge does nothing when an app is opened normally. In a battle (`?mb=1`) it seeds the random numbers so both players get the same question, keeps students' saved progress untouched (it uses a temporary in-memory store), hides the app's menus and answer-revealing buttons, opens the chosen section and level, and reports step progress to the game.

**If you update an app:** copy the new file into `apps/` (same file name), add the line above again, and redeploy. For Calculus and Circle Theorems, also re-add the small extra bits (ask Claude to redo the battle copies).

## Adding a new topic
1. Copy the app into `apps/` and add the bridge line.
2. In `apps/battle-bridge.js`, add an entry to `CFG` for the file name: how to open a section and level (`start`) and how to read progress (`prog`). Copy a similar app's entry.
3. In `index.html`, under **HOW TO ADD A NEW TOPIC**, add an entry to `TOPICS` with the sections (and optionally `levels` and a quick-fire `make` function).

## Data layout (Realtime Database)
```
rooms/<CODE>/
  meta      hostUid, createdAt, status (lobby | playing | ended), locked
  players/<uid>   name, avatar, joinedAt, online, score, battle
  pos/<uid>       x, y, d, m          (kept separate so walking is cheap)
  battles/<id>    host, topic, sec, lvl, seed, n, secs, status, createdAt,
                  inv/acc/dec/gone (per student), st {cur, curStart},
                  q/<i>/w (winner, write-once), prog/<i>/<uid>, tries/<i>/<uid>
```

## What the rules protect
- Only signed-in users can read a room. Only the teacher who made a room can change its settings or delete it.
- Students can only write their own name, character, position and online flag. Joining is blocked when locked.
- A score can only go up by 1 at a time, and only by its owner.
- Only a battle's own players can change it. A question's winner can be written once only, and only as yourself (or "none").
- Students cannot write someone else's progress, answer or score, or walk outside the map.

## Free plan usage
The free Spark plan gives 1 GB stored and 10 GB downloaded per month, with 100 simultaneous connections. A 40-student lesson uses roughly **0.5–1 GB per hour** of download. Delete old rooms now and then (Realtime Database → Data → `rooms` → delete) to keep storage small.

## Tested
Tested before delivery with the Firebase emulator and 3–4 simulated students: joining, starting, challenge → accept, identical questions in both players' apps, live step progress, first-to-finish scoring, the next question, results and leaderboards, quick-fire, decline, give up, a 3-player ring battle, lock and end. Cheating attempts (editing someone else's score, overwriting a winner, writing another player's progress, ending the game as a student, walking off the map) were all rejected by the rules. Every app × section × level was checked to give the same question for the same seed. The finishing of steps was simulated, not played by hand, so please try one real battle on two Chromebooks before the first lesson.
