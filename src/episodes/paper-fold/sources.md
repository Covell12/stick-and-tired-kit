# Sources: paper-fold (researched Dec 4, 2026)

Format: myth (new, GUIDE 2b), a "myth math experiment". The famous claim (fold a sheet of paper 42 times and it reaches the Moon) worked out
live: a fold counter and a thickness counter from frame 1, the stack doubling at true height, real comparison stops as it passes them
(the host, a house, Everest, the edge of space, the space station, the Moon), then the real-world twist (the folding record) and his own
sheet jamming at fold 7. Evergreen; every number was checked on Dec 4, 2026.

All derived numbers come from `src/episodes/paper-fold/fold_math.py` (run `python3 src/episodes/paper-fold/fold_math.py`); its output is
copied at the bottom of this file. Thickness after n folds = 0.1 mm x 2^n.

| Fact said or shown | Exact figure | Source |
|---|---|---|
| The claim: 42 folds of paper reach the Moon ("apparently") | the popular claim; at 0.1 mm a sheet folded 42 times is 439,805 km thick | https://bigthink.com/starts-with-a-bang/paper-folding-to-the-moon/ , https://www.scientificamerican.com/article/how-many-paper-folds-would-get-you-to-the-moon/ , fold_math.py |
| Goal on screen: Moon 384,400 km | NASA: "The Moon is an average of 238,855 miles (384,400 kilometers) away." | https://science.nasa.gov/moon/facts/ , https://www.space.com/18145-how-far-is-the-moon.html |
| Copy paper is about a tenth of a millimetre thick | 0.05 to 0.10 mm (Sherlis 2001 survey); "about 0.004 inches"; 500 sheets of International Paper copy paper = 51.5 mm, 0.103 mm a sheet; NY Regents physics answer 0.1 mm | https://hypertextbook.com/facts/2001/JuliaSherlis.shtml , https://www.bristol.ac.uk/print-services/useful-information/understanding-paper/ |
| Each fold doubles the thickness | folding in half doubles the layers: 2, 4, 8, 16 ... (2^n) | https://www.ripleys.com/stories/fold-paper-seven-times , fold_math.py |
| Counter: fold number, layers and thickness (mm, then m, then km) | 0.1 mm x 2^n, layers 2^n | fold_math.py |
| Fold 15 is taller than him: 3.28 m | 0.1 mm x 32,768 = 3.277 m; the host is drawn at 1.8 m (kit convention, GUIDE 6 "Scale") | fold_math.py |
| Fold 16 matches a house: 6.55 m | 0.1 mm x 65,536 = 6.554 m; a two-storey house is 18 to 25 ft (5.5 to 7.6 m) / 16 to 25 ft, average 20 to 22 ft (6.1 to 6.7 m) | https://www.gigacalculator.com/articles/how-tall-is-a-normal-house-inside-outside , https://planner5d.com/blog/how-tall-is-a-2-story-house/ |
| Fold 27 passes Everest: 13.4 km; Everest 8,849 m | Everest 8,848.86 m (China and Nepal, Dec 8, 2020); fold 26 = 6.71 km is still below it | https://www.npr.org/2020/12/08/944152693/everest-gets-a-growth-spurt-as-china-nepal-revise-official-elevation-upward , https://kathmandupost.com/national/2020/12/08/it-s-official-mount-everest-is-8-848-86-metres-tall |
| Edge of space 100 km (fold 30 = 107 km) | the Kármán line, 100 km, as the kit's `SpaceLine` already uses | https://www.space.com/karman-line-where-does-space-begin , https://www.britannica.com/science/Karman-line , fold_math.py |
| Fold 32 is past the space station: 429.5 km; station about 400 km | NASA: "average altitude of approximately 250 miles" (402 km); Space.com: "approximately 250 miles (402 kilometers)", "average altitude of 248 miles (400 kilometers)"; fold 31 = 214.7 km is still below it | https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-the-international-space-station/ , https://www.space.com/topics/international-space-station |
| Fold 42 overshoots the Moon: 439,805 km | 0.1 mm x 2^42 = 439,804.7 km; fold 41 = 219,902 km is short; 42 is past the Moon even at its farthest (apogee 405,500 km, perigee 363,300 km, Space.com) | fold_math.py , https://science.nasa.gov/moon/facts/ , https://www.space.com/18145-how-far-is-the-moon.html |
| 4.4 trillion layers | 2^42 = 4,398,046,511,104 | fold_math.py |
| The real record is 12 folds, by Britney Gallivan, January 2002 | Guinness: "folded a single piece of paper in half 12 times", Pomona, California, 27 January 2002; Mental Floss: "In January 2002 ... 12 folds were possible" | https://guinnessworldrecords.com/world-records/494571-most-times-to-fold-a-piece-of-paper , https://www.mentalfloss.com/article/62865/how-many-times-can-you-fold-piece-paper , https://www.guinnessworldrecords.com/news/2025/10/how-many-times-can-you-actually-fold-a-piece-of-paper-student-busts-myth |
| Shown: Guinness World Records (text only, no logo) | the record is listed by Guinness World Records | same |
| She needed tissue paper over a kilometre long: 1,219 m | Guinness: "The tissue paper used was 4,000 ft (1,219 m; 0.75 miles) long."; Mental Floss: "a 4,000-foot-long roll of toilet paper" | same |
| 12 folds = 4,096 layers (chip) | 2^12 | fold_math.py |
| 42 folds would need a sheet about 100,000 light years long: 107,000 light years | Gallivan's minimum length for n folds in one direction, L = pi t (2^n + 4)(2^n - 1) / 6, with t = 0.1 mm and n = 42: 1.013e21 m = 107,052 light years (1 ly = 9,460,730,472,580,800 m). Said as "a hundred thousand"; exact figure on screen | https://public.websites.umich.edu/~rsc/Resources/paper-folding.html , https://en.wikipedia.org/wiki/Britney_Gallivan , fold_math.py |
| His sheet jams at fold 7; ordinary paper usually stops at about seven folds | Ripley's: "school children were told that paper could not be folded more than seven times"; Guinness (2025) calls the common belief "no more than eight"; a normal sheet is the joke here, his own attempt, not a claimed limit | https://www.ripleys.com/stories/fold-paper-seven-times , https://www.guinnessworldrecords.com/news/2025/10/how-many-times-can-you-actually-fold-a-piece-of-paper-student-busts-myth |
| Counter at the jam: 128 layers, 12.8 mm | 0.1 mm x 2^7 | fold_math.py |

Choices made:
- **0.1 mm.** Copy paper measures 0.05 to 0.10 mm; 0.1 mm is the round figure used by the claim and by the physics exam answer, so the
  script says "about a tenth of a millimetre". At 0.05 mm, 42 folds would be 219,902 km, short of the Moon: the "about" matters.
- **The record.** Guinness lists Gallivan's 12 folds (27 Jan 2002) as the record. In December 2011 St. Mark's School students and their
  teacher James Tanton folded 54,000 ft of toilet paper 13 times at MIT (https://www.npr.org/sections/thetwo-way/2011/12/05/143150449/record-folders-54-000-feet-of-paper-13-folds-one-new-standard);
  Mental Floss notes they stacked the first 64 sheets instead of folding one sheet. Guinness does not list it, so the video says
  "the real record is twelve folds" and the screen credits Guinness World Records. No logo is drawn.
- **No likeness.** Britney Gallivan is named on screen and in the narration only. She is not drawn; her record is shown as the tissue
  strip and the folded block.
- **Gallivan's date.** The Guinness record page gives 27 January 2002; its 2025 news article says the class challenge came in 2001. The
  video says two thousand two (the date of the record).
- **To scale.** Every stack height is drawn at its true height with one metres-to-pixels factor per frame (house, Everest, the station's
  orbit and the Moon's distance too). Widths are not to scale (a 0.1 mm wide stack would be invisible), the Moon and the space station are
  drawn bigger than their true size so they can be seen, and once the camera is far out the host rides the top of the stack at a fixed,
  readable size (a marker, not his true size).
- **Space station blocked page.** nasa.gov/reference/international-space-station and the Wikipedia ISS page could not be opened from here
  (permission prompt not answered); the NASA kids page and Space.com give the same 250 miles / about 400 km.

`python3 src/episodes/paper-fold/fold_math.py` output (Dec 4, 2026):

```
fold  1:                 2 layers  0.2 mm
fold  2:                 4 layers  0.4 mm
fold  3:                 8 layers  0.8 mm
fold  4:                16 layers  1.6 mm
fold  5:                32 layers  3.2 mm
fold  6:                64 layers  6.4 mm
fold  7:               128 layers  12.8 mm
fold 10:             1,024 layers  102.4 mm
fold 12:             4,096 layers  409.6 mm
fold 14:            16,384 layers  1.64 m
fold 15:            32,768 layers  3.28 m
fold 16:            65,536 layers  6.55 m
fold 17:           131,072 layers  13.11 m
fold 20:         1,048,576 layers  104.86 m
fold 23:         8,388,608 layers  838.86 m
fold 26:        67,108,864 layers  6.7 km
fold 27:       134,217,728 layers  13.4 km
fold 29:       536,870,912 layers  53.7 km
fold 30:     1,073,741,824 layers  107.4 km
fold 31:     2,147,483,648 layers  214.7 km
fold 32:     4,294,967,296 layers  429.5 km
fold 41: 2,199,023,255,552 layers  219,902.3 km
fold 42: 4,398,046,511,104 layers  439,804.7 km
first fold taller than the host (1.8 m): 15
fold 16 vs a two-storey house 5.5 to 7.6 m: 6.55 m True
first fold past Everest: 27 13.4 km
first fold past 100 km: 30 107.4 km
first fold past the ISS (400 km): 32 429.5 km | fold 31: 214.7 km
first fold past the Moon: 42 439,804.7 km | fold 41: 219,902.3 km
fold 42 overshoots the Moon by 55,404.7 km
Moon at perigee 363,300 km / apogee 405,500 km: fold 42 still past both: True
Gallivan length, 0.1 mm paper, 7 folds: 0.88 m; 12 folds: 879 m
Gallivan length, 0.1 mm paper, 42 folds: 1.013e+21 m = 107,052 light years
fold 7 of 0.1 mm paper: 128 layers, 12.8 mm
Gallivan record: 12 folds = 4,096 layers
```
