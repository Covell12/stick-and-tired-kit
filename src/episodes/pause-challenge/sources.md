# Sources: pause-challenge

No voice. A "pause the video" challenge in three rounds; the only facts are on the chips between rounds.

## The target frames (checked in the rendered file, see the report)

| Round | Target | Frame (30 fps) | How it is made |
|---|---|---|---|
| 1 | stopwatch reads 10.00 | 132 (4.40 s) | `H1` in Episode.tsx: the readout is whole hundredths computed from the frame number (8 a frame, braking 7..2, 1 a frame from 9.96 to 10.05, then back up to 8). 1000 occurs on exactly one frame; the file throws if not. 9.99 is frame 131, 10.01 is frame 133 |
| 2 | his eyes closed | BLINK = 398 (13.27 s) | `pose2`: eyes forced open (eo 0.45 or more) on every round-2 frame except this one, automatic blinks off |
| 3 | hat exactly on his head | CONTACT = 660 (22.00 s) | `hatAt`: the hat's path is built backwards from `hatSeat` of his pose at that frame (the same transform the Stickman uses for its own hat); 42 px higher and turned 21 degrees one frame before, bouncing off one frame after |

The small stopwatches in rounds 2 and 3 run at real speed from the frame number (floor(frames x 100 / 30) hundredths).

## Facts on screen

| Shown | Source |
|---|---|
| "One frame is 33 ms" | arithmetic: the video is 30 frames a second, 1/30 s = 33.3 ms. Same figure: https://expertbeacon.com/how-long-is-1-frame-in-30fps/ |
| "Real blinks last 100 to 400 ms" | BioNumbers (Harvard), average single blink 0.1 to 0.4 s, from Schiffman, Sensation and Perception (2001): https://bionumbers.hms.harvard.edu/bionumber.aspx?id=100706 ; "A normal blink takes roughly 100 to 400 milliseconds": https://scienceinsights.org/how-fast-is-a-blink-in-milliseconds/ |
| "His lasted one frame" | the video itself (frame 398 only) |
| "Reaction time is about 200 ms" | "The average reaction time for a visual stimulus is 200 to 250 ms": https://knowledge.carolina.com/discipline/life-science/anatomy-and-physiology/reactions-and-reflexes/ ; "human reaction times average roughly 200 milliseconds": https://www.blurbusters.com/human-reflex-part1-input-lag-and-the-limits-of-human-reaction-time (sources say 200 to 250, so "about 200") |

Music and sound: public/pause-challenge/CREDITS.md.
