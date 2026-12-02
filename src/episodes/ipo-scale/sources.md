# Sources: ipo-scale (researched Dec 2, 2026)

One measure throughout: **the amount raised in the IPO deal itself, at pricing, before any extra shares sold by the underwriters (the greenshoe).** Renaissance Capital's table of largest global IPOs uses this measure, so every tower comes from one table, checked against a second source.

## Amounts raised

| On screen | Exact figure | Date | Sources |
|---|---|---|---|
| Facebook · May 2012, $16.0B | $16,007M | priced May 17, 2012 (first trade May 18) | Renaissance Capital, Largest Global IPOs: https://www.renaissancecapital.com/IPO-Center/Stats/Largest-Global-IPOs ; Nasdaq: https://nasdaq.com/articles/biggest-ipos-history-and-how-they-performed ("$16 billion", May 18, 2012) |
| Alibaba · Sept 2014, $21.8B | $21,767M | priced Sept 18, 2014 | Renaissance Capital (above); Fortune, Sept 18, 2014: https://fortune.com/2014/09/18/alibaba-delivers-on-biggest-u-s-ipo-with-21-8-billion-offering/ (with the greenshoe it later reached $25B: https://fortune.com/2014/09/22/alibaba-is-officially-the-biggest-ipo-ever-after-green-shoe-released/) |
| Saudi Aramco · Dec 2019, $25.6B | $25,599M | priced Dec 5, 2019 (Tadawul) | Renaissance Capital (above), and its SpaceX note: https://www.renaissancecapital.com/IPO-Center/News/119775/SpaceX-prices-record-setting-$75-billion-IPO-at-$135-as-expected ("$25.6 billion in its 2019 Saudi Arabian listing"); CBS News: https://www.cbsnews.com/news/spacex-stock-price-ipo-spcx-initial-public-offering/ ("nearly $26 billion") |
| SpaceX · June 2026, $75.0B | $75.0B, 555.6M shares at $135 | priced June 11, 2026, first trade June 12 (Nasdaq: SPCX) | Renaissance Capital, June 11, 2026 (link above); CBS News (link above); NPR, June 11-12, 2026: https://www.npr.org/2026/06/11/nx-s1-5853199/spacex-is-poised-for-blastoff-with-an-ipo-likely-to-break-records |
| Anthropic · Nov 2026, $81.3B | $81,340M, 980M shares at $83 (range was $70 to $78) | priced Nov 18, 2026, first trade Nov 19 (Nasdaq: ANT) | Renaissance Capital, Nov 18, 2026: https://www.renaissancecapital.com/IPO-Center/News/122776/Anthropic-prices-upsized-IPO-at-$83-above-the-range ; Al Jazeera, Nov 19, 2026: https://aljazeera.com/economy/2026/11/19/anthropic-raises-81-3bn-in-biggest-ipo-of-all-time |

Not shown, so the measure stays the same:
- With the greenshoe, SpaceX reached **$85.7B** (Al Jazeera, Nov 19, 2026) and Anthropic **$93.5B** (147M extra shares; Nairametrics, Nov 20, 2026: https://nairametrics.com/2026/11/20/anthropic-ipo-proceeds-hit-93-5-billion-as-underwriters-exercise-extra-share-option/). Anthropic is larger on both measures.
- Anthropic's separate **$26B** private placement (total $107.3B with the IPO, $119.5B with the greenshoe) is not part of the IPO.
- **SK hynix** ($26.5B, July 9, 2026) is number 3 in Renaissance's table, but it was a US share listing by a company already listed in Seoul, not a first listing, so it is left out. **SoftBank Corp** ($21.3B, 2018) and **Visa** ($17.9B, 2008) are left out for room. The video shows a selection, never says "top five", and does not number the towers.
- Amounts are nominal US dollars (not adjusted for inflation), as Renaissance lists them.

## Heights (derived)

A US note of any denomination is 0.0043 in (0.10922 mm) thick: Bureau of Engraving and Printing figure, quoted in The Physics Factbook (https://hypertextbook.com/facts/1999/DeneneWilliams.shtml) and by Alliant Credit Union (https://www.alliantcreditunion.org/money-mentor/the-dollar-bill-believe-it-or-not, "1 gram and .0043 inches thick", 6.14 in long). Height of one stack of $100 notes = amount / 100 x 0.10922 mm (`stackHeight` in `src/kit/scale.tsx`).

| On screen | Calculation |
|---|---|
| $1 million in $100 bills, 1.09 m | 10,000 notes x 0.10922 mm = 1.092 m |
| 17.5 km | 160.07M notes = 17,483 m |
| 23.8 km | 217.67M notes = 23,774 m |
| 28.0 km | 255.99M notes = 27,959 m |
| 81.9 km | 750.0M notes = 81,915 m |
| 88.8 km | 813.4M notes = 88,840 m |
| 3.2× Saudi Aramco | 81,340 / 25,599 = 3.18 |
| $6.3B more than SpaceX | 81.34 - 75.0 = 6.34 (both base deals) |

Every tower is drawn at the same metres-to-pixels scale in each frame; widths are not to scale (a minimum width so they show from far away).

## Landmarks for scale

| On screen | Figure | Source |
|---|---|---|
| Everest · 8,849 m | 8,848.86 m (Nepal and China, Dec 8, 2020) | NPR: https://www.npr.org/2020/12/08/944152693/everest-gets-a-growth-spurt-as-china-nepal-revise-official-elevation-upward ; Britannica: https://www.britannica.com/place/Mount-Everest/The-height-of-Everest |
| Burj Khalifa · 828 m | 828 m (official height announced at the opening, Jan 4, 2010) | CTBUH Skyscraper Center: https://www.skyscrapercenter.com/building/burj-khalifa/3 ; PR Newswire: https://www.prnewswire.com/news-releases/burj-khalifa-is-unveiled-to-the-world-and-its-official-height-is-828-metres-80657972.html |
| Edge of space · 100 km | the Kármán line, 100 km (FAI's boundary) | Britannica: https://www.britannica.com/science/Karman-line ; Space.com: https://www.space.com/karman-line-where-does-space-begin |
| Street lamp, 4.5 m | generic object, not a fact | |

Shapes of Everest and the Burj Khalifa are simple drawn silhouettes at the right height, not traced from photos.

## Music

"Welcome To The Cyberspace (Midtempo-Cybertrap)" by DarkNexal, CC BY 3.0, https://commons.wikimedia.org/?curid=146137105. Used: 29.31 s to 50.86 s of the track, drop at 36.0 s (6.70 s into the edit). Grid 160.5 BPM.
