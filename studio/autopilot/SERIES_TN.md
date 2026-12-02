# SERIES DRAFT: AAZHI TAMIL NADU MAP SERIES (APPROVED by user 30 Nov 2026: replaces all new topics, south to north, 38 districts, painted-map continuity shot; see SCHEDULE_PROMPT.md SERIES REPLACES TOPICS)
Idea (user, 30 Nov 2026): one series that goes through ALL of Tamil Nadu city by city, each episode showing the real map of Tamil Nadu with the current city lit up, then telling the story of iconic and heroic people from that city. Each episode says we are travelling through every city.
Design notes (Claude):
- Hook first: the first 1.5 s is the strongest line of the city story; the map appears at about 3-6 s as a 2 s zoom to the city and a small corner progress tracker (for example 7 / 38 districts) stays on screen.
- Map accuracy: use real district boundary data (open GeoJSON, for example DataMeet / Survey of India derived district maps or Natural Earth; record the source and licence in the repo); never hand-draw outlines.
- People: faceless silhouettes; no invented portraits, quotes or inscription text; legend vs record labelled; 2 checkable sources per episode; only people long dead or historical; no living politicians.
- Each episode: one dramatic question answered inside the episode, and ONE open loop for the series: 'next stop: <city>' with a hidden-detail teaser (retention-storyteller skill: reward first, then curiosity).
- Order: not alphabetical; start with the biggest audience cities (Madurai, Thanjavur, Chennai, Tiruchirappalli, Coimbatore, Tirunelveli, Vellore, Salem, Kanyakumari ...) and let comments ('do my city') choose next.
- Length 45-65 s; two cities may share one episode only if both stories are short.

## MAP DATA (added run 16:09 UTC 30 Nov 2026)
- File: studio/autopilot/data/tn_districts.geojson (38 features, current 2019-2020 districts incl. Tenkasi, Kallakurichi, Chengalpattu, Ranipet, Tirupathur, Mayiladuthurai). Property `district_name` (upper case, e.g. KANNIYAKUMARI, THE NILGIRIS), `district_lgd`, `label_lon/label_lat`, and `series_ep` (1-38, south-to-north order from SCHEDULE_PROMPT.md). WGS84 lon/lat; features sorted by series_ep.
- Source: https://github.com/drguptavivek/soi-geojson, file web/public/data/districts/33_TAMIL_NADU.geojson (simplified browser copy), fetched 2026-11-30. It is a processed derivative of Survey of India district boundaries.
- LICENCE: the repo's code is MIT, but its README says the GeoJSON is excluded from MIT and that redistribution terms for the Survey of India source data are NOT confirmed. Survey of India data has been liberalised under the 2021 Guidelines for geospatial data and the National Geospatial Policy 2022, but this exact file has no stated licence. Use: rendered as a stylised map graphic inside our videos (not redistributing the data as a dataset); credit on screen/description as "District boundaries: Survey of India derived (soi-geojson)". USER: confirm this is acceptable or tell us to switch.
- Rejected alternative: udit-001/india-maps-data tamil-nadu.geojson: only 37 districts (no Mayiladuthurai, 2011 census base) and no licence.
- Map shows Tamil Nadu only; Puducherry/Karaikal enclaves appear as gaps (correct, not TN). Not for legal/administrative use.

## CONTINUITY MODULE (added run 17:09 UTC 30 Nov 2026)
- File: studio/autopilot/tools/tn_map.js (plain ES module, canvas 2D, deterministic). Copy it to the episode's src/ and the GeoJSON to data/.
- `loadTN('data/tn_districts.geojson')` once at boot; then:
  - `drawMini(ctx, TN, {ep, lt, d})` 1-2 s card right after the hook (map + 'NAME · N / 38'),
  - `drawZoom(ctx, TN, {ep, lt, d})` ~2 s full-frame zoom from whole state to the district, district paints in, name pin,
  - `drawContinuity(ctx, TN, {ep, lt, d})` ~4 s END shot: AAZHI 38 / THE TAMIL NADU JOURNEY header, finished districts painted, current district paints south -> north, counter ticks to 'N / 38 DISTRICTS', progress bar, 'THE JOURNEY GOES ON TO EVERY DISTRICT', 'NEXT STOP: <district>'. Map ends at y ~1430 and text at ~1600, so keep captions off (or at the very bottom) during this shot.
  - `drawTNMap(ctx, TN, {view|box, done, current, paint, t})` + `zoomView/fitView/labelXY` for custom shots.
- Fixed paint colour per district (`PAINT[ep]`), so the map looks the same and grows across episodes. `done` defaults to 1..ep-1.
- Preview of all three shots (ep 1, 12, 38): studio/autopilot/data/tn_map_preview.jpg (checked 30 Nov: boundaries correct, Chennai/Kanyakumari zooms OK).

## EPISODE LOG
- #1 Kanyakumari = v33 (30 Nov 2026 UTC): Colachel 1741 / De Lannoy. Series look 'Gouache Travel Poster' (studio/v33-final/src/poster.js; copy it to every episode, new shots only). Main.js loads the map at boot (src/tnstate.js TNS.TN) and supports shot flag nocap:true for the continuity shot. Captions restyled in src/core/kit.js CAPLOOK (dark strip, crimson edge, Inter Black). Next: #2 Tirunelveli (copy v33-final as the template: poster.js, tnstate.js, main.js, kit.js, tn_map.js; set ep: 2).
- #2 Tirunelveli = v34 (30 Nov 2026 UTC): 1908 Tirunelveli uprising / V.O.C. Device: the travelling ember. Next: #3 Tenkasi (candidate: Puli Thevar of Nerkattumseval, or Vanchinathan of Sengottai; check which is better sourced).
- NOTE: write years as digits in script text is now safe (voice_ph.py spells numbers since 30 Nov 20:xx UTC); before that numbers were silently dropped.
- #3 Tenkasi = v35 (1 Dec 2026 UTC): Puli Thevar's disputed end (Sankarankovil broken-chains legend vs escape / hanging / exile). Device: the chain that breaks (gold link). Next: #4 Thoothukudi (avoid repeating V.O.C. from #2; candidates: the 1544-1600s Paravar pearl-fishery coast and the Portuguese, or Korkai already used (v7) so pick another; Kattabomman's Panchalankurichi was v31 (reserve) so avoid).
- #4 Thoothukudi = v36 (1 Dec 2026 UTC): Subramania Bharathi (born Ettayapuram 1882; temple elephant 1921; disputed cause of death; tiny funeral). Device: the coconut. Next: #5 Virudhunagar (avoid repeating V.O.C., Kattabomman, Bharathi; candidates: K. Kamaraj is too recent/political, so prefer older history, e.g. the Sivakasi fireworks/match industry's dark side (child labour, 1920s-) told historically, or Tiruchuli / Aruppukottai history; check sources first).
- #5 Virudhunagar = v37 (2 Dec 2026 UTC): Sivakasi match industry's hidden cost (1922 Calcutta trip of the two cousins; Little Japan; child labour; 1996 Supreme Court M.C. Mehta order). Device: the single match. FIRST episode with the user's 2 Dec pacing (49.5 s, 115 words, series concept explained over the full map right after the hook, calmer 2-3 s shots). Next: #6 Ramanathapuram (candidates: the Sethupathi rulers and a contested episode, e.g. Kilavan Sethupathi; or the 1964 Dhanushkodi cyclone that wiped out a town; check sources; prefer one named person's concrete act).
