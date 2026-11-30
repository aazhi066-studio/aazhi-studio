# v33 AAZHI 38 #1 KANYAKUMARI: Colachel 1741 (series episode 1; Travancore beats a Dutch East India Company force at Colachel beach, now in Kanyakumari district; the Flemish captain Eustachius De Lannoy is taken prisoner; king Marthanda Varma does not execute him but makes him commander; De Lannoy trains the army the European way + rebuilds forts; Travancore then swallows its neighbours; how big the battle was is argued; De Lannoy died 1777, buried in Udayagiri fort inland)
ART DIRECTION "Gouache Travel Poster" (SERIES LOOK for AAZHI 38, new to the channel): vintage travel posters in flat gouache. Banded skies, a big sun disc, stacked flat silhouettes of sea/hills/palms, chalky grain, cream poster border, bold Inter Black type with offset ink shadow, ticket tags.
Kit: src/poster.js (import * as P from './poster.js'; const { G } = P; READ ITS HEADER FULLY FIRST, lines 1-45). Do NOT edit poster.js, main.js, tn_map.js or core/ (shared); write any new shape locally in your own shots file.
Series map: import { TNS } from './tnstate.js'; import { drawMini, drawZoom, drawContinuity } from './tn_map.js'; import { ctx } from './core/lib.js';
  drawMini(ctx, TNS.TN, { ep: 1, lt, d })   drawZoom(ctx, TNS.TN, { ep: 1, lt, d })   drawContinuity(ctx, TNS.TN, { ep: 1, lt, d })
  (TNS.TN is loaded before any draw. These draw their own dark background, except drawMini which is a card over your scene.)
VISUAL DEVICE (episode motif) = THE COLOUR SWITCH: De Lannoy is a NAVY figure with an ORANGE sash + tricorn (Dutch). When the king makes him commander his colour turns CRIMSON (Travancore) via P.mix(G.navy, G.crimson, k). From then on he is crimson with an orange sash (the one trace of where he came from). The final shot of the film shows him navy -> crimson again (rewatch loop).
Colour code: Travancore king Marthanda Varma = CRIMSON figure with small gold crown (faceless, never a likeness); Travancore soldiers = CRIMSON with spears/muskets; Dutch = NAVY coats, tricorns, ORANGE-white-navy flags, ships; pepper = P.pepperVine; forts = laterite.
Line times (s) (data/lines.json):
0 0.15-2.99 | 1 3.29-5.867 | 2 6.217-10.517 | 3 10.867-15.486 | 4 15.836-18.966 | 5 19.316-24.778 | 6 25.128-28.434 | 7 28.784-32.047 | 8 32.447-39.209 | 9 39.559-44.629 | 10 44.979-49.269 | 11 49.619-53.914 | 12 54.264-60.722 | end 61.522
 0 "In 1741, a European force surrendered on this beach."
 1 "Aazhi thirty eight, stop one: Kanyakumari."
 2 "The beach is Colachel. Back then, it was part of the kingdom of Travancore."
 3 "Its king, Marthanda Varma, was seizing the pepper lands the Dutch traded in."
 4 "So the Dutch landed soldiers and guns at Colachel."
 5 "In August 1741, Travancore struck back. The Dutch gave up. Their men were marched off as prisoners."
 6 "One was a young Flemish captain, Eustachius De Lannoy."
 7 "The king did not execute him. He made him his commander."
 8 "De Lannoy trained its army the European way and rebuilt its forts. Travancore then swallowed its neighbours."
 9 "How big was Colachel? Some call it a crushing blow. Others say the Dutch force was small."
 10 "De Lannoy died in 1777, and lies buried in Udayagiri fort, just inland."
 11 "One district painted. Thirty seven to go. Next stop: Tirunelveli."
 12 "Mercy, or a smart king using his enemy? Tell me below. Watch again: the prisoner became the general."
Word starts (Wd(word, line) from ./core/timing.js, prefix match, case-insensitive; never hard-code absolute seconds except small offsets):
0 in@0.15 1741@0.305 european@0.718 force@1.286 surrendered@1.596 this@2.215 beach@2.422
1 aazhi@3.29 thirty@3.519 eight@3.863 stop@4.264 one@4.607 kanyakumari@4.836
2 beach@6.333 colachel@6.798 back@7.612 then@7.844 part@8.541 kingdom@9.122 travancore@9.645
3 king@11.052 marthanda@11.483 varma@12.16 seizing@12.838 pepper@13.392 lands@13.7 dutch@14.193 traded@14.501
4 so@15.836 dutch@16.204 landed@16.511 soldiers@16.941 guns@17.677 colachel@18.107
5 august@19.485 1741@19.879 travancore@20.161 struck@20.724 back@21.062 dutch@21.681 gave@21.963 up@22.244 men@22.863 marched@23.258 prisoners@23.99
6 one@25.128 young@25.708 flemish@25.94 captain@26.346 eustachius@26.926 de@27.622 lannoy@27.738
7 king@28.886 not@29.294 execute@29.549 made@30.721 commander@31.384
8 lannoy@32.577 trained@33.032 army@33.682 european@34.203 way@34.918 rebuilt@35.373 forts@36.023 travancore@36.803 swallowed@37.714 neighbours@38.429
9 how@39.559 big@39.779 colachel@40.165 some@40.937 crushing@41.708 blow@42.094 others@42.645 dutch@43.251 force@43.527 small@44.023
10 lannoy@45.093 died@45.494 1777@45.951 buried@46.695 udayagiri@47.21 fort@47.725 inland@48.583
11 one@49.619 district@49.834 painted@50.317 thirty@51.015 seven@51.337 next@52.303 stop@52.626 tirunelveli@52.948
12 mercy@54.264 smart@55.137 king@55.544 enemy@56.417 tell@57.057 below@57.522 watch@58.162 again@58.511 prisoner@58.918 became@59.384 general@59.907
Library ./core/lib.js (ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU).
Shot object: add({ id, at, cam:[x,y], zoom, note, nocap, draw: (lt, d, t) => {...} }) where lt = time since shot start, d = shot duration (until the next shot starts); main.js already does a punch-in on each cut plus a slow push (zoom default 0.06). nocap:true hides captions for that shot (only for the continuity end shot).
cue(t, type, {gain, dur, pan}) types: whoosh slide pop plop thud slam tock zip rumble drum swell bell sparkle chisel heartbeat inhale sizzle bubbles (cannon = slam/thud + rumble, waves = bubbles, plane slide = slide/whoosh, tag/ticket = pop/tock, brush wipe = zip, march = drum, colour switch = swell + sparkle, map paint = sparkle/bell).
Captions are drawn by main.js at y ~1560-1720: keep key art, titles and tags between y 110 and 1450.
Rules: cuts every 1-2.5 s (first 8 s: every 1-1.5 s, strongest motion, bold contrast, sound hit at 0.0); every shot moves (sliding planes, waves, sway, marching, camera); no static frames. Start every shot with P.bg(...) or P.night(...) (or a map call) and end with P.grain(); P.border(); (except map shots).
No faces, no portraits (faceless flat silhouettes, never a likeness of Marthanda Varma or De Lannoy), no real writing or inscription text (only our short tags/titles), no invented quotes, no gore, no bodies, no killing on screen (surrender = flags lowering + kneeling figures + muskets dropped), no religious icons. Do not draw a cross on the grave: show Udayagiri fort walls + a plain stone slab.
Tags to use where relevant (UPPERCASE): ILLUSTRATION (early, line 0-2), 1741, SURRENDERED, COLACHEL, KANYAKUMARI DISTRICT, TRAVANCORE, MARTHANDA VARMA, PEPPER, DUTCH EAST INDIA CO., LANDED, AUGUST 1741, STRUCK BACK, GAVE UP, PRISONERS, FLEMISH CAPTAIN, DE LANNOY, NOT EXECUTED, COMMANDER, EUROPEAN DRILL, FORTS REBUILT, NEIGHBOURS TAKEN, HOW BIG?, CRUSHING BLOW?, SMALL FORCE?, ARGUED, 1777, UDAYAGIRI FORT, MERCY OR STRATEGY?.
Never reuse (old channel looks): risograph, string art/nails, cyanotype, marquetry, batik, neon tubes, kolam powder, portolan, reverse-glass, chessboard/marbled ink, shadow puppets, playing cards, mosaic, linocut, kalamkari, charcoal, palm-leaf, copper plates, iron/rust, gold leaf, paper theatre, blueprint, bronze lamps, ledger watercolour.

## WORKERS (each writes ONLY its own file; export function buildX(add, cue))
A = src/shots_a.js buildA: lines 0-3 (0.0 -> L(4)=15.836). Frame 0 must already move: a Dutch orange-white-navy flag SLAMS down a pole onto the beach + a musket drops + cannon-smoke burst + crimson flash + cue slam at 0.0. Fast cuts every 1-1.5 s until 8 s. Shot at Wd('aazhi',1) = scene behind + drawMini card (map card, about 1.6 s) with P.ticket STOP 1/38. Then drawZoom from Wd('beach',2)-0.1 for ~2 s (zoom to Kanyakumari). Then the poster beach of Colachel with title COLACHEL + tag KANYAKUMARI DISTRICT, then TRAVANCORE kingdom (crimson banner plane slides in, laterite fort). Line 3: king (crimson crowned faceless) points; pepper vines and sacks slide in; Dutch ships and DUTCH EAST INDIA CO. tag; PEPPER tag.
B = src/shots_b.js buildB: lines 4-7 (L(4)=15.836 -> L(8)=32.447). Ships anchor, boats land soldiers (navy rows) + cannons on the beach (LANDED); siege cannon fire (fire 0..1, bursts); AUGUST 1741 title; crimson army sweeps in from the left (STRUCK BACK), cannon bursts; Dutch flags lower + muskets drop + kneel (GAVE UP); prisoners marched off in a line (PRISONERS); one navy figure with orange sash + tricorn is singled out by a spotlight-sun (FLEMISH CAPTAIN, DE LANNOY tag); line 7: king and captain face each other; NOT EXECUTED tag at Wd('execute',7); THE COLOUR SWITCH at Wd('made',7): captain turns navy -> crimson over ~0.8 s with a sun burst + cue swell/sparkle; COMMANDER tag at Wd('commander',7).
C = src/shots_c.js buildC: lines 8-12 (L(8)=32.447 -> end 61.522). Line 8: crimson commander drills rows of crimson soldiers in step (EUROPEAN DRILL); laterite forts rise from the ground (FORTS REBUILT); a painted map of small neighbour kingdoms (abstract coloured blobs, NOT a real map) being swallowed by a crimson flood (NEIGHBOURS TAKEN). Line 9: HOW BIG? big title; a balance or two-poster split: CRUSHING BLOW? (giant burst) vs SMALL FORCE? (tiny ship + few figures); ARGUED stamp. Line 10: night poster, Udayagiri fort walls inland, palms, a plain stone slab, 1777 + UDAYAGIRI FORT tags (no cross). Line 11 (L(11)-0.05 -> L(12)): ONE continuity shot drawContinuity(ctx, TNS.TN, { ep: 1, lt, d }) with nocap: true (the counter ticks to 1 / 38). Line 12: MERCY OR STRATEGY? title over king + commander; arrow pointing down to captions on 'below'; final shot from Wd('watch',12): the captain on the beach turns navy -> crimson again (rewatch loop), sun sets, fade handled by main.js.
