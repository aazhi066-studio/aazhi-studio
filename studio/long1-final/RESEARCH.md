# LONG 1: The Sun Turned Blue, and Nobody Knew Why (16:9, about 9 min)
Question: how can the Earth explode and nobody notice? Five "missing volcanoes" as one detective case.
Finding / point of view: people DID notice, but each held one piece and could not connect it. Silence in the record is not safety; and a volcano alone does not decide who starves.
Lanes: A (science) + B (world mystery), India link in chapter 7.
Method caveat: source sites are blocked by this environment's network settings, so facts come from WebSearch summaries of the pages below. Nobody has read the full papers. Say so in the description.

| Claim in script | Source | Status |
|---|---|---|
| Aug 1831 blue / green / purple sun; cold summer; Mendelssohn "as cold as in winter" | Smithsonian, Live Science, St Andrews | ok |
| 1831 = Zavaritskii, Simushir (Kurils); online 30 Dec 2024; "perfect fingerprint match" (Hutchison) | Hutchison et al. PNAS 122(1) e2416699122; St Andrews news | ok |
| Greenland about 6.5x Antarctic sulfur; shards about 1/10 hair; Japan had no record of a great 1831 eruption | Smithsonian, RNZ/CNN | ok |
| Kuril ash collected earlier, one collector studying tsunamis | Eos, St Andrews | ok |
| Soviet submarine base on Simushir | Smithsonian, The Debrief | ok |
| Cooling 0.5-1 C, weaker African + Indian monsoon, Guntur famine 1832-33; link "plausible" | PNAS via summaries | HEDGED |
| Guntur about 150,000 dead of about 500,000; heavy taxation | Wikipedia (cites Balfour 1885) | HEDGED "one later count" |
| 1257 Samalas, Lombok; glass match both poles; Babad Lombok palm leaves; Pamatan | Lavigne et al. PNAS 2013 | ok |
| Largest volcanic sulfur release in 7,000 y | older estimate quoted in that paper | HEDGED "by one estimate" |
| Pamatan not confirmed | Wikipedia; Good News From Indonesia 2026 | ok |
| England famine began before the eruption, which aggravated it | Guillet et al. Nature Geoscience 2017 | ok. Do NOT use the Spitalfields mass-grave link |
| Caldas: "transparent cloud that obstructs the sun's brilliance" from 11 Dec 1808; Unanue, Lima; 4 Dec +/- 7 days; tropical | Guevara-Murua et al. Clim. Past 2014; Bristol Univ. | ok |
| Caldas shot Oct 1816 (28 or 29) | Wikipedia, UNAL, Semana | ok, date not given |
| Volcano of 1808/09 unknown | Timmreck et al. Clim. Past 2021 | ok |
| 1458 spike, Kuwae glass mismatch at South Pole | Hartman et al. Sci. Rep. 2019 | HEDGED "not everyone has closed the file" |
| 536: Procopius "without brightness"; Cassiodorus no shadows at noon; coldest year; second eruption 540 | Toohey et al. Climatic Change 2016; Wikipedia; History.com | ok |
| 536 source unresolved, North America candidates | Wikipedia; Toohey 2016 | HEDGED |
| 1 in 6 chance of a magnitude 7 eruption in the next century; magnitude 7 = Tambora scale | Cassidy & Mani, Nature 608:469, 2022 | ok, "estimate" |

URLs
- https://research-portal.st-andrews.ac.uk/en/publications/the-1831-ce-mystery-eruption-identified-as-zavaritskii-caldera-si/
- https://news.st-andrews.ac.uk/archive/st-andrews-researchers-solve-200-year-volcanic-mystery/
- https://eos.org/articles/ice-core-records-shed-light-on-a-volcanic-mystery
- https://www.smithsonianmag.com/smart-news/scientists-find-the-mysterious-source-of-the-massive-1831-volcanic-eruption-that-cooled-earth-and-made-the-sun-appear-blue-180985784/
- https://halshs.archives-ouvertes.fr/hal-00904572v1/file/16742.full.pdf
- https://www.nature.com/articles/ngeo2875.pdf
- https://cp.copernicus.org/articles/10/1707/2014/
- https://www.bristol.ac.uk/news/2014/september/unknown-eruption.html
- https://cp.copernicus.org/articles/17/1455/2021/cp-17-1455-2021.pdf
- https://link.springer.com/10.1038/s41598-019-50939-x
- https://link.springer.com/article/10.1007/s10584-016-1648-7
- https://en.wikipedia.org/wiki/Volcanic_winter_of_536
- https://en.wikipedia.org/wiki/Guntur_famine_of_1832
- https://www.eurekalert.org/news-releases/961728

# STAGES
1 topic + research: DONE 25 Dec. 2 script: DONE (gen_script.py is the master text). 3 voice: see bottom line.
4 art + shots (next). 5 render + mix. 6 QA + upload unlisted.

# ART PLAN (stage 4)
New art direction "NIGHT OBSERVATORY": engraved white-and-amber line work on deep ink blue, like a 19th-century sky atlas; one colour accent per case (1831 cobalt sun, 1257 ember, 1808 silver, 1458 sea green, 536 grey-violet). Not riso (v69), no palm leaves as the background, no AAZHI 38 map.
Through-line device THE CORE: one tall ice core lies across the frame as the film's timeline; every chapter slides along it to a bright layer. Second device THE EVIDENCE TABLE: five cards; two get a volcano name, three keep a blank. Final shot returns to the blank cards.
Opening shot: the sun's disc already turning from white to blue over a moving horizon at frame 0.
Chapter looks: 1 cutaway snowfall and drill; 2 cone collapse in section, ash over a town plan with no people; 3 observatory window, sun behind veil, two notebooks 2,600 km apart; 4 undersea caldera, two glass fingerprints that fail to line up; 5 sundial with no shadow, tree rings; 6 fog island, fingerprints that DO line up; 7 dry field and a tax ledger, no suffering shown; 8 die with six faces, table of cards.
People are faceless figures, never portraits. World outlines must come from real open data (Natural Earth), not hand-drawn.
Engine: copy v69 core, set 1920x1080 in index.html, core/lib.js W/H, capture.mjs window-size, main.js default cam [960,540]; captions low third, smaller than in Shorts, max 2 lines. Split shots into 4 files (cold+1+2 / 3+4 / 5+6 / 7+8), capture in parallel segments. mix.py: check it handles 9 min; music needs 3-4 sections so it does not loop audibly.
Chapters for the description: take start times from data/lines.json using "chapters" in script.json (first must be 0:00, each at least 10 s).

STAGE 3 VOICE DONE 25 Dec: 492.9 s (8:13), 1203 words, 104 lines, phonemes checked for all names and years (not listened to: no ears here). data/narration.m4a is committed; make the wav with: ffmpeg -i data/narration.m4a -ar 24000 -ac 1 data/narration.wav. Word times are estimated inside exact line times. -22.6 LUFS raw, mix.py must bring it to -14.

STAGES 4-6 DONE 25 Dec: rendered, QA, uploaded unlisted sK4KsnVKtDM. data/land.json = Natural Earth 1:110m and 1:10m land (public domain).
