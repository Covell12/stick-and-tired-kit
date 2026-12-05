# afterimage: sources

No numbers are said or shown except the 20 s countdown, which is the video's own instruction (how long we ask people to stare), not a
claim about the eye. The one factual line on screen is "Your colour cells got tired", the plain-words version of the textbook
explanation of a negative afterimage: staring at one colour adapts (tires) the cone cells that respond to it, so when you then look at
white, the rested cones dominate and you see the opposite (complementary) colour, which is why a negative picture comes back in its
normal colours. Light and dark swap the same way.

| Fact (where on screen) | Source |
|---|---|
| A negative afterimage shows the complementary colours of what you stared at (the whole video) | Britannica, "Afterimage": https://www.britannica.com/science/afterimage |
| It comes from adaptation ("fatigue") of the cone cells after a long stare (line l8, "Your colour cells got tired") | Oberlin College physics demonstration "Retinal fatigue": https://www2.oberlin.edu/physics/catalog/demonstrations/optics/retinalfatigue.html |
| Same explanation, with the stare-then-look-at-white method used here | University of Washington, Neuroscience for Kids (E. Chudler), "Afterimages": https://staff.washington.edu/chudler/after.html |
| Same, for a general audience (cones tire, opposite colour appears) | Science News Explores, "Experiment: Discover the science behind afterimages": https://www.snexplores.org/article/vision-eyes-see-color-afterimages |
| Opponent-colour background | The Illusions Index, "Negative Afterimages": https://www.illusionsindex.org/i/negative-afterimages |

Note on checking (Dec 4, 2026): the overnight brief allowed WebSearch only (no page fetches). The searches returned these pages by title
and address but no text snippets, so the explanation was matched to the pages' titles and subjects (Oberlin's demo is literally called
"retinal fatigue") and to the standard textbook account, not quoted from them. Nothing in the video depends on a figure from these pages.

How the picture was made: `SunnyHill` (src/kit/afterimage.tsx) with the host on top, drawn once in its normal colours and once through
`Invert`, an SVG colour matrix that turns every sRGB channel value v into 255 minus v (the exact negative), so the afterimage of the
negative is the normal picture. The red dot, the ring and the lettering are not inverted.

Safety: no flashing or strobing. The picture is completely still for the 20 s stare (no breathing, blinks, clouds or camera drift) and the
white screen is still for 7 s. The only sudden change is one cut from the picture to white at 20 s. The reveal slides in over 0.8 s and the
comparison slider moves at most about 470 px a second.

Credits: public/afterimage/CREDITS.md.
