# Sources: myth-quiz (researched Dec 3, 2026)

Format: quiz ("one of these is fake"), three rounds of two animal claims, one true and one invented. Look: full-colour ink, new `QuizStage` set.
The fake claims were written for the quiz. Each was picked to be clearly false and not a common misconception, and each has a source below showing why it is false.

## True claims

| Fact said or shown | Date | Source |
|---|---|---|
| Sharks are older than trees: the shark lineage goes back further than trees (John Maisey, AMNH). Shark-like fishes about 400 million years ago, shark denticles about 450 million; first trees in the Middle Devonian, 380 to 390 million years ago, *Archaeopteris* fossil forest about 385 million years old | 2023 article | https://www.livescience.com/animals/sharks/are-sharks-really-older-than-trees |
| Second source: sharks about 450 million years ago (Late Ordovician), trees 385 million years ago | n/a | https://www.discoverwildlife.com/prehistoric-life/are-sharks-older-than-trees |
| Screen proof "Sharks 400M+ years. Trees 385M." uses the conservative 400 million (shark-like fishes) rather than 450 (scales only) | | same two links |
| Starfish have an eye at the tip of each arm (most species): a compound eye, about half a millimetre wide, colour-blind, low resolution; blue sea stars use it to find the reef (Anders Garm, University of Copenhagen, and Dan-Eric Nilsson, Lund University) | Jan 2014 | https://www.nationalgeographic.com/science/article/starfish-spot-the-way-home-with-eyes-on-their-arms |
| Second source: most known starfish species have a compound eye at the tip of each arm; the eyes are image-forming | 2013 | https://earthsky.org/science-wire/starfish-have-eyes-at-the-tips-of-their-arms/ |
| Some turtles breathe through their butts (cloacal respiration); the Fitzroy River turtle (*Rheodytes leukops*) is "the undisputed champion" (Craig Franklin) | n/a | https://www.livescience.com/can-turtles-breathe-through-butts/ |
| Fitzroy River turtle: up to 70% of its oxygen through the cloaca, two enlarged cloacal bursae, only in tributaries of the Fitzroy River in Queensland, Australia; can stay underwater up to three weeks | n/a | https://en.wikipedia.org/wiki/Fitzroy_River_turtle |
| Another Queensland turtle (white-throated snapping turtle) uses the same trick to hide underwater for days | n/a | https://www.scientificamerican.com/blog/extinction-countdown/butt-breathing-turtle-now-critically-endangered/ |

## Why the fakes are fake

| Fake claim | Why it is false | Source |
|---|---|---|
| Snakes are older than dinosaurs | Oldest snake fossils are about 167 million years old (Michael Caldwell, University of Alberta, Nature Communications 2015); they lived alongside dinosaurs | https://www.cbsnews.com/news/oldest-snake-fossils-show-they-thrived-in-the-age-of-dinosaurs , https://www.nature.com/articles/ncomms6996 |
| (dinosaurs got there first) | Oldest known dinosaurs are about 230 million years old | https://www.nationalgeographic.com/magazine/article/fabulous-230-million-year-old-fossil-is-africas-oldest-known-dinosaur |
| Jellyfish have hearts in their tentacles | "Lacking brains, blood, or even hearts, jellyfish are pretty simple critters." (NOAA) | https://oceanservice.noaa.gov/facts/jellyfish.html , https://www.scienceabc.com/nature/animals/jellyfish-function-without-heart-brain.html |
| Some lizards breathe through their tails | Lizards breathe air with lungs; no lizard breathes through its tail (studies of lizard breathing measure air flow in the lungs, e.g. savannah monitors) | https://www.sciencenews.org/article/lizard-breath-has-surprising-birdlike-flow , https://www.brown.edu/Departments/EEB/brainerd_lab/pdf/Brainerd_and_Owerkowicz_2006.pdf |

## Screen items (script.json `screen`)

| Screen item | Source row |
|---|---|
| header: one of these is fake | format line, not a fact |
| cards (the six claims) | rows above |
| note: first snakes 167M years ago | CBS / Nature Communications row |
| proof: sharks 400M+ years, trees 385M | LiveScience row |
| proof: one eye at every arm tip | National Geographic / EarthSky rows |
| note: no heart, no brain | NOAA row |
| proof: Fitzroy River turtle, Australia | Wikipedia / LiveScience rows |

Choices made: "sharks are older than trees" depends on what counts as a shark. Modern sharks (about 195 million years) are younger than trees; the shark lineage is older. The video says it plainly and the screen shows the conservative 400 million figure. "Starfish have eyes on their arms" is true of most starfish species, not every one.
