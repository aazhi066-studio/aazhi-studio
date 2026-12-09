# v51 AAZHI 38 #19 ERODE: Dheeran Chinnamalai, Kongu chieftain who fought the East India Company (c. 1800-1805). Legend: as a young man he seized tax money being carried to Mysore (between the Chennimalai and Sivanmalai hills), hence the name Chinnamalai. Built a fort at Odanilai (near Arachalur, Erode district) and held out for years (fights credited at Cauvery 1801, Odanilai 1802, Arachalur 1804). In 1805, accounts say, his cook Nallappan was bribed by the British and revealed where he was; he and his two brothers were hanged at Sankagiri fort (most sources 31 July 1805, some 2 August; date disputed). Today Erode's Collectorate building is named after him (Dheeran Chinnamalai Maligai). THE TURN: the man no army could catch was given away by his own cook. Irony at the end: the tax rebel's name is on the tax collector's office. Hedges on screen: LEGEND SAYS, ACCOUNTS SAY, DATE DISPUTED.
RULES: NEVER a real face or portrait: Chinnamalai, his brothers, the cook and soldiers are faceless flat silhouettes (no eyes/mouth). NO noose, rope, gallows, hanging body, blood or gore: the execution is shown ONLY as the Sankagiri rock-fort at dusk with three small lamps on the wall going out one by one. NO letters/inscription text on boards, papers, coins or buildings (blank or abstract strokes); only our short uppercase tags. No deity, temple idols, religious symbols, flags, caste markers, present-day politics. Do NOT name the cook on screen (sources only say 'accounts say'; tags may say THE COOK). British soldiers = red-coat silhouettes with white cross-belts and tall shako/tricorn-ish hats, faceless.
PACING (STORY AND PACE RULES, same as v45-v50): SHORTER, SLOWER, CLEARER. Total 48.612 s. Fast cuts (~0.7-1.0 s) ONLY in line 0 (first ~3.1 s). After that every shot holds 2.5-4 s (never under 2.2 s unless a line is short), ONE clear idea, slow gentle camera moves (zoom 0.03-0.04), max 1-2 tags per shot, tags stay on screen long. SILENT BEAT: 28.69-29.69 s (after 'His own cook.'): music near-silent and NO cues; only steam/smoke curls up from the cook's pot. Series identity small: line 1 only (mini map + zoom).
ART DIRECTION = SERIES LOOK "Gouache Travel Poster" (same kit as #1-#18; rule C keeps the look constant). Kit: src/poster.js (import * as P from './poster.js'; const { G } = P; READ ITS HEADER FULLY FIRST, lines 1-45). Do NOT edit poster.js, main.js, tn_map.js or core/ (shared); write any new shape locally in your own shots file. poster.js comments name Dutch/Travancore colours from #1: IGNORE that colour code and use the one below. poster.js fort() has a flag pole: do NOT use P.fort (draw your own forts, no flags). Look at ../v50-final/src/shots_a.js (and _b, _c) for how the previous episode used the kit + map and the shot/cue API (do not copy its compositions; also read ../autopilot/compositions.md and never reuse a listed composition).
Series map: import { TNS } from './tnstate.js'; import { drawMini, drawZoom, drawContinuity, drawTNMap, zoomView, fitView, labelXY } from './tn_map.js'; import { ctx } from './core/lib.js';
  drawMini(ctx, TNS.TN, { ep: 19, lt, d })   drawZoom(ctx, TNS.TN, { ep: 19, lt, d })   drawContinuity(ctx, TNS.TN, { ep: 19, lt, d })
COLOUR CODE: KONGU / ERODE = red laterite soil '#B5542E', TURMERIC fields bright yellow '#E2A72E' (Erode = turmeric town), palmyra palms '#2B3326', the Kaveri/Bhavani river teal '#3E8C8A', two rounded rocky hills (Chennimalai, Sivanmalai) dusty mauve '#8A6E74'. CHINNAMALAI = faceless silhouette '#1E1A16' with a turmeric-yellow sash edge '#E2A72E' and a long spear. BRITISH = red coats '#B0302A', white cross-belts '#EDE6D6', dark hats; lantern light pale amber '#F3D27A' beams. THE COOK = faceless silhouette '#3A3A44' with a pale grey shoulder cloth '#9A9AA4'; his BLACK CLAY POT '#2A2422' over a small hearth fire '#E8833A'; steam '#D9D4CC'. COINS = silver '#D9D6CC' with a soft glint (blank faces, no letters). ODANILAI FORT = low mud-brick walls '#9C5B3A' on red plain. SANKAGIRI = a huge dark rock hill '#4A3C40' with thin fort walls along its ridge, dusk sky violet-rose '#8E5A7A' to ember '#C9673E'. Night scenes: indigo '#141C33' with the lantern beams.
VISUAL DEVICE (episode motif) = THE SILVER COINS + THE COOK'S POT. Coins appear three times: (1) the TAX coins he seized (line 3) spill from cloth pouches; (2) the BRIBE coins (line 0 'gave' and line 9 'paid') drop into the cook's hand / clink into the black pot; (3) at the end one coin rolls to the steps of today's Collector's office (line 12). The black pot + hearth = the reveal (line 8) and the silent beat. The red-coat LANTERN SEARCH in a night palmyra forest opens the video (a1) and closes it (loop).
SOUND CUES: cue(t, type, {gain, dur}) with types from tools/mix.py: whoosh, slide, pop, plop, sparkle, thud, slam, tock, rumble, drum, bell, heartbeat, swell, inhale, chisel, sizzle, bubbles. Coins = 'sparkle' or 'tock'; hits = 'slam'+'rumble'; nothing in 28.69-29.69.
Line times (s) (data/lines.json):
0 0.150-3.087 | 1 3.687-6.419 | 2 6.919-10.630 | 3 11.130-14.563 | 4 15.063-16.727 | 5 17.227-20.303 | 6 20.903-23.738 | 7 24.238-26.839 | 8 27.739-28.688 | 9 29.688-31.365 | 10 31.865-34.552 | 11 35.052-36.785 | 12 37.385-41.507 | 13 42.507-43.994 | 14 45.394-47.512 | end 48.612
 0 "No army could catch him. So who gave him away?"
 1 "Aazhi thirty eight. Stop nineteen: Erode."
 2 "Around 1800, a Kongu chieftain fought the British."
 3 "Legend says he seized the tax bound for Mysore."
 4 "People called him Chinnamalai."
 5 "From his Odanilai fort, he held out for years."
 6 "In 1805, they still could not find him."
 7 "Then, accounts say, someone told them where."
 8 "His own cook."
 9 "Accounts say the British paid him."
 10 "He and his two brothers were hanged at Sankagiri."
 11 "Even the date is disputed."
 12 "Today, Erode's Collector's office bears the tax rebel's name."
 13 "Next stop: Tiruppur."
 14 "Would you have trusted your cook? Tell me."
Word starts:
0 No@0.150 army@0.364 could@0.684 catch@0.898 him@1.165 So@1.645 who@1.859 gave@2.072 him@2.339 away@2.553
1 Aazhi@3.687 thirty@3.930 eight@4.294 Stop@4.841 nineteen@5.205 Erode@5.751
2 Around@6.919 1800@7.338 a@8.475 Kongu@8.655 chieftain@8.954 fought@9.493 the@9.792 British@9.912
3 Legend@11.130 says@11.669 he@11.938 seized@12.140 the@12.544 tax@12.678 bound@13.015 for@13.419 Mysore@13.688
4 People@15.063 called@15.416 him@15.719 Chinnamalai@15.920
5 From@17.227 his@17.464 Odanilai@17.700 fort@18.233 he@18.765 held@18.942 out@19.238 for@19.475 years@19.711
6 In@20.903 1805@21.058 they@22.089 still@22.243 could@22.501 not@22.707 find@22.965 him@23.274
7 Then@24.238 accounts@24.617 say@25.051 someone@25.430 told@25.809 them@26.135 where@26.351
8 His@27.739 own@27.962 cook@28.186
9 Accounts@29.688 say@30.071 the@30.263 British@30.359 paid@30.694 him@30.934
10 He@31.865 and@32.044 his@32.223 two@32.462 brothers@32.701 were@33.119 hanged@33.298 at@33.597 Sankagiri@33.716
11 Even@35.052 the@35.387 date@35.499 is@35.779 disputed@35.891
12 Today@37.385 Erode's@38.003 Collector's@38.484 office@39.102 bears@39.515 the@39.858 tax@39.996 rebel's@40.339 name@40.820
13 Next@42.507 stop@42.850 Tiruppur@43.193
14 Would@45.394 you@45.587 have@45.731 trusted@45.923 your@46.309 cook@46.453 Tell@46.886 me@47.079

SHOT PLAN
WORKER A = src/shots_a.js, export function buildA(add, cue); lines 0-5 (0.00 -> L(6)=20.903). ALSO export function forestScene(lt, o={}) (the a1 night lantern-search composition) for worker C's loop shot.
 a1-search 0.00 night indigo palmyra forest; three red-coat silhouettes with swinging lanterns sweep pale beams across the trunks (already moving at frame 0), beams cross on an EMPTY clearing; burst + flash + shake at 0.05 (cues slam+whoosh at 0, rumble). On 'army' (Wd('army',0)) a row of red-coat silhouettes marching with lanterns.
 a2-coins at Wd('gave',0): extreme close-up: a red sleeve tips silver coins into an open dark palm / black clay pot, coins clink, crimson flash (cue sparkle + tock); 'away' a single coin spins and falls; tag WHO? 
 a3-mini L(1)-0.5: drawMini over an Erode travel-poster (turmeric fields, teal river, two mauve hills, palmyras, sun) + P.ticket STOP 19 / 38
 a4-zoom ~Wd('Stop',1)+0.3 to L(2): drawZoom ep 19
 a5-kongu L(2): wide red Kongu plain at morning, faceless Chinnamalai with spear and yellow sash on a rock (from behind), far row of red-coats on the horizon (AROUND 1800, KONGU). hold ~4 s
 a6-tax L(3): dusty road between the two mauve hills, a bullock cart with cloth tax pouches; at Wd('seized',3) the silhouette lifts a pouch and silver coins spill and glint (LEGEND SAYS); hold to L(4)
 a7-name L(4): sunset, the two rounded hills with the small silhouette standing between them (tag CHINNAMALAI); hold
 a8-odanilai L(5): low mud-brick fort on red plain; red-coat cannon smoke puffs bounce off; a sun arcs over it quickly 2-3 times (seasons) (ODANILAI FORT, HELD OUT FOR YEARS)
WORKER B = src/shots_b.js, export function buildB(add, cue); lines 6-9 (L(6)=20.903 -> L(10)=31.865). ALSO export function potScene(lt, o={}) (black clay pot on hearth with steam) for worker C's end shot.
 b1-1805 L(6): night again, NEW view: high over the palmyra forest canopy, lantern dots search in a widening ring, one hill cave left dark (1805, STILL NOT FOUND)
 b2-camp L(7): hidden camp at night, small hearth with the black clay pot; the cook silhouette (grey shoulder cloth) walks away from the fire down a dark path toward one far red-coat lantern (ACCOUNTS SAY) ; slow
 b3-cook L(8) (Wd('cook',8)): close on the pot; the ladle drops in, fire flares crimson, burst (cue slam at the word 'cook'); then the SILENT BEAT 28.69-29.69: dark, only steam curling up from the pot, no cues
 b4-paid L(9): a red sleeve drops silver coins one by one into the cook's open grey palm (coins sparkle at Wd('paid',9)) (ACCOUNTS SAY, PAID?)
WORKER C = src/shots_c.js, export function buildC(add, cue); lines 10-14 (L(10)=31.865 -> end 48.612). Import forestScene from './shots_a.js' and potScene from './shots_b.js'.
 c1-sankagiri L(10): dusk violet-ember sky, the huge Sankagiri rock with thin fort walls; three small lamps on the wall go out one by one at Wd('two',10), Wd('hanged',10), Wd('Sankagiri',10) (soft thud cues) (SANKAGIRI FORT, 1805); NO rope/gallows/bodies
 c2-date L(11): two blank cream calendar slips side by side flip and spin (tags 31 JULY? / 2 AUGUST?), a '?' burst (DATE DISPUTED)
 c3-office L(12): bright morning, a large plain modern-colonial government building silhouette (no sign text), turmeric fields at the edge; one silver coin rolls across and stops at its steps at Wd('tax',12) (TODAY, NAMED AFTER HIM)
 c4-map L(13)-0.6 -> ~L(14)-0.2: drawContinuity ep 19 (nocap: true), 19 / 38, next stop Tiruppur
 c5-ask L(14)-0.2: the black pot (potScene) on the left and Chinnamalai's spear planted on the right in the dark (TRUST?)
 c6-loop Wd('Tell',14)-0.3 -> end: forestScene again, lanterns swing toward the camera, ending matching frame 0 -> rewatch loop
