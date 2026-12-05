# Sources: everyone-jumps (researched Dec 4, 2026)

Format: whatif (new, GUIDE 2b): a physics thought experiment. "What if all 8 billion people jumped at the same moment?"
The idea and the Rhode Island setup are Randall Munroe's, xkcd What If #8 "Everybody Jump" (https://what-if.xkcd.com/8/, 2012; also in
his book *What If?*, 2014). Credit him in the description. Every number in the video is computed in `physics.py` (this folder) from
the inputs below, and the arithmetic is written out here.

Note on checking: the overnight batch could use web search (links and titles) but not open pages, and what-if.xkcd.com itself could not
be opened from the workspace. The Live Science and Gizmodo pages were read in full before that rule; the other inputs are standard
constants and official figures whose source pages were found by search. Re-check the airport figure on the day of publishing.

## Inputs

| Input | Value used | Source |
|---|---|---|
| World population | 8.2 billion (UN, 2025); "eight billion" said, 8,200,000,000 on the counter | https://www.un.org/sustainabledevelopment/blog/2024/07/press-release-wpp2024/ , https://news.un.org/en/story/2024/07/1151971 |
| Mass per person, all ages | about 52 kg. Live Science: "roughly 7 billion people ... a total weight of approximately 800 billion pounds (363 billion kg)" = 51.9 kg each; EGU seismology blog: 7 billion, "approximately 350 billion kilogram" = 50 kg each | https://www.livescience.com/33383-everyone-on-earth-jumping-at-once.html , https://blogs.egu.eu/divisions/sm/2015/09/14/what-if-everyone-jumped-at-once/ |
| Jump height | 30 cm. Live Science: "the average human could jump one foot (30 cm) high" | https://www.livescience.com/33383-everyone-on-earth-jumping-at-once.html |
| Earth's mass | 5.972 × 10^24 kg | https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html |
| g | 9.81 m/s² | standard |
| Earth outweighs us "by a factor of over ten trillion" (Munroe, as quoted by Gizmodo) | checked against our own 14 trillion below | https://gizmodo.com/what-would-happen-if-everyone-on-earth-jumped-at-exactl-5937853 , https://what-if.xkcd.com/8/ |
| Rhode Island land area | 1,034 sq mi = 2,678 km² | https://www.census.gov/quickfacts/fact/table/RI/LND110220 , https://en.wikipedia.org/wiki/Rhode_Island |
| Rhode Island size | about 48 mi (77 km) north to south, 37 mi (60 km) east to west | https://www.britannica.com/place/Rhode-Island-state , https://en.wikipedia.org/wiki/Rhode_Island |
| Speed of sound | 343 m/s in air at 20 °C | https://openstax.org/books/university-physics-volume-1/pages/17-2-speed-of-sound , https://en.wikipedia.org/wiki/Speed_of_sound |
| Hydrogen atom width | 2 × Bohr radius = 2 × 5.29 × 10^-11 m = 1.06 × 10^-10 m | https://en.wikipedia.org/wiki/Bohr_radius |
| Proton size | charge radius 0.84 fm, so 1.68 fm across | https://physicsworld.com/a/physicists-confirm-proton-radius-is-smaller-than-we-thought/ , https://www.scientificamerican.com/article/ultraprecise-measurement-pinpoints-the-protons-size/ |
| Rhode Island's main airport, T. F. Green (PVD) | about 4 million passengers a year (the airport's monthly passenger stats; it was named the fastest-growing major US airport in Feb 2026, so the 2025 figure may be nearer 4.5 to 5 million) | https://flyri.com/wp-content/uploads/2024/12/Nov-2024-Passenger-Stats.pdf , https://en.wikipedia.org/wiki/Rhode_Island_T._F._Green_International_Airport , https://flyri.com/rhode-island-t-f-green-international-airport-now-the-fastest-growing-major-airport-in-the-nation/ |
| Every airline on Earth | about 5 billion passengers a year (IATA: over 5 billion for the first time in 2025; 5.2 billion expected in 2026) | https://www.iata.org/en/pressroom/2024-releases/2024-12-10-01/ , https://aviationweek.com/awin-knowledge-center/data-air-passenger-numbers-exceed-52-billion-2026 |

## Facts said or shown, with the arithmetic (output of `python3 src/episodes/everyone-jumps/physics.py`)

| Fact said or shown | Arithmetic | Result |
|---|---|---|
| about 8.2 billion people; counter: 8,200,000,000 people | UN figure | 8.2 × 10^9 |
| everyone jumps at the same moment | the premise (Munroe) | |
| everyone gathers in Rhode Island (Munroe's setup) | Munroe's What If puts everyone in Rhode Island | |
| 3.06 people per square metre ("three people per square metre") | 8.2 × 10^9 / 2.678 × 10^9 m² | 3.06 per m² |
| chip: 2,678 km² of land | Census land area | 2,678 km² |
| total mass about 426 billion kg ("about four hundred billion kilos") | 8.2 × 10^9 × 52 kg | 4.26 × 10^11 kg |
| chip: 52 kg each, kids included | 363 billion kg / 7 billion (Live Science); 350 / 7 = 50 (EGU) | about 52 kg |
| label: Earth is 14 trillion times heavier | 5.972 × 10^24 / 4.26 × 10^11 | 1.4 × 10^13 (Munroe: "over ten trillion") |
| chip: a 30 cm jump | Live Science | 0.30 m |
| take-off speed (not shown) | v = √(2gh) = √(2 × 9.81 × 0.30) | 2.43 m/s |
| time in the air 0.49 s ("half a second"); stopwatch: 0.49 s | t = 2v/g = 2 × 2.43 / 9.81 | 0.495 s |
| Earth recoils the other way | momentum: M_E v_E = m v, so v_E = 4.26 × 10^11 × 2.43 / 5.972 × 10^24 | 1.7 × 10^-13 m/s (Live Science got 2.6 × 10^-13 m/s with its own inputs) |
| 21 fm, a 5,000th of a hydrogen atom ("a five thousandth of an atom"); gauge: Earth moved 0.000021 nm | the centre of mass stays put, so M_E d = m h: d = 0.30 × 4.26 × 10^11 / 5.972 × 10^24 = 2.14 × 10^-14 m = 21.4 fm = 0.0000214 nm; / 1.06 × 10^-10 m | 1 / 4,941 of a hydrogen atom |
| label: 13 protons wide | 2.14 × 10^-14 / 1.68 × 10^-15 | 12.7 |
| sound from the far jumpers arrives late; chip: farthest jumper 49 km away | farthest point from the middle of a 77 × 60 km state: √(38.5² + 30²) | 49 km |
| about 2.4 minutes ("keeps rolling in for two minutes") | 49,000 m / 343 m/s | 142 s = 2.4 min, for someone in the middle; longer from the edge |
| T. F. Green is Rhode Island's main airport; board: PVD to everywhere | PVD is its code | |
| about 4 million passengers a year | airport stats | about 4 × 10^6 |
| about 2,000 years at that rate ("about two thousand years") | 8.2 × 10^9 / 4 × 10^6 | 2,050 years (1,820 at 4.5 million, 1,640 at 5 million) |
| chip: every airline on Earth, 1.6 years | 8.2 × 10^9 / 5 × 10^9 | 1.64 years (1.58 at 5.2 billion) |
| landing energy (not used) | m g h = 4.26 × 10^11 × 9.81 × 0.30 | 1.25 × 10^12 J, about 300 tonnes of TNT |

## Choices made

- **Munroe's setup, our numbers.** The Rhode Island gathering is Munroe's idea and is credited. His essay used 7 billion people (2012); the video uses 8.2 billion and computes everything again rather than quoting his figures, which could not be opened from here.
- **"Half a second"** is for a 30 cm jump of the body's centre of mass. A higher jump means longer in the air and a bigger Earth move, both still tiny (50 cm gives 0.64 s and 36 fm).
- **"A five thousandth of an atom"** compares with a hydrogen atom, the smallest; against a bigger atom the share is smaller still.
- **Two minutes of thud**: sound travels 343 m/s, so for a listener in the middle the landing of the farthest jumpers arrives 2.4 minutes later. The video does not claim how loud it is (published loudness claims, such as 200 dB in a 2017 video, are not backed by a calculation we could check).
- **Getting home.** The two flight figures assume every seat goes to us and nobody else flies. The "two thousand years" uses about 4 million a year; if the newest yearly figure is 4.5 to 5 million it is 1,600 to 1,800 years, which "about two thousand" covers only loosely. Flagged in the report.
- No real people are drawn; the crowd is tiny generic stickmen. No airline or airport logo is drawn.

## Voice check (Dec 5, 2026)

`voice_import.py` (ElevenLabs Mike, v4, speed 1.1) reported three warnings: "metre" heard as "meter" and "four hundred" as "400"
(spelling only), and "Rhode" missing at the start of s8. Re-listening to 20.4 to 24.0 s alone with the same recogniser gives
"Rhode Island's airport flies about 4 million people a year", so the word is spoken; the full-recording pass merged it into the
end of s7. No re-generation needed.
