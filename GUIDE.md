# Stick and Tired: episode guide

Read this before making an episode. It is the rulebook for the channel and the manual for the kit.

- Channel: **Stick and Tired** · handle **@stickandtiredtv** (set in `src/kit/brand.ts`)
- Format: vertical Shorts, 1080x1920, 30 fps, 30 to 40 seconds
- Host: one stickman. White round head, red bow tie, royal-blue hat with a gold band. He is tired of the news and says so.
- Every episode ends the same way: he lies down and falls asleep under the channel name and handle (`<Outro>` + `act.sleep` + `<Zzz>`).

---

## 0. Start of a session

1. Get the kit: clone `github.com/Covell12/stick-and-tired-kit` (attach the repo to the session with push access).
2. `bash tools/setup.sh` once per workspace: installs packages and downloads the voice and speech-check models into `models/` (about 1.3 GB, from npm, PyPI and GitHub only).
3. Read this guide. Look at `docs/poses.jpg`, `docs/sets.jpg`, `docs/props.jpg` and watch or sample `docs/reference_episode_nvidia.mp4`: that is the approved look.
4. Read section 10 (lessons already learned) so the same mistakes are not repeated.
5. When an episode is finished and approved, commit and push it so the next session starts from it.

Things only the owner can provide: the story choice if they have one, sign-in to ElevenLabs and YouTube in Chrome, a connected Downloads folder, and the yes for each upload.

## 1. Workflow (do the steps in order; do not skip the checks)

| # | Step | Command / file | Check before moving on |
|---|------|----------------|------------------------|
| 1 | Research the story | web search, 2+ independent sources; write them in `sources.md` | Every fact you will say or show has a source. Dated timeline of 30+ facts written down (section 8). |
| 2 | New episode folder | `python3 tools/new_episode.py <name>` | Folder exists, episode is listed in `src/episodes/index.ts` |
| 3 | Write the script | `src/episodes/<name>/script.json`, then `python3 tools/script_check.py <name>` | Section 2 rules. The check prints OK (16+ spoken facts, 8+ screen facts, estimate under 43.5 s). Read it out loud once. |
| 4 | Voice it | ElevenLabs (section 3b), or built-in: `python3 tools/voice.py <name>` | **Read `voice_report.txt`. Section 3.** Redo until every warning is fixed or explained. |
| 5 | Choreograph | `src/episodes/<name>/Episode.tsx`; pick the look and build this episode's new set first (section 4, "Sets") | Section 4 rules. `npx tsc` passes. New set is in the gallery and the set log (unless the owner said "make it fast"). |
| 6 | Look at it | `python3 tools/sheet.py <name>` then open every `out/sheets/<name>_N.jpg` | Section 5 checklist. Fix and repeat. |
| 7 | Render | `bash tools/render.sh <name>` → `out/<name>.mp4` | Duration, 1080x1920, loudness near -14 LUFS (the script prints them) |
| 7b | Check the motion | `python3 tools/motion_check.py <name>` | Prints OK (section 4, "Motion"). |
| 7c | Make the thumbnail, look at it at feed size | `src/episodes/<name>/thumb.tsx`, `bash tools/thumb.sh <name>` → `out/thumbs/<name>.jpg`, then `python3 tools/thumb_sheet.py` → `out/thumbs/_sheet.jpg` | Section 7b. Open the JPEG full size AND the sheet. Words and his face read at feed size, nothing outside the safe zone, every word true of the video. |
| 8 | Upload as Private | `bash tools/upload_copy.sh <name>`, then section 7 (thumbnail included) | No need to ask first. Saved as Private with its custom thumbnail; owner told the title and settings |
| 9 | Publish | Section 7 step 9 | Only on the owner's yes for that video |

---

## 2. Script rules

The script is the part most likely to sound machine-written. It must sound like a tired, funny person telling a friend what happened.

**Voice**
- First person, spoken, plain words, contractions. He is worn out by the news, not excited by it.
- Short sentences, one event each. 100 to 118 words in 11 to 13 sentences (up to 120 words at voice speed 1.15), no sentence over 16 words. The video stays at 40 to 43 seconds.
- Open with the whole story in one sentence. No greeting, no wind-up.
- The last line is him giving up and going to lie down, and the outro shows him asleep. The owner likes this ending; it is the channel's sign-off. Never end on a lesson.

**Density and arc** (owner, Nov 29, 2026: far more facts in the same forty seconds, still funny, one clear story)

A viewer should finish the Short able to retell the story with its dates and numbers. The Iran episode said about 11 facts in 112 words. The target now is 16 or more said and 8 or more shown, in the same running time. The words do not go up much; the facts per word do.

- **Every sentence states a sourced fact**: a date, a number, a name, a quote or an event. At most 2 sentences carry none: one deadpan aside and the sign-off.
- **Two layers.** The voice says the event. The screen adds what the voice has no time for: the exact date on the calendar, the exact figure on a chip, who brokered it, the vote count, the share-price move, the name of the document. Screen facts are sourced like spoken ones.
- **One number per sentence out loud**, rounded ("about eighty billion"). The exact figure goes on screen ("$81.3B"). A second number in the same sentence goes on screen too.
- **Screen text must be readable**: 6 words or fewer, on screen at least 1.5 seconds, no more than 2 new items per sentence, and never on top of the caption or under the hat.
- **Fold detail into the sentence instead of adding a sentence.** "In April, Pakistan brokered a two-week ceasefire" carries three facts in eight words. "In April there was a ceasefire" carries one.
- **Cut every sentence that only connects.** "So here's what happened next" is two seconds with no fact in it.
- **Time order.** Tell it in the order it happened, each sentence starting from when ("In May", "Two weeks later", "On Thanksgiving"). The only thing out of order is the first sentence.
- **Same name every time.** Introduce each side once with its full name, then use one short name for it. No pronoun where two sides could be meant.
- **Pace.** Measured on three episodes: the voice says about 14 letters a second at speed 1.1 (roughly 3.2 short words, or 2.8 long ones) and pauses about 0.3 s after each sentence. Forty-two seconds holds about 500 letters: 115 plain words, or 105 when the story is full of long words and abbreviations read letter by letter ("S.E.C.", "U.N."). More sentences means more pauses; 12 full sentences carry more than 15 short ones. Voice speed 1.1, or 1.15 at most. Do not buy room by speeding up the voice. With the built-in voice, set `gap` to 0.15 to 0.3 s, and 0.45 s once, before the turn.

The arc, with rough times. Every episode has all seven beats:

| Beat | Time | What it does | Facts |
|---|---|---|---|
| 1 Hook | 0 to 4 s | The whole story in one sentence, with the contradiction and one number in it | 2 |
| 2 Setup | 4 to 9 s | Who, what, since when. The one piece of background a stranger needs | 2 to 3 |
| 3 Build | 9 to 24 s | The events in time order, one per sentence, each with its date. 5 to 7 sentences | 6 to 8 |
| 4 Turn | 24 to 29 s | The event that undoes the ones before it. The longest pause sits just before this | 2 |
| 5 Now | 29 to 34 s | Where it stands today: each side's latest position, with this week's date | 2 to 3 |
| 6 Stakes or next | 34 to 38 s | What it costs (a number) or the next dated thing: a hearing, a deadline, a vote | 1 to 2 |
| 7 Lie down | 38 to 40 s | The sign-off, then the outro | 0 |

Jokes still come from the same three places (below). Density is not a reason to drop them: the flat facts next to each other are the joke, and the aside goes right after the turn.

In `script.json` each sentence lists what it says and shows, so the count is checked and the choreography step knows what text to put up:

```json
{"id": "s3", "text": "In April, Pakistan brokered a two-week ceasefire.", "gap": 0.2,
 "facts": ["April: ceasefire agreed", "two weeks long", "Pakistan mediated"],
 "screen": ["calendar APR 8", "chip: talks held in Islamabad"]}
```

A full example with 20 spoken and 13 shown facts in 105 words: `docs/example_dense_script.json` (the Iran story rewritten to this standard, from the same `sources.md`).

`python3 tools/script_check.py <name>` counts words, facts and estimated length, flags sentences with no fact, too many numbers or a banned phrase, and fails under 16 spoken or 8 screen facts. Every entry in `facts` and `screen` must be a row in `sources.md`. Every `screen` entry must appear in `Episode.tsx`.

**Where the jokes come from**
- The facts themselves, stated flat. If an institution contradicted itself, say both things next to each other and stop.
- His reaction: one short deadpan aside per story beat at most ("I don't know what indirectly means either.").
- The animation. Spit takes, fainting, the hat popping off. The narration stays dry while the picture does the silly part.

**Never write** (these read as AI or as a hype channel)
- Wind-ups and signposts: "buckle up", "let's dive in", "here's the thing", "here's where it gets weird", "but wait", "plot twist", "spoiler alert", "you won't believe"
- A question he answers himself: "The result? Chaos." / "Moral of the story? ..."
- Lists of three for rhythm, alliteration strings, rhymes: "Resigned. Ruled out. Rehired."
- "It's not X, it's Y" reversals. Closing morals, summaries, calls to "stay tuned".
- Hype adjectives: wild, insane, crazy, shocking, stunning, massive, bombshell.
- A pun in every line. One in a whole episode is plenty, and the title already has one.
- Explaining the joke.

**Facts and fairness**
- Say only what the sources say. Allegations stay allegations ("officials suspect", "according to").
- Quotes on screen are real quotes, short, with who said it and when. Never invent a quote or put words in a real person's mouth.
- Do not draw real people. Show documents, headlines, calendars, objects, and the host reacting.
- Jokes aim at what institutions did, not at anyone's private life, family, looks or background.
- Politics: report what was said and done, both directions treated the same. No verdicts.

### 2b. Formats (owner, Nov 30, 2026: "completely different genres")

Not every episode is a news item. Put `"format"` on the first item of `script.json`; `tools/script_check.py` sets its thresholds from it. Rotate the formats so three in a row are never the same.

| Format | What it is | Shape | Check thresholds | Reference episode |
|---|---|---|---|---|
| `news` | something that happened this week | what happened, the detail, the catch, the other side, tired sign-off | 16 spoken facts, 8 screen-only | `google-rent`, `ai-planet` |
| `explainer` | how one system works | a question, ONE picture built up step by step (never two metaphors), the real name, the catch, one real example from the news | 12 spoken, 6 screen-only | `locked-box` |
| `story` | a true story from history | the punchline first, then the events in order with dates, the final count, what happened after | 16 spoken, 6 screen-only | `emu-war` |
| `list` | a countdown of three | say what is being ranked, then number three, two, one, each with its number and one odd detail, then the comparison with the viewer | 14 spoken, 6 screen-only | `no-sleep` |
| `ranking` | a tier list (added Dec 4, 2026) | frame 1 already shows the empty tier board and the first item in motion; each item gets a live counter that stops on its sourced value, one line on why, and its icon slams into its row; a twist at the end, then a line asking for the viewer's ranking in the comments, the lie-down outro, and the last frame cuts back to frame 1 | 14 spoken, 6 screen-only; the quiz's machine-text check (dashes, ellipses, semicolons, colons, question marks) on script and screen text; a "comment" line in the last three | `planet-ranking` |
| `quiz` | "one of these is fake" (added Dec 3, 2026) | frame 1 already shows round one; three rounds of two claims (one true, one invented), a silent 3 s countdown, the fake stamped, the true one proved; a closing line asking for the score in the comments; the last frame cuts back to frame 1 so the Short loops | 9 spoken, 6 screen-only, 30 to 40 s with the countdowns | `myth-quiz` |
| `whatif` | a physics thought experiment, "what if everyone ..." (added Dec 4, 2026) | frame 1 already shows the setup in motion with a counter or gauge on screen (a countdown over the crowd); one step of the physics per sentence, each number computed in code from sourced inputs (`physics.py` in the episode folder, arithmetic in `sources.md`); the payoff is the part nobody thinks about (getting home), then the lie-down | 12 spoken, 6 screen-only, 70 to 100 words, 30 to 42 s; machine-text checks as for `records`; the voice text must stay within 560 characters (overnight narration budget) | `everyone-jumps` |
| `records` | "i tried to match world records" (added Dec 4, 2026) | frame 1 already mid-attempt with the counter rolling; per record he tries, a counter measures him, he fails in a physical way, then the record arrives TO SCALE beside him as a ghost stickman (white silhouette labelled "world record", never the real person); fastest at the end, the most absurd-to-scale record as the payoff, the sign-off loops back to the first record | 14 spoken, 6 screen-only, plus the quiz's machine-text checks (dashes, ellipses, semicolons, colons, question marks) on the script and the screen text | `record-scale` |
| `spot` | spot the difference (added Dec 4, 2026; no voice) | frame 1 already shows round one with the timer running; two copies of a drawn room stacked, three rounds that get shorter (10, 8, 6 s) with a countdown ring, a draining bar and a "0/3" counter; at zero red rings pop onto the differences one by one; an end card asks for the count in the comments, then round one slides back in so the Short loops | `script.json` lists only the on-screen lines (`"format": "spot"`): machine-text checks, sentence case, 6 words a line, a comment line on the end card; `edit.json` lists scene times for `sheet.py` | `spot-difference` |
| `wyr` | "would you rather" with real numbers (added Dec 4, 2026) | frame 1 already shows round one split red and blue with the timer draining; per round the host reads both options (`"options": true`, no fact needed), polls the crowd with a mic while the paddles flip and the vote bar slides, then the sourced fact rolls in on a counter, the vote bar swings and WINNER lands on the other card; three rounds, a line asking which they'd pick in the comments, the lie-down outro | 7 spoken, 8 screen-only (narration capped at 560 characters), 30 to 42 s, three `options` sentences, a "comment" line in the last three, the machine-text checks (dashes, ellipses, semicolons, colons, question marks) on script and screen text | `would-you-rather` |
| `speedrun` | "speedrun of history" (added Dec 4, 2026) | frame 1 already has the clock running (year counter, progress bar, timer) on the first scene; the clock is LINEAR over a fixed span (earth-speedrun: 4.54 billion years in exactly 30.00 s), so every event sits at its true place and the late ones pile up at the end; the voice names events as they pass (use gaps of 0.5 s or more to line sentences up with the fixed clock; a long pause on a dull stretch is part of the joke); payoff = how small the last part is on that clock, worked out exactly in `sources.md`; then the lie-down | 14 spoken, 8 screen-only, plus the machine-text checks (dashes, ellipses, semicolons, colons, question marks) | `earth-speedrun` |
| `illusion` | an optical illusion the viewer does with their own eyes (added Dec 4, 2026; no voice) | frame 1 already shows the negative picture with a red dot and a countdown ring running, short instructions at the top; a still 20 s stare, ONE cut to plain white with a small "Now look here" line and a mark where the dot was, held 7 s; then the real picture rises in, a slider compares the negative with the real colours, one plain line on why it works, a comment line, and the negative slides back so the last frame cuts into frame 1 | `script.json` lists only the on-screen lines (`"format": "illusion"`, same checks as `spot`); `edit.json` lists scene times for `sheet.py` and the still windows in `still_ok` for `motion_check.py` | `afterimage` |
| `pause` | "pause the video" challenge, no voice (added Dec 4, 2026) | frame 1 already running with the challenge line on screen; three rounds that get harder, each with ONE target frame that really is in the file (a stopwatch on exactly 10.00, a one-frame blink, a falling hat on his head for one frame), a whoosh into each round, the host reacting between rounds with one sourced chip, an end card asking for the viewer's best try in the comments, the lie-down, and the last frame wiping back into frame 1 | `edit.json` with `"format": "pause"` (no script): `tools/edit_check.py` (or `script_check.py`, which hands a no-voice episode to it) checks 30 to 42 s, the machine-text patterns and no question marks, a source on every line that states a fact, a comment line at the end | `pause-challenge` |
| `pov` | "POV: you're a $1 bill" (added Dec 4, 2026) | a second-person story that follows ONE thing through its life, the host playing the thing (a bill with his face in the oval, hat and bow tie kept); frame 1 already mid-event with a life counter on screen (`LifeHud`: life bar in years, a second counter); one stop per sentence, each a sourced fact, the counter moving with the story; the end is the start (the last scene prints a new one), the lie-down outro, so the Short loops | 14 spoken, 6 screen-only, the machine-text checks (dashes, ellipses, semicolons, colons, question marks), and at least half the sentences say "you" or "your" | `dollar-pov` |
| `day` | "a day in the life, history edition" (added Dec 4, 2026) | frame 1 already mid-day (he is marching) with the hook on screen and a day clock in the corner running; then the day in time order from waking to night, one stop per sentence with its sourced number on a counter or chip; the payoff is what the job paid and how long it lasted; lie-down outro | 14 spoken, 6 screen-only, plus the machine-text checks (dashes, ellipses, semicolons, colons, question marks) on the script and the screen text | `roman-day` |
| `myth` | "myth math experiment" (added Dec 4, 2026) | frame 1 already mid-experiment with the counter running and the claim on screen; the number grows live (a fold counter and thickness counter computed from the stack on screen) past real comparison stops drawn at true scale; then the real-world twist (the actual record, the physical limit) and his own failed attempt; the sign-off loops back to the start | 14 spoken, 6 screen-only, plus the records format's machine-text checks; every derived number from a script in the episode folder (`fold_math.py`) pasted into `sources.md` | `paper-fold` |

- What if: credit whose question it is if it is someone's (Randall Munroe's xkcd What If for everyone-jumps). Say "about" for every input that is an average (body mass, jump height) and keep the inputs in one script so a changed figure changes every number. Show the same quantity on screen for the whole episode (the `MoveGauge`), so the payoff has something to compare against.
- Ranking: the tier letters are the host's opinion, the values on the counters are sourced; say so in `sources.md`, and never claim an order inside a tier that the sources don't give (five planets "under a second" share one tier note). Keep the board on screen the whole time (`TierBoard` in `src/kit/planets.tsx`), show the value on the counter and as a row label, and order the items for drama (start mid-table, put the obvious top item early as a joke, end on the most extreme). Use `"about"` and "under" wherever the sources only give an estimate.
- Illusion (afterimage): the picture must not move AT ALL during the stare: no `alive()` breathing or blinks, no moving set parts (pass a fixed `t`), no camera drift or punch-ins, no shake. The white hold is still too. Invert colours with `Invert` (exact 255 minus each channel), not by hand. Safety: no flashing, strobing or rapid colour changes; one cut to white is the only sudden change, and the reveal slides in. Put all the motion (waves, slider, turning sun) after the white hold, and list the stare and the white hold in `edit.json` `still_ok` so `motion_check.py` excuses them and says so. Explain the effect in one plain line with a source (cone adaptation).
- Explainer: say whose picture it is if it is someone's (the glove box is Craig Gentry's). Draw the picture as one component driven by the clock, as `GloveBox` in `locked-box` does, and label the steps "step 1, 2, 3" on screen.
- Story: one encyclopedia page is not enough for numbers; check each number against its cited source when there is time, and say in `sources.md` when there was not.
- List: keep ONE chart on screen for the whole episode and add a row per item (`Row` in `no-sleep`), so the ranking is visible at a glance; say in `sources.md` that it ranks these three, not everything. Science facts that do not change can be the topic; each still needs its study or source.
- Every format keeps the run-in, the captions and the "lie down" ending, except `quiz`, `spot` and `illusion` (no voice, no captions), which open on the question or the first round (or the picture to stare at) and loop (Dec 3, 2026 brief: "no intro, no title card"; "last frame should cut cleanly back into a look that matches frame 1").
- Quiz: mark each claims sentence `"countdown": true` and give it a `gap` of 3.2 s or more (the ring runs 3 s); put `"tail": 0.9` on the first item so the voice track ends 0.9 s after the last word, and give the last item `"gap": 0`. Every true claim needs two sources; every fake needs a source showing it is false, and must not be a common misconception people would defend. Read the cards top then bottom in the same order the voice says them, and move the true one between top and bottom across rounds. `script_check.py` fails dashes, ellipses, semicolons and colons in the quiz script and screen text. In `Episode.tsx` pass `loop` and `drift={0}` to `Short`, and key the host and camera back to their frame-1 values at the loop cut (`myth-quiz` is the worked example).
- Pause challenge: compute every readout and every target from the integer frame number, never from a float time (`H1` and `hundSince` in `pause-challenge`), and assert in the file that the target occurs on exactly one frame. Turn off `alive()` blinks in a blink round and force the eyes open on every other frame; make the round after a target never show the target state again (he does not put the hat back on). Build a moving target backwards from where it must be on the target frame (`hatSeat`), and make the frames either side visibly wrong (about 40 px or 20 degrees). After rendering, decode the target frame and its neighbours from the mp4 and look at them.

### 2c. The EDIT format (owner, Dec 1, 2026)

A second kind of Short: about **20 seconds**, **music only** (no narration, no ElevenLabs), **real photos and video clips** cut on the beat, a few words on each shot, and the host only on the end card, lying down. Reference: `nvidia-edit`. Components: `src/kit/Edit.tsx`.

| Step | What | Tool |
|---|---|---|
| 1 | Pick a story already covered or in the news. Write 9 to 12 shots: one fact per shot, at most 9 words, plus a date tag. Put the turn of the story on the music's drop. | `src/episodes/<ep>/edit.json` (`cards`: `beats`, `media`, `text`, `tag`, `source`) |
| 2 | Find pictures and clips (rules below) and one music track. Save each file to `public/<ep>/media/`, and its title, author, licence and page in `edit.json` `media`. | Wikimedia Commons in Chrome; its API gives licence and author for each file |
| 3 | Cut 20 to 22 s of the track around the drop into `public/<ep>/music.mp3`, then find the beats. | `python3 tools/edit_beats.py --scan <track>`, then `python3 tools/edit_beats.py <ep>` |
| 4 | Check the shot list: length, words per shot, a source on every shot, every file listed and licensed, a shot starting on the drop. | `python3 tools/edit_check.py <ep>` |
| 5 | Write `Episode.tsx` (copy `nvidia-edit`), contact sheets, render, upload copy. | `tools/sheet.py` (knows edit.json), `tools/render.sh`, `tools/upload_copy.sh` |
| 6 | `sources.md` and `public/<ep>/CREDITS.md`; credits in the description. | |

**Getting media into the workspace.** The workspace shell usually can't download from Wikimedia Commons or other sites, so fetch through Claude in Chrome: open the site (e.g. commons.wikimedia.org), find files with its API (`/w/api.php?action=query&list=search&srnamespace=6&srsearch=<words> filetype:video`, then `prop=imageinfo&iiprop=url|size|extmetadata` for URL, licence and author), and in the page run JavaScript that fetches the chosen files, joins them into one pack (`[uint32 header length][JSON list of {name, len, title, lic, artist, page}][bytes...]`), and adds a big visible download link to the page. Click the link with the computer tool (a script click does not download). Then list the connected Downloads folder (`device_bash ls $HOME/mnt/Downloads`), stage the pack with `device_stage_files`, and unpack it with `python3 -I tools/unpack_pack.py <pack> <new empty folder>`. Tell the owner the pack file can be deleted from Downloads.

**Media rules (fixed):**
- Licences: public domain, CC0 or CC BY only (the repo is public, so files must be ones we may republish). No CC BY-SA or NC, no news-agency photos, TV clips, screenshots of articles, or "free" stock sites whose licence forbids redistribution (Pixabay, Mixkit, Pexels).
- **No photos or footage of real people that we find ourselves.** Use places, objects, buildings, documents, charts. Crop out people in the background, or skip the file. A photo of a named person goes in only when the owner sends it: save it in `public/<ep>/owner/` (git ignores that folder, so it never reaches the public repo), list it in `media` with `"owner_supplied": true`, and give it no credit line. Owner photos are small; show them whole with `inset: 1` (over black for a studio portrait, over a blurred copy otherwise) rather than cropping and blowing them up. Never use a photo of a private person, or of someone accused of a crime and not charged, even if sent.
- Credit every CC BY item on screen while it shows (`<Credit>`), and every item in the description and `CREDITS.md`.
- A generic picture (a stock boardroom) must not look like the real place: say so in `sources.md`.
- Charts: real numbers only, each in `sources.md` with its source; derived numbers marked as such.

**Text after the drop (owner, Dec 1, 2026):** once the edit part starts, the words are only statistics and short quotes or phrases: a number (`$97.17`, `+34%`), a quote of at most 6 words, or a phrase of at most 4; context goes in the date tag (4 words at most, e.g. `NOV 19 · OPEN`), not in a sentence. The lead-in may still set the story up in two short lines. A lone stat is set big by `EditRun`. `tools/edit_check.py` fails anything longer. The five edits made before this rule carry `"before_text_rule": true` and are not re-cut (owner: change the kit, not finished videos).

**Lettering (owner, Dec 1, 2026: "no AI font").** Bold Poppins in capitals with a thick black outline and a scale slam is the look of mass-produced AI videos, so edits no longer use it. Edit text is Instrument Serif (SIL Open Font License, `public/fonts/`), in sentence case as you'd type it, quotes in italic, white with only a soft shadow, cutting in on the beat with a short blur. A lone number or short phrase is set large; two lines are set smaller. Tags are small italic serif; credits and chart labels use the serif too (pass `font={SERIF}` to `LineChart`). `EditRun` does all of this for edits not marked `before_text_rule`; the checker fails lines written in capitals.

**One colour, and text that doesn't look AI (owner, Dec 1, 2026).** All edit lettering is the same white with a dark edge: no yellow, red or green last lines, and the date tag is plain white text, not a coloured box (`EditRun` does this for every edit not marked `before_text_rule`). The words must read like a person captioned the clip in a hurry, not like a model wrote them: no dashes, no trailing ellipses, no semicolons, no colon set-ups ("THE PLAN:", "FIRST TRADE:"), no rhetorical questions ("WHAT'S THE PLAN?"), no stock phrases ("plot twist", "meanwhile", "in his own words"), no lists of three. Say the fact, a number or the real quote, and stop. `tools/edit_check.py` fails these patterns.

**Titles (owner, Dec 2, 2026):** every edit is titled `4k edit <subject>` in lower case, e.g. `4k edit trump super intelligence`. The three edits he posted that way on Dec 1 each passed 1,000 views; the one he posted with a normal headline (the Anthropic IPO) did not. Keep the subject to the name people search for. The facts go in the description, not the title.

**Stickman edits (owner, Dec 2, 2026).** A third format: the edit's pace, beat cuts, punches and song, but acted by stickmen in our own sets instead of photos. No assets needed from the owner. Same text rules as edits.

**Scale edits (Dec 2, 2026, first one `ipo-scale`).** A stickman edit whose subject is size: amounts drawn to real scale next to the host, the camera pulling back from street level to the edge of space as the towers land on the beat. Owner's brief: "a scale video ... do a comparison". Kit: `src/kit/scale.tsx` (section 6). Rules:
- **One measure for every tower**, stated in `sources.md` (for IPOs: the deal at pricing, before the greenshoe, as Renaissance Capital's table lists it), and the towers in one frame share one metres-to-pixels factor. Widths are free (a minimum width keeps a tower visible from 100 km); heights never are.
- Turn money into something physical with a sourced constant (a $100 note is 0.0043 in thick, so $1 million is a 1.09 m stack) and give the viewer landmarks at true height (`Landmark`: Everest, Burj Khalifa; `SpaceLine` at 100 km). Derived numbers go in `sources.md` with the arithmetic.
- A counter that rolls while a tower grows must be computed from the tower's current height (`stackValue(h)`), so the number on screen is always the size on screen.
- Shape that worked: lead-in at street scale (host next to the $1M stack, two lines of text), the stack climbs on the build with the camera zooming out in log space, the first tower lands on the drop, one tower per 4 beats with a punch towards it, a big pull-back for the outsized ones, a whip down to the host at the foot of the tallest stack (shock, then deadpan stare with two shutter punch-ins), a whip back up to all towers with a push towards the gap, end card.
- Music in the file: when `edit_beats.py` misreads the tempo (it said 110 BPM for a 160.5 BPM track), measure with librosa `beat_track(start_bpm=...)`, write a fixed grid with the drop on its beat, and say so in `music.note`.
**Stickman fights (kit, Dec 2, 2026; reference `fight-edit`).** For "zoomed in shots, huge dynamics, camera moving with the sword": `src/kit/fight.tsx` and the `Rooftop` set in `src/kit/rooftop.tsx`. The idea: the fight is ONE continuous performance in action time, and every shot is only a camera on it, so a blade that leaves one shot is still moving in the next (momentum across cuts for free).
- `timeWarp([[t, rate, blend], ...])` turns real time into action time: slow motion (`0.1`), freeze frames (`0`), speed ramps. Key every move at `TB(beat) = tau(N(beat))`, so hits stay on the beat whatever the warp does.
- `fighterTracks()` + `FP.guard / raise / strike / slash / rise / thrust / blockHigh / blockMid / lock / charge / tired / down`: sword poses, all keyed **as if facing right**; `<Fighter dir={-1}>` mirrors the second fighter. Extra keys: `grip` (blade angle in the fist, degrees) and `spin` (radians; `2π` = a full turn on the spot, drawn as a 2.5D squeeze). `fighterPose(P, tau, {runs, pant})` adds run legs in windows (the sword arm stays keyed), breathing, blinks and panting.
- `swordAt(pose, dir)` (hand, middle, tip, angle), `headAt`, `hipAt`, `bladeHit(a, b)`: world points to aim the camera at and to put sparks on. Sparks are computed from the blades, so they always sit where the swords cross.
- `<Trail>` smear behind a fast blade (pass a span measured in real time so it shrinks in slow motion), `<Sparks>` (star flash, shock ring, streaks; in action time, so they float in slow motion), `<Sweat>`, `<FocusLines>` (manga speed lines, screen space).
- `<FightFrame shots world impacts rgb>`: a list of `FShot`s `{a, b, cam(t) -> {x, y, z, r}, inT, look, punches, photo, mb}`. Transitions `whipL/R/U/D`, `zoom`, `spin`, `fade` push the camera itself across the cut. Motion blur comes from the camera's real on-screen speed (direction-correct). `punches` are crisp camera-click zooms towards a world point; `impacts` are single inverted frames; `photo: [from, to]` freezes a shot as a tilted black-and-white snapshot (freeze action time for the same span); looks `pop`, `hot`, `lead`, `slow`, `bw`. `follow(point, z, roll)` is a camera with operator lag that rides a moving point (a blade, a head).
- Shot recipe that worked: lead-in = wide establishing, an extreme close-up on each pair of eyes (z 4.3 to 5.4, background `soft`), a close-up of a blade with a glint, then a wide shot accelerating in (`ramp(..., 'in')`); drop = clash with impact frame, then a new camera every 1 to 1.5 beats (ride a sword, roll 360 with a spinning attack, follow a jump and slam, photo freeze, blade-lock ECU with three punch-ins on a face); the twist in slow motion on face close-ups; back to speed for the ending.
- Text cards run on their own rhythm (3 + 2 beats at 155 BPM), over the faster camera cuts: two beats of 0.39 s are too short to read a quote.
Engine for stickman edits: `src/kit/EditStick.tsx` (reference `gettysburg-edit`). `<StickEditRun>` is `EditRun` with `SceneShots`: a shot can be a drawn scene (`draw(t)` returns SVG in the 1080x1920 frame: a set, stickmen, smoke), a photo with an ungraded SVG layer on top (`over(t)`, e.g. arrows drawn over a map), or hand-placed HTML pictures (`html(t)`, e.g. two manuscript pages stacked). Every shot gets the same transitions, pushes, punches and pulses as photos. `shade(t)` sets how dark the middle of the frame is, per moment; `extra(t)` draws behind the lettering (a soft dark pad under words on a busy map). Map arrows: `MapArrow` in `src/kit/battlefield.tsx` (path in frame coordinates of the cropped map; a cover-fitted map of width w and height h sits at x * 1920 / h - (w * 1920 / h - 1080) / 2).

**Real people are played in costume (owner, Dec 2, 2026).** Whenever a stickman plays a real person, in any format, dress him as that person dresses: `<Stickman outfit={OUTFITS.huang} />` (leather jacket for Jensen Huang, grey henley for Sam Altman, navy suit and long red tie for Trump). Presets live in `src/kit/outfits.tsx`; add one for every new person with the clothes they are known for (top, colours, tie, trousers, shoes, plain cap, glasses) and check `docs/outfits.jpg` (`python3 tools/gallery.py`). Clothes and accessories only: the face stays the stickman's face, with no drawn likeness, hair, beards or exaggerated features, no slogans on caps, and the person is named on screen. In costume the host's blue hat and bow tie come off.

**What the numbers say (Studio, read Dec 3, 2026, all 21 Shorts; "stayed" = viewed vs swiped away):**

| Short | Format | Views | Stayed | Likes | Subs |
|---|---|---|---|---|---|
| 3 animals that sleep less than you | narrated, evergreen list | 1.1K | 61.3% | 23 | +2 |
| Both sides say they won the Iran war | narrated news | 598 | 57.4% | 15 | 0 |
| How your phone chip was made from sand | narrated explainer | 1.0K | 53.5% | 23 | +3 |
| How an AI can answer a question it can't read | narrated explainer | 684 | 52.8% | 2 | 0 |
| One router install grounded 18,000 US flights | narrated news | 665 | 50.2% | 13 | 0 |
| biggest ipos ever (scale edit) | drawn edit | 1.5K | 49.3% | 9 | 0 |
| 4k edit Jensen Huang | photo edit | 1.1K | 46.6% | 8 | +1 |
| 4k iran war trump edit | photo edit | 987 | 41.0% | 6 | 0 |
| Trump's Superintelligence 4k Edit | photo edit | 1.1K | 35.3% | 6 | +1 |
| 4k anthropic ipo edit | photo edit | 947 | 25.4% | 2 | +2 |
| the battle of gettysburg as an edit | stickman edit | 698 | 21.5% | 4 | 0 |
| sam altman vs dario amodei (fight) | stickman edit | 630 | 12.3% | 2 | 0 |

Lessons: almost every Short gets its first push from the Shorts feed (97% of the IPO edit's views), so the first second decides everything. Edits win raw reach (about 1K each) but lose people; narrated, evergreen "how/why/list" Shorts keep people longest and earn the likes and subscribers. The two stickman edits had the worst hold: an abstract or slow opening (letterbox, eyes, a map) loses a viewer who doesn't yet know what he is watching. Open on the payoff or the question. Audience: mostly male, 13 to 17, 99% new viewers.

**Owner's standing rules for edits (Dec 1, 2026):** use popular Shorts-library songs (he adds them in the app; Claude cuts to the song's BPM and sends the file plus a beat guide from `tools/beat_guide.py <ep>`); before starting, ask him for photos or clips of the people in the story; on-screen text must not sound machine-written (short, plain, the way a person would caption it); each new edit should move faster and hit harder than the last, with a signature move of its own (the camera-click punch-ins on a face were his favourite). Published BPMs for phonk tracks disagree, so ask for a short screen recording of the song section and measure it (`tools/edit_beats.py --scan`) when possible. Engine for data-only episodes: `src/kit/EditRun.tsx` (reference `super-edit`, `ipo-edit`, `iran-edit`). A drawn edit with its own scenes (`ipo-scale`) uses `EditShort` directly and the exported `Serif` and `SerifTag` from `EditRun`, so its lettering matches.

**Music:** two ways. (a) A song from the YouTube Shorts library (owner's choice, as with "Rather Be" on `nvidia-edit2`): it cannot be put in the file. Cut the edit to the song's BPM on a fixed grid (`beats` = n × 60/BPM), drop on a 4-bar line (beat 16), set `music.added_in` to `youtube_app`, render with `LUFS=-20 bash tools/render.sh <ep>` so the sound effects sit under the song, mix a beat-guide copy with the tick recording on every beat, and send both files to the owner. He uploads from his phone (+ → Create a Short → upload → Add sound), so Claude does not upload these. Library music is for non-commercial use. (b) A CC BY track in the file: Kevin MacLeod's tracks on Wikimedia Commons are CC BY 3.0 (credit "Kevin MacLeod (incompetech.com)"). Pick 120 to 130 BPM with a clear drop. YouTube may still claim a well-known track; that only routes ads, it does not block the video.

**Moves** (`src/kit/EditFx.tsx`, owner, Dec 1, 2026: "many more dynamics, zooming, beat hits, cool transitions, momentum between clips"). A shot list of `Shot`s goes to `<Shots>`; reference `nvidia-edit2`.
- Two halves. **Lead-in** to the drop: `<Letterbox>`, the cold `lead` grade, slow pushes, `fade` between shots, heavier `<Grain>`, heartbeat and clock ticks, and the last shot accelerating (`ease: 'in'`) into the drop. **Drop**: bars snap away, flash, boom, shake, and from there every cut carries motion.
- Transitions (`inT` on the incoming shot): `zoom` (the old shot rushes in, the new one starts big and settles), `whipL/R/U/D` (both slide the same way with motion blur), `spin`, `glitch`, `flash`, `dip`. Vary them; keep the direction of motion going across a cut.
- Beat hits: `pulses` (every beat after the drop 3%, downbeats 6%), `punches` (the zoom jumps on a beat; 2 or 3 in a row towards a face is the comic move), `rgb` and global `hits` (colour split), `shake`, camera `flashes`.
- Comedy: a punch-in sequence on a smug face with shutter clicks, a black-and-white freeze frame with a record scratch, a record stop before a turn ("ONE PROBLEM."), a single word slammed on a punch ("EVER."). Jokes come from the facts and their order, never from inventing quotes.
- Sounds: real recordings only, from the kit (`scratch`, `record_stop`, `boom`, `gong`, `shutter`, `heartbeat`, `tick`, `whoosh`, `type`, `coins`, `stamp`).

**Style:** cut every 2 to 4 beats (about 1 to 2 s), never longer than 3 s; slow push or slide on every still; one flash on the drop; white Instrument Serif in sentence case, one colour, soft shadow only (before Dec 1, 2026: Poppins capitals with coloured last lines); a small italic date tag top left; nothing in the bottom 300 px except the credit (the Shorts buttons cover it).

**Test before voicing**: read it aloud. Cut any sentence you would not say to a friend. If a line could open any video on any topic, cut it.

---

## 3. Pronunciation and the audio check

The voice model reads exactly what it is given. Problems are found by reading the report, not by guessing.

**Rules**
- `text` is what the caption shows. Add `say` only when the voice needs different text.
- Abbreviations with dots make the voice stop at each dot. `tools/lexicon.json` respells them for every episode ("U.S." → "US"). Add new ones there, not in each script.
- Try the normal spelling first. Invented respellings often make things worse: "Hwong" was read as "aitch-wong", while plain "Huang" came out right.
- Numbers: write them as words in `text` ("eleven", "December first").
- A `say` must keep the same commas and colons as `text` (clauses are voiced one at a time).

**`voice_report.txt` shows, per sentence**
- `phonemes`: what the model will pronounce, in IPA. Check every name and unusual word here.
- `heard back`: what a speech-recognition model heard. If a word is missing or different, the line is unclear to listeners too. Reword it.
- `!! WARNING` lines: a dot that will be read as a pause, a word that will be spelled out letter by letter, a pause inside a clause, or a mismatch between script and what was heard.

**What to do with a warning**
- Dropped or changed word → reword the sentence (move the weak word away from the start, avoid "s" next to "s").
- Name spelled differently but phonemes right → add the pair to `_same_sound` in `tools/lexicon.json`.
- Pause inside a clause → remove the punctuation or abbreviation causing it.
- A near-homophone the recogniser confuses ("said"/"set") with correct phonemes → acceptable, note it.

**Built-in voices** (fallback when ElevenLabs is not available): default `am_puck` at speed 1.1. Others: `am_michael`, `am_fenrir`, `bm_fable`, `af_heart`. `python3 tools/voice.py <name> <voice> <speed>`.

### 3b. ElevenLabs narration (the channel's voice)

The channel voice is ElevenLabs **"Mike - 2D & 3D POV/Storytime"**, model Eleven v4, default sliders. It is made in the owner's signed-in Chrome.

1. `python3 tools/voice_import.py <name> --text` prints the text to paste (it uses `say` where present, so performance tags like `[sighs]` are included; one or two tags per episode at most).
2. In Chrome: elevenlabs.io → Text to Speech → check the voice → paste → Generate speech → download Generation 1 (MP3) to Downloads. One generation of a 110-word script costs about 650 of the 10,000 free monthly credits.
3. Bring the file into the workspace (the Downloads folder must be connected) and save it as `public/<name>/elevenlabs.mp3`.
4. `python3 tools/voice_import.py <name> public/<name>/elevenlabs.mp3 1.1` (1.1 = 10% faster, same pitch; keeps a 110-word script near 40 s).
5. Read `voice_report.txt`. The importer listens to the recording, lines every word up with the script and reports any word heard differently. Word times are real, so captions and cues are exact.
6. If a word is wrong, change the wording or spelling in the text and generate again. Do not edit the audio.

Free plan terms (as of Nov 2026): non-commercial use only, and ElevenLabs asks for "elevenlabs.io" (or "11.ai") in the published title. The owner has decided to credit ElevenLabs in the description only (section 7). Starter ($6/month) removes both limits.

---

## 4. Animation rules

**The house style (approved by the owner; keep it)**
- Flat cartoon, thick ink outlines, bright flat colours, sticker-style lettering with white edges.
- Steady lines: no line jitter (`boil` 0), only slight breathing (`idle` 0.4). Movement comes from snappy pose changes with overshoot, not from constant wobble.
- Host: white head, oval eyes, pink blush, red bow tie, royal-blue hat with gold band, scale 1.55. The hat hops when he is startled.
- Opening: he runs in and skids to a stop while the headline stickers pop. Ending: he lies down and sleeps under the channel name and handle.
- Detailed sets with small moving parts (clouds, ticker, clock), camera punch-ins on reveals, colour wipes between sets, big captions highlighted word by word.
- `src/episodes/nvidia` is the reference episode. A new episode should look like it belongs next to it.
- The host, the lettering, the captions, the opening run-in and the lying-down ending never change. The sets and their colour scheme do change, episode by episode (next block).

**Sets: a look per episode, and one new set per episode** (owner, Nov 29, 2026)
- **Match the look to the story's feel.** Decide it at the script stage and write one line about it at the top of `Episode.tsx`. Tools: `<Mono>` (black and white, or washed out with `amount={0.5}`, or tinted with `tint`), which sets are chosen, and what is in colour. Examples: a money or billing story in black and white with only the numbers in colour; a courtroom story in cold blue; a celebration in full colour. The host is always in full colour.
- **With `<Mono>`, draw the coloured things after the set, outside the wrapper**, at the set's content-area coordinates (do not pass them as the set's children, or they turn grey too). `src/episodes/openai-limits` is the worked example.
- **Build one new set for every episode** and use it in that episode. Add it to `src/kit/backgrounds.tsx` with a comment giving its content area, to the `sets` list in `src/Gallery.tsx`, to the table in section 6 and to the set log below, then run `python3 tools/gallery.py` and look at `docs/sets.jpg`. A set has a content area of about x 120-960, y 220-720, the floor line at `GROUND`, thick ink outlines and two or three small moving parts.
- **Exception: if the owner says "make it fast"** with the request, skip the new set and use the library.
- **Use the library.** Every episode uses three or four sets: the new one, at least one set that an earlier episode added (once there are any), and the rest from the original six. Check the set log and pick sets that the last two episodes did not both use, so the channel does not look the same every time.

**Looks** (owner, Nov 30, 2026: "more diverse and different in art style"). A look is a wrapper around the SET; the host, the captions and the facts are drawn after it in the normal kit style, like a cel over a background. All in `src/kit/painted.tsx`.
- `<Painted wobble grain light>`: soft hand-painted countryside. Sets made for it have no ink outlines: `Meadow` (day, sunset), `NightHill`, `WheatField` (day, dusk). It also softens an ink set (`<Painted wobble={8}><ServerRoom/></Painted>`). Add `<Petals>` after the host on outdoor day scenes. The painted sets are our own drawings; do not copy a film's characters, scenes or logo, and do not name a studio in a title or description.
- `<OldFilm t>`: sepia newsreel with flicker, dust and scratches, for history stories. Wrap `<Painted>` and the set in it. Facts, animals and the host stay in colour on top.
- `<Chalk>`: roughens white line drawings and lettering like chalk; use it on the `Chalkboard` classroom set with stroke `CHALK` and pastel fills (no pills or stickers on a chalkboard). Keep chalk text left-anchored at x 140 and everything above y 700, because the host's hat reaches the bottom of the board.
- `<Mono>`: black and white or tinted (above).
- One look per episode, chosen with the format. Do not use the same look three episodes running. With one set for a whole episode (chalkboard, wheat field), change what is on the board at every cut and move the host, or it reads as one long shot.
- Filters cost render time: a painted episode takes about three times as long to render as an ink one. Start the render and write the next episode meanwhile.

Set log (add a row per episode):

| Episode | Look | Sets used | New set added |
|---|---|---|---|
| nvidia | full colour | Street, Newsroom, Boardroom, TradingFloor, PressRoom | (original six) |
| iran | full colour | Street, Newsroom, PressRoom | none |
| rename-ai | full colour | Street, Newsroom, PressRoom, Capitol | none |
| openai-limits | black and white sets, facts and host in colour | Street, ServerRoom, Newsroom, Boardroom | `ServerRoom` |
| google-rent | cold washed-out blue indoors and on the street, launch pad in full colour | Street, ServerRoom, LaunchPad (twice), TradingFloor | `LaunchPad` (rocket lifts off with `liftoff`) |
| ai-planet (news) | painted, sunset to night to day | Meadow, NightHill | `NightHill` |
| locked-box (explainer) | painted, day and sunset; server room softened with `<Painted>` | Meadow, ServerRoom | `Meadow` |
| emu-war (story) | old sepia film over a painted set, facts and emus in colour | WheatField | `WheatField`, plus the `Emu` prop |
| no-sleep (list) | chalk drawings and lettering on a classroom board | Chalkboard | `Chalkboard`, plus the `Chalk` look |
| faa-router (news) | full colour ink | Street, Airport, Capitol (twice), ServerRoom, Newsroom | `Airport` |
| same-wavelength (news) | full colour ink | Street, Parliament (twice), Newsroom, PressRoom | `Parliament` (120 seats that light up by bloc) |
| chip-explainer (explainer) | full colour ink; the fab scenes under yellow lithography light, host in a bunny suit | ServerRoom (twice), Boardroom, Cleanroom (twice), TradingFloor | `Cleanroom`, plus the `bunnysuit` outfit and the `Wafer`, `Ingot`, `LightBeam`, `SandPile` props |
| ipo-scale (scale edit) | dusk street to black space, notes the only green, grain | AltitudeSky + Ground (whole edit) | `AltitudeSky` in `scale.tsx` (sky darkens with altitude, stars above 25 km, clouds, horizon glow), plus `CashStack`, `Landmark`, `Lamppost` |
| fight-edit (stickman edit) | night ink, cold grey lead-in, washed-out blue slow motion | Rooftop | `Rooftop`, plus the fight kit (`fight.tsx`) |
| myth-quiz (quiz) | full-colour ink game show, a different accent colour per round | QuizStage (whole episode, three rounds and the score card) | `QuizStage`, plus the quiz kit (`src/kit/quiz.tsx`: `ClaimCard`, `CountdownRing`, six animals) |
| gettysburg-edit (stickman edit) | old film over painted sets; maps and photos in sepia | Ridge (`hill`, `field`, `wall`), plus photos and maps | `Ridge` (painted battlefield: stone wall and copse, rocky hill, open field), with `Smoke`, `Cannon`, `Musket`, `MapArrow` |
| deep-countdown (list) | full colour ink cross-section: sea darkening with depth, rock cliff, true-scale ground at the end | DepthWorld (whole dive), HoleClose, Rays outro | `DepthWorld` in `depth.tsx` (falling camera from 6 m to 12 km, strata, specks that streak with speed, sea floor, borehole with heat), plus `HoleClose`, `DepthCounter`, `DepthMark`, `DepthRuler` and icons |
| backrooms-loop (seamless loop, no voice) | sickly yellow ink corridors going dark and red, grain, scanlines, tape tears on the hits | Backrooms rooms A, B, C, D (whole video) | `Room` and decals in `backrooms.tsx` (fake-3D corridors), plus `<Stickman back>` |
| atom-zoom (list) | full colour ink, one log zoom at true scale: sky, skin, golden staph, violet phage, navy DNA, black inside the atom; payoff in a night stadium | MicroWorld (whole zoom), AtomStadium, Rays outro | `MicroWorld` in `micro.tsx` (hand to carbon nucleus: hand, fingerprint whorl, skin cells, staph, phage K, turning DNA, atom chain, electron cloud, tunnel rings, nucleus), plus `MicroCounter`, `AtomStadium`, `Nucleus` |
| jupiter-fall (list) | full colour ink cross-section of Jupiter: starry space, cream cloud deck, dark storm clouds, rust heat haze, indigo hydrogen ocean, silver metal, glowing core; pulls back until the planet is round | JupiterDeep (whole fall), Rays outro | `JupiterDeep` in `jupiter.tsx` (km-scale falling camera with a log offset, layers drawn as circles round the centre so a pull-back turns the bands into a planet, wind-blown cloud streaks, lightning flashes, bubbles, electric arcs, fuzzy core), plus `JupiterCounter`, `GalileoProbe`, `Bolt`, `JupiterIcon`, `CrumpleHat`, `ChromeFilter` |
| everyone-jumps (whatif) | full colour ink summer day over a sea of tiny stickmen, black space with the whole Earth, airport; the EARTH MOVED gauge on top the whole time | CrowdIsland (near, then wide), PlanetWorld space, CrowdIsland (landing), Airport, Rays outro | `CrowdIsland` in `crowd.tsx` (thousands of tiny stickmen to the horizon under a countdown screen, sea, turning lighthouse beam, gulls, clouds; the whole crowd jumps with `air`, turns away with `face`), plus `Countdown`, `ThudRings`, `MoveGauge`, `MiniPerson` |
| planet-ranking (ranking) | full colour ink, a different sky per planet (butterscotch Mars, black-sky Mercury split into day and night, blue Earth, banded Jupiter and Saturn, icy Uranus, deep-blue Neptune, orange Venus over glowing cracks, black space), tier board on top the whole time | PlanetWorld (nine kinds, one after another, sliding up like a fall), Rays outro | `PlanetWorld` in `planets.tsx` (all eight planets and empty space, rocky ground or falling cloud bands), plus `TierBoard`, `Stopwatch`, `PlanetIcon` |
| pause-challenge (pause) | full-colour ink; warm clock shop, cyan quiz stage, sunny street, dark violet rays end card | ClockShop (round 1), QuizStage (round 2), Street (round 3), Rays (end card) | `ClockShop` in `pause.tsx`, plus `BigStopwatch`, `SegDisplay`, `ChallengeHead`, `SerifChip`, `hatSeat`, `FreeHat` |
| earth-dig (list) | full colour ink cross-section that heats up with depth (brown crust, dark red mantle, orange liquid core, white-hot inner core), the cut Earth in space, bright open sea | EarthColumn (the dig), EarthSlice (pull-back), FarSea, Rays outro | `EarthColumn`, `EarthSlice`, `FarSea` in `earth.tsx` (layers at true depth from a km `DView`, temperature counter `tempAt`), plus `DigCounter`, `Shovel`, `Compass`, `SunBall` |
| record-scale (records) | full colour ink stadium by day, gold LED counter, records as white ghost silhouettes | Stadium (six views: long jump pit, high jump, 100 m, pole vault, dog jump, paper plane pull-back to 100 m), Rays outro | `Stadium` in `stadium.tsx` (metre camera, crowd with a Mexican wave, `JumpBar`, `SandPit`, `Ghost`, `GhostDog`, `PaperPlane`, `RecordMarker`, `RecordBoard`) |
| spot-difference (spot, no voice) | full-colour ink rooms on a dark indigo game backdrop with turning rays; serif lettering | SpotRoom bedroom, classroom, kitchen (two copies each, whole video) | `SpotRoom` in `spot.tsx` (three rooms with an `alt` copy), plus `SpotBackdrop`, `SpotCircle`, `SpotTimer`, `SpotCounter` |
| would-you-rather (wyr) | full-colour ink game show split down the middle, red option left, blue right; comments line on the QuizStage | VoteStudio (three rounds), QuizStage, Rays outro | `VoteStudio` in `wyr.tsx` (split wall with stripes running up and down, lamp truss, sweeping spotlights, bleachers of 36 stick people whose red and blue paddles flip one by one with `votes`), plus `OptionCard`, `OrBadge`, `VoteBar`, `TimerBar`, `ChipStack` and icons |
| earth-speedrun (speedrun) | full colour ink, one spot on Earth changing with the clock: black and red molten crust, orange haze over a green-grey sea, blue sky after the Great Oxidation Event, white snowball, green land, dinosaurs, brown asteroid dust, a city; speedrun HUD on top the whole time | DeepTime (whole run), Rays outro | `DeepTime` in `deeptime.tsx` (drawn from `age` in years: Theia and the Moon-forming hit, rain, rising sea, stromatolites and mats, oxygen bubbles, ice, Cambrian sea life, plants, trees, dinosaurs, asteroid, city), plus `YearCounter`, `SpeedrunBar`, `SplitTimer`, `ZoomStrip`, `speedrunAge` |
| afterimage (illusion, no voice) | full-colour ink in big flat shapes, shown first as an exact negative, then in its real colours | SunnyHill (whole video, negative and real, side by side with a slider) | `SunnyHill` in `afterimage.tsx` (sky, turning sun, clouds, kite on a string to the host's hand, far hill with cottage, swaying tree and flowers; moving parts periodic so it loops), plus `Invert`, `StareDot`, `Label` |
| dollar-pov (pov) | full colour ink; the host is the $1 bill all through; teal-green press hall, sunny street, lab, dark Fed cash office | PrintWorks (twice: frame 1 and the reprint), Street, Boardroom (as the lab), ServerRoom (as the Fed cash office), Rays outro | `PrintWorks` in `money.tsx` (press hall: light table, turning cylinders, delivery belt with sheets, amber beacon, swaying lamps), plus `BillHost`, `BillArt`, `BillSheet`, `PressPlate`, `GrabHand`, `Shredder`, `Strips`, `LifeHud`, `Microbe`, `Shirt`, `CottonBoll` |
| roman-day (day) | full-colour ink, the sky set by the hour (pink dawn, blue day, orange dusk, navy night), day clock in the corner, host in costume as a legionary | RomanWorld road (twice), tent (twice), camp (twice), Rays outro | `RomanWorld` in `roman.tsx` (road, camp with ditch, rampart and stakes, eight-man tent), plus `DayClock`, `Scutum`, `Furca`, `HandMill`, `Mule`, `Coin`, `Cornu`, `Fire` and the `legionary` outfit |
| paper-fold (myth) | full colour ink: sunny back garden, sky darkening to black space, the round Earth, then the Street and space for the twist | FoldWorld (one continuous pull-back from 3.6 m to 760,000 km), Street, PlanetWorld space, FoldWorld garden, Rays outro | `FoldWorld` in `fold.tsx` (true-height column from a garden to the Moon: house, tree, birds, clouds, Everest, edge of space, space station orbit, Moon), plus `PaperStack`, `FoldCounter`, `Station` |

**Motion** (owner, Nov 30, 2026: "more dynamics")

Measured with `tools/motion_check.py`: the nvidia episode changes 10.8% of the picture every 0.1 s and is still 13% of the time. The next three episodes were about 5% and still 20 to 29% of the time, because the host stood in one spot presenting a screen. The targets are the nvidia numbers or better: **average change 9% or more, still 12% of the time or less, no still stretch over 1.0 s.** Run the check after rendering; it names the seconds that are still.

How to get there:
- **He goes places.** After the run-in he changes position at least four times: `act.walkTo` across the set, `act.jumpTo`, `act.recoil`. Put the facts on both sides of the set so he has a reason to cross. Never slide him by keying `px` alone.
- **A move, not only a pose, at least every 3 seconds.** Ten or more `act.` calls per episode: `walkTo`, `bounce`, `recoil`, `lookAround`, `stomp`, `slump`, `leanIn`, plus the older `hop`, `nod`, `headShake`, `shock`, `doubleTake`, `scratch`, `faint`. `docs/moves.jpg` shows the new ones.
- **He handles things.** At least two props in his hands or acted on per episode (phone, mug, magnifier, mic, popcorn, a paper he stamps, a chart he points along).
- **Text arrives and stays alive.** Every text item enters with `Pop`, a slide or a `slam`, and sits inside `<Float>` while it is up so it bobs slightly. Numbers count up with `<CountUp>`; bars fill with `<Meter>`. Nothing appears by fading in on the spot.
- **The camera works.** `Short` now drifts by itself (a slow push-in or pull-out with a slight slide in every scene; `drift={0}` turns it off). On top of that: a punch-in on every reveal, and at least two pans that follow him when he walks (key `cx` to his `px`).
- **Sets move too.** Use `scroll` on the Street for a second walk, tickers, blinking racks; pick sets with moving parts for the longest scene.
- **One physical gag per episode**, sized to the story: a spit take, a faint, popcorn, a stomp. Not on stories about deaths.
- A held, readable pose under a punchline is fine if it lasts under a second.
- **Exception: stillness that IS the content** (Dec 4, 2026, `illusion` format). An afterimage only forms if the picture and the eyes stay still, so the 20 s stare and the white hold are listed in `edit.json` as `"still_ok": [[from, to, why], ...]`; `motion_check.py` leaves those windows out of all three measures, prints an EXCUSED line for each, and measures the rest as usual. Do not use it to excuse a slow scene in any other format.

**The quality bar**
- Something changes on screen at every sentence: a pose, a prop, a camera move or a cut.
- He holds each pose steadily. Lines do not jitter (`boil` is 0) and `alive()` adds only slight breathing and blinks (`idle` 0.4). Life comes from changing pose at least every 1.5 seconds, not from constant wobble.
- Big moments get all four: a pose (`act.shock`), an impact (`IMPACTS` shake), a sound, and a camera punch-in.
- Change the set every 6 to 10 seconds. Put a cut in `cuts` so a wipe covers it.
- Use the ready-made moves in `src/kit/acts.ts`; they already have anticipation, overshoot and settle. Only hand-key what they do not cover.
- Time everything from narration cues (`q.s`, `q.e`, `q.w`), never from typed-in seconds.
- Different voices leave different gaps between sentences. When a key sits near a cut, cap it: `Math.min(q.e('s5') + 0.1, cut - 0.05)`. If keys end up out of order the render stops with a message naming the parameter and the two times.

**Layout (1080x1920)**
- Floor line `GROUND` = y 1400. Character scale 1.55: head centre ≈ y 855, **hat top ≈ y 640**.
- Above y 620 is the display zone for screens, papers and stickers. Each set documents its content area.
- Captions are centred at y 1520. Keep important things out of y 1440 to 1600 and out of the bottom 280 px and right 140 px (YouTube's buttons).
- Keep text inside x 60 to 1020. At size S, a word is about `letters x S x 0.66` wide (0.7 for `BigWord`).
- When he lies down the head lands about 320 px left of `px`; use `px` 640 so he stays in frame.

**Camera** (`CAM` tracks: `z`, `cx`, `cy`)
- Rest at z 1. Punch in to 1.15 to 1.3 on a reveal (ease `out`, 0.15 s), hold, ease back.
- `cy` ≈ 600 looks at the display zone, ≈ 1010 looks at his face.
- Reset to z 1 at every cut.

**Sound**
- `SFX` is a list of `[name, time, volume]`. Names are the files in `public/sfx`.
- Which sound for what: `stamp` a stamp or card slamming down · `fall` his body hitting the floor · `thud` any other heavy hit · `pop` / `pop_hi` / `pop_lo` things appearing · `paper` a document sliding in · `tick` calendar flips · `step` + `step2` alternating footsteps · `whoosh` cuts (automatic) · `slide_down` just before a fall · `fanfare` a reveal · `huh` question marks · `bell` the outro.
- One sound per visible event. Impacts 0.7 to 0.9, pops 0.4, background touches 0.2.
- Cuts get a whoosh automatically.

---

## 5. Visual check (step 6)

Check every `screen` fact from `script.json` is in the frames: readable at phone size, 6 words or fewer, clear of the caption and the hat, up for at least 1.5 s.

`python3 tools/sheet.py <name>` renders a frame near the start and end of every sentence. Open every sheet and look for:
- text or stickers cut off at an edge, or overlapping each other
- the hat or head covering something that has to be read
- the character off-screen, floating, or sunk into the floor (especially when lying down)
- a prop appearing before or after the word it belongs to
- captions covering the thing being talked about
- black or empty areas at the frame edge during zooms or shakes
- two frames in a row that look identical (a dead spot: add a pose or camera move)

Add extra frames to inspect a fast move: `python3 tools/sheet.py <name> 610,615,620,625`.

---

## 6. Kit reference

Pictures of everything: `docs/poses.jpg`, `docs/sets.jpg`, `docs/props.jpg` (rebuild with `python3 tools/gallery.py`).

**Frame** — `src/kit/Short.tsx`
- `<Short tm voice cam impacts cuts sfx>{(t) => world}</Short>` owns canvas, camera, shake, wipes, captions, audio, fade.
- `<Outro t at />` channel name + handle end card.
- `loop` on `Short`: no fade to black at the end and the music only dips in the last 0.3 s, for a Short whose last frame cuts back to its first.
- `drift` on `Short` (default 0.035): slow automatic camera push-in or pull-out in every scene.

**Character** — `src/kit/Stickman.tsx`, `src/kit/acts.ts`
- `<Stickman p t ground scale mouth handA handB handBUp hat />`. `handB` turns with the forearm (magnifier), `handBUp` stays upright (mug, mic), `handA` is the back hand (popcorn).
- `alive(P, t, {runUntil, cadence})` → final pose with run cycle, breathing, blinks.
- Poses (`POSE.x`): rest, stand, neutralFace, lookUp, lookCam, lookLeft, lookRight, presentUp, pointRight, pointLeft, fingerUp, armsCrossed, smug, shock, ohNo, handOnCheek, think, scratchHead, shrug, cheer, weary, facepalm, holdOut, sip, holdTray, magnifyUp, waveHi, lying.
- Moves (`act.x(P, time, ...)`): hop, nod, headShake, shock, doubleTake, spitTake, faint, twitch, getUp, jumpTo, munch, wave, scratch, skid, sleep.
- Movement moves (added Nov 30; pictures in `docs/moves.jpg`): `walkTo(P, t, px, dur)` real steps to a new spot, `bounce(P, t, n)`, `recoil(P, t, dist)`, `lookAround(P, t, n)`, `stomp(P, t)` (lands at t + 0.27), `slump(P, t)`, `leanIn(P, t, dir)`.
- Keys: `P.K(time, pose, ease)` moves INTO the pose by `time`; `P.H(time)` holds until `time`. Keys must be added in time order (an error tells you if not).
- Pose parameters: `px` feet x · `hy` hip height (142 standing) · `rot` whole-body rotation · `lean` · `tilt` head · `face` -1..1 which way he faces · arms `a1 a2 b1 b2` (0 down, 1.57 right, 3.14 up, negative left) · feet `lfx lfy rfx rfy` · `kn` leg direction (0 = standing, legs bow outwards; 1 = both legs turned right for running or lying; -1 = both left) · face `eo` eyes (1 normal, 1.8 wide, <0.3 closed) `lx ly` gaze `mo` mouth `smile` `brow` `wink` `xe` (X eyes).

**Sets** — `src/kit/backgrounds.tsx` (all 1080x1920, floor at 1400)
| Set | Content area (children are drawn there) | Notes |
|---|---|---|
| `Street` | sky above y 700 | `scroll` px for the run cycle (`RUN_STRIDE * scale * cadence` px/s) |
| `Newsroom` | wall screen x 120-960, y 220-720 | `ticker` text scrolls on the desk |
| `Boardroom` | whiteboard x 130-950, y 200-740 | window strip, table, plant, clock |
| `Capitol` | sky above y 450, sides of the dome | `label` on the building |
| `PressRoom` | backdrop board x 110-970, y 210-760 | podium at `podiumX`, camera flashes |
| `TradingFloor` | chart screen x 100-980, y 210-740 | `tape` text scrolls |
| `ServerRoom` | wall monitor x 120-960, y 220-720 | data centre racks with blinking lights, cable tray (added by openai-limits) |
| `LaunchPad` | jumbotron x 120-960, y 220-720 | dusk launch site, rocket and gantry on the right (host at px 620 or less), `liftoff` time launches the rocket (added by google-rent) |
| `Airport` | departures board x 120-960, y 220-720 | window with clouds, control tower light, parked airliner (`taxi` moves it), baggage cart (added by faa-router) |
| `Parliament` | wall screen x 120-960, y 220-720 | half-circle of 120 seats; `seats={[[53, colour], ...]}` colours them from the left, `lit` 0..1 fills them in; no country's emblem (added by same-wavelength) |
| `Cleanroom` | wall monitor x 120-960, y 220-720 | chip fab bay in yellow light: ceiling filter units, wafer pods gliding along an overhead track, three tools with swinging robot arms and blinking stack lights under the monitor (added by chip-explainer) |
| `Rooftop` (rooftop.tsx) | sky x 120-960, y 220-720 (moon) | night rooftop arena, drawn wide (x -1500 to 2600) for roaming cameras; pass the camera centre `cx`, `cy` for parallax; `soft` blurs the background for close-ups; helipad floor, water tower, string lights, AC fan, steam, searchlights, HOTEL neon (added by fight-edit) |
| `QuizStage` | screen x 70-1010, y 170-650 | game show: screen with a chasing bulb frame, red curtains, slowly turning rays on the wall, two sweeping spotlights, a running light strip, floor light pools; podium at `podiumX` with a `?` and three round lights (`round` 1-3), a countdown ring fits above it at y 915; `accent` recolours frame and podium. Keep card text above y 630 (hat) (added by myth-quiz) |
| `Meadow` (painted.tsx) | signboard x 120-960, y 220-720 | painted hills, drifting clouds, house with chimney smoke, swaying tree; `time` = `day` or `sunset` |
| `NightHill` (painted.tsx) | signboard x 120-960, y 220-720 | painted night sky, twinkling stars, moon, fireflies, telescope on the right (host at px 700 or less) |
| `WheatField` (painted.tsx) | signboard x 120-960, y 220-720 | painted wheat, turning wind pump, fence; `time` = `day` or `dusk` |
| `Chalkboard` (painted.tsx) | board x 120-960, y 220-700 | classroom, green board, wall clock that runs, chalk tray |
| `Ridge` (battlefield.tsx) | sky above y 800 | painted 1860s battlefield for `<OldFilm><Painted>`: `kind` `wall` (field rising to a low stone wall at x 700-830 with a copse behind), `hill` (rocky wooded hill, summit x 760-1080 at y about 990), `field` (open farmland, rail fence, far wall, lone tree); `time` day, dusk, smoke; `haze` 0..1 drifting smoke banks. Stand figures on `ridgeGround(kind, x)`. Not in `Gallery.tsx` yet (left out to avoid clashing with parallel edits of that line) (added by gettysburg-edit) |
| `Room` + decals (backrooms.tsx) | a corridor, not a board: the ceiling (y 0 to about 600 at eye level) is the calm zone for one or two lines | fake-3D Backrooms (the shared internet setting only): real one-point perspective from a `View(cam)` that can move, yaw, pitch and roll, so a camera can walk behind the host and whip round corners. Striped yellow wallpaper, mustard carpet, ceiling tiles with fluorescent panels (`flicker`, `dying`), side `openings` to turn into, an `endDoor` that swings open with an `exit` sign, `beyond` = what is seen through it, `zmap` to stretch a corridor. Decals: `WetStain` (same shape every time), `CeilDoor`, `Doorway`, `Vent`, `CarpetStain`, `Spill`. Size the host by `v.flat()` and draw him with `<Stickman back>` (seen from behind; the face shows at the edge of the head when he turns). Gallery picture: `BackroomsPreview` (added by backrooms-loop) |
| `MicroWorld` (micro.tsx) | screen space; labels x 120-960 at y 330-520, the object around the anchor, host bottom left x 140-360 | one continuous zoom at true scale from an open cartoon hand (16 cm view) to a carbon nucleus (15 fm); takes an `MView` from `zoomAt(t, keys)` (view width in log space plus the screen anchor of the origin); layers dissolve by view width; `dnaPhase` turns the helix; `AtomStadium` is the payoff picture (stadium from the stands, lens inset with the rice grain and nucleus) (added by atom-zoom) |
| `PlanetWorld` (planets.tsx) | sky x 60-1020, y 140-700 (a board goes there); left column x 60-560, y 720-1380 for tags, counters and chips; host on the right, px 700-800, scale 1.4 | standing on or falling into one planet: `kind` mercury, venus, earth, mars, jupiter, saturn, uranus, neptune, space. Rocky kinds have ground (host on `GROUND`), gas kinds none (`sink` px scrolls the cloud bands and puffs up past a falling host; they darken with depth). Moving parts per kind: Mars dust devil, blowing dust and Phobos; Mercury turning sun corona, heat shimmer and frost glints either side of `split` (the day and night line); Earth clouds, bird, swaying grass and tree; Jupiter and Saturn wind streaks (`wind`), turning storm, Saturn's rings; Uranus snow and its ring on end; Neptune racing white streaks and dark spot; Venus glowing cracks, heat haze, smoking volcano; space stars and a small Earth (added by planet-ranking) |
| `CrowdIsland` (crowd.tsx) | screen x 120-960, y 200-640 | a packed field of tiny stickmen to the horizon (sea, lighthouse with a turning beam, gulls, clouds) under a giant screen on two legs; `view` near (horizon y 900) or wide (y 770, smaller rows); `air` 0..1 lifts the whole crowd into a jump with arms up, each person slightly off the beat; `face` turns them away; `flash` lights the screen frame. Host in front on GROUND; chips fit at y 700-1100 either side of him. Far rows are drawn as one path per colour, so a frame stays light (added by everyone-jumps) |
| `PrintWorks` (money.tsx) | light table x 120-960, y 220-720 | currency press hall: teal riveted wall, swaying lamps, three turning cylinders behind the floor, amber beacon, gauges, delivery belt with sheets riding it, hazard floor; `run` 0..1 runs the machinery. Pair with `PressPlate` (rests at y 870 under the board, slams down to about 1089 on a 1.5 bill host) (added by dollar-pov) |
| `Painted`, `OldFilm`, `Chalk` | wrappers, not sets | looks (section 4, "Looks") |
| `Mono` | wrapper, not a set | `<Mono amount contrast tint tintOpacity>` draws the set inside it in black and white; coloured content goes after it |
| `Rays` | whole frame | plain backdrop for end cards |
| `AltitudeSky` + `Ground` (scale.tsx) | sky above the ground line y 1240 | dusk sky by altitude for scale edits; takes a `View` from `makeView(H)` instead of a fixed layout (added by ipo-scale) |
| `DepthWorld` (depth.tsx) | screen space; labels x 120-930, host x 200-460 | cross-section below sea level for depth countdowns: sea on the left, rock cliff from x 840, sea floor at `floor`; takes a `DView` from `viewAt(t, keys)` (depth and px-per-metre in log space); `hole` draws a borehole with heat glow (added by deep-countdown) |
| `JupiterDeep` (jupiter.tsx) | screen space; labels x 120-930 (DepthMark from depth.tsx works in km), host x 200-460, counter at the top | cross-section of Jupiter in km below the cloud tops for a fall: takes a `DView` from `jView(t, keys)` (keys `[t, D, k, ease, Y]`, D interpolated as log(D + 5 km)); `flashes` = lightning times; close up the layers are flat bands, zoomed out (radius under 30,000 px) they are circles, so the same set ends on the whole planet (added by jupiter-fall) |
| `EarthColumn`, `EarthSlice`, `FarSea` (earth.tsx) | EarthColumn: screen space, labels x 480-960 (host and shaft x 200-460); EarthSlice: centre (540, 1000) r 420, text above y 560; FarSea: sky above y 900 | the inside of the Earth in km: `EarthColumn` takes a `DView` in km (`viewAt` from depth.tsx works in any unit): sky, tree and grass at the surface, crust strata, Moho, mantle with drifting flow bands and glowing cracks, liquid outer core with running waves and bubbles, crystal inner core with a sweeping shine, a dug `shaft` to `dug` km (none in the liquid), an optional thin `bore`, speed streaks, heat haze; `EarthSlice` the whole Earth cut in half at true scale in space, turning convection arrows, core swirls, `hole` through the middle; `FarSea` open sea with waves and gulls, `SeaFront` after the host puts his legs under water (added by earth-dig) |
| `Stadium` (stadium.tsx) | sky x 120-960, y 220-720 (the LED `RecordBoard` sits at y 185-490, chips at y 540) | athletics stadium by day seen from the side, with a camera in METRES: `sView(x0, k, gy)` / `sViewAt(t, keys)` (k in log space); stand with a bobbing crowd and a Mexican wave, flapping pennants, floodlights, drifting clouds, all with parallax; red track and infield. Props in the same file: `Ticks`, `SandPit`, `JumpBar` (uprights, bar, mat), `Ghost` (a record shown as a white silhouette stickman with a blue edge, no face or hat), `GhostDog`, `PaperPlane`, `RecordMarker`, `HeightLine`, `RecordBoard`; put `<GhostDefs/>` once per frame before any ghost. Host at true size: `hostScale(v)` (added by record-scale) |
| `SpotRoom` (spot.tsx) | the room itself, a 960 x 540 box (place it with a translate) | spot-the-difference rooms: `kind` `bedroom` (clouds and swaying curtains, goldfish, running clock), `classroom` (fluttering bunting, spinning globe, running clock, clouds), `kitchen` (dripping tap, steaming pot, swinging utensils, bird, cat's tail); `alt` draws the copy with the three differences listed in `SPOT_DIFFS`; moving parts are the same in both copies. `SpotBackdrop` (dark indigo, 20 turning rays, twinkle that loops with `loop`), `SpotCircle`, `SpotTimer`, `SpotCounter`. Keep differences at x < 840 (Shorts buttons over the lower panel) (added by spot-difference) |
| `VoteStudio` (wyr.tsx) | two option cards x 40-1040, y 206-562 (children drawn there); vote bar at y 606; chips beside the host at y 700-950 | would-you-rather studio: wall split red and blue with stripes running up on the left and down on the right, a lamp truss whose bulbs chase, two sweeping spotlights, light bleachers with 36 small stick people holding vote paddles; `votes` (blue share 0..1) flips paddles one at a time in a fixed random order, `raise` lifts them; stage lip with running lights, floor split red and blue. Kit in the same file: `OptionCard` (`enter`, `win` slams WINNER over the title, `lose` dims), `OrBadge`, `VoteBar` (no numbers: the crowd is made up), `TimerBar`, `ChipStack`, icons `CashStack`, `PennyPile`, `MercuryDay`, `MercuryOrbit`, `Sneaker`, `BigEye`, `Coin`, and `fmtMoney`, `fmtInt` (added by would-you-rather) |
| `DeepTime` (deeptime.tsx) | sky x 60-1020, y 120-700 (the HUD and chips go there); host on the land px 560-900 | one spot on Earth drawn from `age` (years ago), so a linear clock (`speedrunAge(t, T, A0)`) changes the planet under the host: molten crust and red sky, Theia on its way in (`impact` = seconds since the hit, negative before), debris ring gathering into the Moon at (200, 860), rain and a sea rising on the left, orange haze sky turning blue at 2.48 to 2.3 Ga, stromatolites and a mat band on the shore, oxygen bubbles, snowball ice 717 to 635 Ma, Cambrian trilobites and jellyfish, plants and trees, two dinosaurs crossing (`dinoPhase`), the asteroid (`asteroid` = seconds since the hit) with its dust, a city (`city` 0..1, default once age is 0). Moving parts: racing time-lapse clouds, waves, smoking volcano, lava glow and embers, steam (added by earth-speedrun) |
| `SunnyHill` (afterimage.tsx) | sky x 120-960, y 220-720 (sun at 890, 455, kite top left) | sunny hillside in big flat shapes and thick ink, made to be shown in negative for an afterimage: gradient sky, sun with turning rays, two bobbing clouds, kite with a fluttering tail on a string to `hand` (the host's back hand), far hill with a red-roofed cottage, swaying tree with apples, near hill with swaying flowers. Host at px 540, ground 1600, scale 2.4. Moving parts are periodic in `t` with `period` (t = 0 and t = period draw the same picture); pass a fixed `t` where the picture must not move. Kit in the same file: `Invert` (exact negative of anything inside it, SVG colour matrix in sRGB), `StareDot` (red dot, countdown ring, seconds left), `Label` (serif line on any x) (added by afterimage) |
| `ClockShop` (pause.tsx) | wall x 120-960, y 220-720 (a `BigStopwatch` r 270 at (540, 770) fills it) | clock shop: teal striped wallpaper, wood panelling, floorboards; grandfather clock on the left with a swinging pendulum, cuckoo clock whose bird pops out at `cuckoo` times, wall clocks that tick, pocket watches swinging on hooks, window light with drifting dust; `ct` = the clocks' own time (slow it for a slow-motion moment). Host on the right, px 760-940 (added by pause-challenge) |
| `RomanWorld` (roman.tsx) | road and camp: sky x 120-960, y 220-720; tent: back wall x 120-960, y 300-720 | one day of a Roman legionary: every piece takes the hour `h` (sky, sun, moon, stars, night wash); `kind` road (paving, kerbs, milestones, cypresses, hills, scrolled by `scroll`), camp (leather tents, plain red flag, campfire `fireX`/`fire`, ditch `ditch`, rampart `rampart`, stakes `stakes`), tent (stitched hides, swinging oil lamp, door flap showing the hour's sky, straw); `DayClock` for the corner (added by roman-day) |
| `FoldWorld` (fold.tsx) | the sky x 80-1000, y 440-1300 (a counter sits above, y 110-400) | one column of sky at TRUE HEIGHT for things that double past landmarks: takes an `FView` from `fView(H, X0)` (H metres between the ground line 1400 and y 260; `v.x(m)`, `v.y(m)`). Close up a sunny back garden at true size (two-storey house with a smoking chimney, roof peak 6.6 m, fence, swaying tree with a bird, grass); zooming out a flock of birds, drifting clouds near 2 km, a mountain range with Everest at 8,849 m, the sky darkening to black with stars above about 60 km; past a few km the ground turns into the Earth's disc, with the edge-of-space ring (100 km), the space station's orbit (400 km, the station gliding along it) and the Moon at 384,400 km (`moonAngle`). The Moon and station have a minimum drawn size; heights and distances are true (added by paper-fold) |

**Scale** — `src/kit/scale.tsx` (added Dec 2, 2026 by ipo-scale; header comment lists everything)
- `makeView(H)`: H metres fit between the ground line (y 1240) and y 200; `v.y(metres)` gives the screen y, `v.k` px per metre. `zoomAt(t, [[time, H, ease], ...])` interpolates H in log space, so a zoom from 3 m to 100 km feels steady.
- `stackHeight(usd)` / `stackValue(m)`: one stack of $100 notes (0.0043 in each). `CashStack v x h hot value label sub`: the stack, bands that re-space themselves at every zoom, a glow when `hot`, a value on top and a name under it.
- `AltitudeSky`, `Ground`, `Lamppost` (4.5 m), `Landmark kind='tower'|'peak'` (true height, label while readable), `AltRuler` (altitude ticks), `SpaceLine` (100 km).
- `RollSerif`, `fmtLike(text, x)`: a number that rolls and lands exactly on the text from edit.json. `Whip`: slides or zooms a scene with motion blur on a cut. `FlashAt`. The host goes in at true size: `scale = 1.8 * v.k / 416`.

**Depth** — `src/kit/depth.tsx` (added Dec 3, 2026 by deep-countdown; header comment lists everything)
- `viewAt(t, [[time, depth, pxPerMetre, ease], ...])` is the falling camera; ease `stop` speeds up and brakes hard into a marker. Key a slow creep between the arrival and the next leg so the stops are not still (the counter keeps telling the truth: it is the depth at the reference line).
- `DepthMark` (line, label cluster, small `tag` for pull-backs), `DepthCounter` (metres with feet under it), `DepthRuler`, icons `PoolIcon`, `ScubaIcon`, `SpermWhale`, `WreckIcon`, `MineCart`, `DrillBit`, `Torch` (for `handB`), and `HoleClose` (ground at true scale, k px per metre; the host at true size is `scale = 1.8 * k / 416`).

**Micro** — `src/kit/micro.tsx` (added Dec 4, 2026 by atom-zoom; header comment lists everything)
- Everything is in metres around one ORIGIN (the carbon atom and its nucleus); each layer is placed so the next thing to dive into sits at the origin, so keying only the view width gives a straight dive. `zoomAt(t, [[time, W, ease, ax, ay], ...])`: W in log space, eases `stop` (brakes into a stop), `dive` (already moving at frame 1), `io`, `lin`; `ax, ay` = where the origin sits on screen, moved per stop for composition.
- `MicroCounter` (view width with the unit switching cm, mm, µm, nm, pm, fm, and "zoom ×N"), `fmtWidth`, `fmtTimes`, `bgAt(W)`, `Nucleus` (6 protons, 6 neutrons, jiggling), `AtomStadium`.
- Add a layer by giving it a fade window in view width (`lf(W, from, to)` in `MicroWorld`) and drawing it in metres with `v.x`, `v.y`; only draw what is inside the frame (the cell tiling and helix already clip to the view, or a frame of thousands of shapes slows the render).
**Jupiter** — `src/kit/jupiter.tsx` (added Dec 4, 2026 by jupiter-fall; header comment lists everything)
- `jView`, `JupiterDeep` (above), `pressureAt(km)` (sourced anchors, log-interpolated between them; see `src/episodes/jupiter-fall/sources.md`), `JupiterCounter` (km and times Earth's pressure), `GalileoProbe`, `Bolt` (lightning between two points), `JupiterIcon`.
- Host gags without touching `Stickman.tsx`: draw him with `hat={false}` and put `CrumpleHat` (lift, blow, `crumple` 0..1, smoke) at the head from `rig(p, t)`; squash the whole host in a group for a pancake; draw a second copy inside `<ChromeFilter>` and cross-fade it to turn him silver. The `Host` component in the episode is the worked example.
**Stadium** — `src/kit/stadium.tsx` (added Dec 4, 2026 by record-scale; header comment lists everything)
- `sView(x0, k, gy)`: x0 = the metre at the centre of the screen, k = px per metre; `v.sx(m)`, `v.sy(h)`. Draw the host with `scale = hostScale(v)` at `px = v.sx(x)`, `ground = v.sy(air)`; keep his place in metres (record-scale keys `P.px` in centimetres so `act.walkTo` and `act.recoil` still work, and converts per scene).
- A record is never drawn as its holder: `Ghost` (any `Pose`, so run cycles, flops and vaults work), `GhostDog`, a ghost `PaperPlane`, or a `RecordMarker`/`HeightLine`. `RecordBoard` is the live counter (tag "me" in blue, "world record" in gold).
**Pause** — `src/kit/pause.tsx` (added Dec 4, 2026 by pause-challenge; header comment lists everything)
- `SegDisplay` (seven-segment digits, fixed width, dim ghost segments), `BigStopwatch r hund press knock accent` (hand one turn per 10 s, so it points straight up at 10.00; `hund` = whole hundredths), `fmtHund`, `ClockShop`, `ChallengeHead` (serif challenge line with a "Round n" tag and a dark scrim, screen space), `SerifChip`, `SerifText`, `hatSeat(p, ground, scale)` + `FreeHat` (the host's hat off his head, drawn exactly where the Stickman would draw it; `spin` turns it about its own middle).
**Roman day** — `src/kit/roman.tsx` (added Dec 4, 2026 by roman-day; header comment lists everything)
- `skyAt(h)`, `dayWord(h)`, `RomanWorld`, `DayClock t h x y r spin pill` (day half and night half, hand with the sun or the moon, the time of day in a pill), `Scutum` (handA), `Furca` (pole and pack, drawn at the front hand from `rig`), `HandMill turn`, `Mule t x y s walk lie flip`, `Coin`, `Cornu`, `Fire`. Outfit `OUTFITS.legionary` (top `legionary`, hat `galea`, `caligae`). In `roman-day/Episode.tsx`: `marchPose` (a walk built from the run cycle, the front hand on the pole) and the `Legionary` helper that draws the pole behind him and the shield at his side.
**Fold** — `src/kit/fold.tsx` (added Dec 4, 2026 by paper-fold; header comment lists everything)
- `thick(folds)` = 0.1 mm x 2^n, `fmtThick` (mm, then m, then km), `fmtLayers`, `earthAt(v)` (the Earth's centre and drawn radius, for things that stand on it or orbit it), `PaperStack v h` (layer lines every 1, 2 or 5 x 10^n metres, minimum width), `FoldCounter` (fold number, layers, the value big; `gold`, `red`, `bump`), `Station`.
- In `paper-fold/Episode.tsx`: a fold clock `F(t)` keyed to the narration whose integer steps snap (the stack doubles in a jump while the camera glides), the camera height taken from the unsnapped clock, a hand-held `Sheet` that folds in front view, and `GardenHost`, which jumps from the ground at true size to hanging from the top of the stack at a readable minimum size.

**Earth** — `src/kit/earth.tsx` (added Dec 4, 2026 by earth-dig; header comment lists everything)
- Depths in km: `R_EARTH`, `MOHO`, `CMB`, `ICB`, `layerAt(d)`, `tempAt(d)` (sourced anchors, linear between; past 6,371 km it mirrors to the far side), `fmtKm`, `fmtC`, `DigCounter` (km with a °C pill).
- `Shovel` (handB, along the forearm; `glow` heats the blade), `Compass` (needle `spin`), `SunBall`. In `earth-dig/Episode.tsx`: a procedural dig cycle (`digPose`, blended in by a time window) with dirt thrown from the blade tip (`bladeAt` uses `rig`), a swim cycle, and a weightless float.

**Spot the difference** — `src/kit/spot.tsx` (added Dec 4, 2026 by spot-difference; header comment lists everything)
- `SpotRoom kind alt t id`, `SPOT_DIFFS`, `SpotCircle t at r`, `SpotTimer t at dur r` (whole seconds, never above `dur`), `SpotCounter t at`, `SpotBackdrop t spin loop`. In `spot-difference/Episode.tsx`: rounds in one table (`ROUNDS`), panels that slide like a carousel with the same ease in and out (so the last frame of the loop is 0.3 px from frame 0), a host keyed for the whole loop, and an end card whose text scales with the card.
**Deep time** — `src/kit/deeptime.tsx` (added Dec 4, 2026 by earth-speedrun; header comment lists everything)
- `speedrunAge(t, T, A0)` (linear clock), `DeepTime` (above), `YearCounter` (digits in fixed slots so a rolling number does not jump sideways; TODAY at 0), `SpeedrunBar` (event ticks, era fill, an Earth riding the front), `SplitTimer` (m:ss.cc, gold when stopped), `ZoomStrip` (one row of a nested zoom: bar, highlighted right end, label, value). The episode draws three strips joined by dashed callout lines for "how small is the last part".

**Planets** — `src/kit/planets.tsx` (added Dec 4, 2026 by planet-ranking; header comment lists everything)
- `PlanetWorld` (above), `PlanetIcon kind r id` (nine round icons, Saturn and Uranus with rings; `id` unique per frame), `TierBoard t title rows glow` (S, A, B, C, D, F rows; each row's `items` appear at `at` in `slot` with a row flash, `label` and `labelAt` write the row's value on its right end, `extra` draws anything else in the row), `boardSlot(row, i)` (centre of a slot, for a flying icon), `Stopwatch t r sweep text ff stopAt accent` (hand in turns, readout box, blinking fast-forward chevrons, flash ring when it stops).
- In `planet-ranking/Episode.tsx`: scenes listed in one table (`SC`: kind, drop time, stop word, row, slot, counter mode), a vertical slide between scenes with the host dropped from above into each, the icon flight from the tag to `boardSlot`, and `SafeTracks` (a `Tracks` whose keys never throw when a voice squeezes a scene; a late key moves just after the previous one).

**Crowd** — `src/kit/crowd.tsx` (added Dec 4, 2026 by everyone-jumps; header comment lists everything)
- `CrowdIsland` (above), `Countdown n u` (giant number with a draining ring, for a screen), `ThudRings t at` (sound rings spreading over the crowd after a landing), `MoveGauge t nm peak hot` (the EARTH MOVED read-out for the top of the frame, nm with six decimals and a bar), `MiniPerson` (one tiny crowd stickman, e.g. a queue walking past a window).
**Money** — `src/kit/money.tsx` (added Dec 4, 2026 by dollar-pov; header comment lists everything)
- `BillHost`: the host played by a plain cartoon $1 note (no portrait, seals, serial numbers or emblems): his face in the oval, hat and bow tie kept, stick arms from the sides, legs from the bottom edge. Same `Pose` and `act` moves as `<Stickman>`; extras `fold` (-1..1, the right half folds over), `squash` (press gag), `wear`, `powder`, `germs`; lying down, the bill falls flat on its back (face still visible) instead of turning on its edge. At scale 1.5 he is 480 px wide, hat top near y 905.
- `BillArt` (the note alone), `BillSheet` (fifty to a sheet, `printed`, `you` slot glowing), `PressPlate`, `GrabHand` (hand reaching in, `grip`, six skin tones and sleeve colours by `seed`), `Shredder`, `Strips` (stream and heap, `brown` turns it to compost), `LifeHud` (life bar in years plus a counter), `Microbe`, `Shirt`, `CottonBoll`.
- In `dollar-pov/Episode.tsx`: hands passing him along (`GRABS`, `carry`, `EdgeHand`), the hud pinned to the screen through the camera (`screenFixed`, the inverse of Short's zoom and drift), and the fold test.

**Props** — `src/kit/props.tsx`
- Text: `Txt`, `BigWord` (sticker headline), `Pill` (label), `Stamp` + `slam()` (stamp hitting paper), `SpeechBubble`
- Light and objects added Nov 30: `Spotlight` (soft light behind the host on a dark set; draw it after the set), `Chip` (computer chip with a label)
- Chipmaking, added by chip-explainer: `Wafer` (die grid; `coat` resist, `printed`, `cut` gaps, `bad` dies in red, `shine` polish sweep, `spin`, `tilt`), `Ingot` (crystal hanging from its seed rod, grows with `len`), `LightBeam` (widening beam, purple for EUV), `SandPile`. Outfit `OUTFITS.bunnysuit` (hood, face mask that moves with the voice, blue gloves and booties; pass `{...OUTFITS.bunnysuit, mask: false}` for a scene where his mouth must show, such as a spit take)
- Alive: `Float` (wrap anything that stays on screen), `CountUp` (number that counts to its value), `Meter` (bar that fills)
- Objects: `Calendar` (with `flip`), `Phone` (rings), `Mug`, `Magnifier`, `Popcorn`, `Mic`, `LineChart`, `Arrow`
- Battle (`src/kit/battlefield.tsx`, added by gettysburg-edit): `Smoke` (puffs `[x, y, at, size]` that grow, rise, drift and fade), `Cannon` (side view, `fire` times: recoil, muzzle flash), `Musket` (for `handB`, with `flash`; `musketFlash(t, times)` gives the value), `MapArrow` (draws itself along a path, solid or `dashed`, head on the tip). No flags or insignia of either side.
- Costumes (`src/kit/outfits.tsx`): tops include `tunic` (buttoned military coat with belt) and `legionary` (red tunic, plate armour, studded apron); `hat: 'kepi' | 'tophat' | 'galea'` with `hatColor` (and `crest` for the galea); `caligae` sandal straps. Presets for 1863: `union`, `confederate`, `lincoln`; first century AD: `legionary`.
- Quiz (`src/kit/quiz.tsx`, added by myth-quiz): `ClaimCard` (claim with an animal panel; `hl` pulse, `fakeAt` crack + FAKE stamp, `realAt` green REAL badge, `note` line in its bottom band, `enter`/`from` slide-in; bobs by itself), `CountdownRing` (3, 2, 1; tick on each whole second), animals `Shark`, `Snake`, `Starfish` (`eyes` lights the arm-tip eyes), `Jellyfish`, `Turtle` (`bubbles` from its rear), `Lizard`. Not on `docs/props.jpg` (that sheet is full).
- Effects: `Pop` (anything popping in/out), `Confetti`, `Particles`, `Dust`, `Burst`, `SpeedLines`, `Stars`, `Questions`, `Zzz`, `Wipe`
- `Captions` are automatic inside `Short`.

**Fights** — `src/kit/fight.tsx` (section 2c, "Stickman fights"): `timeWarp`, `fighterTracks`, `FP` sword poses, `fighterPose`, `<Fighter>`, `<Sword>`, `swordAt` / `headAt` / `hipAt` / `bladeHit`, `<Trail>`, `<Sparks>`, `<Sweat>`, `<FocusLines>`, `<FightFrame>` with `FShot` cameras, `follow`, `ramp`, `mixPt`. Edit lettering for custom episodes: `Serif`, `SerifLines`, `SerifTag` are exported from `src/kit/EditRun.tsx`.

**Sounds** — `public/sfx`
- **Every kit sound is a real recording. Never synthesize a sound effect, and never use a generated one** (owner's rule, Nov 30, 2026). They come from BigSoundBank.com (recorded by Joseph Sardin, CC0, about 3,500 sounds): pop, pop_hi, pop_lo, tick, bell, whoosh, whoosh_down, slide_down, thud, fall, stamp, huh, skid, paper, coins, fanfare, boing, spit, ring, crunch, step, step2, jump, glass, and new on Nov 30: click, snap, rimshot, drumroll, snore, applause, sigh.
- `tools/sfx_real.py` builds them: `CUTS` says which stretch of which recording is which sound, and `public/sfx/lib/bigsoundbank/SOURCES.md` lists every recording with its title. Only cutting, fades and levelling are applied. The music bed `public/music/bounce.wav` is still synthesized (open item).
- 479 more recordings are in `public/sfx/lib/<pack>/` (impact, interface, ui, digital, rpg, jingles). Use one directly: `['lib/impact/impact_glass_heavy_000.ogg', time, 0.6]`.
- To swap or add a sound: search bigsoundbank.com in Chrome, download the OGG (address `https://bigsoundbank.com/UPLOAD/ogg/<number>.ogg`; the cloud shell cannot reach the site), put it in `public/sfx/lib/bigsoundbank/`, add it to `TITLES` and `CUTS`, run the tool. If BigSoundBank has nothing suitable, use another CC0 source (Freesound with the CC0 filter, OpenGameArt CC0) and record it the same way. The repo is public, so only CC0 files may be committed: Mixkit and Pixabay files may not be redistributed. Nobody has listened to the cuts yet; they were chosen by title and by the take times.
- Pick the sound for the thing on screen (a gavel for a ruling, coins for money, a tire squeal for a skid), not a general blip. The older Kenney interface sounds in `public/sfx/lib/` are game-menu sounds; do not use them as defaults.

**Thumbnails** — `src/kit/Thumb.tsx`, section 7b.

**Brand graphics** — `src/Brand.tsx`, `node tools/brand.mjs "STICK AND TIRED"` → `out/brand/`.

---

## 7. Publishing (YouTube Studio through Claude in Chrome)

Tested end to end on Nov 29, 2026 with the Nvidia episode. Channel: **Stick and Tired**, Studio address `https://studio.youtube.com/channel/UCBebQYuatkWCqYg-h3N5PHQ`. The owner must be signed in to that channel in Chrome.

**Rules**
- A finished, checked episode is uploaded as Private without asking first (owner's standing instruction, Nov 29, 2026).
- **Every upload is saved as Private** (owner's standing instruction, Nov 29, 2026). Claude never sets Public or Unlisted and never schedules; the owner makes a video public, or tells Claude to for that video.
- **ElevenLabs credit goes in the description only, not in the title** (owner's decision, Nov 29, 2026, for all videos after the first). Note for the owner: the free ElevenLabs plan's terms ask for "elevenlabs.io" in the title; the Starter plan removes that requirement.
- The audience, paid-promotion and AI-use answers are the owner's statements to YouTube. Report what was selected every time so they can correct it.

**Steps**
1. Make the upload copy: `bash tools/upload_copy.sh <name>` → `out/<name>_upload.mp4`. The Chrome upload tool accepts at most 3.8 MB per call, so the full render (20+ MB) cannot go through it. The copy keeps 1080x1920 and looked clean in testing (a 41 s episode fits at about 500 kbit/s). If the owner wants full quality, they drag `out/<name>.mp4` into the upload box themselves and Claude does the rest.
2. Open the Studio address in a new tab. Click the upload arrow (top right of the dashboard) to open "Upload videos".
3. Do not click "Select files" (that opens a file picker Claude cannot use). Find the hidden file input with `find` ("input type=file for video upload") and give it the upload copy with the `file_upload` tool, origin `https://studio.youtube.com`.
4. The dialog switches to **Details** and shows "Saved as private". Fill in:
   - **Title**: select all in the title box and type. The story in plain words, under 60 characters. Example: `Nvidia's CEO quit and came back in 11 days`. No ElevenLabs credit in the title.
   - **Description**: one plain sentence, a blank line, `Sources:` with one line per link from `sources.md`, a blank line, then `Voice: elevenlabs.io. Sound effects: Joseph Sardin, BigSoundBank.com (CC0). Script, animation and voice made with AI tools.` and `#Shorts #news #<topic>`. Typing a hashtag opens a suggestion list; type a space to close it (do not press Escape, it can close the dialog).
   - **Thumbnail**: under the description, "Thumbnail" → "Upload file". Do not click it (it opens a file picker): `find` "thumbnail upload file input" and give it `out/thumbs/<name>.jpg` with `file_upload` (1080x1920 JPEG under 2 MB, made in step 7c). The picture appears in the thumbnail slot. If Studio says "Daily custom thumbnail limit reached", save without it, tell the owner, and add it after 24 h: Content → the video → Details → Thumbnail → Upload file → Save.
   - Scroll down in the dialog. **Audience**: used so far: "No, it's not made for kids" (news for a general audience).
   - Click "Show more". **Paid promotion**: No. **AI use**: the question lists four cases (a real person made to say or do something, altered real footage, a realistic scene that did not happen, AI music as the main focus). A cartoon with no real people matches none, so the answer used so far is No; the description still says AI tools were used. If an episode ever matches one of the four, the answer is Yes.
5. Click **Next** three times: Video elements (nothing to add), Checks (wait for "No issues found" under Copyright), Visibility.
6. On **Visibility**, Private is already selected. Click **Save**. The dashboard shows "This video is only visible to you."
7. Confirm: Content → Shorts lists the video with its title, "Private" and the length.
8. Tell the owner the title, the description and the three answers, and that it is saved as Private.
9. After the owner's yes to publish: Content → the video → Visibility → Public → Save. (Not tested yet.)
10. Close the tab.

**Fast path: the whole upload in 8 tool calls**

Load the tools once: `tabs_context_mcp, navigate, computer, find, file_upload, browser_batch, tabs_close_mcp`. Write the title and description to a scratch note before starting so nothing is composed mid-flow. Use element refs from `find`, not screen coordinates (the window size changes between sessions).

| Call | Tool | What it does |
|---|---|---|
| 1 | `navigate` (alone) | `https://studio.youtube.com/channel/UCBebQYuatkWCqYg-h3N5PHQ` → opens a new tab on the dashboard and returns the tab id |
| 2 | `browser_batch` | `find` "Upload videos button" → click it (or click the upload arrow at the top right) → wait 2 s → `find` "input type=file for video upload" |
| 3 | `file_upload` (must be alone) | ref of the file input, path `out/<name>_upload.mp4`, origin `https://studio.youtube.com` |
| 4 | `browser_batch` | wait 5 s → the title box is already focused: `key cmd+a`, `type` the title → `find` "Description textbox" is not needed: click the description box, `type` the description followed by one space → scroll down 10 in the dialog → `find` "made for kids radio buttons, Show advanced settings button" |
| 4b | `find` + `file_upload` | `find` "thumbnail upload file input" → `file_upload` with `out/thumbs/<name>.jpg`, origin `https://studio.youtube.com` (must be alone, like call 3; not tested yet: if the input isn't found, click "Upload file" is NOT the fallback, ask the owner to drag the JPEG in) |
| 5 | `browser_batch` | click the "No, it's not made for kids" ref → click the "Show advanced settings" ref → wait 1 s → `find` "paid promotion radio buttons, AI use radio buttons, Next button" |
| 6 | `browser_batch` | click "No, my video doesn't include paid promotion" ref → click "No, AI wasn't used" ref → click Next ref → wait 2 s → click Next → wait 2 s (Checks: needs "No issues found") → click Next → wait 2 s → screenshot (must show Visibility with **Private** selected) |
| 7 | `browser_batch` | click Save (same position as Next) → wait 3 s → screenshot (must show "This video is only visible to you.") → `tabs_close_mcp` in a following call if the batch cannot include it |

Timing seen in the test: upload of a 3.3 MB file finished in under 5 s; processing to HD took about 3 minutes in the background and does not block saving.

Things that cost time in the first run (skip them now):
- Navigating to an upload link for the wrong channel id redirects to the dashboard. Use the address above.
- Clicking "Select files" opens a native file picker that Claude cannot operate. Always use the hidden file input.
- The 3.8 MB limit. Make the upload copy before opening Chrome.
- Typing `#` in the description opens a hashtag list over the form. One space closes it.
- The Next and Save buttons sit in the same place at the bottom right of the dialog; Back appears to their left from the second step on.
- The Chrome window can change size during the upload, which moves Next and Save. Take a screenshot before the final Save click and click where the button is in that screenshot.
- Titles: section 7b. No fixed word count.

YouTube rules to respect: every episode needs its own jokes and angle (templated, mass-produced videos lose monetization), and realistic AI content needs the disclosure label.

### 7b. Titles and thumbnails

**Titles.** Write the title most likely to be clicked that is still true of the video. There is no fixed length; under 60 characters so it is not cut off. Lead with the name people know and the surprising fact or number, as in `Nvidia's CEO quit and came back in 11 days` and `OpenAI fixed a bug. ChatGPT now runs out 40% sooner.` The owner sometimes renames a video when publishing ("Trump renamed AI...", "ChatGPT just got downgraded"); that is the owner's call and not a rule for the kit (owner, Nov 30, 2026).

**Thumbnails (owner, Dec 4, 2026: thumbnails are back).** Custom thumbnail upload now works for Shorts on the channel (checked in Studio, Dec 4). Every Short gets one, made by the kit: `src/episodes/<name>/thumb.tsx` (scaffolded by `new_episode.py`), registered in `src/episodes/thumbs.ts` as the still `thumb-<name>`. This replaces the Nov 30 rule that the kit makes none.

What makes one work (research, Dec 4: vidIQ's July 2026 study of 500 breakout thumbnails and the usual Shorts advice):
- **One clear idea per video, its own.** Not one template with the words swapped. Decide the picture from the story: a revolving door for a CEO who came back, a head stuck in a 23 cm hole, a cannon firing.
- **The host BIG, with a strong face.** Faces drive clicks (in that study the share with a human face rose from 69% overall to 80% in the top 50); ours is the stickman. Head 384 px or more (a fifth of the frame), an exaggerated expression (shock `eo` 1.8 + `mo` 1, panic with sweat, awe), his eyes or pointing arm leading to the key object or number. Real people are played in costume (section 2c rule); for news and politics stay neutral, no mocking.
- **Short bold words.** Three words or fewer is the rule of thumb (the breakouts with text had a median of about five). Prefer the hard number from the title (`23 cm`, `0.22%`, `12,742 km`, `$920M`). No dashes, colons, rhetorical questions or stock phrases: plain words or a number. Promise the payoff without giving it away, and never promise what the video does not deliver. Real company logos are not drawn (plain shapes and colours).
- **Colour and contrast that pop** on YouTube's white and dark backgrounds: bright saturated colours, the background blurred or darkened (`blur`, `dim`) so the subject stands out, thick outlines and a hard drop shadow on the words.
- **Action.** Something mid-motion: falling, digging, running, a blast, speed lines, debris, sparks (`Streaks`, `Focus`, `Debris`, `StarBurst`, `BigArrow`).
- **Recognisable.** Same host, same lettering family, the same thick ink frame on narrated episodes.
- **Lettering by kind:** narrated episodes use the channel's bold sticker lettering (`style="bold"`, the default); music-only edits and loops use Instrument Serif in white, sentence case, four words at most, soft shadow, no frame (`style="serif"`, section 2c rules). Photo edits may use the owner's photos from `public/<ep>/owner/` or frames of the edit; never fetch new photos of real people. Put the words where the face isn't (`scrimLow` + `textY` around 1100 to 1200 when the face is at the top). The four photo-edit thumbnails (`iran-edit`, `super-edit`, `ipo-edit`, `nvidia-edit2`) render only where those git-ignored owner photos exist; elsewhere render the others by name.

**Safe zone.** The image is 1080x1920. YouTube can show a centre 4:5 crop of a vertical thumbnail, so the subject and the words stay inside the centre 1080x1350 (y 285 to 1635). Words also stay out of the bottom 300 px and the right 140 px (Shorts buttons): text column x 60 to 940, headline top at `textY` 290 or lower down. `guides` on `<Thumb>` draws these lines.

**Kit** (`src/kit/Thumb.tsx`, header comment lists everything): `<Thumb bg|photo blur dim tint vignette scrim scrimLow back host hosts front top lines style textY textX textW frame guides>`; `Host` (the stickman placed by his head: `x`, `y`, `head` px, `pose`, `outfit`, props in hand, `rot`, `flip`, `shock` marks, `sweat` drops, `glow`); `Headline` (fits each line to the column), `ThumbWord`, `Rays`, `StarBurst`, `Focus`, `Streaks`, `Debris` (`rock`, `chunk`, `bill`, `spark`), `BigArrow`, `Ring`, `Tag`, `Photo`, `Emanata`, `Drop`. Any set from the kit can be the background; a frame of the rendered video goes in `public/<ep>/thumb_frame.jpg` (`ffmpeg -ss <s> -i out/<ep>.mp4 -frames:v 1 -q:v 2 ...`).

**Render and check.** `bash tools/thumb.sh <name>` (or several names, or `all`) → `out/thumbs/<name>.jpg`, 1080x1920 JPEG at the best quality under 2 MB (YouTube's limit); it bundles once and uses its own temp folder, removed at the end. `python3 tools/thumb_sheet.py` → `out/thumbs/_sheet.jpg`: every thumbnail at feed size on white (full 9:16) and on dark (the 4:5 crop). Open the JPEG full size and the sheet. If the words or his face don't read on the sheet, make the words fewer and bigger and the host bigger. Upload: section 7 step 4.

## 8. Research rules (step 1)

- Search first, always. News moves; do not write from memory.
- Use at least two independent sources per fact; prefer the primary one (the company statement, the filing, the transcript) plus one major outlet.
- Write a dated timeline of 30 or more facts before writing the script: every date, figure, name, vote count, quote and document title you can source. The script says the best 16 or more and shows 8 or more others. A thin timeline makes a thin episode; if the story does not yield 30 facts, pick another story.
- Record in `src/episodes/<name>/sources.md`: each fact said or shown, its date, and the link. Exact figures here, rounded ones in the narration.
- If sources disagree, leave the fact out or say who says what.
- Re-check the day of publishing that nothing changed (a reversal, a correction, a new date).
- Pick stories where an institution did something contradictory, absurd or self-defeating. Skip tragedies, crimes against people, and anything where the only joke would be someone's private life.

## 9. Brand assets

- Final images are in `brand/`: three icon options, two banners (with and without the name), watermark, thumbnail examples, subscribe end card. `brand/_overview.jpg` shows them all.
- Re-render after a design or name change: `node tools/brand.mjs "STICK AND TIRED"` → `out/brand/`, then copy into `brand/`.
- Thumbnails for videos: section 7b (`tools/thumb.sh`). `BrandThumb` (`brand-thumb-1`, 1280x720) is the old landscape example only; Shorts thumbnails are vertical.
- YouTube sizes: icon 800x800 or larger (shown as a circle), banner 2560x1440 with everything important in the centre 1546x423, watermark 150x150.

## 10. Lessons already learned (do not repeat these)

- **Respelling names for the voice can make them worse.** "Hwong" was read as "aitch-wong". Check the phonemes; try the normal spelling first.
- **Dots in abbreviations become pauses** with the built-in voice ("U.S."). The lexicon handles it.
- **Short weak words at the start of a sentence get swallowed** ("It took", "They said", "That starts"). The heard-back check catches it; reword.
- **Machine-sounding script lines** the owner rejected: "Moral of the story?", "Never say never", "Resigned. Ruled out. Rehired." Section 2 lists the patterns.
- **Legs snapped from one side to the other** whenever he turned his head, because knee and foot direction followed the face. Legs now ignore the face: they follow `kn`, which changes smoothly. Do not tie leg direction to `face` again.
- **Constant body wobble looked bad.** Lines are steady now. Do not turn `boil` or `idle` up.
- **A sine-wave run cycle looked awful.** Use `runPose` (posed, foot locked to the ground) with the background scrolling at the matching speed.
- **The hat adds height.** Hat top is near y 640; it will cover things at the bottom of the display zone.
- **Vertical frames are narrow.** Big words overflow: check width before choosing a size. When he falls, set `px` so head and feet both stay in frame.
- **Zoom and shake can show past the edge of a set.** `camTransform` now clamps and overscans; keep using it through `Short`.
- **Different voices have different gaps.** Cues near a cut need `Math.min(..., cut - 0.05)`.
- **The Iran episode was liked but thin on information** (about 11 spoken facts). The owner asked for far more facts in the same forty seconds with a clear arc, and to keep the lying-down ending. Section 2, "Density and arc", and `tools/script_check.py` are the result.
- **google-rent is the reference for motion**: 9.1% average change and 4% still, against about 5% and 20 to 29% for the three before it. What did it: five walks, counting numbers, a rocket launch, camera pans, `Float` on every sticker.
- **Long numbers get clipped by a camera punch-in.** `$920,000,000` at size 112 ran off both edges once the camera zoomed. Keep a line under 840 px wide and the punch-in at 1.13 or less when wide text is up.
- **One broken episode stops every render**, the gallery included: a freshly scaffolded episode fails until its `timing.json` exists and its cue words match. Voice and choreograph it before running `gallery.py`.
- **Episodes two to four had half the motion of the first.** The owner asked for more dynamics. Cause: one spot per scene and poses instead of moves. Section 4 (Motion), the movement moves and `tools/motion_check.py` are the fix.
- **A black host on a dark set is hard to see.** In the black-and-white ServerRoom his body and legs nearly vanish against the racks. When a set is dark, keep the area behind him mid-grey or lighter, or lower `contrast` on `<Mono>`.
- **The voice sometimes adds a word** ("twenty-five on Sol" was read "twenty-five percent on Sol"). If the meaning is right, change the script text to match and run the import again; no need to generate again.
- **Word count misjudged the length.** The first AI-renaming script was 115 words and came back at 46 s even at speed 1.15, because of "artificial intelligence", "superintelligence" and five spelled-out abbreviations. One sentence was cut and the voice generated again (about 700 credits each time). `script_check.py` now estimates from letters; if it says over 42 s, cut before generating.
- **A quote shown for under a second cannot be read.** Start a quote card when its sentence starts, not on the last word.
- **Text inside speech bubbles and on documents overflows.** Source lines of more than about 25 characters ran past the bubble edge, and the hat covered a quote at the bottom of a board. Keep source lines short and put quotes in the top two thirds of the display zone.
- **The first test was landscape, long-winded and had a robotic voice.** The owner wants Shorts format, a tired deadpan host, big captions, detailed sets.

- **Four episodes in one sitting (Nov 30).** What worked: write all the scripts, record all the voices, then build; render one while writing the next. What went wrong: (1) a patch script that failed half way still let the render start, so chain the render with `&&` after the type check; (2) text placed near the board edge is cut when the camera punches in, so keep facts between x 200 and 880 on any shot with zoom above 1.1; (3) two pills side by side need their widths added up first (a 28 px pill is about 14 px per letter); (4) the source links for two scripts were only in the conversation and were lost. Fill in `sources.md` in the same step as the script, never later.
- **A new episode listed in `index.ts` with a key out of time order breaks every render that starts after it**, including one queued for another episode. Run `python3 tools/sheet.py <ep>` (it fails fast) before a queued render reaches its next episode, or list the episode only after its sheets work.
- **The first EDIT (nvidia-edit, Dec 1).** Music-only audio came out of `loudnorm` at +0.9 dB true peak; `render.sh` now adds a limiter (`alimiter=limit=0.84`). Lines of different sizes in one shot overlapped until they were stacked by their own heights (`Lines` in the episode). A clip used in a shot list must be cut to the seconds wanted with ffmpeg first; the Commons originals are hundreds of MB.
- **The four Nov 30 episodes all failed `motion_check.py`** (ai-planet 6.2%, locked-box 6.4%, emu-war 6.7%, no-sleep 5.7% and still 13% of the time; target 9%). Soft painted sets and a single classroom change fewer pixels than ink sets, and each episode had less walking than google-rent. On the chalkboard a light beam, dust motes and `drift={0.1}` took 'still' from 35% to 13%. Next time: give painted and one-set episodes a second location, and something large that moves in every scene (emus, a truck, the bird) rather than only stickers.
- **`Math.min` where `Math.max` was meant sent an emu off the wrong side.** Anything that enters and stops needs a contact-sheet frame after it has stopped.
- **ipo-scale (Dec 2, the first scale edit).** (1) "Biggest IPO ever" depends on the measure: with greenshoes SpaceX is $85.7B, more than Anthropic's base $81.3B; Anthropic's own greenshoe takes it to $93.5B. Pick one measure (Renaissance's base deal) for every tower and write the others in `sources.md`. (2) Renaissance's table has SK hynix third; it was a US listing of a company already public in Seoul, so it was left out and the video never says "top five". (3) `edit_beats.py` read the DarkNexal track as 110 BPM; the real grid (160.5) came from `librosa.beat_track(start_bpm=160)`. (4) A push-in on the final chart slid the towers' name labels under the big text: fade labels out before a push and lay a soft dark band under the words. (5) The first cut was still 12% of the time (lead-in poses only); a walk-in and a slow camera drift took it to 6%. (6) `edit_check.py` now accepts an edit with no `media` folder (git does not keep empty folders).

- **What the first nine videos did (Dec 1, 2026, two days in).** Views: Iran war 575, Trump renames AI 304, Nvidia CEO 227, encrypted AI explainer 110, emu war 100, sleep countdown 89, ChatGPT limits 70, dwarf planet 67, Google/SpaceX 16. The three leaders are world or US politics told through official statements that contradict each other, in the full-colour ink look. The painted, sepia and chalk looks and the non-news formats all sit near 100. Until the numbers say otherwise: news first, politics and government over tech-company stories, full-colour ink sets, a title that names the person people know and the contradiction.
- **An act move lasts longer than its `dur`.** `walkTo` ends 0.14 s after `dur`, `recoil` 0.5 s, `stomp` 0.45 s, `shock` and `skid` 0.6 s. In a short sentence, plan the keys from those ends or wrap the next time in `Math.max(...)`.
- **ElevenLabs showed an upgrade pop-up at 20% credits left** and swallowed the clicks meant for the page behind it (the download did not happen and the old text stayed). After any click there, take a screenshot before typing. Credits left on Dec 1: about 1,400, enough for two more narrations this month.
- **chip-explainer (Dec 2): the first draft of an explainer came out at 60 s.** Process steps are long words; the script went from 184 to 121 words before `script_check.py` passed. Write explainers at about 105 words from the start.
- **Run the free built-in voice before spending ElevenLabs credits.** `python3 tools/voice.py <ep>` takes a minute and its report caught three lines that read badly ("goo goes on" heard as "googles", "tin drops fifty" heard as "ten drops", "Next, bunny suits, in air" heard as "a bunny suits an air"). After rewording, the one ElevenLabs generation came back with only number-format warnings (words vs digits, as in locked-box). The built-in run overwrites `timing.json`; the import of the real recording replaces it.
- **Parallel agents share one ElevenLabs account.** The text box opened with another episode's script in it, and the credit counter is shared: on Dec 2 one 677-character generation left about 720 credits, enough for one more narration this month. Clear the box with select-all and Delete, and check the counter before generating.
- **A `Burst` drawn after the set covers the number it celebrates.** Put it inside the set's children, before the number, so the number stays on top.
- **The Cleanroom stack lights sit just under the wall monitor.** Anything drawn after the monitor's children (lights, tools) covers the bottom of the content area, so keep facts above y 700 on that set.

- **The first stickman fight (fight-edit, Dec 2).** (1) A given BPM can be wrong: "Volatile Reaction" was handed over as 152 BPM, but a grid fit over the first 90 s (and `edit_beats.py`) both say 155.0; at 152 the cuts drift a whole beat off in 20 s. Measure before cutting. (2) Camera motion blur from every moving follow-camera turned the first fight frames to mush; it is now capped (24 px along the motion, 5 px all round), follow cameras have operator lag, transitions last 0.13 s in and 0.09 s out, and cameras riding a blade use `mb: 0.5`. Look at frames inside the first 0.15 s after each cut: that is where it shows. (3) The kit's `brow: -1` reads as worried, not fierce: fighters use narrowed eyes (`eo` 0.8) and no brows. (4) `P.H(t)` with no keys holds EVERY parameter, `px` included: a hold placed for the face froze a slow-motion run in place until the next `px` key. Name the keys you hold. (5) A pose keyed long after the previous one drifts all the way between them: the raise keyed at 36 from a charge at 28 lifted the sword arm across Altman's face during the close-up. Hold the arms until the move should start. (6) A smear measured in action time covers a whole swing in slow motion; measure the trail span in real time. (7) The last of three punch-ins on a face needs its target pushed past the face, or the zoom ends on a cheek. (8) An SVG blur on a set drawn 4,000 px wide must have its filter region set to what the camera sees (`region`), or close-ups get slow and coarse.

- **gettysburg-edit, the first stickman edit (Dec 2).** What worked: real maps with our own arrows drawn over them, then stickmen in our own painted set, gave both the facts and the motion; a dark blurred pad (`extra`) behind white serif text made it readable on bright maps and on a cream manuscript. What went wrong first: (1) the drawn scenes inside `OldFilm` came out low-contrast (sky, ground and smoke all the same sepia brown); give the set a light sky and a dark ground before the sepia, and keep `haze` at 0.35 or less; (2) big smoke puffs at the muzzle hid the guns: put smoke ahead of the muzzle and keep it near 100 px; (3) an RGB hit on a smoky scene smeared it into mush, so no RGB hits on smoke; (4) the stickman's default smile looked wrong in a battle: pass `smile: 0` and `brow: -1` for soldiers; (5) map text placed over the place being named (Little Round Top) covered it; put the words on the side of the frame away from the arrow's target; (6) a landscape manuscript scan cropped by `cover` either cut the line or left black under it; stacking the pages by hand (`html`) put the line mid-frame. Respect on a story with deaths: the casualty number sits over an empty field with no pulses, shake or comic sounds, and the attackers fade into the smoke rather than being shown hit.
- **`motion_check.py` and slow lead-ins.** On gettysburg-edit the 2.5 s letterboxed lead-in (a dark, soft photo with a 1.04 to 1.34 push, a pan and drawn mist) still measured as 'still' from 1.1 to 2.5 s, because the check counts pixels that change by more than 24 levels in 0.1 s, and a slow push on a dim, low-contrast photo stays under that. The rest of the edit averaged 17% (target 9%). For an edit, either accept that lead-in as the intended slow start or open on a brighter, sharper picture.
- **deep-countdown (Dec 3), the first depth countdown.** (1) A log zoom that keeps the surface on screen at every stop reads as "not falling": choose each stop's px-per-metre so the previous marker has just left the top of the frame. (2) Camera punch-ins cut off a counter that sits at the top of the frame; on a screen-space counter, use shake, a counter swell and a pop instead. (3) Full stops at each marker measured 1 to 2% motion; a slow creep past the marker, a camera float, a swept torch beam and a whale swimming across took the whole episode from 6.5% to 9.2%. (4) A `recoil` moves `px` for good: put him back with the next key, or he drifts to the edge by the end.
- **Commons thumbnails come in fixed widths.** Asking `iiurlwidth=1600` returned 1920-wide files. A pack of 68 candidates was 74 MB (some maps are huge PNGs); fine for staging, but pick the files before building the pack next time if the connection is slow.

- **myth-quiz, the first quiz (Dec 3).** (1) The built-in voice is much faster than ElevenLabs: `script_check.py` estimated 39.7 s and the voice came back at 34.4 s, so a later ElevenLabs re-voice should still fit under 40. (2) Two short sentences in one item ("Snakes are fake. Dinosaurs got there first.") make the listener report a comma; split them into two items. Weak starts were swallowed again: "Snakes are fake" heard as "Nakes", "Put your" as "Would you", "Lizards use" as "These are juice", "Lizards just" as "Lizard", and "or" after a comma as "where". (3) `sheet.py` and `voice.py` read the length from `timing.json`; a looping episode sets `"tail"` in `script.json` instead of shortening the composition by hand, or the sheet asks for frames past the end. (4) The first render had no still time but only 6.5% average change: flat card text and a host on one spot do not move pixels. Slowly turning wall rays, brighter moving light pools, pacing in each countdown and cards that bob took it to 9.1%. (5) A stamp drawn after a card's bottom-band note hides the note; draw notes last and put the stamp in the upper part of the card. (6) The REAL badge on the lower card sat on the upper card's note; it now sits on the top-left corner.
- **backrooms-loop, the first seamless loop (Dec 3).** Brief: frame 1 already inside the Backrooms with something happening, 18 to 25 s, no voice, and the last frame equal to frame 0. How it closes: the EXIT door is the back wall of the first room, and after he crosses it everything (his position, gait phase, camera sway, flicker, grain seed, text) is computed from `tau = t - T_END`, so frame 674 is drawn from frame 0's inputs (rendered stills compared pixel for pixel: identical). The music loops too: a 22.5 s cut whose last 0.6 s is crossfaded into the 0.6 s just before its start. No `EditShort` (it fades out and draws a progress bar, both of which break a loop) and no lying-down end card (the loop is the ending). What went wrong first: (1) the end wall was drawn over its own door hole; (2) an EXIT glow sized by 1/depth filled the frame when the camera reached the sign; (3) a clip path made from the door hole degenerated at the near plane when the camera was 3 cm from the doorway and hid the host for a few frames, so the clip stops once the frame of the door is off screen; (4) sizing the host by pitched depth made him grow when the camera tilted up at the ceiling door (`v.flat()` fixes it); (5) carpet bands showed at 0.6 m slabs under dying lights, now 0.3 m near the camera.

- **ElevenLabs reads straight through planned pauses (Dec 3).** The quiz's 3.25 s countdown `gap`s vanished on the first import, because a recording has no idea where the countdown goes. `voice_import.py` now cuts the recording open after any item whose `gap` is 0.5 s or more and inserts silence up to that gap (and no longer warns about it). Also: Eleven Flash v2.5 cost the same 1 credit per character as v4 on the free plan, so it saves nothing; stay on v4.

- **atom-zoom, the first zoom by size (Dec 4).** (1) A log zoom across 13 orders of magnitude works in plain SVG if every layer computes its own pixel positions in JavaScript (doubles) around one origin and skips shapes outside the frame; no layer ever needs coordinates past about 1e5 px. (2) A helix drawn as short line segments with round caps looked like a stack of coins; drawing each strand as one path per front or back run fixed it. (3) The packed helices inside the phage head turned to coloured mush once they were wider than the frame; fade neighbours out before they get that big. (4) On the dark layers (bacteria onwards) the host needs a soft halo, as in deep-countdown. (5) Chips placed near the right edge were cut off by the end-of-episode camera push; check frames during the last push.
- **jupiter-fall (Dec 4), a fall through a planet.** (1) A log-space camera from 0.3 km barely moves in the first seconds (the counter ticked, the picture did not): interpolating log(D + 5 km) and white rush lines rising past the host fixed the opening. (2) A set drawn as concentric circles round the planet's centre gives the pull-back to the whole planet for free; switch to flat bands while the radius is over 30,000 px. Zoomed out, depth-attached decorations (bubbles, arcs, shimmer) floated outside the planet and were hidden below a zoom threshold; the true cloud deck is under 1% of the radius, so a thicker painted rim keeps it looking like Jupiter. (3) A moon in the sky moved up with the cloud deck and sat on the counter; tie such things to the camera only while they stay clear of the top 360 px. (4) Hat and body gags (crumple, pancake, silver) were done in the episode around an unchanged `Stickman` (`hat={false}` + `CrumpleHat`, a squash group, a filtered copy), so the house host is untouched.

- **record-scale (Dec 4), the first records episode.** (1) Records move: the farthest paper plane was 88.31 m until 28 Dec 2025 and is now 98.43 m, and the pole vault was raised to 6.31 m in March 2026. Read the Guinness or World Athletics page on the day, never a remembered figure. (2) A record holder is drawn as a ghost: any `Pose` through the `ghostF` filter (`Ghost` in stadium.tsx) gives a plain white silhouette with no face, hat or bow tie, so runs, flops and vaults need no new drawing. (3) A counter tied to a moving thing overshoots when the thing slides on after landing (the long-jump board read 9.20 m): clamp the shown number to the record. (4) The paper-plane pull-back to 100 m makes per-metre details (55 lying hosts, 16 px each) too small to read; the label carries it, so keep such rows as texture and say the number on a pill. (5) A dog arcing over a bar near the top of a close shot (k 380) rose into the board and chip; frame tall jumps at k 300 or lower.

- **Thumbnails for all 27 Shorts (Dec 4).** What the feed-size sheet caught that full size did not: (1) a long second line ("18,000 FLIGHTS", "CAN'T READ IT" on one line) shrinks to unreadable; split into two short lines and let the number be the biggest word; (2) a prop held in the host's hand scales with him (a chip at head 400 px was 600 px wide and covered the headline): scale props in hand down to 0.4 to 0.6; (3) an arm raised straight up (`b2` above 3) crosses his face; raise it out to the side (`b1` 2.1 to 2.3); (4) on owner photos the words first sat on the face; put them in the lower third over the clothes with `scrimLow`; (5) the host already in a video frame showed through as a second, smaller host: crop him out with `photoZoom` and `photoFocus`, or pick a frame without him; (6) things in an episode set drawn for a moving camera (emus, fighters) need their own scale and position; their heads hid behind the headline at first. Two Shorts (GPS without Einstein, Congress's stock trading ban) were made outside this repo; their thumbnails (`gps-einstein`, `stock-ban`) are drawn from the title alone, so check them against the videos.

- **Unverified channels get 10 custom thumbnails a day (Dec 4).** The 11th upload opened a "One-time verification needed" dialog instead of saving (and the Save click showed no "Changes saved" toast). Only the owner can do that verification (Channel settings). Until then, upload at most 10 thumbnails a day, newest videos first, and check each Save for the "Changes saved" toast.

- **planet-ranking (Dec 4), the first ranking.** (1) "Under a second" is the published figure for five of the eight planets, so the tiers inside it are opinion; the times on screen are the sources' and the letters are the host's, and `sources.md` says which is which. (2) With nine scenes in 35 s a colour wipe per scene would have hidden the board nine times; the scenes slide up instead (the camera falling to the next planet) and the board, counter and chips stay put. (3) A host fainting to the left landed on the chips in the left column; faint him at px 1080 so his head lands at about 760. (4) Two agents rendering at once share `/tmp`: a bundle that appeared during one sheet run may have been the other agent's and was deleted with ours. Run your own renders with `TMPDIR=/tmp/<ep>-tmp` so your bundles are in a folder only you use, and delete that folder after.

- **spot-difference (Dec 4), the first spot-the-difference.** (1) A puzzle has to sit still while people look, and the first render measured 2% change during the countdowns (6.3% overall): the indigo rays were only 24 grey levels from the backdrop, under `motion_check.py`'s threshold. Rays 34 levels apart, turning two whole turns per loop, gave 9.7% with nothing in the puzzle moving except the small identical parts (clouds, fish, clock, tap, cat). Darkening the frame under an end card hides that motion again; keep such a dim at 0.2. (2) Music-only with many hard clicks (ticks, pops, bell) came out at +4.5 dBTP after the AAC encode although the limiter output was 0.84: the music at 0.55 needed an 8 dB lift to -14 LUFS, so the limiter flattened the transients and AAC rang over. Music near full volume (0.9) with the effects scaled down passes at -1.4 dBTP. Check with an audio-only render first (`npx remotion render src/index.ts <ep> x.wav --codec=wav`, 25 s) before a full render. (3) Two slides with different eases (out for the new pair, in for the old) overlapped the panels; the same ease for both keeps them side by side. (4) Text that leaves before the card it sits on leaves an empty box for a few frames: draw the words inside the card's scaling group.
- **earth-speedrun (Dec 4), the first speedrun.** (1) A linear clock puts almost everything in the last few seconds (the Cambrian to today is the last 3.6 s of 30); the narration cannot keep up with that and should not try: name the late events as they land and let the screen carry the rest. (2) The voice lagged the early events and ran ahead of the late ones; inserted silences (`gap` 0.5 s or more, which `voice_import.py` cuts into the recording) on a dull stretch fix both at once, and the silence is a joke there ("Still slime."). Changing one gap and re-importing moved "asteroid" onto 29.57 s against a 29.56 s hit, with no new generation. (3) A set drawn several times on one page (the gallery) needs its own gradient and clip ids (`id` on `DeepTime`), or every copy takes the first copy's sky. (4) Two booms stacked with a thud and the voice gave +2.2 dBTP after `render.sh`; booms at 0.55 to 0.6 and the glass and crunch near 0.4 brought it to -1.2 dBTP. (5) An act that keys `rot`, `xe` or `lean` (`faint`) drifts from the last key of that parameter, seconds earlier: hold everything (`P.H(t)`) just before it.

- **afterimage (Dec 4), the first illusion.** (1) An exact negative is one SVG colour matrix (`-1` on the diagonal, `+1` offset) with `color-interpolation-filters="sRGB"`; in linear RGB the inverse comes out wrong. Inverting the whole scene, host included, keeps `Stickman.tsx` untouched. (2) White clouds and the white head turn black in the negative; that is right (they come back white), and big flat areas make a stronger afterimage than fine detail. (3) `alive()` breathing and blinks would move the host during the stare: blend from the raw pose to `alive` only after the stare and back before the loop frame. (4) Words over the sun or the hat were hard to read: keep the top 300 px of the picture plain sky. (5) A comparison of two pictures in a tall frame works as a slider across one full-size picture (negative left, real right) rather than two small stacked panels. (6) The 10 s reveal measured 7.1% average change with no still time (target 9%): the slider sat at the middle from 33 to 36 s while the host only yawned and nodded. Next time keep the slider swaying through the tired and comment lines, or walk the host across. (7) With several agents rendering on 2 cores and 8 GB, Chrome's page crashed twice mid-render; `--concurrency=1` under `flock /home/claude/render.lock` finished.
- **everyone-jumps (Dec 4), the first what-if.** (1) A crowd of thousands of tiny stickmen as separate SVG elements crashed the render ("Page crashed!") on a shared 7 GB machine; drawing the far rows as one path per shirt colour plus one path of heads fixed it, and `CONC=2 bash tools/render.sh <ep>` now lowers Remotion's concurrency when parallel agents share memory. (2) A real jump lasts half a second, too fast to read; the jump runs in slow motion over two sentences with a stopwatch that counts the real time and stops on 0.49 s, labelled "slow motion". (3) WebFetch prompts block overnight agents; WebSearch only gives links, so numbers were built from standard constants and sources whose pages were found by search, with the arithmetic in `physics.py`.
- **dollar-pov (Dec 4), the first POV story.** (1) A press plate that drops from the top of the frame hides the hook on frame 1; the plate now rests in the band between the board and his hat (y 744 to 870) and slams from there, so the board reads the whole time. (2) A hud drawn in the world is cropped by every punch-in; draw it through the inverse of the camera (`screenFixed`) and it stays put like a real overlay. (3) A bill that "lies down" by rotating turns on its edge and looks like a standing card; flatten it instead. (4) The press squash hides his hat under the plate: draw the plate behind him while it rests (a raised prop stays visible) and in front only while it slams. (5) The HANDS counter is the story's own tally of hands on screen; no source gives how many hands a note passes through, so it is labelled as a count of this video in `sources.md`, not a statistic.

## 11. Roadmap (open items)

- Character motion: the leg-snapping the owner reported is fixed. Ask after each episode whether any other movement looks rough, and fix it in the shared `act` moves so every episode benefits.
- Cartoon sounds (boing, slide whistle) and a real music track: not in the CC0 packs; get from Pixabay, Mixkit or the YouTube Audio Library through the owner's Chrome.
- Listen-test of the cuts in `tools/sfx_real.py` (chosen by title and take times, not by ear).
- YouTube upload: works as far as saving a Private video (section 7). Still untested: publishing (Private → Public), playlists, uploading a full-quality file, and the custom thumbnail upload through Chrome (section 7 step 4, fast-path call 4b).
- Thumbnails: the 25 made in this repo match their videos; `gps-einstein` and `stock-ban` were drawn from the titles only (those videos were made outside the repo). After a few days, compare views and "stayed" before and after the new thumbnails in Studio and note what worked here.
- ElevenLabs plan: free for now (non-commercial; its terms ask for a title credit, which the owner has chosen to put in the description). Move to Starter before monetizing.
- More sets and props as stories need them (courtroom, office desk, airport, podium close-up). Add them to `backgrounds.tsx` / `props.tsx` and to `src/Gallery.tsx`, then `python3 tools/gallery.py`.

## 12. Known limits

- The music bed is still synthesized; a real CC0 track would be better. No slide whistle was found on BigSoundBank, so `slide_down` is a whoosh.
- With the built-in voice, word highlights inside a clause are estimated from syllables. Imported narration (ElevenLabs) has real word times.
- The speech check uses a small recognition model; it can mishear short words that are actually fine. Judge with the phonemes.
