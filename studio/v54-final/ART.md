# v54 AAZHI 38 #22 THE NILGIRIS: the Chinese convicts of the Nilgiris (1860s). Madras jails were overcrowded; convicts from the Straits Settlements (Singapore, Penang, Malacca), many of them Chinese, were sent to the Nilgiris and put to labour (accounts: building at Lovedale, estates; some say they helped plant cinchona, the quinine tree). They escaped more than once; the Madras district gazetteer says escapees fought the police sent after them. After release some settled near Naduvattam and married Tamil women; Edgar Thurston recorded these families (Castes and Tribes of Southern India, 1909). THE TURN: the story of a prison ends as a family. Aftershock: 'A prison sentence became a family tree.'
RULES: NEVER a real face or portrait. All people are faceless flat silhouettes (no eyes/mouth). The convicts = faceless men in plain grey-blue cotton jackets and trousers '#6E7F8C', short dark hair; NO pigtail/queue, NO conical hats, NO stereotyped features, NO Chinese characters or any lettering. Guards/police = faceless figures in khaki '#B59A64' with dark red turbans '#7A2430'; NO guns aimed at anyone, NO blood, NO bodies, NO chains on people (a padlock on a door is fine); the fight is only shadows + a star burst + dust. Tamil women = faceless silhouettes in plain sarees (maroon '#8C2F39', saffron '#D9822B', leaf green '#4C7A3D'). Edgar Thurston = faceless figure from behind in a dark coat with an open notebook of BLANK pages. No text on papers, ledgers, gazetteer, ship (blank or abstract grey strokes); only our short uppercase tags. No flags, emblems, deities, present-day politics, living people.
PACING (STORY AND PACE RULES, as v45-v53): Total 50.32 s. Fast cuts (~0.6-1.0 s) ONLY in line 0 (first ~3.7 s). After that each shot holds 2.5-4.5 s, ONE clear idea, slow gentle camera (zoom 0.03-0.04), max 1-2 tags per shot, tags stay long. SILENT BEAT 32.9-33.9 s (after 'Some never left.'): music near-silent and NO cues, only slow mist drift / a sapling leaf trembling. Series identity small: line 1 only (mini map + zoom).
ART DIRECTION = SERIES LOOK "Gouache Travel Poster" (same kit as #1-#21; rule C keeps the look constant). Kit: src/poster.js (import * as P from './poster.js'; const { G } = P; READ ITS HEADER FULLY FIRST, lines 1-45). Do NOT edit poster.js, main.js, tn_map.js or core/ (shared); write any new shape locally in your own shots file. Ignore poster.js's Dutch/Travancore colour comments; use the colour code below. Do NOT use P.fort, P.ship or P.cannon. Look at ../v53-final/src/shots_a.js (and _b, _c) for how the previous episode used the kit, the map and the shot/cue API (import { L, Wd } from './core/timing.js'; add({id, at, draw:(lt,d,t)=>{}, zoom, cam, nocap, note}); cue(t,type,{gain,dur})). Do not copy its compositions; read ../autopilot/compositions.md and never reuse a listed composition.
Series map: import { TNS } from './tnstate.js'; import { drawMini, drawZoom, drawContinuity } from './tn_map.js'; import { ctx } from './core/lib.js';
  drawMini(ctx, TNS.TN, { ep: 22, lt, d })   drawZoom(ctx, TNS.TN, { ep: 22, lt, d })   drawContinuity(ctx, TNS.TN, { ep: 22, lt, d })
SOUND CUES: types from tools/mix.py: whoosh, slide, pop, plop, sparkle, thud, slam, tock, rumble, drum, bell, heartbeat, swell, inhale, chisel, sizzle, bubbles. Padlock/door = 'slam'/'tock'; ship = 'rumble'; mist = 'swell'; NOTHING in 32.9-33.9.
COLOUR CODE: NILGIRIS = cold blue mountains: layered hills deep '#2F4858', mid '#4F6D7A', far '#8FA9B5', mist white '#E4ECEF' (soft translucent bands), shola forest dark green '#2E4A3A', cinchona/estate rows '#5E8C4A', cold dawn sky pale grey-blue '#C9D8DF' to rose '#E7B9A6'. BARRACK = dark timber '#4A3A2E', whitewashed walls '#E6E0D2', iron padlock '#3B3F45' with rust '#9A4E2C'. SEA (line 3 only) = steel-blue sea '#3D5A73', storm sky '#6B7C8A', plain dark sailing ship hull (draw your own simple ship; no flags). CONVICTS grey-blue '#6E7F8C'. WARM ENDING = village near Naduvattam at golden dusk: lamp gold '#F3C66B', tiled roofs '#A4472F'.
VISUAL DEVICE (episode motif) = THE PADLOCK THAT BLOSSOMS: an iron padlock on a timber barrack door in the mist. Hook (a1): the padlock slams shut/swings, frame 0 moving. Escapes (b): the door stands open, lock hanging. Turn (c): the rusted padlock lies in grass and a cinchona sapling grows through its open shackle, then grows into a full flowering tree = the family tree (c3). Loop end (c6): the padlock slams again like frame 0.
Line times (s) (data/lines.json):
0 0.150-3.661 | 1 4.261-7.317 | 2 7.817-10.936 | 3 11.436-14.313 | 4 14.813-16.792 | 5 17.392-19.513 | 6 20.013-23.066 | 7 23.666-25.248 | 8 25.748-27.899 | 9 28.499-30.889 | 10 31.789-32.894 | 11 33.894-36.679 | 12 37.179-40.935 | 13 41.535-44.139 | 14 45.139-46.664 | 15 47.764-49.322 | end 50.322
 0 "Why were Chinese prisoners locked in the Nilgiri hills?"
 1 "Aazhi thirty eight. Stop twenty two: the Nilgiris."
 2 "In the eighteen sixties, Madras jails were full."   (caption shows 1860s)
 3 "So convicts were shipped in from Singapore and Penang."
 4 "Many were Chinese, far from home."
 5 "They laboured in the cold, wet hills."
 6 "Some say they planted cinchona, the quinine tree."
 7 "More than once, they escaped."
 8 "A gazetteer says some fought the police."
 9 "They were caught. Their sentences ran out."
 10 "Some never left."
 11 "Near Naduvattam, they married Tamil women."
 12 "In 1909, Edgar Thurston recorded their families."
 13 "A prison sentence became a family tree."
 14 "Next stop: Krishnagiri."
 15 "Would you have stayed? Tell me."
Word starts:
0 Why@0.150 were@0.401 Chinese@0.589 prisoners@1.153 locked@1.717 in@2.094 the@2.282 Nilgiri@2.407 hills@3.034
1 Aazhi@4.261 thirty@4.501 eight@4.860 Stop@5.400 twenty@5.759 two@6.178 the@6.418 Nilgiris@6.538
2 In@7.817 the@8.008 eighteen@8.135 sixties@8.581 Madras@9.281 jails@9.727 were@10.172 full@10.363
3 So@11.436 convicts@11.649 were@12.182 shipped@12.342 in@12.608 from@12.768 Singapore@12.981 and@13.567 Penang@13.727
4 Many@14.813 were@15.067 Chinese@15.219 far@15.828 from@16.082 home@16.285
5 They@17.392 laboured@17.559 in@17.950 the@18.118 cold@18.229 wet@18.732 hills@18.955
6 Some@20.013 say@20.248 they@20.483 planted@20.659 cinchona@21.129 the@21.892 quinine@22.009 tree@22.479
7 More@23.666 than@23.913 once@24.061 they@24.457 escaped@24.605
8 A@25.748 gazetteer@25.918 says@26.371 some@26.597 fought@26.824 the@27.107 police@27.220
9 They@28.499 were@28.670 caught@28.840 Their@29.409 sentences@29.580 ran@30.149 out@30.377
10 Some@31.789 never@32.022 left@32.312
11 Near@33.894 Naduvattam@34.153 they@34.995 married@35.189 Tamil@35.578 women@35.967
12 In@37.179 1909@37.355 Edgar@38.646 Thurston@38.940 recorded@39.409 their@39.996 families@40.172
13 A@41.535 prison@41.709 sentence@42.114 became@42.577 a@42.982 family@43.155 tree@43.560
14 Next@45.139 stop@45.478 Krishnagiri@45.817
15 Would@47.764 you@47.942 have@48.076 stayed@48.254 Tell@48.743 me@48.921

SHOT PLAN (helpers: L(i) = line start, Wd(word, line) = word start)
WORKER A = src/shots_a.js, export function buildA(add, cue); lines 0-4 (0.00 -> L(5)=17.392). ALSO export function lockScene(lt, o={}) (the a1 composition: misty blue night, close on a timber barrack door with a big iron padlock swinging/slamming shut; options o.hit (shake/burst time), o.open 0..1 (shackle open, lock hanging), o.dark 0..1) for workers B and C, and export function drawConvict(x, y, s, lt, o={}) (faceless convict silhouette per RULES; o.pose 'stand'|'walk'|'dig'|'run'|'sit', o.flip) for workers B and C.
 a1-lock 0.00: lockScene: the padlock swings hard and SLAMS shut on the door hasp, mist rolling past, ALREADY MOVING at frame 0; burst + shake at 0.05 (cues slam at 0, whoosh).
 a1b-hills ~Wd('prisoners',0)-0.05: high wide: blue Nilgiri ridges in layered mist at cold dawn, a long low whitewashed barrack with timber roof small on a slope; fast push (cue whoosh).
 a2-faces ~Wd('locked',0)-0.1 -> L(1)-0.5: low angle through a barred timber window: three faceless convict silhouettes inside, backlit, mist outside; cold blue; tag WHY HERE?
 a3-mini L(1)-0.5: drawMini over a Nilgiris travel poster (layered blue ridges, mist bands, a toy-like hill road, estate rows, pale rose sky) + P.ticket STOP 22 / 38.
 a4-zoom ~Wd('Stop',1)+0.3 -> L(2): drawZoom ep 22.
 a5-jail L(2): a crowded Madras jail courtyard at hot noon, seen from above: a whitewashed square crammed with tiny faceless figures, a gate at the bottom; slow push down; tags 1860s then FULL (crimson) at Wd('full',2).
 a6-ship L(3): stormy steel-blue sea, a plain dark sailing ship (your own drawing, no flags) heaving across the frame toward a thin coast; a painted route arrow draws from a small far label SINGAPORE / PENANG (tags) toward the coast (cue rumble, whoosh).
 a7-far L(4): ship's deck at night from behind: a faceless convict silhouette at the rail looks back over the dark sea to a tiny far horizon glow; slow; tag FAR FROM HOME.
WORKER B = src/shots_b.js, export function buildB(add, cue); lines 5-9 (L(5)=17.392 -> L(10)=31.789). Import lockScene + drawConvict from './shots_a.js'. ALSO export function saplingScene(lt, o={}) (dusk grass close-up: the rusted open padlock lying in wet grass; o.grow 0..1 = a cinchona sapling grows up through its open shackle from a sprout (0.1) to a small tree with pink-white flower clusters (1); o.dark 0..1) for worker C.
 b1-labour L(5): cold wet hillside in rain streaks, a line of convict silhouettes cut a terrace path into the slope (drawConvict pose 'dig', staggered), a khaki guard figure stands far right, arms down; slow pan; tag COLD. WET. HARD.
 b2-cinchona L(6): bright morning estate: neat rows of young cinchona saplings (red-veined leaves, pink-white flower clusters) spreading over the ridge, convict silhouettes planting small; tags SOME SAY then CINCHONA / QUININE TREE (cue sparkle).
 b3-escape L(7): lockScene open=1: the barrack door swings open in the night mist, lock hanging loose; then faceless figures run away up a moonlit ridge as small silhouettes (cue tock + whoosh); tag ESCAPED.
 b4-fight L(8): night forest edge: long torch-lit shadows of running figures and khaki shapes clash across tree trunks (shadows only), one orange star burst + dust + shake at Wd('fought',8) (cue thud); tags A GAZETTEER SAYS / FOUGHT. No weapons aimed, no bodies.
 b5-caught L(9): grey dawn, the barrack door closed again, lockScene padlock clicks shut at Wd('caught',9) (cue tock); then a slow wipe: the same door years later, paint faded, padlock rusting (o.dark less, warm light) with tag SENTENCES OVER at Wd('ran',9).
WORKER C = src/shots_c.js, export function buildC(add, cue); lines 10-15 (L(10)=31.789 -> end 50.322). Import lockScene + drawConvict from './shots_a.js' and saplingScene from './shots_b.js'.
 c1-never L(10) -> L(11): saplingScene grow 0.1: the rusted open padlock in wet grass at cool dusk, a tiny sprout curls up through the shackle; tag NEVER LEFT at Wd('never',10); then SILENT BEAT 32.9-33.9: no cues, no new tags, mist drifts, sprout trembles (cue a single soft 'swell' only BEFORE 32.9 if any).
 c2-village L(11): golden dusk near Naduvattam: a few small tiled-roof houses on a green slope, lamps lit; a faceless man in grey-blue and a faceless woman in a maroon saree walk side by side toward a doorway (no touching beyond side by side); tags NADUVATTAM / MARRIED (cue bell soft).
 c3-thurston L(12): lamp-lit study: faceless figure from behind in a dark coat writing in an open BLANK notebook; through the window, the hill village; tags 1909 / EDGAR THURSTON / RECORDED (blank pages, abstract grey strokes only) (cue chisel soft as pen).
 c4-tree L(13): saplingScene grow 1: the sapling grows fast into a full flowering tree out of the rusted padlock, lit gold; little lamp-lit windows of the village behind; tag FAMILY TREE (cue swell). This is the visual payoff.
 c5-map L(14)-0.6 -> L(15)-0.3: drawContinuity ep 22 (nocap: true), 22 / 38, next stop Krishnagiri.
 c6-ask L(15)-0.3: saplingScene grow 1, dark: the tree at night, one lamp; tag WOULD YOU STAY?
 c7-loop Wd('Tell',15)-0.3 -> end: lockScene hit at once: the padlock slams shut again, matching frame 0 -> rewatch loop.
