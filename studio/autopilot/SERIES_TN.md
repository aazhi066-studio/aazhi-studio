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
