# A Math Battles · Slatebrook City

A classroom game. Students walk around a pixel-art stone town, challenge each other, and race through the **same A Math question inside your own apps**. Whoever finishes every step first wins 1 point. You host on the projector. It is a plain website (GitHub Pages) plus a free Firebase database. There is no server code.

## Firebase: switch it on (once)
Both games (E Math and A Math) share one free Firebase project, `math-battles-50a05`. Its settings are already inside both `index.html` files.

1. Open https://console.firebase.google.com/project/math-battles-50a05/authentication/providers and make sure **Anonymous** says *Enabled*. (Students never make accounts.)
2. Open the rules file on GitHub, https://github.com/wenjunthenwj/emath-apps/blob/main/battles/database.rules.json, and click the **Copy raw file** button.
3. Open https://console.firebase.google.com/project/math-battles-50a05/database/math-battles-50a05-default-rtdb/rules, delete everything, paste, and click **Publish**.

One rules file covers both games: E Math rooms are stored under `rooms`, A Math rooms under `amrooms`. A Firebase database holds only one set of rules, so always paste this combined file. The copies in `emath-apps/battles/` and `amath-apps/amath/battles/` are identical: change one, copy it to the other, then publish it again.

### Starting again with a new Firebase project
1. https://console.firebase.google.com → **Create a project** (Analytics can be off).
2. **Authentication → Get started → Sign-in method → Anonymous → Enable → Save.**
3. **Databases & Storage → Realtime Database → Create database**, Singapore (`asia-southeast1`), **locked mode**. Then paste the rules as above.
4. **Project settings (gear) → General → Your apps → Web (`</>`)**. Register an app without hosting and copy the `firebaseConfig` block, including `databaseURL`.
5. Replace `const firebaseConfig = {...}` in the `index.html` of **both** games.

## Putting changes online
The game is served by GitHub Pages from the default branch, like the other apps. Merging a change puts it online after a minute or two. Netlify is no longer used.

## Running a lesson
1. On the projector open https://wenjunthenwj.github.io/amath-apps/amath/battles/ and click **Create a room**. A 6-character code appears.
2. Students open the same site on their Chromebooks, type the code and their name and click **Join**. They are in the room straight away and design their character afterwards (**👕 My character** opens it again). The designer closes when you start the game. Up to 40 students.
3. Students can explore straight away. Click **Start game** to switch battles on (it works with 1 student or more).
4. **Lock joining** stops late or unknown joins (anyone already in can rejoin). **End game** (click twice) shows everyone the final leaderboard. Ended or not, the room closes by itself **24 hours** after it was created: nobody can join it any more, and its data is deleted then if someone still has the game open (within about 30 seconds), or else the next time you or any student who was in it opens the game. The number is `ROOM_HOURS` in `index.html` and `86400000` (milliseconds) in the rules; change both.
5. The projector shows the live map (students drawn large), the leaderboard and every live battle.

If the host tab is closed, the game keeps running. Use the same browser to come back.

## How students play
- **Walk:** arrow keys or WASD. Touch screens get an on-screen pad.
- **Challenge:** walk up to a classmate and press **E** (or click them). Pick **Sec 3**, **Sec 4** or **All A Math** (a mix of everything). For a Sec level, pick **All Sec 3** or **All Sec 4** for a mix of its topics, or one topic → **🎲 Mixed: all sections** or one section (or ⚡ Quick-fire) → a level, then **Send**. In a mixed battle every question comes from a different topic, picked at random, the same for everyone. They have 20 seconds to Accept or Decline. Players already battling show "⚔️ In a battle".
- **Battle:** both players see the identical question in the real app (same numbers, same steps). The progress bars show how many steps each player has done. The first to finish every step wins that question and gets **1 point**. If time runs out, nobody scores. Hints still work. "Show me / Show answer / Solve / New question / Test yourself" are switched off during battles.
- **Out of tries:** some apps (Circle Theorems) lock a question after too many wrong tries. That player is out for that question only.
- **Battle Arena (south-west):** 2–4 players stand in the same ring and one presses **E** to start a group battle.
- **Points and leaderboard:** students see their own points at the top left. The full leaderboard is a board in the middle of Clocktower Plaza: walk up to it and press **E** (or click it). After a battle everyone comes back to that spot.
- **Closed page:** a player who closes the page or is offline for 30 seconds has left the battle, and the last player still in wins.
- **Give up** (tap twice): the other player wins. In a group battle the others play on. Points still come only from questions won.

## Battle length

| Choice | Questions | Time per question | Longest possible |
|---|---|---|---|
| 1st level (Easy, Proper) | 3 | 4 min | about 12½ min |
| 2nd level (Medium, Factorise first) | 3 | 4 min | about 12½ min |
| 3rd level (Hard, Improper) | 2 | 4 min | about 8½ min |
| Mixed, Easy | 5 | 4 min | about 20½ min |
| Mixed, Medium | 4 | 4 min | about 16½ min |
| Mixed, Hard | 3 | 4 min | about 12½ min |
| ⚡ Quick-fire (typed answers, 3 tries each) | 5 | 45 s | about 4.5 min |

Change these in `index.html` under **GAME SETTINGS** (`APP_LEVELS`, `MIX_LEVELS`, `QUICK`). Long questions get more time through `time` in `topics.js` (Linear Law, Product and Quotient rule, Diff + Int combo, Coordinate Geometry diagrams, Logarithms word problems), so a battle with those can last longer than the table says.

## Anti-spam cooldown

Guessing is slowed down so random tapping does not pay off. After a wrong answer, multiple choice included, the whole question locks for **5 seconds** with a countdown, then 10, 15 and 20 seconds for further wrong answers on the same question.

- It only fires on a real wrong answer. Pressing Check with an empty box, or typing something the app can't read, shows the usual message with no lock.
- Quick-fire does the same: the answer box and Submit are disabled for the cooldown, on top of the 3-tries limit.
- Change it in `index.html` under **GAME SETTINGS**: `const COOLDOWN = { first: 5, add: 5, max: 20 };`. Set `first: 0` to turn it off.

## Topics
Every A Math topic on the hub is in `topics.js`, by Sec level and chapter, with the sections of its app. Battles open the **real apps** (`../<app>/`). There are no battle copies, so when an app is updated the game has the update too.

`battle-bridge.js` (in the main folder of the repo) runs inside an app during a battle; `progress.js` loads it only when the address has `?mb=1`. It gives everyone the same question, keeps students' saved progress untouched, hides the menus and answer-revealing buttons, opens the chosen section and level, and reports step progress to the game. The same file sits in emath-apps: change one, copy it to the other.

## Adding a new topic
1. In `topics.js`, copy a line and change it. The topic then joins the picker and the mixed battles by itself.
2. Open `<app>/?mb=1&seed=5&tab=<words on the tab>&mode=easy` for each section. The right question should open with no menus and no "New question", "Hint" or "Show solution" buttons, and the browser console should show no "Math Battles" error.
3. Play one question to the end in a real battle and check that it scores. If the game never hears that the question is finished, the app needs an entry in `CFG` in `battle-bridge.js` that says how to read its progress. Copy a similar app's entry.

## Data layout (Realtime Database)
```
amrooms/<CODE>/
  meta      hostUid, createdAt, status (lobby | playing | ended), locked
  players/<uid>   name, avatar, joinedAt, online, score, battle
  pos/<uid>       x, y, d, m          (kept separate so walking is cheap)
  battles/<id>    host, topic, sec, lvl, seed, n, secs, status, createdAt,
                  inv/acc/dec/gone (per student), st {cur, curStart},
                  q/<i>/w (winner, write-once), prog/<i>/<uid>, tries/<i>/<uid>
```

## What the rules protect
- Only signed-in users can read a room. Only the teacher who made a room can change its settings or delete it. Once a room is 24 hours old, any signed-in player can delete it, and nobody can join it.
- Students can only write their own name, character, position and online flag. Joining is blocked when locked.
- A score can only go up by 1 at a time, and only by its owner.
- Only a battle's own players can change it. A question's winner can be written once only, and only as yourself (or "none").
- Students cannot write someone else's progress, answer or score, or walk outside the map.

## Free plan usage
The free Spark plan gives 1 GB stored and 10 GB downloaded per month, with 100 simultaneous connections. A 40-student lesson uses roughly **0.5–1 GB per hour** of download. Old rooms are deleted by themselves (see above), which keeps storage small.

## Tested
Tested with the Firebase emulator and simulated students: joining, starting, challenges, the same question for everyone, live progress, scoring, mixed battles, quick-fire, decline, give up, a 3-player battle and results. Most sections were solved automatically or by hand to the end. Please try one real battle on two Chromebooks before the first lesson.
