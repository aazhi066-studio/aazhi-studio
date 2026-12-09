# v52 AAZHI 38 #20 TIRUPPUR: Tiruppur Kumaran ('Kodi Kaatha Kumaran'). Born Chennimalai 1904. On 10 January 1932 (Civil Disobedience period) he led a small procession of the Desa Bandhu Youth Association along the Noyyal river in Tiruppur, defying a British ban; near the police station police broke it up with a lathi charge; he fell with severe head injuries but, accounts say, never let go of the nationalist flag, which the British had banned; he died in hospital the next day (most sources 11 Jan 1932, aged 27; one source says 12 Jan). Remembered as Kodi Kaatha Kumaran ('Kumaran who protected the flag'); memorial near Tiruppur railway station (1957); India Post stamp 2004. THE TURN: the 'cloth' of the hook is a flag, and the flag itself was banned. Aftershock: fifteen years later (1947) a version of that flag flew over free India.
RULES: NEVER a real face or portrait: Kumaran, marchers, police are faceless flat silhouettes (no eyes/mouth). NO blood, wounds or gore; the beating is shown ONLY by lathi SHADOWS, dust bursts, and the fall; no stick visibly hitting a body. NO letters/inscription text on boards, papers, buildings (blank or abstract strokes); only our short uppercase tags. No deity, religious symbols, caste markers, party flags, present-day politics. THE FLAG: before line 8 the cloth is ALWAYS shown furled/bunched in pale cream-grey shadow so its colours are hidden (it is 'a cloth'); from the word 'flag' (line 8) it unrolls into three horizontal bands saffron '#E07B2A', white '#F1ECE0', green '#2E7D4F' with a BLANK centre (no charkha, no wheel, simplified). ONLY the 1947 shot (c3) shows the flag with a small navy wheel '#1F2F6B' in the centre (a simple circle with spokes), seen far away on a pole.
PACING (STORY AND PACE RULES, same as v45-v51): SHORTER, SLOWER, CLEARER. Total 46.941 s. Fast cuts (~0.7-1.0 s) ONLY in line 0 (first ~3.2 s). After that every shot holds 2.5-4 s (never under 2.2 s unless a line is short), ONE clear idea, slow gentle camera moves (zoom 0.03-0.04), max 1-2 tags per shot, tags stay on screen long. SILENT BEAT: 27.04-28.04 s (after 'The cloth was a flag.'): music near-silent and NO cues; only the unrolled flag ripples slowly. Series identity small: line 1 only (mini map + zoom).
ART DIRECTION = SERIES LOOK "Gouache Travel Poster" (same kit as #1-#19; rule C keeps the look constant). Kit: src/poster.js (import * as P from './poster.js'; const { G } = P; READ ITS HEADER FULLY FIRST, lines 1-45). Do NOT edit poster.js, main.js, tn_map.js or core/ (shared); write any new shape locally in your own shots file. poster.js comments name Dutch/Travancore colours from #1: IGNORE that colour code and use the one below. poster.js fort() has a flag pole: do NOT use P.fort (draw your own forts, no flags). Look at ../v51-final/src/shots_a.js (and _b, _c) for how the previous episode used the kit + map and the shot/cue API (do not copy its compositions; also read ../autopilot/compositions.md and never reuse a listed composition).
Series map: import { TNS } from './tnstate.js'; import { drawMini, drawZoom, drawContinuity, drawTNMap, zoomView, fitView, labelXY } from './tn_map.js'; import { ctx } from './core/lib.js';
  drawMini(ctx, TNS.TN, { ep: 20, lt, d })   drawZoom(ctx, TNS.TN, { ep: 20, lt, d })   drawContinuity(ctx, TNS.TN, { ep: 20, lt, d })
SOUND CUES: cue(t, type, {gain, dur}) with types from tools/mix.py: whoosh, slide, pop, plop, sparkle, thud, slam, tock, rumble, drum, bell, heartbeat, swell, inhale, chisel, sizzle, bubbles. Lathi strikes = 'thud'/'slam'; hits = 'slam'+'rumble'; nothing in 27.04-28.04.
COLOUR CODE: TIRUPPUR = cotton town: cotton-boll white '#F4F0E6' on olive stems '#5E6B3A', the Noyyal river teal '#3E8C8A', dry red-brown earth '#9A5A3C', low blue-grey hills '#6E7C8C', winter dawn sky pale peach '#F2C9A0' to dusty blue '#9FB4C7'. KUMARAN = faceless silhouette in white khadi '#EDE6D6' (shirt + dhoti), dark skin-shadow '#3A2A22' for hands/fist; marchers the same in white. POLICE (1932 Madras) = khaki '#A88F5C' silhouettes with dark red turbans '#7A2A26', long bamboo lathis '#C9A66B'; lathi shadows near-black '#1A1512' at 60% alpha. THE CLOTH before the reveal = bunched cream-grey '#CFC8BA' with dark folds. Police station = squat colonial building, whitewashed '#E8E0CF' with red-tile roof '#A2492E', blank board. Hospital at night = indigo '#141C33' with one warm lamp '#F3D27A'.
VISUAL DEVICE (episode motif) = THE CLOSED FIST + THE LATHI SHADOWS. The fist gripping the bunched cloth appears three times: (1) frame 0 hook (a1), (2) on the ground, fingers still closed (b3), (3) the question at the end (c5) and the loop (c6 = a1). Lathi shadows sweep across every police shot.
Line times (s) (data/lines.json):
0 0.150-2.787 | 1 3.387-6.117 | 2 6.617-10.124 | 3 10.624-13.956 | 4 14.456-17.008 | 5 17.608-20.521 | 6 21.021-22.566 | 7 23.066-24.798 | 8 25.698-27.037 | 9 28.037-29.503 | 10 30.003-32.184 | 11 32.784-35.517 | 12 36.017-40.273 | 13 41.273-42.741 | 14 44.141-45.841 | end 46.941
 0 "Why would police beat a man for holding a cloth?"
 1 "Aazhi thirty eight. Stop twenty: Tiruppur."
 2 "January 1932. Kumaran was twenty seven."
 3 "They marched by the Noyyal river, defying a British ban."
 4 "Kumaran walked in front, gripping the cloth."
 5 "Near the police station, the lathis came down."
 6 "He fell, badly hurt."
 7 "Accounts say he never let go."
 8 "The cloth was a flag."
 9 "And the British had banned it."
 10 "He died the next day, in hospital."
 11 "Tamil Nadu calls him Kodi Kaatha Kumaran."
 12 "Fifteen years later, a version of that flag flew over free India."
 13 "Next stop: Coimbatore."
 14 "Would you have let go? Tell me."
Word starts:
0 Why@0.150 would@0.353 police@0.556 beat@0.911 a@1.164 man@1.316 for@1.519 holding@1.722 a@2.128 cloth@2.280
1 Aazhi@3.387 thirty@3.624 eight@3.980 Stop@4.515 twenty@4.871 Tiruppur@5.286
2 January@6.617 1932@7.255 Kumaran@8.583 was@9.008 twenty@9.168 seven@9.540
3 They@10.624 marched@10.796 by@11.256 the@11.486 Noyyal@11.601 river@11.945 defying@12.405 a@12.864 British@13.037 ban@13.439
4 Kumaran@14.456 walked@14.910 in@15.250 front@15.420 gripping@15.930 the@16.327 cloth@16.441
5 Near@17.608 the@17.851 police@17.972 station@18.397 the@19.065 lathis@19.186 came@19.611 down@19.914
6 He@21.021 fell@21.199 badly@21.615 hurt@21.972
7 Accounts@23.066 say@23.486 he@23.696 never@23.853 let@24.116 go@24.326
8 The@25.698 cloth@25.814 was@26.106 a@26.280 flag@26.455
9 And@28.037 the@28.194 British@28.299 had@28.665 banned@28.875 it@29.137
10 He@30.003 died@30.163 the@30.429 next@30.535 day@30.854 in@31.226 hospital@31.386
11 Tamil@32.784 Nadu@33.140 calls@33.556 him@33.913 Kodi@34.150 Kaatha@34.448 Kumaran@34.745
12 Fifteen@36.017 years@36.510 later@36.819 a@37.374 version@37.559 of@37.991 that@38.114 flag@38.361 flew@38.669 over@38.978 free@39.286 India@39.595
13 Next@41.273 stop@41.599 Coimbatore@41.925
14 Would@44.141 you@44.325 have@44.463 let@44.646 go@44.830 Tell@45.244 me@45.427

SHOT PLAN (helpers: L(i) = line start, Wd(word, line) = word start; see ../v51-final/src/shots_a.js for how they are defined/imported)
WORKER A = src/shots_a.js, export function buildA(add, cue); lines 0-4 (0.00 -> L(5)=17.608). ALSO export function fistScene(lt, o={}) (the a1 composition) for worker C's end shots.
 a1-fist 0.00: low angle close-up, a dark fist gripping a bunched cream-grey cloth on a short stick against a pale winter sky, long lathi SHADOWS already sweeping across it at frame 0 (moving), dust specks; burst + flash + shake at 0.05 (cues slam+whoosh at 0, rumble).
 a1b-police ~Wd('police',0)-0.05: a row of khaki/red-turban silhouettes raising lathis against the sky (backlit), fast push (cue thud on 'beat').
 a2-cloth ~Wd('holding',0)-0.1 -> L(1)-0.5: extreme close on the cloth folds in the fist, wind tugs, crimson-free warm flash (cue whoosh); tag WHY?
 a3-mini L(1)-0.5: drawMini over a Tiruppur travel-poster (cotton bolls, teal Noyyal, low hills, dawn) + P.ticket STOP 20 / 38
 a4-zoom ~Wd('Stop',1)+0.3 -> L(2): drawZoom ep 20
 a5-1932 L(2): dawn, narrow town street of low tiled houses, a lone faceless young man in white khadi walks toward camera, a bunched pale cloth on a short stick under his arm (tags JANUARY 1932 / KUMARAN, 27); hold
 a6-ban L(3): wide: a small line of white-clad marchers walking along the teal Noyyal riverbank; in the foreground a post with a blank notice stamped by a big red X (tags NOYYAL RIVER / BRITISH BAN)
 a7-front L(4): mid shot from the side, Kumaran at the head of the line, fist gripping the bunched cloth; wind tugs it; very slow push (tag IN FRONT)
WORKER B = src/shots_b.js, export function buildB(add, cue); lines 5-9 (L(5)=17.608 -> L(10)=30.003). ALSO export function flagScene(lt, o={}) (the unrolled flag on dusty ground, rippling) for worker C if needed.
 b1-station L(5): a squat whitewashed colonial police station with a red-tile roof and blank board; khaki silhouettes step out; long lathi shadows rise across the road toward the marchers; at Wd('lathis',5) the shadows fall (cue slam + thud) (tag POLICE STATION)
 b2-fall L(6): top-down dusty road, the white figure falls, a dust burst ring, the bunched cloth lands beside his head still in his fist (no blood) (cue thud + rumble) (tag HE FELL)
 b3-fist L(7): extreme close: the fist on the dust, lathi shadows still passing over it, fingers stay closed; slow heartbeat cue (tags ACCOUNTS SAY / NEVER LET GO)
 b4-flag L(8) -> L(9): at Wd('flag',8) the fist eases and the cloth UNROLLS across the dust and lifts in the wind into the three bands with a blank centre (cue swell at 'flag'); then the SILENT BEAT 27.04-28.04: only the flag ripples, no cues, no new tags (tag THE FLAG appears with the word)
 b5-banned L(9): a desk, a blank white order paper (abstract grey strokes, no letters), a red wax seal / stamp slams down at Wd('banned',9) (cue slam) (tag BANNED)
WORKER C = src/shots_c.js, export function buildC(add, cue); lines 10-14 (L(10)=30.003 -> end 46.941). Import fistScene from './shots_a.js'.
 c1-hospital L(10): night indigo, outside a simple 1930s hospital ward with one lit window; the lamp dims slowly and goes out near the end (soft bell cue) (tags 11 JANUARY 1932 / SOME SAY THE 12TH)
 c2-memorial L(11): sunset, Tiruppur railway platform with a simple stone pillar memorial (no statue, no face, no text) and a small tricolour cloth tied on it, a train silhouette passing behind (tags KODI KAATHA KUMARAN / 'THE ONE WHO SAVED THE FLAG')
 c3-1947 L(12): bright dawn over a huge crowd of tiny silhouettes, a flag (bands + small navy wheel) rises up a tall pole and unfurls at Wd('free',12) (cue swell + bell) (tags 15 YEARS LATER / 1947)
 c4-map L(13)-0.6 -> ~L(14)-0.2: drawContinuity ep 20 (nocap: true), 20 / 38, next stop Coimbatore
 c5-ask L(14)-0.2: the fist with the bunched cloth in near darkness, a single shaft of light (tag LET GO?)
 c6-loop Wd('Tell',14)-0.3 -> end: fistScene again, the lathi shadows sweep in, ending matching frame 0 -> rewatch loop
