# EvoEco sim — STATUS

**Updated:** 2026-11-27 (gifts and the hearth: planning for others, recent belonging, gifts whenever they pay, a common store that looks ahead)
**Verified:** never (the 2026-11-01 cold ledger audit checked ODD v0.2, not the code or v0.3)

**Stage:** Stages 1–4, 5a, 5b, 5b-cal, 5d, 5g `[ DONE ]` (tags v0.1.0–v0.9.0).
- 5h (game, multi-day trips, carrying) `[ ACTIVE ]`, not worked this stretch. C5 (the winter
  check) and the meat-share balance remain.
- Stage 6 (households and generations) `[ ACTIVE ]`. Built this stretch: planning for others,
  recent capped belonging, gifts sized and given whenever they pay, and the hearth (a common
  store at each camp) with its look-ahead. Left: apprenticing out, learn sales by pair
  (Decided, unbuilt), peer groups splitting together, contests between bands.
- `[ PLANNED ]`: 5c (metals), 5e (containers), 5f (clearing, bread, wells, the rest of
  processing); Stages 7–9.

**State:**
- Public at https://github.com/algorithm0r/EvoEco; GitHub Pages serves `main`.
- smoke 1 FAILED @ v0.9.0-7-g4597797-dirty (pre-commit), 2026-11-27: farming not discovered in
  the bands year (0 discoveries). It fails with the hearth off too.
- Headless runs about 2.7× faster (the `perf/headless-speed` speed-ups, merged 2026-11-27).
- Experiments follow the data protocol (EXPLOG.md): exp001–exp034 with raw results logged.
- `ODD.md`: v0.3 plus Decided and Default blocks for Stages 1–6; the Defaults await Chris's
  review.

**Metrics** (EXPLOG; 5-year runs from the exp012 year-20 colonies):
- exp022: adults get 67–71% of their food, wood and water by their own work, 15–17% through
  exchange.
- exp030: with gifts whenever they pay, gifts carry +0.62–0.65 more of what adults receive;
  work does not split.
- exp033 (hearth, look-ahead not yet built): camps merge in 2 of 3 colonies; winter (Q4) hunger
  deaths 21/26/38 against `pays`' 7/2/3.
- exp034 (hearth with look-ahead): Q4 hunger deaths in years 1–4 are 5/0/1 (`pays` 5/1/2); camps do
  not merge (largest share 0.25–0.35); adults under 50 dead +3/+6/+8 over `pays`; the store
  carries 0.80–0.84 of food; adults have +1.2 to +1.7 h free time and walk 0.9–1.1 h less.

**Branches:** `main`. Local `perf/headless-speed` (side session's branch), merged by hand; delete
on Chris's word. Never pushed.

**Open:**
- The hearth's stock thins year on year (exp034, 0.7–2.6 food per member at year 4's
  midsummer); the remaining extra adult deaths; untraced.
- Trust in the hearth sits at ~0.98 (`hearth.half` 4 unbalanced).
- The farming smoke failure, not yet raised with Chris.
- exp027–032 ran with the probe bug (each evening gift counted 1, not its days); exp033 reran the
  hearth comparison; exp027–028's belonging readings may need a rerun.
- Work does not split among campmates under any rule tried (exp022–034).
- Carried: the 8 child hunger deaths in exp018's colonies; four young men dead of thirst
  (exp007 s1); a colony's saved parameters override current defaults on load; C5; women
  die more than men; the flagged Defaults list in ODD.md.

**Next action:** Trace why the hearth's stock thins by year 4, and who the remaining extra dead
are.

**Blockers:** none.
