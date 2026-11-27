# EvoEco — EXPLOG (experiment ledger)
Newest entry on top. **Append only — never edit past entries.**

**What this is:** the record of experiments: the question asked, the exact settings, the numbers.
DEVLOG says what changed in the *code*; EXPLOG says what we *learned from runs* and how to
reproduce it.

**Protocol** (Chris's, RLLayers 2026-07-28; standard for every project since 2026-11-13;
conventions §4). Any script that imports `exp.mjs` (runner.mjs and every probe) takes the flags:
1. **Register:** `node <script> --register <slug> "<one-line question>"` claims the next number
   (`expNNN`) in Mongo and prints a stub.
2. **Pre-register** here, BEFORE running, under `## expNNN — <question>`: the script, the
   settings that differ from defaults, the colony it starts from, seeds, reps, run length and the
   measures. It's a checkpoint to second-guess any undiscussed change. The script refuses
   `--exp expNNN` until this heading exists.
3. **Run:** `cpuslot run --tag evoeco --desc "EvoEco expNNN ..." -- node <script> --exp expNNN ...`.
   Every run lands in Mongo (`evoeco.expNNN_<slug>`, the record) and `results/expNNN_<slug>/`
   (JSON copies, and any colonies the runs save).
4. **Raw results only** under the same heading once the data is in: numbers, no narration, no
   conclusions. Conclusions are drawn separately, later.

Adding runs to an existing experiment: add a dated `**Added runs:**` block to its entry first.
Cite results anywhere (DEVLOG, STATUS, paper) by `expNNN`. Checks nothing will cite run with
`--scratch` and are not logged here.

Runs before 2026-11-13 were not registered. Their output is in `../analysis/archive/` (see its
README), and DEVLOG cites them by file name.

<!-- append new entries below this line, newest first -->

## exp034 — With the store's shortfall looked ahead as Keep does, do the extra winter hunger deaths under the hearth go, and do hearths still merge, against gifts whenever they pay alone (exp033's pays)?
**Pre-registered:** 2026-11-26
**Script:** probes/labor.mjs (as exp033, plus a passive weekly log of the stores' food and
wood and the members at camps); summaries probes/exp032sum.py, probes/exp031sum.py and
probes/exp033season.py, each given a directory holding exp034's `hearth` runs and exp033's
`pays` runs.
**Code:** `4597797` plus uncommitted: exp033's code, and the store's look-ahead (ODD §2
Households, Decided 2026-11-26: exchange.js `hearthLived`, planner.js `hearthAhead`). The
look-ahead runs only with `hearth.on`, so `pays` is exp033's and is not rerun.
**Settings:** defaults (`hearth.on`). Colonies `exp012/limit_s{1,2,3}_y20`. Arm `hearth`.
**Seeds / reps / length:** the three colonies, one run each, 5 years. A store starts with no
seasons lived, so its first year is a learning year (a scratch check, s2 and s3, 2 years,
not citable: the stores stocked in the second summer, not the first).
**Measures:** as exp033, plus the stores' food per member at camps, weekly.
**Reading (fixed before the data):** per colony, `hearth` (this) against exp033's `pays`, and
against exp033's `hearth`; holds at 2 of 3.
- *Winter hunger goes:* hunger deaths in Q4 over years 1–4 (after the learning year) at most
  `pays`' plus 2.
- *Extra deaths:* adults under 50 dead over the 5 years more than `pays`' (as exp033).
- *Hearths merge:* as exp032.
- *The store stocks:* its food per member at camps is higher at the start of winter (the
  last sample before day 270 of the year) than in midsummer (the last before day 135), in at
  least 3 of years 1–4.
- Also reported, not readings: exp031's readings, by its rules; deaths by quarter and age class.

**Results (2026-11-27, raw):** summaries given `results/exp034_hearth-ahead,results/exp033_hearth-fixed-probe`
(the first directory with a run wins: exp034's `hearth`, exp033's `pays`); yearly readings
probes/exp034sum.py. Smoke with the look-ahead: 1 FAILED, farming discovered in the bands year
(0 discoveries), as before the change.

| colony | camps by year y0…y4 (mean count / largest share) | deaths (5 y) | child / adult<50 / 50+ | alive / dead at day 9000 | free h | walk h |
|---|---|---|---|---|---|---|
| s1 | 5.1/.25, 5.1/.25, 5.1/.25, 5.0/.25, 5.0/.25 | 32 | 6 / 20 / 6 | 156 / 203 | 4.68 | 2.53 |
| s2 | 4.9/.32, 4.0/.31, 4.0/.31, 4.0/.32, 4.1/.32 | 16 | 4 / 9 / 3 | 122 / 188 | 4.60 | 2.06 |
| s3 | 4.1/.34, 4.4/.34, 4.8/.35, 4.7/.35, 4.0/.35 | 25 | 2 / 17 / 6 | 96 / 204 | 4.81 | 2.51 |

Hunger deaths by year, [Q1, Q2, Q3, Q4]: s1 [0,5,4,1] [0,0,2,0] [0,2,1,3] [0,0,1,2] [0,0,1,0];
s2 [0,2,2,3] [0,0,2,0] [0,0,0,0] [0,0,0,0] [0,0,0,0]; s3 [0,2,0,7] [0,0,0,0] [0,0,0,0] [0,0,1,1] [0,0,0,0].
Store food per member at camps, midsummer → start of winter, years 1–4: s1 16.2 → 19.2, 10.4 →
21.7, 11.0 → 20.7, 2.6 → 2.6; s2 13.1 → 22.6, 3.7 → 5.4, 1.6 → 1.9, 0.7 → 0.7; s3 15.6 → 11.4,
7.0 → 10.4, 6.6 → 7.5, 1.1 → 1.1.

Readings:
- *Winter hunger goes:* Q4 hunger deaths, years 1–4, hearth / pays / exp033 hearth: s1 5 / 5 /
  18; s2 0 / 1 / 23; s3 1 / 2 / 32. Holds at 3 of 3.
- *Extra deaths* (adults under 50, hearth − pays): +3, +6, +8. Holds at 3 of 3 (exp033: +10,
  +21, +27).
- *Hearths merge:* s1 no (5.0 vs 7.2, largest 0.25); s2 no (4.1 vs 6.1, 0.32); s3 no (4.0 vs
  4.1, 0.35). Holds at 0 of 3.
- *The store stocks* (start of winter above midsummer in ≥ 3 of years 1–4): s1 yes (3), s2 yes
  (3), s3 no (2; year 4 equal). Holds at 2 of 3.
- exp031's readings: store 3, split 1 (s2 +0.062), free 3, alive 0, walk 3. Store share of
  food 0.835 / 0.819 / 0.795; trust in the hearth, median 0.986 / 0.979 / 0.985.

## exp033 — On the fixed probe (each evening gift counted by its days of use), do hearths still not merge, and are there still extra deaths, against gifts whenever they pay alone?
**Pre-registered:** 2026-11-26
**Script:** probes/labor.mjs (as exp032, with the `bookGift` hook forwarding every argument);
summaries probes/exp032sum.py (camps, deaths) and probes/exp031sum.py (store, split, free
time, walking).
**Code:** `4597797` plus uncommitted: exp032's code, the probe fix, and the speed-ups of
`perf/headless-speed` `bcdb0ad` (src/exchange.js, src/planner.js; saved output identical,
checked by that branch; scratch check after the merge, s2, 60 days: fingerprint food
459.5321, as before it).
**Settings:** as exp032. Colonies `exp012/limit_s{1,2,3}_y20`. Arm `pays`: `--set
hearth.on=false`. Arm `hearth`: defaults. Fingerprints are not expected to equal exp032's
(the probe fix changes the model run).
**Seeds / reps / length:** the three colonies × two arms, one run each, 5 years.
**Measures:** exp032's (camp count and largest camp's share by year; deaths by cause and age
class) and exp031's (store share, work split, free time, walking, alive and dead).
**Reading (fixed before the data):** per colony, `hearth` against `pays`; holds at 2 of 3.
- *Hearths merge:* as exp032 (last year: mean camp count under `hearth` at most half of
  `pays`', or the largest camp at least half of everyone in camps).
- *Extra deaths:* `hearth` has more deaths of adults under 50 than `pays`.
- Also reported, not readings: exp031's readings, by its rules.

**Results (2026-11-26, raw):** deaths are those in the 5-year run; alive and dead are the
colony's totals at its end (day 9000).

| colony | arm | camps by year y0…y4 (mean count / largest share) | deaths | child / adult<50 / 50+ | alive / dead | free h | walk h | forage h |
|---|---|---|---|---|---|---|---|---|
| s1 | pays | 6.1/.24, 5.9/.25, 6.3/.25, 7.7/.24, 7.2/.24 | 24 | 4 / 17 / 3 | 176 / 195 | 3.03 | 3.61 | 3.26 |
| s1 | hearth | 5.1/.23, 5.1/.23, 5.3/.22, 5.2/.23, 5.2/.25 | 45 | 8 / 27 / 10 | 145 / 216 | 5.08 | 2.44 | 2.46 |
| s2 | pays | 5.7/.32, 4.6/.31, 5.3/.31, 5.6/.31, 6.1/.30 | 13 | 0 / 3 / 10 | 132 / 185 | 3.24 | 2.95 | 2.95 |
| s2 | hearth | 3.8/.47, 3.1/.51, 3.1/.52, 2.6/.67, 2.2/.74 | 37 | 5 / 24 / 8 | 98 / 209 | 3.86 | 2.29 | 2.45 |
| s3 | pays | 4.1/.36, 4.1/.35, 4.3/.33, 4.1/.34, 4.1/.35 | 17 | 1 / 9 / 7 | 106 / 196 | 3.58 | 3.37 | 3.22 |
| s3 | hearth | 4.1/.36, 4.0/.35, 4.0/.36, 4.0/.43, 4.0/.63 | 58 | 6 / 36 / 16 | 58 / 237 | 4.93 | 2.29 | 2.45 |

Reading, hearths merge: s1 no (last year 5.2 camps vs 7.2, largest 0.25); s2 yes (2.2 vs
6.1, largest 0.74); s3 yes (4.0 vs 4.1, largest 0.63). Holds at 2 of 3.
Reading, extra deaths (adults under 50, hearth − pays): +10, +21, +27. Holds at 3 of 3.
Adult<50 hunger +13, +20, +27; child hunger +4, +5, +3.
exp031's readings (by its rules): store 3, split 0, free 3, alive 0, walk 3. Store share of
food 0.853 / 0.824 / 0.832; trust in the hearth, median adult-season 0.980 / 0.956 / 0.980.
Fingerprint `food` at the end (living agents' food need plus holdings; the store not
counted), pays → hearth: 3031 → 918, 2468 → 614, 1894 → 218.

**Post hoc (not pre-registered, 2026-11-26; probes/exp033season.py):** hunger deaths by
quarter of the year (Q1 spring … Q4 winter), pays → hearth: s1 [1,4,4,7] → [1,5,8,21]; s2
[0,0,2,2] → [0,1,3,26]; s3 [1,5,0,3] → [0,4,5,38]. Per adult day, free hours / food brought
in (class units), spring, summer, autumn, winter:

| colony | arm | spring | summer | autumn | winter |
|---|---|---|---|---|---|
| s1 | pays | 4.5 / 0.83 | 3.8 / 1.04 | 2.5 / 0.62 | 2.5 / 0.56 |
| s1 | hearth | 7.1 / 0.62 | 7.5 / 0.65 | 5.0 / 0.59 | 2.5 / 0.68 |
| s2 | pays | 4.1 / 0.73 | 3.9 / 0.91 | 2.7 / 0.59 | 2.7 / 0.55 |
| s2 | hearth | 5.4 / 0.51 | 5.6 / 0.54 | 3.4 / 0.53 | 1.5 / 0.59 |
| s3 | pays | 4.6 / 0.68 | 4.2 / 0.85 | 2.9 / 0.61 | 3.1 / 0.50 |
| s3 | hearth | 6.5 / 0.53 | 6.6 / 0.53 | 4.2 / 0.53 | 3.0 / 0.53 |

## exp032 — With the hearth, do camps merge into one, and who are the extra dead (age, child or adult, cause), against gifts whenever they pay alone?
**Pre-registered:** 2026-11-26
**Probe bug (found 2026-11-26):** probes/labor.mjs's hook on `bookGift` dropped its 5th
argument, so with hooks on every evening gift counted 1 toward belonging instead of its days
of use (`exchange.giftDays`). The results below are of that model, not the ODD's. Fixed the
same day; check (scratch, s2, 60 days): hooks on and `--nohook` now give the same
fingerprint (food 459.5321); the old hook gives 426.7085.
**Script:** probes/labor.mjs (as exp031, plus two passive logs: the size of every camp, every
7th day, and every death with its day, age, child or adult, and cause); summary
probes/exp032sum.py.
**Code:** `4597797` plus uncommitted: exp031's code; the logs only read the world.
**Settings:** as exp031. Colonies `exp012/limit_s{1,2,3}_y20`. Arm `pays`: `--set
hearth.on=false`. Arm `hearth`: defaults. Each run's fingerprint must equal exp031's run.
**Seeds / reps / length:** the three colonies × two arms, one run each, 5 years.
**Measures:** camp count and the largest camp's share of everyone in camps, by year; deaths
by cause and by age class (child; adult under 50; 50 and over), by arm.
**Reading (fixed before the data):** per colony, `hearth` against `pays`; holds at 2 of 3.
- *Hearths merge (Chris's condition, ODD §2 Ties):* in the last year, the mean camp count
  under `hearth` is at most half of `pays`', or the largest camp holds at least half of
  everyone in camps on the mean sampled day.
- Also reported, not a reading: deaths by cause and age class, hearth minus pays.

**Results (2026-11-26, raw; of the probe-bug model, see above):** all six runs reproduce
exp031's fingerprints. Deaths are those in the 5-year run.

| colony | arm | camps by year y0…y4 (mean count / largest share) | deaths | child / adult<50 / 50+ | by cause |
|---|---|---|---|---|---|
| s1 | pays | 6.4/.25, 6.1/.25, 5.9/.25, 6.5/.25, 7.0/.26 | 29 | 6 / 16 / 7 | hunger 21, old age 6, injury 2 |
| s1 | hearth | 5.3/.24, 5.3/.23, 5.2/.22, 5.0/.24, 5.0/.30 | 59 | 15 / 35 / 9 | hunger 49, thirst 6, old age 3, injury 1 |
| s2 | pays | 5.0/.32, 3.2/.54, 3.4/.53, 3.2/.53, 3.0/.53 | 16 | 4 / 3 / 9 | hunger 10, old age 6 |
| s2 | hearth | 4.6/.31, 5.0/.29, 5.1/.30, 5.2/.33, 4.0/.50 | 25 | 2 / 12 / 11 | hunger 13, old age 9, thirst 3 |
| s3 | pays | 4.2/.37, 4.0/.36, 4.2/.34, 4.5/.32, 4.2/.30 | 23 | 3 / 12 / 8 | hunger 13, old age 7, injury 3 |
| s3 | hearth | 4.0/.36, 4.0/.34, 3.0/.41, 3.0/.41, 3.0/.42 | 42 | 15 / 19 / 8 | hunger 27, thirst 13, injury 1, old age 1 |

Reading, hearths merge: s1 no (last year 5.0 camps vs 7.0, largest 0.30); s2 yes (4.0 vs
3.0, largest 0.50, at the threshold); s3 no (3.0 vs 4.2, largest 0.42). Holds at 1 of 3.
Deaths, hearth − pays (child / adult<50 / 50+): s1 +9 / +19 / +2; s2 −2 / +9 / +2; s3 +12 /
+7 / 0. Adult<50 hunger +17, +8, +8; child thirst +4, 0, +10.

## exp031 — With a common store at each camp (the hearth: put in by trust, drawn by need), do goods go through the store, and does work split, against gifts whenever they pay alone?
**Pre-registered:** 2026-11-26
**Probe bug (found 2026-11-26):** probes/labor.mjs's hook on `bookGift` dropped its 5th
argument, so with hooks on every evening gift counted 1 toward belonging instead of its days
of use (`exchange.giftDays`). The results below are of that model, not the ODD's. Fixed the
same day; check (scratch, s2, 60 days): hooks on and `--nohook` now give the same
fingerprint (food 459.5321); the old hook gives 426.7085.
**Script:** probes/labor.mjs (as exp030, plus the hearth's flows `hIn`/`hOut` and trust in
the hearth `ht` per adult-season); summary probes/exp031sum.py.
**Code:** `4597797` plus uncommitted: exp030's code plus the hearth (ODD §2 Households,
Decided 2026-11-23/24, as built 2026-11-25; exchange.js hearthDay, planner.js hearthDemand;
switch `hearth.on`, `hearth.half` 4). Check (scratch, s2, 90 days, no hooks): off reproduces
exp030's code (866.4917).
**Settings:** colonies `exp012/limit_s{1,2,3}_y20`. Arm `pays`: `--set hearth.on=false`
(exp030's `pays`, rerun; its fingerprint must equal exp030's). Arm `hearth`: defaults.
**Seeds / reps / length:** the three colonies × two arms, one run each, 5 years.
**Measures:** as exp030, plus the store share of what adults take in, by class (drawn from
the store over drawn, gifts in and barter in, all adult-days), and trust in the hearth
(adult-season means, q10/q50/q90).
**Reading (fixed before the data):** per colony, `hearth` against `pays`; a reading holds if it
holds in at least 2 of 3 colonies.
- *The store carries most:* the store share is ≥ 0.5 in at least two of food, wood and water.
- *Work splits:* campmates − self work-mix distance rises by ≥ +0.05 (as exp029).
- *Free time returns:* free time rises by ≥ 0.25 hours a day (exp030 `pays` cost 0.3–0.9).
- *As many alive:* alive at the end ≥ `pays`.
- *Walking saved:* as exp029, ≥ 0.25 hours a day.
- Also reported, not a reading: cross-class share, specialists, work-mix dissimilarity and
  persistence, belonging, gift and barter flows.

**Results (2026-11-26, raw):** all six runs complete; `pays` reproduces exp030's `pays`
fingerprint at all three colonies.

| colony | arm | alive | dead | free h | walk h | forage h | belonging mean / share full | store share food / wood / water | campmates − self, hearth − pays | trust in the hearth q10/q50/q90 |
|---|---|---|---|---|---|---|---|---|---|---|
| s1 | pays | 163 | 200 | 3.23 | 3.42 | 3.34 | 0.933 / 0.534 | — | | — |
| s1 | hearth | 123 | 230 | 5.01 | 2.44 | 2.42 | 0.940 / 0.681 | 0.821 / 0.602 / 0.183 | +0.032 | 0.956 / 0.981 / 0.992 |
| s2 | pays | 128 | 188 | 2.80 | 3.29 | 2.94 | 0.980 / 0.789 | — | | — |
| s2 | hearth | 113 | 197 | 4.83 | 1.88 | 2.30 | 0.962 / 0.899 | 0.810 / 0.616 / 0.265 | +0.023 | 0.921 / 0.967 / 0.988 |
| s3 | pays | 95 | 202 | 3.56 | 3.24 | 3.12 | 0.891 / 0.515 | — | | — |
| s3 | hearth | 72 | 221 | 5.46 | 2.18 | 2.26 | 0.892 / 0.704 | 0.761 / 0.561 / 0.132 | +0.051 | 0.947 / 0.981 / 0.993 |

Readings, colonies holding (of 3): store carries most 3; work splits 1; free time returns 3
(+1.78, +2.02, +1.90 h); as many alive 0; walking saved 3 (+0.98, +1.41, +1.06 h).
Adult lack per adult-day, pays → hearth (s1, s2, s3): food 7.91→7.22, 12.83→7.31,
6.95→5.91; wood 28.0→24.2, 46.0→28.4, 26.3→24.0; water 3.73→1.37, 5.80→2.09, 4.39→2.15.
Adult-seasons: 1877→1688, 1667→1573, 1341→1186.
Smoke test (not part of exp031): with the hearth on, 2 FAILED (ties form through barter from a
no-tie start: first adult gift day 9, first trade day 12; farming found by tinkering in the
bands year: 0); with the hearth off, 1 FAILED (the farming check).

## exp030 — With a tie giving whenever giving pays it, not only to a shortfall tonight, do gifts carry more of what adults receive, and does work split?
**Pre-registered:** 2026-11-23
**Probe bug (found 2026-11-26):** probes/labor.mjs's hook on `bookGift` dropped its 5th
argument, so with hooks on every evening gift counted 1 toward belonging instead of its days
of use (`exchange.giftDays`). The results below are of that model, not the ODD's. Fixed the
same day; check (scratch, s2, 60 days): hooks on and `--nohook` now give the same
fingerprint (food 459.5321); the old hook gives 426.7085.
**Script:** probes/labor.mjs (as exp029); summary probes/exp030sum.py.
**Code:** `4597797` plus uncommitted: exp029's code plus gifts whenever they pay (ODD §2 Ties,
Decided 2026-11-23; exchange.js giftsAt, planner.js campDemand; switch
`exchange.giftWhenPays`). Check (scratch, s2, 90 days): off reproduces exp029's code
(817.1294); on 866.4917.
**Settings:** colonies `exp012/limit_s{1,2,3}_y20`. Arm `need`: `--set
exchange.giftWhenPays=false` (exp029's `learn`, rerun; its fingerprint must equal exp029's). Arm
`pays`: defaults.
**Seeds / reps / length:** the three colonies × two arms, one run each, 5 years.
**Measures:** as exp029, plus the gift share of what adults take in by exchange, by class
(gifts in over gifts and barter in, all adult-days).
**Reading (fixed before the data):** per colony, `pays` against `need`; a reading holds if it
holds in at least 2 of 3 colonies.
- *Gifts carry more:* the gift share rises by ≥ 0.10 in at least two of food, wood and water
  (exp029 `learn`: food 0.12–0.27, wood 0.45–0.54, water 0.19–0.25).
- *Cross-class trade:* as exp029, ≥ +0.03.
- *Work splits:* as exp029, ≥ +0.05.
- *Exchange carries more:* as exp029, ≥ +0.05.
- *Walking saved:* as exp029, ≥ 0.25 hours a day.
- Also reported, not a reading: specialists, work-mix dissimilarity and persistence, belonging,
  promises kept, alive/dead.

**Results (2026-11-23):** all six runs exit 0. `need` reproduces exp029 `learn`'s fingerprint in
all three colonies. Alive/dead: `need` as exp029 `learn`; `pays` s1 163/200, s2 128/188, s3
95/202.

| colony | arm | gift share food | wood | water | cross-class share | wood specialists | dissimilarity q50 | persistence r | share full | walk h | free h | forage h | campmates − self | food exch. share | wood exch. share | water exch. share |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| s1 | need | 0.122 | 0.467 | 0.189 | 0.040 | 28 | 0.164 | 0.412 | 0.619 | 3.34 | 3.80 | 2.77 | 0.150 | 0.147 | 0.776 | 0.108 |
| s1 | pays | 0.866 | 0.550 | 0.840 | 0.093 | 13 | 0.124 | 0.492 | 0.534 | 3.42 | 3.23 | 3.34 | 0.116 | 0.221 | 0.706 | 0.131 |
| s2 | need | 0.135 | 0.452 | 0.247 | 0.031 | 21 | 0.168 | 0.440 | 0.647 | 2.84 | 3.70 | 2.52 | 0.138 | 0.167 | 0.712 | 0.087 |
| s2 | pays | 0.811 | 0.598 | 0.875 | 0.098 | 10 | 0.132 | 0.488 | 0.789 | 3.29 | 2.80 | 2.94 | 0.110 | 0.286 | 0.667 | 0.124 |
| s3 | need | 0.266 | 0.541 | 0.234 | 0.037 | 12 | 0.164 | 0.515 | 0.520 | 3.20 | 3.87 | 2.66 | 0.121 | 0.149 | 0.629 | 0.097 |
| s3 | pays | 0.883 | 0.696 | 0.880 | 0.159 | 7 | 0.132 | 0.414 | 0.515 | 3.24 | 3.56 | 3.12 | 0.102 | 0.271 | 0.589 | 0.333 |

Flows per adult-day, `pays` (own / gifts in / barter in): s1 food 0.888 / 0.476 / 0.074, wood
0.203 / 0.105 / 0.086, water 0.545 / 0.097 / 0.018; s2 food 0.720 / 0.415 / 0.097, wood 0.229 /
0.139 / 0.094, water 0.567 / 0.105 / 0.015; s3 food 0.723 / 0.544 / 0.072, wood 0.348 / 0.240 /
0.105, water 0.450 / 0.180 / 0.025. `need`: food gifts in 0.020, 0.022, 0.037.

Cross-class kinds (adult-seasons), `pays`: s1 food for water 140, food for wood 8, food for
wood+water 6, water for food 5, other 7; s2 food for water 134, food for wood 7, water for food
8, food for wood+water 5, other 2; s3 food for water 149, food for wood+water 15, food+wood for
water 13, other 25.

Promised / kept to adults (share kept), `pays`: s1 food 29655.4 / 4561.9 (0.154), wood 12543.2 /
2472.4 (0.197), water 45761.5 / 3648.0 (0.080); s2 food 24367.0 / 4119.9 (0.169), wood 13224.5 /
2981.0 (0.225), water 32257.1 / 3021.2 (0.094); s3 food 26525.7 / 4719.8 (0.178), wood 19048.1 /
4387.1 (0.230), water 47904.2 / 4578.1 (0.096).

Readings, `pays` vs `need`: gifts carry more (second largest class rise) +0.651, +0.629, +0.617
→ 3 of 3, holds. Cross-class trade +0.053, +0.067, +0.122 → 3 of 3, holds. Work splits −0.034,
−0.028, −0.019 → 0 of 3, does not hold. Exchange carries more +0.074, +0.118, +0.122 → 3 of 3,
holds. Walking saved −0.08, −0.45, −0.04 h → 0 of 3, does not hold.

## exp029 — With each agent's Barter arm selling up to what it has learned it sells in a day, against selling only into campmates' lack tonight (exp028's sized arm), do more adults send out one class and take in another, does work split, does exchange carry more of adults' food and wood, and do they walk less?
**Pre-registered:** 2026-11-22
**Probe bug (found 2026-11-26):** probes/labor.mjs's hook on `bookGift` dropped its 5th
argument, so with hooks on every evening gift counted 1 toward belonging instead of its days
of use (`exchange.giftDays`). The results below are of that model, not the ODD's. Fixed the
same day; check (scratch, s2, 60 days): hooks on and `--nohook` now give the same
fingerprint (food 459.5321); the old hook gives 426.7085.
**Script:** probes/labor.mjs (as exp028); summary probes/exp029sum.py, adult by adult
probes/tradeclass.py.
**Code:** `4597797` plus uncommitted: exp028's code plus learned sales (ODD §7.6, Decided
2026-11-22; exchange.js trade, exchangeDay, soldAdd; planner.js campDemand, barterArm,
wantsClass; switch `exchange.learnSales`). Check (scratch, s2, 90 days): off reproduces exp028's
code (832.6687); on 817.1294.
**Settings:** colonies `exp012/limit_s{1,2,3}_y20`. Arm `fixed`: `--set
exchange.learnSales=false` (exp028's `sized`, rerun; its fingerprint must equal exp028's). Arm
`learn`: defaults.
**Seeds / reps / length:** the three colonies × two arms, one run each, 5 years.
**Measures:** as exp028, plus (tradeclass.py) the share of adult-seasons (≥ 30 days) that send
out one class and take in another, net of gifts and barter, each ≥ 0.25 days of use a day;
adults whose share of work in one non-forage group is ≥ camp + 0.15 in ≥ 3 seasons; the
work-mix dissimilarity from the camp's; its persistence to the same season a year later.
**Reading (fixed before the data):** per colony, `learn` against `fixed`; a reading holds if it
holds in at least 2 of 3 colonies.
- *Cross-class trade:* the share of adult-seasons sending out one class and taking in another
  rises by ≥ 0.03 (exp028 `sized`: 0.027 in s1, from tradeclass.py).
- *Work splits:* (campmates' distance − own distance from yesterday) rises by ≥ 0.05.
- *Exchange carries more:* the median adult-season exchange share of food or of wood rises by ≥ 0.05.
- *Walking saved:* walking falls by ≥ 0.25 hours a day.
- Also reported, not a reading: specialists, work-mix dissimilarity and persistence, belonging,
  promises kept, alive/dead.

**Results (2026-11-22):** all six runs exit 0. `fixed` reproduces exp028 `sized`'s fingerprint
in all three colonies. Alive/dead: `fixed` as exp028 `sized`; `learn` s1 188/182, s2 126/192, s3
114/188.

| colony | arm | cross-class share | wood specialists | make specialists | dissimilarity q50 | persistence r | share full | walk h | free h | wood h | campmates − self | food exch. share | wood exch. share | water exch. share |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| s1 | fixed | 0.027 | 24 | 7 | 0.160 | 0.494 | 0.628 | 3.31 | 3.75 | 0.39 | 0.141 | 0.146 | 0.806 | 0.086 |
| s1 | learn | 0.040 | 28 | 4 | 0.164 | 0.412 | 0.619 | 3.34 | 3.80 | 0.43 | 0.150 | 0.147 | 0.776 | 0.108 |
| s2 | fixed | 0.011 | 20 | 5 | 0.170 | 0.538 | 0.668 | 2.81 | 3.46 | 0.34 | 0.139 | 0.156 | 0.732 | 0.062 |
| s2 | learn | 0.031 | 21 | 4 | 0.168 | 0.440 | 0.647 | 2.84 | 3.70 | 0.37 | 0.138 | 0.167 | 0.712 | 0.087 |
| s3 | fixed | 0.028 | 18 | 6 | 0.169 | 0.454 | 0.583 | 3.10 | 3.91 | 0.39 | 0.141 | 0.154 | 0.699 | 0.100 |
| s3 | learn | 0.037 | 12 | 4 | 0.164 | 0.515 | 0.520 | 3.20 | 3.87 | 0.38 | 0.121 | 0.149 | 0.629 | 0.097 |

Cross-class kinds (adult-seasons), `learn`: s1 food for water 54, food for wood 9, water for food
6, wood for food 2, other 5; s2 food for water 31, food for wood 8, wood for food 3, water for
food 2, other 4; s3 food for water 21, food for wood 14, wood for food 4, food+wood for water 4,
other 9. `fixed`: s1 food for water 32 of 52; s2 12 of 18; s3 18 of 39.

Promised / kept to adults (share kept), `learn`: s1 food 2143.6 / 368.8 (0.172), wood 12096.4 /
3070.6 (0.254), water 1237.7 / 243.6 (0.197); s2 food 2552.4 / 492.5 (0.193), wood 11020.5 /
3264.1 (0.296), water 1066.7 / 232.8 (0.218); s3 food 3819.9 / 763.0 (0.200), wood 17408.9 /
5614.9 (0.323), water 1028.3 / 195.9 (0.191).

Hours, `learn` (forage / hunt / water / farm / make / other / care): s1 2.77 / 0.26 / 0.11 /
0.10 / 0.31 / 0.14 / 0.73; s2 2.52 / 0.27 / 0.12 / 0.08 / 0.29 / 0.21 / 0.57; s3 2.66 / 0.24 /
0.11 / 0.03 / 0.30 / 0.23 / 0.52.

Readings, `learn` vs `fixed`: cross-class trade +0.013, +0.020, +0.009 → 0 of 3, does not hold.
Work splits +0.009, −0.001, −0.020 → 0 of 3, does not hold. Exchange carries more +0.001,
+0.011, −0.005 → 0 of 3, does not hold. Walking saved −0.04, −0.04, −0.10 h → 0 of 3, does not
hold.

## exp028 — With each barter also counted toward belonging by its days of use, against barter counted flat (exp027's days arm), does belonging fall below full more often, does exchange carry more of adults' food and wood, does work split, and do they walk less?
**Pre-registered:** 2026-11-21
**Probe bug (found 2026-11-26):** probes/labor.mjs's hook on `bookGift` dropped its 5th
argument, so with hooks on every evening gift counted 1 toward belonging instead of its days
of use (`exchange.giftDays`). The results below are of that model, not the ODD's. Fixed the
same day; check (scratch, s2, 60 days): hooks on and `--nohook` now give the same
fingerprint (food 459.5321); the old hook gives 426.7085.
**Script:** probes/labor.mjs (as exp027); summary probes/exp028sum.py.
**Code:** `4597797` plus uncommitted: exp027's code plus barter days (ODD §2 Ties, Decided
2026-11-21; exchange.js trade, agent.js traded, goodDays; switch `exchange.barterDays`). Check
(scratch, s2, 90 days): off reproduces exp027's code (889.8956); on 832.6687. A scratch count
(s2, 120 days): 4,674 of 4,677 barters had food, wood or water on a side.
**Settings:** colonies `exp012/limit_s{1,2,3}_y20`. Arm `flat`: `--set exchange.barterDays=false`
(exp027's `days`, rerun; its fingerprint must equal exp027's). Arm `sized`: defaults.
**Seeds / reps / length:** the three colonies × two arms, one run each, 5 years.
**Measures:** as exp027.
**Reading (fixed before the data):** per colony, `sized` against `flat`; a reading holds if it
holds in at least 2 of 3 colonies.
- *Belonging responds:* the share of adult-days at full belonging falls by ≥ 0.1.
- *Work splits:* (campmates' distance − own distance from yesterday) rises by ≥ 0.05.
- *Exchange carries more:* the median adult-season exchange share of food or of wood rises by ≥ 0.05.
- *Walking saved:* walking falls by ≥ 0.25 hours a day.
- Also reported, not a reading: promises kept, gifts and barter in per adult-day by class, alive/dead.

**Results (2026-11-21):** all six runs exit 0. `flat` reproduces exp027 `days`'s fingerprint in
all three colonies. Alive/dead: `flat` as exp027 `days`; `sized` s1 182/188, s2 128/187, s3
112/193.

| colony | arm | belonging mean | share full | walk h | free h | wood h | campmates − self | food gIn | food bIn | wood own | wood gIn | wood bIn | water bIn | food exch. share | wood exch. share | water exch. share |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| s1 | sized | 0.943 | 0.628 | 3.31 | 3.75 | 0.39 | 0.141 | 0.023 | 0.132 | 0.195 | 0.113 | 0.125 | 0.040 | 0.146 | 0.806 | 0.086 |
| s2 | sized | 0.974 | 0.668 | 2.81 | 3.46 | 0.34 | 0.139 | 0.026 | 0.121 | 0.200 | 0.106 | 0.115 | 0.029 | 0.156 | 0.732 | 0.062 |
| s3 | sized | 0.887 | 0.583 | 3.10 | 3.91 | 0.39 | 0.141 | 0.030 | 0.117 | 0.302 | 0.169 | 0.155 | 0.036 | 0.154 | 0.699 | 0.100 |

`flat` rows as exp027 `days`. Promised / kept to adults (share kept), `sized`: s1 food 2743.8 /
499.6 (0.182), wood 15527.4 / 3974.0 (0.256), water 1260.7 / 256.3 (0.203); s2 food 3419.9 /
690.1 (0.202), wood 12294.5 / 3707.4 (0.302), water 933.4 / 193.5 (0.207); s3 food 3142.1 /
574.0 (0.183), wood 17979.4 / 5773.3 (0.321), water 933.7 / 176.3 (0.189).

Hours, `sized` (forage / hunt / water / farm / make / other / care): s1 2.79 / 0.31 / 0.12 /
0.09 / 0.31 / 0.16 / 0.73; s2 2.57 / 0.18 / 0.13 / 0.07 / 0.25 / 0.26 / 0.53; s3 2.66 / 0.24 /
0.10 / 0.03 / 0.32 / 0.21 / 0.57.

Readings, `sized` vs `flat`: belonging responds (share full falls ≥ 0.1) +0.040, +0.072, −0.016
→ 0 of 3, does not hold. Work splits −0.002, −0.002, +0.012 → 0 of 3, does not hold. Exchange
carries more +0.009, −0.015, +0.022 → 0 of 3, does not hold. Walking saved −0.04, −0.07, −0.01 h
→ 0 of 3, does not hold.

## exp027 — With each gift counted toward belonging by its days of the receiver's use, against one per gift (exp026's all arm), does belonging fall below full more often, does exchange carry more of adults' food and wood, does work split, and do they walk less?
**Pre-registered:** 2026-11-20
**Probe bug (found 2026-11-26):** probes/labor.mjs's hook on `bookGift` dropped its 5th
argument, so with hooks on every evening gift counted 1 toward belonging instead of its days
of use (`exchange.giftDays`). The results below are of that model, not the ODD's. Fixed the
same day; check (scratch, s2, 60 days): hooks on and `--nohook` now give the same
fingerprint (food 459.5321); the old hook gives 426.7085.
**Script:** probes/labor.mjs (as exp026); summary probes/exp027sum.py.
**Code:** `4597797` plus uncommitted: exp026's code plus gift days (ODD §2 Ties, Decided
2026-11-20; agent.js giftDays, life.js bookGift, exchange.js giftsAt, planner.js giveArm; switch
`exchange.giftDays`). Check (scratch, s2, 90 days): off reproduces exp026's code (878.8766); on
889.8956.
**Settings:** colonies `exp012/limit_s{1,2,3}_y20`. Arm `count`: `--set exchange.giftDays=false`
(exp026's `all`, rerun; its fingerprint must equal exp026's). Arm `days`: defaults.
**Seeds / reps / length:** the three colonies × two arms, one run each, 5 years.
**Measures:** as exp026.
**Reading (fixed before the data):** per colony, `days` against `count`; a reading holds if it
holds in at least 2 of 3 colonies.
- *Belonging responds:* the share of adult-days at full belonging falls by ≥ 0.1.
- *Work splits:* (campmates' distance − own distance from yesterday) rises by ≥ 0.05.
- *Exchange carries more:* the median adult-season exchange share of food or of wood rises by ≥ 0.05.
- *Walking saved:* walking falls by ≥ 0.25 hours a day.
- Also reported, not a reading: promises kept, gifts and barter in per adult-day by class, alive/dead.

**Results (2026-11-21):** all six runs exit 0. `count` reproduces exp026 `all`'s fingerprint in
all three colonies. Alive/dead: `count` as exp026 `all`; `days` s1 171/196, s2 141/177, s3
122/184.

| colony | arm | belonging mean | share full | walk h | free h | wood h | campmates − self | food gIn | food bIn | wood own | wood gIn | wood bIn | water bIn | food exch. share | wood exch. share | water exch. share |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| s1 | days | 0.946 | 0.668 | 3.27 | 3.76 | 0.39 | 0.143 | 0.023 | 0.139 | 0.197 | 0.107 | 0.129 | 0.043 | 0.149 | 0.797 | 0.092 |
| s2 | days | 0.974 | 0.741 | 2.74 | 3.61 | 0.36 | 0.142 | 0.027 | 0.136 | 0.213 | 0.102 | 0.124 | 0.027 | 0.171 | 0.757 | 0.054 |
| s3 | days | 0.897 | 0.568 | 3.09 | 3.99 | 0.38 | 0.129 | 0.030 | 0.105 | 0.300 | 0.166 | 0.150 | 0.034 | 0.141 | 0.677 | 0.079 |

`count` rows as exp026 `all`. Promised / kept to adults (share kept), `days`: s1 food 2600.7 /
477.3 (0.184), wood 14776.6 / 3793.2 (0.257), water 1105.8 / 205.1 (0.185); s2 food 3359.5 /
649.3 (0.193), wood 12205.3 / 3617.7 (0.296), water 928.3 / 198.1 (0.213); s3 food 3233.4 /
647.5 (0.200), wood 18462.1 / 6069.6 (0.329), water 836.1 / 158.1 (0.189).

Hours, `days` (forage / hunt / water / farm / make / other / care): s1 2.81 / 0.29 / 0.11 / 0.10 /
0.31 / 0.19 / 0.72; s2 2.47 / 0.28 / 0.13 / 0.06 / 0.25 / 0.21 / 0.55; s3 2.66 / 0.27 / 0.11 /
0.06 / 0.31 / 0.19 / 0.54.

Readings, `days` vs `count`: belonging responds (share full falls ≥ 0.1) −0.006, −0.017, −0.029
(share full rose) → 0 of 3, does not hold. Work splits −0.005, +0.006, +0.002 → 0 of 3, does
not hold. Exchange carries more +0.016, +0.014, +0.005 → 0 of 3, does not hold. Walking saved
+0.02, +0.17, +0.21 h → 0 of 3, does not hold.

## exp026 — With promises counted by trust, gifts and sales planned on expected holdings, and gifts sized by what pays (capped at the shortfall), against exp025's new-belonging arm, are more promises kept, does exchange carry more of adults' food and wood, does work split, and do they walk less?
**Pre-registered:** 2026-11-20
**Script:** probes/labor.mjs (as exp025); summary probes/exp026sum.py.
**Code:** `4597797` plus uncommitted: exp025's code plus plain holdings for the Give and Barter
arms (ODD §7.6, Decided 2026-11-20; planner.js routeCost `extra`, holdingsCost; switch
`exchange.plainForOthers`) and sized gifts (ODD §2 Ties, Decided 2026-11-20; exchange.js giftsAt,
planner.js giveArm; switch `exchange.giftSize`). Checks (scratch, s2, 90 days): each switch off
reproduces the fingerprint before it (765.4598; 825.3556). With all on (whykept): wood promised
706 → 307, kept 10% → 19%; food kept 16% → 21%; declined wood promises that would have paid at
the promised amount 56% → 25%, food 27% → 22%.
**Settings:** colonies `exp012/limit_s{1,2,3}_y20`. Arm `base`: `--set
exchange.trustPromises=false,exchange.plainForOthers=false,exchange.giftSize=false` (exp025's
`bel`, rerun; its fingerprint must equal exp025's). Arm `all`: defaults (all three on).
**Seeds / reps / length:** the three colonies × two arms, one run each, 5 years.
**Measures:** as exp025, plus promises: what campmates promised adults and how much was kept,
by class.
**Reading (fixed before the data):** per colony, `all` against `base`; a reading holds if it
holds in at least 2 of 3 colonies.
- *Promises kept:* the share kept of promised wood or of promised food rises by ≥ 0.05.
- *Work splits:* (campmates' distance − own distance from yesterday) rises by ≥ 0.05.
- *Exchange carries more:* the median adult-season exchange share of food or of wood rises by ≥ 0.05.
- *Walking saved:* walking falls by ≥ 0.25 hours a day.
- Also reported, not a reading: belonging, gifts and barter in per adult-day by class, alive/dead.

**Results (2026-11-20):** all six runs exit 0. `base` reproduces exp025 `bel`'s fingerprint in all
three colonies. Alive/dead: `base` s1 194/180, s2 136/181, s3 105/194; `all` s1 186/182, s2
141/180, s3 112/189.

| colony | arm | belonging mean | share full | walk h | free h | wood h | campmates − self | food gIn | food bIn | wood own | wood gIn | wood bIn | water bIn | food exch. share | wood exch. share | water exch. share |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| s1 | base | 0.909 | 0.408 | 3.42 | 3.65 | 0.49 | 0.141 | 0.022 | 0.132 | 0.180 | 0.112 | 0.108 | 0.042 | 0.148 | 0.787 | 0.076 |
| s1 | all | 0.954 | 0.663 | 3.29 | 3.66 | 0.40 | 0.148 | 0.025 | 0.136 | 0.186 | 0.105 | 0.119 | 0.043 | 0.152 | 0.781 | 0.088 |
| s2 | base | 0.939 | 0.421 | 2.90 | 3.52 | 0.41 | 0.139 | 0.024 | 0.141 | 0.199 | 0.115 | 0.111 | 0.031 | 0.171 | 0.757 | 0.059 |
| s2 | all | 0.975 | 0.724 | 2.91 | 3.44 | 0.35 | 0.136 | 0.024 | 0.151 | 0.224 | 0.107 | 0.129 | 0.030 | 0.182 | 0.744 | 0.057 |
| s3 | base | 0.861 | 0.321 | 3.39 | 3.92 | 0.45 | 0.126 | 0.029 | 0.120 | 0.346 | 0.189 | 0.151 | 0.038 | 0.164 | 0.650 | 0.087 |
| s3 | all | 0.906 | 0.539 | 3.30 | 3.88 | 0.36 | 0.127 | 0.029 | 0.112 | 0.303 | 0.168 | 0.156 | 0.033 | 0.149 | 0.672 | 0.076 |

Promised / kept to adults (share kept), by class:

| colony | arm | food | wood | water |
|---|---|---|---|---|
| s1 | base | 2859.8 / 388.0 (0.136) | 24516.1 / 3208.8 (0.131) | 1163.6 / 212.0 (0.182) |
| s1 | all | 2855.2 / 541.7 (0.190) | 14949.5 / 4146.2 (0.277) | 1176.4 / 238.8 (0.203) |
| s2 | base | 3271.1 / 507.3 (0.155) | 18874.4 / 2944.3 (0.156) | 993.0 / 193.8 (0.195) |
| s2 | all | 3007.6 / 561.0 (0.187) | 12881.4 / 3684.1 (0.286) | 958.7 / 200.8 (0.209) |
| s3 | base | 3384.8 / 500.0 (0.148) | 25629.6 / 5560.5 (0.217) | 872.8 / 148.6 (0.170) |
| s3 | all | 3260.9 / 639.4 (0.196) | 18466.6 / 5868.4 (0.318) | 800.4 / 159.8 (0.200) |

Hours, `all` (forage / hunt / water / farm / make / other / care): s1 2.84 / 0.26 / 0.12 / 0.09 /
0.29 / 0.16 / 0.72; s2 2.50 / 0.21 / 0.13 / 0.08 / 0.26 / 0.24 / 0.57; s3 2.70 / 0.24 / 0.11 /
0.03 / 0.31 / 0.20 / 0.51. `base` as exp025 `bel`.

Readings, `all` vs `base`: promises kept (larger of food/wood) +0.146, +0.130, +0.101 → 3 of 3,
holds. Work splits +0.008, −0.003, +0.001 → 0 of 3, does not hold. Exchange carries more (larger
of food/wood) +0.004, +0.011, +0.022 → 0 of 3, does not hold. Walking saved +0.13, −0.01, +0.09 h
→ 0 of 3, does not hold.

## exp025 — With belonging counting recent dealings, capped per tie (cap 2, full at 30), against the old slow uncapped tally, does belonging fall below full, does exchange carry more of adults' food and wood, does work split, and do they walk less?
**Pre-registered:** 2026-11-19
**Script:** probes/labor.mjs (as exp024, plus each adult's belonging at the end of each day, `bel`
= [sum, days at full]); summary probes/exp025sum.py.
**Code:** `4597797` plus uncommitted: exp024's code; trust in promises (ODD §7.6, Decided
2026-11-18; switch `exchange.trustPromises`, off in both arms here, not yet tested); recent,
capped belonging (ODD §2 Needs, Decided 2026-11-19; agent.js `bondOf`, `belongSet`, tie
fields `rk`/`rg`; life.js; planner.js giveArm; switch `exchange.recentBelonging`,
`tieBelongingCap` 2, `belongingSetRecent` 30). Checks (scratch, s2): with both switches off,
the 40-day fingerprint equals exp024's code (food 534.6842), with and without the probe's hooks.
Scratch year, s2, new rule against old: belonging median 0.93–0.98 against 1.00, 28–54% of adults
full against 100%; gifts given 3.7 → 4.4 and barters 6.6 → 7.9 per adult-week; alive/dead
127/174 in both.
**Settings:** colonies `exp012/limit_s{1,2,3}_y20`. Arm `old`: `--set
exchange.trustPromises=false,exchange.recentBelonging=false` (exp024's `new`, rerun for the
belonging measure; its fingerprint must equal exp024's). Arm `bel`: `--set
exchange.trustPromises=false`.
**Seeds / reps / length:** the three colonies × two arms, one run each, 5 years.
**Measures:** as exp023, plus belonging: the mean over adult-days and the share of adult-days at
full.
**Reading (fixed before the data):** per colony, `bel` against `old`; a reading holds if it holds
in at least 2 of 3 colonies.
- *Belonging responds (a check on the rule, not a result):* the share of adult-days at full falls
  below 0.9.
- *Work splits:* (campmates' distance − own distance from yesterday) rises by ≥ 0.05.
- *Exchange carries more:* the median adult-season exchange share of food or of wood rises by ≥ 0.05.
- *Walking saved:* walking falls by ≥ 0.25 hours a day.
- Also reported, not a reading: gifts and barter in per adult-day by class, alive/dead.

**Results (2026-11-19):** all six runs exit 0. `old` reproduces exp024 `new`'s fingerprint in all
three colonies. Alive/dead: `old` s1 176/198, s2 137/184, s3 116/189; `bel` s1 194/180, s2
136/181, s3 105/194.

| colony | arm | belonging mean | share full | walk h | free h | wood h | campmates − self | food gIn | food bIn | wood own | wood gIn | wood bIn | water bIn | food exch. share | wood exch. share | water exch. share |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| s1 | old | 0.995 | 0.995 | 3.33 | 3.69 | 0.48 | 0.154 | 0.021 | 0.138 | 0.225 | 0.086 | 0.127 | 0.044 | 0.153 | 0.701 | 0.100 |
| s1 | bel | 0.909 | 0.408 | 3.42 | 3.65 | 0.49 | 0.141 | 0.022 | 0.132 | 0.180 | 0.112 | 0.108 | 0.042 | 0.148 | 0.787 | 0.076 |
| s2 | old | 0.994 | 0.994 | 2.73 | 3.66 | 0.43 | 0.147 | 0.019 | 0.153 | 0.212 | 0.075 | 0.112 | 0.044 | 0.178 | 0.713 | 0.091 |
| s2 | bel | 0.939 | 0.421 | 2.90 | 3.52 | 0.41 | 0.139 | 0.024 | 0.141 | 0.199 | 0.115 | 0.111 | 0.031 | 0.171 | 0.757 | 0.059 |
| s3 | old | 0.996 | 0.996 | 3.05 | 3.96 | 0.40 | 0.131 | 0.027 | 0.115 | 0.318 | 0.124 | 0.142 | 0.043 | 0.147 | 0.617 | 0.098 |
| s3 | bel | 0.861 | 0.321 | 3.39 | 3.92 | 0.45 | 0.126 | 0.029 | 0.120 | 0.346 | 0.189 | 0.151 | 0.038 | 0.164 | 0.650 | 0.087 |

Hours, `bel` (forage / hunt / water / farm / make / other / care): s1 2.70 / 0.29 / 0.13 / 0.10 /
0.25 / 0.18 / 0.74; s2 2.44 / 0.27 / 0.13 / 0.07 / 0.23 / 0.24 / 0.55; s3 2.67 / 0.18 / 0.11 /
0.05 / 0.28 / 0.20 / 0.51. `old` as exp024 `new`.

Readings, `bel` vs `old`: belonging responds (share full < 0.9) 0.408, 0.421, 0.321 → 3 of 3,
holds. Work splits −0.013, −0.008, −0.005 → 0 of 3, does not hold. Exchange carries more (larger
of food/wood) +0.086, +0.044, +0.033 → 1 of 3, does not hold. Walking saved −0.090, −0.164,
−0.341 h → 0 of 3, does not hold.

## exp024 — With campmates' want also shaping which stops make the shortlist (shortlistForOthers), does work split, does exchange carry more of adults' food and wood, and do they walk less, against planning for others off and on without it (exp023)?
**Pre-registered:** 2026-11-18
**Script:** probes/labor.mjs (as exp023); summary probes/exp023sum.py over exp023's off arm and
this experiment's runs.
**Code:** `4597797` plus uncommitted: exp023's code plus the shortlist change (ODD §7.6, Decided
2026-11-18; planner.js planBest ranks a stop whose good campmates want by its one-stop day with
the Give and Barter arms; `actClass`, `actWanted`; switch `exchange.shortlistForOthers`). Checks
(scratch, s2): with the switch off, the 40-day fingerprint equals the code exp023 ran (food
513.152); on, about 25% slower. 90 days, s2, switch on against off: wood hours 0.13 → 0.26 h/day,
wood gifts 0.030 → 0.078 per adult-day, food flows about the same, walking +0.16 h.
**Settings:** colonies `exp012/limit_s{1,2,3}_y20`; one arm, `new`: defaults (planForOthers and
shortlistForOthers on). Compared against exp023's arms `off` (planning for others off) and `on`
(planning for others without the shortlist change), which this code reproduces.
**Seeds / reps / length:** the three colonies, one run each, 5 years.
**Measures:** as exp023.
**Reading (fixed before the data):** per colony, `new` against exp023 `off`; a reading holds if it
holds in at least 2 of 3 colonies. The same three as exp023:
- *Work splits:* (campmates' distance − own distance from yesterday) rises by ≥ 0.05.
- *Exchange carries more:* the median adult-season exchange share of food or of wood rises by ≥ 0.05.
- *Walking saved:* walking falls by ≥ 0.25 hours a day.
- Also reported, not a reading: the same three against exp023 `on`, and gifts and barter per
  adult-day by class.

**Results (2026-11-18):** all three runs exit 0; stderr empty (deleted). `new` alive/dead: s1
176/198, s2 137/184, s3 116/189 (exp023 off: 177/197, 133/190, 108/191).

| colony | arm | walk h | free h | wood h | campmates − self | wood own | wood gIn | wood bIn | food exch. share | wood exch. share | water exch. share |
|---|---|---|---|---|---|---|---|---|---|---|---|
| s1 | off | 3.22 | 3.98 | 0.34 | 0.158 | 0.187 | 0.049 | 0.107 | 0.155 | 0.777 | 0.074 |
| s1 | on  | 2.97 | 4.11 | 0.39 | 0.157 | 0.173 | 0.053 | 0.106 | 0.149 | 0.807 | 0.077 |
| s1 | new | 3.33 | 3.69 | 0.48 | 0.154 | 0.225 | 0.086 | 0.127 | 0.153 | 0.701 | 0.100 |
| s2 | off | 2.74 | 3.64 | 0.24 | 0.156 | 0.171 | 0.041 | 0.093 | 0.167 | 0.837 | 0.042 |
| s2 | on  | 2.62 | 3.73 | 0.33 | 0.151 | 0.193 | 0.057 | 0.112 | 0.174 | 0.743 | 0.069 |
| s2 | new | 2.73 | 3.66 | 0.43 | 0.147 | 0.212 | 0.075 | 0.112 | 0.178 | 0.713 | 0.091 |
| s3 | off | 3.06 | 4.07 | 0.30 | 0.135 | 0.296 | 0.077 | 0.119 | 0.150 | 0.583 | 0.038 |
| s3 | on  | 2.96 | 4.31 | 0.34 | 0.129 | 0.278 | 0.094 | 0.142 | 0.148 | 0.674 | 0.055 |
| s3 | new | 3.05 | 3.96 | 0.40 | 0.131 | 0.318 | 0.124 | 0.142 | 0.147 | 0.617 | 0.098 |

Food flows per adult-day, `new`: own 0.708 / 0.615 / 0.588, gIn 0.021 / 0.019 / 0.027, bIn
0.138 / 0.153 / 0.115 (s1 / s2 / s3). `new`, share of adult-days kept / given / bartered: s1
0.381 / 0.368 / 0.235, s2 0.408 / 0.312 / 0.265, s3 0.393 / 0.333 / 0.260. Pledged gifts
(food, wood): s1 0.230, 0.128; s2 0.160, 0.109; s3 0.155, 0.151. Pledged sales (food, wood):
s1 0.008, 0.160; s2 0.013, 0.173; s3 0.009, 0.184.

Readings, `new` vs exp023 `off`: work splits −0.005, −0.009, −0.004 → 0 of 3, does not hold.
Exchange carries more (larger of food/wood): −0.003, +0.011, +0.034 → 0 of 3, does not hold.
Walking saved: −0.114, +0.012, +0.016 h → 0 of 3, does not hold. Reported, `new` vs exp023 `on`:
work splits −0.003, −0.004, +0.002; exchange share +0.004, +0.004, −0.001; walking saved −0.359,
−0.117, −0.088 h.

## exp023 — With the plan valuing gathering extra for gifts and barter tonight (planForOthers on vs off), does work split among campmates, does exchange carry more of adults' food and wood, and do they walk less?
**Pre-registered:** 2026-11-18
**Script:** probes/labor.mjs (as exp022, plus `--set`/`--arm`, and on the on arm which use of the
chosen route's end holdings scores best, the lack planned against, and what was pledged);
summary probes/exp023sum.py.
**Code:** `4597797` plus uncommitted: planning for others (ODD §7.6, Decided 2026-11-18; planner.js
campDemand, giveArm, barterArm, pledge; switch `exchange.planForOthers`). Checks (scratch, s2):
switch off reproduces the pre-change fingerprint at 40 days exactly; on, the probe's hooks leave
the fingerprint unchanged and an extra random draw changes it; on runs about 20% slower. A first
build without pledges had every campmate plan for the same lack: 90 days showed foraging up 0.6
h/day with gifts given unchanged; pledges ("less what earlier planners said they will give or
sell") brought that to +0.13 h.
**Settings:** colonies `exp012/limit_s{1,2,3}_y20`; arm `off`: `--set exchange.planForOthers=false`;
arm `on`: defaults.
**Seeds / reps / length:** the three colonies × two arms, one run each, 5 years.
**Measures:** as exp022, per arm; on the on arm also the share of adult-days whose chosen route
scores best kept, given or bartered, and per adult-day the gift lack and trade lack it planned
against and the gifts and sales it pledged.
**Reading (fixed before the data):** per colony, on against off; a reading holds if it holds in at
least 2 of 3 colonies.
- *Work splits:* (campmates' distance − own distance from yesterday) rises by ≥ 0.05.
- *Exchange carries more:* the median adult-season exchange share of food or of wood rises by ≥ 0.05.
- *Walking saved:* walking falls by ≥ 0.25 hours a day.
- Check: the off arm's fingerprints equal exp022's (s1 177/197, s2 133/190, s3 108/191).

**Results (2026-11-18):** all six runs exit 0; stderr held only cpuslot lines (deleted). Check
holds: off fingerprints alive/dead s1 177/197, s2 133/190, s3 108/191, equal to exp022. On arm
alive/dead: s1 195/184, s2 136/184, s3 118/187. One run per arm, so on−off includes run-to-run
divergence.

| colony | arm | walk h | free h | forage h | campmates − self | same main group | food exch. share | wood exch. share |
|---|---|---|---|---|---|---|---|---|
| s1 | off | 3.22 | 3.98 | 2.69 | 0.158 | 0.607 | 0.155 | 0.777 |
| s1 | on  | 2.97 | 4.11 | 2.66 | 0.157 | 0.580 | 0.149 | 0.807 |
| s2 | off | 2.74 | 3.64 | 2.46 | 0.156 | 0.584 | 0.167 | 0.837 |
| s2 | on  | 2.62 | 3.73 | 2.41 | 0.151 | 0.569 | 0.174 | 0.743 |
| s3 | off | 3.06 | 4.07 | 2.71 | 0.135 | 0.605 | 0.150 | 0.583 |
| s3 | on  | 2.96 | 4.31 | 2.54 | 0.129 | 0.554 | 0.148 | 0.674 |

Food gifts out per adult-day, off → on: s1 0.173 → 0.166, s2 0.134 → 0.137, s3 0.136 → 0.131.
Wood gifts in: s1 0.049 → 0.053, s2 0.041 → 0.057, s3 0.077 → 0.094.

On arm, share of adult-days whose route scores best kept / given / bartered (rest out or none):
s1 0.468 / 0.327 / 0.192, s2 0.464 / 0.291 / 0.233, s3 0.462 / 0.309 / 0.211. Per adult-day,
lack planned against (food, wood, water): s1 1.135, 21.711, 0.030; s2 1.274, 26.346, 0.046;
s3 0.916, 26.523, 0.034. Pledged gifts: s1 0.215, 0.073, 0.005; s2 0.160, 0.069, 0.006;
s3 0.156, 0.111, 0.005. Pledged sales: s1 0.007, 0.101, 0.002; s2 0.014, 0.130, 0.004;
s3 0.011, 0.115, 0.002.

Readings: work splits: change −0.001, −0.005, −0.006 → 0 of 3, does not hold. Exchange carries
more (larger of food/wood change): +0.030, +0.007 (food; wood −0.094), +0.091 → 1 of 3, does not
hold. Walking saved: 0.245, 0.129, 0.103 h → 0 of 3, does not hold.

## exp022 — Who works at what, day by day and from one day to the next, and do adults get their food, wood and water by their own work or through gifts and barter?
**Pre-registered:** 2026-11-18
**Script:** probes/labor.mjs (new); summary probes/exp022sum.py. Checks (scratch, 40 days on s2):
the end-of-run fingerprint is identical with the probe and with `--nohook`, and one extra random
draw (`--perturb`) changes it; production never falls below the model's own `got` tally (0 of
3142 adult-days) and equals it on 82% (the rest: tools, reaped grain, children's help).
**Code:** `4597797` plus uncommitted probes; no model change.
**Settings:** defaults as saved in the colonies. Colonies `exp012/limit_s{1,2,3}_y20`.
**Seeds / reps / length:** the three colonies, one run each, 5 years.
**Measures:** every adult every day: hours at each activity of its plan, walking, the morning's
walk moving camp, care, and waking hours left; grouped as forage, hunt (and snares), wood, water,
farm, make (craft, build, tinker, process), other (scout, quarry, dig, fibre, fetch), care.
Goods it took itself (gathering with its children's help, drinking, snares, meat at a kill,
reaped grain), goods picked up lying away from camp, and gifts and barter in and out; food in
food-levels, wood and water in units. Day to day: its work mix (groups, walking left out)
against its own the day before, against each campmate's that day, and against its mate's (a
living child in common) that day, by d = ½ Σ|p − q|; its main group each day. Kept per adult
and season, plus the main-group string per adult and the group hours of every adult on 28 days
of each season of the second year.
**Reading (fixed before the data):** per colony.
- *Mostly their own work:* median adult-season (10+ days) own share of food inflow ≥ 0.75.
  *Mostly through exchange:* median share from gifts and barter ≥ 0.5. Between: mixed.
- *People differ from each other more than from themselves:* campmates' distance the same day
  ≥ own distance from yesterday + 0.1.
- *Mates split the work:* mates' distance ≥ campmates' distance + 0.1.
- *The same main work day after day:* share of days whose main group is yesterday's ≥ chance
  (Σ of squared shares of main groups) + 0.1.
- *Division of labor by sex:* a group of at least 0.5 hours a day in which one sex puts in at
  least twice the other's hours.

**Results (2026-11-18):** all three ran to day 9000, exit 0, no stderr. `results/exp022_labor/`.
Fingerprints (alive/dead): s1 177/197, s2 133/190, s3 108/191. Production below `got`: 0 of
167379 / 142213 / 121395 adult-days; equal on 81% / 82% / 86%.

Hours a day, adult-days (forage hunt wood water farm make other care | walk moveCamp free | work incl. walk):
| run | sex | forage | hunt | wood | water | farm | make | other | care | walk | moveCamp | free | work |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| s1 | F | 2.80 | 0.22 | 0.23 | 0.13 | 0.12 | 0.24 | 0.17 | 1.53 | 2.92 | 0.36 | 3.51 | 8.36 |
| s1 | M | 2.60 | 0.22 | 0.44 | 0.10 | 0.14 | 0.40 | 0.19 | 0.06 | 3.49 | 0.32 | 4.42 | 7.65 |
| s2 | F | 2.63 | 0.22 | 0.18 | 0.14 | 0.07 | 0.20 | 0.25 | 1.29 | 2.66 | 0.46 | 3.30 | 7.63 |
| s2 | M | 2.34 | 0.25 | 0.28 | 0.13 | 0.07 | 0.30 | 0.28 | 0.11 | 2.81 | 0.44 | 3.90 | 6.58 |
| s3 | F | 2.80 | 0.19 | 0.19 | 0.13 | 0.03 | 0.19 | 0.17 | 1.49 | 2.57 | 0.44 | 3.46 | 7.77 |
| s3 | M | 2.67 | 0.19 | 0.35 | 0.13 | 0.03 | 0.34 | 0.25 | 0.05 | 3.29 | 0.46 | 4.36 | 7.30 |

| measure | s1 | s2 | s3 |
|---|---|---|---|
| adult-seasons (10+ work days) | 1872 | 1589 | 1357 |
| top group's share of hours, med (p10, p90) | 0.60 (0.42, 0.81) | 0.61 (0.42, 0.81) | 0.66 (0.46, 0.84) |
| distance from colony's mix, med (p90) | 0.25 (0.38) | 0.24 (0.36) | 0.22 (0.36) |
| distance: own yesterday | 0.389 | 0.405 | 0.402 |
| distance: campmates same day | 0.547 | 0.561 | 0.537 |
| distance: mates same day | 0.637 | 0.598 | 0.646 |
| main group shares | forage .62, care .09, wood .09, make .07, other .04, hunt .03, water .03, farm .03 | forage .64, care .07, other .06, wood .06, make .06, water .05, hunt .04, farm .02 | forage .65, wood .07, care .06, make .06, other .06, water .05, hunt .03, farm .01 |
| main group same as yesterday (chance) | 0.607 (0.411) | 0.584 (0.428) | 0.605 (0.448) |

Inflow and outflow per adult-day (own, found, gifts in, barter in | gifts out, barter out; own share, exchange share of inflow):
| run | good | own | found | gIn | bIn | gOut | bOut | own sh | exch sh |
|---|---|---|---|---|---|---|---|---|---|
| s1 | food | 0.706 | 0.181 | 0.018 | 0.159 | 0.173 | 0.159 | 0.664 | 0.166 |
| s1 | wood | 0.187 | 0.009 | 0.049 | 0.107 | 0.049 | 0.107 | 0.530 | 0.443 |
| s1 | water | 0.460 | 0.000 | 0.006 | 0.046 | 0.006 | 0.046 | 0.898 | 0.102 |
| s2 | food | 0.604 | 0.187 | 0.021 | 0.146 | 0.134 | 0.146 | 0.630 | 0.174 |
| s2 | wood | 0.171 | 0.006 | 0.041 | 0.093 | 0.041 | 0.093 | 0.549 | 0.431 |
| s2 | water | 0.551 | 0.000 | 0.007 | 0.030 | 0.007 | 0.030 | 0.937 | 0.063 |
| s3 | food | 0.594 | 0.155 | 0.028 | 0.113 | 0.136 | 0.113 | 0.667 | 0.159 |
| s3 | wood | 0.296 | 0.016 | 0.077 | 0.119 | 0.077 | 0.119 | 0.583 | 0.385 |
| s3 | water | 0.514 | 0.000 | 0.005 | 0.031 | 0.005 | 0.031 | 0.934 | 0.066 |

Food per adult-season (10+ days), medians (p10 own; p90 exchange and passed on):
| run | sex | n | own share | exchange share | own food passed on |
|---|---|---|---|---|---|
| s1 | F | 895 | 0.748 (0.473) | 0.143 (0.349) | 0.397 (0.889) |
| s1 | M | 975 | 0.663 (0.346) | 0.167 (0.344) | 0.454 (1.169) |
| s1 | all | 1870 | 0.702 (0.386) | 0.155 (0.346) | 0.423 (1.052) |
| s2 | F | 680 | 0.716 (0.472) | 0.153 (0.319) | 0.390 (0.731) |
| s2 | M | 909 | 0.633 (0.364) | 0.180 (0.371) | 0.468 (1.011) |
| s2 | all | 1589 | 0.673 (0.399) | 0.167 (0.341) | 0.429 (0.892) |
| s3 | F | 436 | 0.773 (0.514) | 0.140 (0.393) | 0.317 (0.718) |
| s3 | M | 921 | 0.677 (0.379) | 0.155 (0.370) | 0.390 (0.915) |
| s3 | all | 1357 | 0.711 (0.415) | 0.150 (0.383) | 0.370 (0.843) |

Readings: mostly own work (≥ 0.75): no, no, no (0.702, 0.673, 0.711). Mostly through exchange
(≥ 0.5): no, no, no (0.155, 0.167, 0.150). So mixed in all three. People differ from each other
more than from themselves: yes, yes, yes. Mates split the work: no (0.637 vs 0.547), no (0.598 vs
0.561), yes (0.646 vs 0.537). Same main work day after day beyond chance: yes, yes, yes. Division
of labor by sex: yes in all three, care only.

## exp021 — For hungry adults and children alike, what are the giver's weight, the receiver's gain and the giver's loss in the model's own gift sum, and which side keeps a gift to an adult from paying?
**Pre-registered:** 2026-11-18
**Script:** probes/giftsum.mjs (new). Check: the end-of-run fingerprint (day, alive, dead, food
held and in stomachs, all-time gift amounts by good) is identical with the probe and with
`--nohook` (scratch, 40 days on s2, measuring every day); one extra random draw on day 1
(`--perturb`) changes it, so the check can fail.
**Code:** `4597797` plus uncommitted probes; no model change.
**Settings:** defaults as saved in the colony; `--every 5` (measure every 5th day), `--below 0.3`
(receivers below a day's food). Colony `exp012/limit_s2_y20`.
**Seeds / reps / length:** one run, 10 years.
**Measures:** on measured days, at each hex's gifts, for each hungry receiver (not an infant) and
each adult there holding food: whether it would consider the gift (giftTerms), its weight on the
receiver, the receiver's gain and the giver's loss for one day of the receiver's food in the food
the giver holds most of, and whether it pays (weight × gain > loss). Receiver classes: adult
woman, adult man, the giver's own child, another's child. Per adult on the same days: ties, the
largest weight on one, the sum of weights, its weight on a child of its own.
**Reading (fixed before the data):** by receiver class, medians and the share that pays.
- *Ties too weak:* among adult receivers with terms, the median weight is under 0.1 and the median
  weight × gain is below the median loss.
- *Children valued higher:* the median weight on a giver's own child is at least twice the median
  weight on an adult receiver.
- *A child's gain larger:* the median gain for a child (own or another's) is at least twice the
  median gain for an adult, for a day's food.
- *No terms:* the share of giver–adult pairs where the giver will not consider the gift (no trust
  or a grudge), reported.
**Results (2026-11-18):** exit 0; `results/exp021_gift-sum/exp012_limit_s2_y20.json` (4.1 MB,
over the 4 MB packet warning). Fingerprint day 10800, alive 104, dead 240, food 523.8887.
43891 giver–receiver pairs, 52920 per-adult tie samples. Summary `probes/exp021sum.py`.

| receiver | pairs | no terms | weight med (p90) | gain med (p90) | loss med | weight×gain med | pays |
|---|---|---|---|---|---|---|---|
| adult woman | 14441 | 0.17 | 0.000 (0.007) | 1.076 (2.083) | 0.978 | 0.0001 | 0.029 |
| adult man | 23649 | 0.11 | 0.000 (0.012) | 0.983 (2.002) | 0.835 | 0.0002 | 0.034 |
| giver's own child | 151 | 0.00 | 0.137 (0.357) | 9.082 (10.043) | 0.931 | 0.4013 | 0.298 |
| another's child | 5650 | 0.15 | 0.000 (0.012) | 9.092 (10.066) | 0.853 | 0.0016 | 0.044 |

Readings: ties too weak, yes (adults with terms: weight 0.000, weight×gain 0.0002 < loss 0.877).
Own child valued at least twice an adult, yes (0.137 vs 0.000). A child's gain at least twice an
adult's, yes (own 9.082, another's 9.092 vs 1.013). No terms: women 0.17, men 0.11.
Adults by receiver food level (n, weight, gain, loss, pays): -9..-0.5: 17946, 0.000, 1.015, 0.960,
0.039; -0.5..0: 6387, 0.000, 0.937, 0.799, 0.041; 0..0.3: 8629, 0.000, 1.040, 0.787, 0.028.
Per adult (sampled days; ties, largest weight on one, sum of weights, weight on own child, medians):
F 21023 samples: 66, 0.657, 1.000, 0.212; M 31897: 65, 0.658, 1.000, 0.163.
By the giver's weight on the receiver (share of pairs with terms, pays; adults | another's child |
own child), added after the fixed reading:
- <0.0001: 0.389, 0.025 | 0.302, 0.026 | 0.126, 0.000
- 0.0001–0.01: 0.513, 0.037 | 0.589, 0.039 | 0.000, –
- 0.01–0.1: 0.080, 0.066 | 0.089, 0.134 | 0.318, 0.083
- 0.1–0.3: 0.012, 0.091 | 0.016, 0.413 | 0.377, 0.421
- ≥0.3: 0.006, 0.258 | 0.004, 0.833 | 0.179, 0.630
Share of all paying pairs: adult woman 0.277, adult man 0.528, own child 0.030, another's child 0.165.
The probe does not record which tie holds an adult's largest weight.


## exp020 — Do women give more food and receive less than men, are they more tied, and how did those who starved differ from the living in giving, receiving and pregnancy?
**Pre-registered:** 2026-11-18
**Script:** probes/flows.mjs (new; gifts caught through a wrapper on `bookGift` and the
`giftAmounts` tally, barter from `world.tradesToday`; ties read without fading them in place).
Summary: probes/exp020sum.py (it also prints, outside the fixed reading, each adult's gift food
out to adults, out to children, and in from adults, a day present, over the whole run).
Check: the probe's net in raw foods equals the model's own `xnet` on every adult-day (scratch,
40 days on s2: 3142 adult-days, 0 off; with processed foods left in, 1086 off, so the check can
fail).
**Code:** `4597797` plus uncommitted probes (famine.mjs, flows.mjs); no model change.
**Settings:** defaults as saved in the colony. Colony `exp012/limit_s2_y20` (most hunger deaths in
exp019).
**Seeds / reps / length:** one run, 10 years.
**Measures:** per adult and season: food given and received as gifts (food-level and count), food
out and in through barter and the goods that came back, food gathered, days present, days
pregnant and late in pregnancy, mean foodScale, ties (either faded tally above 0.05), two-way
ties (both faded tallies at least 1), belonging, children in care, death and cause. Per pair: gift
food each way, food sold in barter, relation (parent/child, mates, siblings, other), sexes. Each
adult hunger death's last 30 days.
**Reading (fixed before the data):** age bands ≤ 30, 31–57, 58+; a day's food 0.3.
- *Women give more and get less:* in an age band, women's median net through gifts (in − out, a
  day) is below men's by more than 0.03 (a tenth of a day's food). The same test for barter
  separately, and for winter alone.
- *Women more tied:* in an age band, women's mean two-way ties exceed men's by 10% or more. Ties
  and belonging reported beside it.
- *The starved against the living:* each adult hunger death's last 30 days against living
  adult-seasons of the same sex, band and season: gift out, gift in, barter net, gathered, share
  of days pregnant and late, foodScale; reported, no threshold.
- *Where gift food goes:* shares of all gift food by relation and by sex of giver and receiver
  (children as their own class).

**Results** (2026-11-18, `python probes/exp020sum.py results/exp020_food-flows/*.json`; exit 0,
10 years; 3024 adult-season rows, 7092 pairs, 27 adult hunger deaths). Check: 264651 adult-days,
0 off from `xnet`.

Per adult-season (≥ 10 days present), medians a day except ties (means):

| band | sex | n | gift out | gift in | gift net | barter net | gathered | ties | two-way | preg / late (share of days) |
|---|---|---|---|---|---|---|---|---|---|---|
| ≤ 30 | F | 540 | 0.132 | 0.005 | −0.109 | −0.001 | 0.606 | 33.8 | 16.99 | 0.24 / 0.08 |
| ≤ 30 | M | 662 | 0.076 | 0.002 | −0.064 | −0.010 | 0.484 | 35.0 | 18.34 | — |
| 31–57 | F | 336 | 0.218 | 0.000 | −0.208 | 0.002 | 0.540 | 45.5 | 27.00 | 0.05 / 0.02 |
| 31–57 | M | 681 | 0.128 | 0.002 | −0.111 | −0.000 | 0.484 | 41.1 | 25.64 | — |
| 58+ | F | 305 | 0.054 | 0.001 | −0.035 | 0.003 | 0.347 | 41.1 | 24.27 | — |
| 58+ | M | 443 | 0.072 | 0.019 | −0.044 | 0.008 | 0.361 | 34.7 | 19.47 | — |

Belonging 0.99–1.00 in every group. Winter alone: gift net F/M −0.122/−0.072 (≤ 30),
−0.266/−0.108 (31–57), −0.046/−0.035 (58+); two-way ties 17.16/18.72, 27.53/26.02, 24.28/19.66.

Readings:
- *Women give more and get less (gifts):* holds at ≤ 30 and 31–57, all seasons and winter;
  not at 58+.
- *Barter:* no band meets it.
- *Women more tied:* holds at 58+ only, all seasons and winter.

Gift food in all: 41072 food-levels.
- By relation: other 0.54, parent 0.40, sibling 0.05, mates 0.00.
- By receiver: own child 0.381, another's child 0.466, adult 0.152.
- By giver > receiver: M>child 0.44, F>child 0.40, M>M 0.08, M>F 0.04, F>M 0.02, F>F 0.02.

Barter food sold: 34028; by seller > buyer M>M 0.40, M>F 0.24, F>M 0.23, F>F 0.13. Goods back
for food sold, most first: fibre, roots, grain, greens, wood, meal.

Whole run, per adult, median a day present (gift out to adults, out to children, in from adults):

| band | F | M |
|---|---|---|
| ≤ 30 | 0.011, 0.130, 0.015 (n 20) | 0.030, 0.090, 0.005 (n 25) |
| 31–57 | 0.011, 0.183, 0.015 (n 17) | 0.026, 0.111, 0.020 (n 24) |
| 58+ | 0.009, 0.025, 0.035 (n 6) | 0.004, 0.063, 0.045 (n 10) |

The starved against the living (same sex, band, season, living adult-seasons):
- Gift out a day, the dead first and the living median second:
  - Women ≤ 30 (9 cases): 0.071–0.558, against 0.136–0.137.
  - Men 58+ (11 cases): 0.000–0.424, against 0.069–0.072.
- Gathered: below the living median in 24 of 27.
- Pregnant: 2 of 27 (one late).
- Children in care, mean over the last 30 days:
  - Infants: about 1 for 7 of the 9 women ≤ 30 (foodScale 1.22–1.24), and for F39.
  - Weaned children: 0.97 to 4.83 in 15 of 27.
- Whole-run gift food out, by receiver (a further query, not in the summary script; pair
  relation does not see grandparents):
  - Women ≤ 30: 0.13–0.85 to their own children; more than half own in 5 of 9.
  - Men 58+: 0.08–0.96 to another's child; more than half in 9 of 11.
- Food they took in a day (gathered + gifts in − out + barter in − out) against need
  (0.3 × foodScale): below need in 24 of 27.

## exp019 — On current rules, do adult hunger deaths still come in winter clusters, and for each, was food lacking in reach, uncarried or unstored, or held in camp and not given?
**Pre-registered:** 2026-11-17
**Script:** probes/famine.mjs
**Code:** `4597797` (children at the start, starting parents' weight, children eat in place).
**Settings:** defaults as saved in the colonies; `--reach 4` (hours from camp), `--window 60`.
Colonies `exp012/limit_s{1,2,3}_y20` (children at the start, year 20; saved under the rules
before eating in place, run on current code).
**Seeds / reps / length:** the three colonies, one run each, 10 years.
**Measures:** every death (day, season, cause, age, sex, child, children in its care, camp). For
each adult hunger death, its last 60 days: food level, food held with it and in store, gathered,
net through exchange, hours after care, hurt, belonging, ties, camp; and its camp's days: members,
food members hold (sum, most one holds), food lying at camp, wild food in season within 4 hours
(food-level units, small game as meat), big-game animals within 4 hours.
**Reading (fixed before the data):** a day's food is 0.3 food level. Clusters: three or more
hunger deaths (any age) in one camp within 30 days. For each adult hunger death, over its last 30
days: *lacking in reach* if wild food in reach is below 30 days' food for the camp (members × 9)
and no big game is in reach; *not gathered* if food is in reach but it gathered under half a day's
food a day on average; *held, not given* if a camp-mate held 10 days' food (3) or more on most of
those days while its net through exchange was under a tenth of a day's food a day. More than one
can hold.

**Results** (2026-11-17, `python probes/exp019sum.py results/exp019_winter-famine/*.json`; all
three runs exit 0, 10 years each):

| colony | hunger deaths (sp/su/au/wi) | adult hunger (F/M) | children / infants | clusters (deaths in them) | readings |
|---|---|---|---|---|---|
| s1 | 2/0/7/16 | 10 (9/1) | 6 / 9 | 0 (0) | held-not-given 8, not gathered + held 1, not gathered 1 |
| s2 | 1/1/13/28 | 27 (13/14) | 9 / 7 | 2 (10) | held-not-given 19, not gathered + held 4, not gathered 3, none 1 |
| s3 | 2/0/1/11 | 6 (6/0) | 5 / 3 | 0 (0) | held-not-given 5, not gathered 1 |

Other deaths: s1 injury 7, old age 16; s2 injury 3, old age 17, thirst 5 (all winter); s3
injury 6, old age 13, thirst 1. No adult hunger death had a child in its care. Lacking in reach:
0 of 43 (wild food in reach 849–3468 food-levels; camps 10–59 members).

Means over the last 30 days, by age and sex (43 adult hunger deaths; a day's food 0.3):

| group | n | gathered (range, median) | net through exchange (range, median) | gathered + net (median) | most held | hours after care |
|---|---|---|---|---|---|---|
| women ≤ 30 | 22 | 0.11–0.91, 0.51 | −0.77 to +0.12, −0.27 | 0.23 | 29.46 (one; the rest ≤ 0.56) | 3.9–14.0 |
| men ≤ 30 | 3 | 0.40–0.86, 0.51 | −0.47 to −0.21, −0.21 | 0.30 | 0.17 | 9.8–14.0 |
| 31–57 | 3 | 0.13–0.38, 0.33 | −0.51 to +0.01, −0.28 | 0.10 | 0.00 | 3.8–8.6 |
| 58+ | 15 | 0.00–0.50, 0.14 | −0.39 to +0.28, −0.03 | 0.11 | 0.02 | 0.3–7.3 |

- s2 years 7.74–7.81: 13 adult hunger deaths in 26 days across camp ids 726–729 (58 → 48
  members). The probe numbers camp objects, which are remade, so the cluster rule counts them as
  two clusters of 4 and 6 and leaves out 3.
- `xnet` counts gifts and barter together (the hold's change across `exchangeDay`); the probe
  does not record recipients or what came back in other goods.
- *Instrument fault (found 2026-11-18, exp020):* "No adult hunger death had a child in its care"
  is wrong. famine.mjs counts `charges` after `w.update()`, and `lifeDay` (life.js) passes a dead
  carer's children on and empties her `charges` the same day, so the count is always 0. exp020's
  last-30-day records show most of these deaths had children in care.

## exp018 — With weaned children eating in place with their mother, how many days does a weaned child go hungry beside a fed mother, and how many children die of hunger?
**Pre-registered:** 2026-11-17
**Script:** probes/childhunger.mjs (as exp017)
**Code:** exp017's plus weaned children eating in place with their carer (ODD §7.4 Children eat in
place with their mother, Decided 2026-11-17; `tree.js` `eatInPlace`), uncommitted past `5598170`.
**Settings, seeds, length:** as exp017: fresh `s1..s3` 60 days; `exp012/adults_s{1,2,3}_y10` 365
days. (The colonies were saved under the old rule; the run is the new rule from year 10.)
**Measures:** exp017's. Compare against exp017: case-days (a weaned child in its mother's care
below food level 0 after the evening, she at 0.5 or above), all weaned-child days, the food she
holds at exchange, and child hunger deaths in the run (exp017: 4, 0, 2, 7, 12, 5).

**Results (raw, 2026-11-17):** six runs complete (`results/exp018_kids-eat-in-place/`). Days:
total / she is bare-handed / her loose carry full / both; median food she held at exchange.

| run | all days | case-days | case-days: none held / held, paid / held, not paid | child hunger deaths (exp017) |
|---|---|---|---|---|
| s1 | 3470 / 3470 / 1359 / 1359; 0.527 | 0 | 0 / 0 / 0 | 0 (4) |
| s2 | 3775 / 3775 / 940 / 940; 0.627 | 0 | 0 / 0 / 0 | 0 (0) |
| s3 | 3206 / 3206 / 730 / 730; 0.846 | 0 | 0 / 0 / 0 | 0 (2) |
| a1 | 20139 / 13859 / 6884 / 6884; 1.394 | 1 (not bare; she held 0.281, gathered 0.218; child 6.5) | 0 / 0 / 1 | 5 (7) |
| a2 | 12200 / 5961 / 2454 / 2454; 4.115 | 1 (not bare; she held 3.643, gathered 1.084; child 6.0) | 0 / 0 / 1 | 2 (12) |
| a3 | 21429 / 11674 / 5139 / 5139; 2.925 | 0 | 0 / 0 / 0 | 1 (5) |

exp017 case-days for comparison: 414, 183, 289, 323, 211, 201.

## exp017 — On the days a weaned child goes hungry beside a fed mother, is she bare-handed with her loose carry full?
**Pre-registered:** 2026-11-17
**Script:** probes/childhunger.mjs (exp016's, plus her carrying gear and whether her loose carry is full)
**Code:** as exp016.
**Settings, seeds, length:** as exp016: fresh `s1..s3` 60 days; `exp012/adults_s{1,2,3}_y10` 365 days.
**Measures:** exp016's, plus over case-days and all weaned-child days: how many with the mother
bare-handed (no basket or bag), with her loose carry at its capacity at exchange, and both.

**Results (raw, 2026-11-17):** six runs complete (`results/exp017_fed-mother-carry/`). exp016's
measures repeat exactly (same runs; child hunger deaths 4, 0, 2, 7, 12, 5). Days: total / she is
bare-handed / her loose carry full / both; median food she held at exchange.

| run | all days | case-days | none held | held, gift paid | held, did not pay |
|---|---|---|---|---|---|
| s1 | 3402 / 3402 / 1580 / 1580; 0.537 | 414 / 414 / 336 / 336; 0.05 | 49 / 49 / 0 / 0 | 236 / 236 / 207 / 207 | 129 / 129 / 129 / 129 |
| s2 | 3775 / 3775 / 1184 / 1184; 0.765 | 183 / 183 / 111 / 111; 0.05 | 54 / 54 / 0 / 0 | 111 / 111 / 93 / 93 | 18 / 18 / 18 / 18 |
| s3 | 3159 / 3159 / 992 / 992; 0.76 | 289 / 289 / 255 / 255; 0.05 | 16 / 16 / 0 / 0 | 265 / 265 / 248 / 248 | 8 / 8 / 7 / 7 |
| a1 | 19194 / 12860 / 6363 / 6363; 1.662 | 323 / 323 / 311 / 311; 0.05 | 4 / 4 / 0 / 0 | 170 / 170 / 170 / 170 | 149 / 149 / 141 / 141 |
| a2 | 10964 / 3936 / 1818 / 1818; 3.816 | 211 / 154 / 104 / 104; 0.05 | 71 / 49 / 0 / 0 | 133 / 102 / 101 / 101 | 7 / 3 / 3 / 3; 1.671 |
| a3 | 20597 / 10290 / 4917 / 4917; 2.206 | 201 / 200 / 195 / 195; 0.05 | 3 / 3 / 0 / 0 | 158 / 158 / 156 / 156 | 40 / 39 / 39 / 39 |

## exp016 — When a weaned child ends the evening hungry beside a fed mother, did she hold food at exchange, would a gift to it have paid her, and did she give?
**Pre-registered:** 2026-11-17
**Script:** probes/childhunger.mjs
**Code:** as exp015 (working tree past `5598170`, uncommitted, `life.startGrownWeight` 0.6).
**Settings:** defaults. Two sets: fresh worlds (`s1..s3`, the start); and the adults-only colonies
of exp012 at year 10 (`exp012/adults_s{1,2,3}_y10`), where born children starved in years 6–10.
**Seeds / reps / length:** fresh seeds 1, 2, 3, 60 days each; the three colonies, 365 days each.
**Measures:** case-days = a weaned child in its mother's care below food level 0 after the evening,
she at 0.5 or above. Read at the start of exchange: food she holds, the child holds (food-level
units), what she gathered that day, whether she is out for the night, her weight on the child,
whether her gift to it would pay her (the model's own sum, either gift size, any food she holds).
After exchange: food to the child, food she gave in all. After evening: her level and what she
holds. Counts and medians over case-days, split by: she held no food; held and the gift paid;
held and it did not pay; and the same over all weaned-child days. Check that the probe does not
change the run: child hunger deaths by day 60 in the fresh worlds should equal exp015's (4, 0, 2).

**Results (raw, 2026-11-17):** six runs complete (`results/exp016_fed-mother-hunger/`). Child hunger
deaths in the run: s1 4, s2 0, s3 2 (exp015: 4, 0, 2); a1 7, a2 12, a3 5. (A first launch was
stopped during s1, before any save, to add the death count.) Food in food-level units; medians.

| run | set | days | she held food | gift pays | gave child | she gathered none | held | gathered | to child | weight | child age | her level after |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| s1 | all | 3402 | 3259 | 2886 | 2699 | 345 | 0.537 | 0.497 | 0.145 | 0.45 | 7.1 | 0.919 |
| s1 | cases | 414 | 365 | 236 | 159 | 0 | 0.05 | 0.479 | 0 | 0.498 | 10.7 | 0.87 |
| s2 | all | 3775 | 3470 | 3241 | 3159 | 519 | 0.765 | 0.48 | 0.181 | 0.45 | 7.6 | 0.955 |
| s2 | cases | 183 | 129 | 111 | 59 | 0 | 0.05 | 0.479 | 0 | 0.499 | 10.9 | 0.87 |
| s3 | all | 3159 | 2938 | 2770 | 2649 | 371 | 0.76 | 0.483 | 0.167 | 0.45 | 7.3 | 0.955 |
| s3 | cases | 289 | 273 | 265 | 146 | 0 | 0.05 | 0.396 | 0.038 | 0.5 | 10.8 | 0.955 |
| a1 | all | 19194 | 18380 | 17667 | 18626 | 2327 | 1.662 | 0.584 | 0.16 | 0.307 | 4.9 | 1 |
| a1 | cases | 323 | 319 | 170 | 153 | 5 | 0.05 | 0.573 | 0 | 0.319 | 6.5 | 0.865 |
| a2 | all | 10964 | 10326 | 10221 | 10623 | 1052 | 3.816 | 0.681 | 0.169 | 0.401 | 5.7 | 1 |
| a2 | cases | 211 | 140 | 133 | 84 | 8 | 0.05 | 0.537 | 0 | 0.33 | 6.8 | 0.88 |
| a3 | all | 20597 | 20071 | 19833 | 20199 | 2179 | 2.206 | 0.745 | 0.169 | 0.405 | 5.6 | 1 |
| a3 | cases | 201 | 198 | 158 | 88 | 3 | 0.05 | 0.553 | 0 | 0.42 | 6.5 | 0.859 |

Case-days split: she held none / held and the gift paid / held and it did not pay:
s1 49 / 236 / 129; s2 54 / 111 / 18; s3 16 / 265 / 8; a1 4 / 170 / 149; a2 71 / 133 / 7;
a3 3 / 158 / 40. Median food she held after the evening, case-days: 0 in every run (all days:
0, 0, 0 fresh; 1.047, 2.981, 1.32 colonies). Out for the night on case-days: 4, 1, 0, 3, 0, 0.

## exp015 — With starting parents valuing their children like normal, how many weaned children have a mother at weight 0 in the first 60 days, how many are hungry, and how many die of hunger?
**Pre-registered:** 2026-11-17
**Script:** probes/startweight.mjs (as exp013)
**Code:** working tree past `5598170`, uncommitted, with ODD §5 *Starting parents value their
children like normal* (`life.startGrownWeight` 0.6) added since exp013.
**Settings:** defaults; fresh world, no saved colony.
**Seeds / reps / length:** seeds 1, 2, 3; one run each (`s1..s3`); 60 days. Same measures as exp013,
for comparison with it.

**Results (raw, 2026-11-17):** all three runs complete (`results/exp015_start-weight-normal/s{1,2,3}.json`).
Rows as exp013: day: weaned, mother weight 0, mean weight | hungry (below 0), of them mother
weight 0, median food the mother holds, median mother food level | child hunger deaths so far.

| day | s1 | s2 | s3 |
|---|---|---|---|
| 0 | 60, 0, 0.450 \| 0 \| 0 | 63, 0, 0.450 \| 0 \| 0 | 53, 0, 0.450 \| 0 \| 0 |
| 10 | 59, 0, 0.517 \| 8, 0, 0, 0.96 \| 0 | 63, 0, 0.586 \| 3, 0, 0, 0.88 \| 0 | 53, 0, 0.566 \| 7, 0, 0, 0.93 \| 0 |
| 20 | 58, 0, 0.607 \| 7, 0, 0, 0.92 \| 0 | 63, 0, 0.676 \| 3, 0, 0, 0.96 \| 0 | 53, 0, 0.600 \| 10, 0, 0, 0.96 \| 0 |
| 30 | 57, 0, 0.601 \| 17, 0, 0, 0.96 \| 0 | 63, 0, 0.662 \| 6, 0, 0, 0.83 \| 0 | 53, 0, 0.653 \| 10, 0, 0, 0.96 \| 0 |
| 40 | 57, 0, 0.596 \| 17, 0, 0, 0.87 \| 0 | 63, 0, 0.630 \| 6, 0, 0, 0.51 \| 0 | 52, 0, 0.628 \| 8, 0, 0, 0.90 \| 2 |
| 50 | 53, 0, 0.565 \| 5, 0, 0, 0.81 \| 4 | 63, 0, 0.603 \| 5, 0, 0, 0.73 \| 0 | 52, 0, 0.616 \| 0 \| 2 |
| 60 | 53, 0, 0.566 \| 6, 0, 0, 0.76 \| 4 | 62, 0, 0.592 \| 5, 0, 0, 0.87 \| 0 | 52, 0, 0.594 \| 1, 0, 0, 0.82 \| 2 |

## exp014 — What weight do parents in a running world put on their children (grown-child expectation, survival chance, product), by mothers and fathers?
**Pre-registered:** 2026-11-17
**Script:** probes/normalweight.mjs
**Code:** working tree past `5598170`, uncommitted (as exp013).
**Settings:** defaults; reads saved colonies, does not step them: exp012 `adults_s{1,2,3}_y{20,30,40}`
(the adults-only start, so no starting children's parents are among them).
**Seeds / reps / length:** 9 colonies, one read each.
**Measures:** over living parents of a living child, mothers and fathers apart: quartiles and mean
of the expected weight of a grown child (`grown`), of the survival chance, and of their product;
how many have `grown` learned from their own grown children, and `grown` quartiles for the
learned and the strongest-tie parents apart.

**Results (raw, 2026-11-17):** nine reads complete (`results/exp014_normal-weight/`). Medians;
n = parents; learned = n with `grown` learned (median of theirs); tie = median `grown` of the rest.

| colony | mothers n | grown | tie | learned | survival | weight | fathers n | grown | tie | learned | survival | weight |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| s1 y20 | 20 | 0.560 | 0.560 | 0 (–) | 0.418 | 0.215 | 23 | 0.318 | 0.334 | 4 (0.040) | 0.418 | 0.111 |
| s1 y30 | 18 | 0.642 | 0.653 | 3 (0.101) | 0.674 | 0.447 | 15 | 0.232 | 0.595 | 7 (0.098) | 0.481 | 0.073 |
| s1 y40 | 16 | 0.417 | 0.459 | 3 (0.114) | 0.557 | 0.224 | 13 | 0.626 | 0.672 | 3 (0) | 0.516 | 0.327 |
| s2 y20 | 8 | 0.463 | 0.499 | 3 (0.121) | 0.407 | 0.188 | 12 | 0.319 | 0.397 | 4 (0.157) | 0.346 | 0.096 |
| s2 y30 | 15 | 0.590 | 0.663 | 3 (0.109) | 0.733 | 0.412 | 15 | 0.353 | 0.854 | 7 (0.132) | 0.513 | 0.181 |
| s2 y40 | 11 | 0.338 | 0.441 | 4 (0.150) | 0.484 | 0.182 | 8 | 0.653 | 0.662 | 2 (0) | 0.440 | 0.283 |
| s3 y20 | 12 | 0.418 | 0.541 | 5 (0.120) | 0.700 | 0.137 | 15 | 0.223 | 0.266 | 8 (0.063) | 0.370 | 0.077 |
| s3 y30 | 18 | 0.864 | 0.875 | 2 (0.131) | 0.897 | 0.675 | 20 | 0.237 | 0.832 | 10 (0) | 0.878 | 0.092 |
| s3 y40 | 10 | 0.637 | 0.727 | 2 (0.097) | 0.476 | 0.210 | 19 | 0.208 | 0.635 | 9 (0) | 0.502 | 0.072 |

## exp013 — In the first 60 days with children at the start, how many weaned children have a mother whose weight on them is 0, and do the hungry ones have mothers at weight 0, or fed mothers holding food?
**Pre-registered:** 2026-11-17
**Script:** probes/startweight.mjs
**Code:** as exp012 (working tree past `5598170`, uncommitted).
**Settings:** defaults (children at the start, 0.4); fresh world, no saved colony.
**Seeds / reps / length:** seeds 1, 2, 3; one run each (`s1..s3`); 60 days.
**Measures:** every 10 days, after the day's update, over weaned children whose mother is alive:
the count; those whose mother's weight on them (`weightOn`) is 0; the mean weight; those below
food level 0, and of them: mother at weight 0, the median food the mother holds (food-level units)
and her median food level; child hunger deaths so far.

**Results (raw, 2026-11-17):** all three runs complete (`results/exp013_start-weight/s{1,2,3}.json`).
Rows: day: weaned, mother weight 0, mean weight | hungry (below 0), of them mother weight 0,
median food the mother holds, median mother food level | child hunger deaths so far.

| day | s1 | s2 | s3 |
|---|---|---|---|
| 0 | 60, 60, 0 \| 0 \| 0 | 63, 63, 0 \| 0 \| 0 | 53, 53, 0 \| 0 \| 0 |
| 10 | 59, 14, 0.375 \| 13, 5, 0, 0.93 \| 0 | 63, 15, 0.437 \| 8, 6, 0.15, 1 \| 0 | 53, 18, 0.349 \| 16, 7, 0, 0.93 \| 0 |
| 20 | 58, 10, 0.557 \| 29, 10, 0, 0.96 \| 0 | 63, 7, 0.621 \| 21, 7, 0, 0.96 \| 0 | 53, 7, 0.573 \| 24, 7, 0, 0.96 \| 0 |
| 30 | 57, 9, 0.553 \| 30, 9, 0, 0.88 \| 0 | 62, 7, 0.644 \| 25, 7, 0, 0.85 \| 1 | 51, 7, 0.635 \| 21, 7, 0, 0.96 \| 2 |
| 40 | 53, 9, 0.508 \| 19, 9, 0, 0.96 \| 4 | 60, 7, 0.615 \| 32, 7, 0, 0.83 \| 3 | 46, 7, 0.655 \| 16, 7, 0, 0.83 \| 5 |
| 50 | 48, 4, 0.526 \| 17, 4, 0, 0.84 \| 9 | 48, 4, 0.585 \| 19, 4, 0, 0.82 \| 15 | 43, 4, 0.671 \| 7, 4, 0, 0.96 \| 7 |
| 60 | 44, 1, 0.551 \| 4, 1, 0, 0.90 \| 13 | 40, 1, 0.624 \| 11, 1, 0, 0.80 \| 22 | 39, 0, 0.743 \| 1, 0, 0, 0.83 \| 11 |

## exp012 — With children at the start (each with a mother old enough to have borne it), does the birth/death wave of a founding cohort flatten over 40 years, against an adults-only start on the same rules?
**Pre-registered:** 2026-11-17
**Script:** probes/carryprobe.mjs (arm `adults` added 2026-11-16: `agents.startChildren` 0)
**Code:** working tree past `5598170` (uncommitted): starting children (`World.placeChildren`,
ODD §5 Children at the start, Decided 2026-11-16).
**Settings:** fresh worlds, no saved colony. Arm `limit`: defaults (100 adults ages 15–45, and
children 0.4 of the population, ages 0–15, each with a mother). Arm `adults`: the same with
`agents.startChildren` 0 (the exp002 start, on today's rules). `--save`: colony every 10 years.
**Seeds / reps / length:** seeds 1, 2, 3; one run of each arm (`limit_s1..3`, `adults_s1..3`);
40 years.
**Measures:** as exp002: the season rows, births per season, the age profile (5-year bins, last
60+) and the child hunger trace. Read: by 5-year span, alive/adults, births, child and adult
hunger deaths, other deaths; children alive at year end; the age profile at years 10–40.

**Results (raw, 2026-11-17):** all six runs complete (`results/exp012_founding-children/{limit,adults}_s{1,2,3}.json`,
colonies `<run>_y{10,20,30,40}.colony.bin`). Summed by `probes/exp012sum.py`.

By 5-year span: alive/adults at its end, births, child hunger deaths, adult hunger deaths, other deaths.

| years | limit s1 | limit s2 | limit s3 | adults s1 | adults s2 | adults s3 |
|---|---|---|---|---|---|---|
| 1–5 | 167/95, 56, 44, 6, 6 | 157/96, 49, 53, 0, 6 | 177/100, 56, 36, 5, 5 | 151/95, 59, 2, 2, 4 | 152/97, 55, 0, 0, 3 | 161/96, 65, 0, 0, 4 |
| 6–10 | 169/79, 52, 32, 10, 8 | 156/81, 39, 24, 11, 5 | 122/64, 34, 51, 33, 5 | 169/82, 58, 27, 9, 4 | 133/53, 57, 31, 37, 8 | 172/77, 49, 19, 11, 8 |
| 11–15 | 183/74, 34, 13, 2, 5 | 147/67, 23, 16, 10, 6 | 112/62, 15, 18, 2, 5 | 142/68, 26, 38, 9, 6 | 87/38, 13, 44, 9, 6 | 153/65, 32, 38, 8, 5 |
| 16–20 | 162/88, 24, 33, 5, 7 | 125/78, 19, 31, 5, 5 | 105/66, 12, 7, 0, 12 | 131/68, 21, 19, 6, 7 | 74/50, 6, 15, 0, 4 | 106/63, 16, 37, 17, 9 |
| 21–25 | 177/95, 43, 11, 7, 10 | 129/77, 25, 6, 5, 10 | 107/64, 21, 6, 4, 9 | 116/73, 19, 24, 2, 8 | 90/57, 21, 2, 0, 3 | 109/65, 17, 4, 3, 7 |
| 26–30 | 183/94, 42, 16, 6, 14 | 86/52, 15, 26, 24, 8 | 111/68, 17, 6, 2, 5 | 123/72, 23, 3, 0, 13 | 94/53, 20, 5, 3, 8 | 120/71, 24, 4, 1, 8 |
| 31–35 | 170/82, 44, 37, 16, 4 | 81/48, 11, 5, 4, 7 | 104/62, 14, 7, 4, 10 | 121/69, 25, 15, 5, 7 | 75/37, 15, 17, 11, 6 | 111/56, 31, 17, 17, 6 |
| 36–40 | 156/78, 38, 34, 10, 8 | 73/49, 11, 8, 3, 8 | 102/62, 25, 13, 7, 7 | 114/61, 25, 18, 4, 10 | 72/38, 16, 12, 2, 5 | 89/51, 20, 26, 11, 5 |

Births a year, mean / sd / cv, years 1–40 and 11–40: limit s1 8.3/3.7/0.44, 7.5/2.4/0.32; s2
4.8/3.7/0.77, 3.5/2.2/0.64; s3 4.8/4.0/0.82, 3.5/2.0/0.57. adults s1 6.4/4.1/0.64, 4.6/1.8/0.38;
s2 5.1/4.4/0.88, 3.0/1.7/0.55; s3 6.3/4.4/0.69, 4.7/2.1/0.44.

Children at year end, low (year) / high (year) / year 40: limit s1 47 (1) / 109 (15) / 78; s2 23
(39) / 80 (15) / 24; s3 34 (21) / 84 (7) / 40. adults s1 0 (1) / 96 (9) / 53; s2 0 (1) / 93 (9) /
34; s3 1 (1) / 100 (9) / 38.

Age profile (5-year bins, last 60+), years 10 and 40:

| run | year 10 | year 40 |
|---|---|---|
| limit s1 | 46 41 3 2 5 14 12 17 13 11 5 0 0 | 32 26 20 14 8 12 7 14 1 0 5 7 10 |
| limit s2 | 33 38 4 1 1 9 13 13 15 17 12 0 0 | 9 9 6 12 5 4 6 10 0 0 1 1 10 |
| limit s3 | 18 35 5 2 5 5 11 12 14 6 9 0 0 | 21 10 9 11 6 8 8 10 3 2 1 2 11 |
| adults s1 | 53 34 0 0 0 22 13 15 14 9 9 0 0 | 23 20 10 6 9 7 10 7 0 0 0 8 14 |
| adults s2 | 35 45 0 0 0 6 10 8 7 13 9 0 0 | 15 10 9 7 0 3 6 11 0 0 0 3 8 |
| adults s3 | 43 52 0 0 0 11 18 16 14 5 13 0 0 | 17 12 9 9 5 4 6 12 0 0 0 4 11 |

Child hunger deaths by season, year 1 (limit): s1 15, 0, 0, 0; s2 24, 0, 0, 0; s3 13, 0, 0, 0
(first season of year 2: 9, 6, 1, and s3 1 more in its last season; first season of year 3: 4, 13, 11; none in the other seasons of years 2–3). The first twelve traced in each
run: none infants, every carer the mother, carer food level 0.04–1 (most 0.8–1), carer food-days
held 0–0.7.

## exp011 — Does a hungry mother's gift to her neediest weaned child still pay her if her own death in her projection is priced as the injury forecast prices it, with her weights on her dependents?
**Pre-registered:** 2026-11-17
**Script:** probes/mothergift.mjs (since exp011 it also computes her cost with `WORST_NEED_COST`
scaled by 1 + Σ her weights on her living charges (`weightOn`), as `injuryCost` prices death,
for her sum alone, restored at once).
**Code:** as exp007–010 (past `267c629`, uncommitted; no model change).
**Settings:** as exp009–010: the colonies' saved parameters, `--set injury.minorCut=0.6`;
`exp002/limit_s1_y30` 7 years and `exp002/limit_s2_y10` 10 years; runs `exp002_limit_s1_y30`,
`exp002_limit_s2_y10`.
**Seeds / reps / length:** the two colonies, one run each, 7 and 10 years.
**Measures:** exp010's, plus by her food level: the gift pays with her death priced with her
dependents (weight × gain as is > her cost so priced), mean that cost, mean Σ weights.

**Results (raw, 2026-11-17):** both runs complete (`results/exp011_mother-death-deps/`). Days and
"pays" equal exp009's; "pays w/ inflow" equals exp010's (454, 855). Columns: her level; days;
pays (as is); pays with her death priced with her dependents; mean her cost (as is); mean her
cost so priced; mean weight × child's gain; mean Σ her weights on her charges.

| level | s1 days | s1 pays | s1 pays w/ deps | s1 loss | s1 loss w/ deps | s1 w×gain | s1 Σw | s2 days | s2 pays | s2 pays w/ deps | s2 loss | s2 loss w/ deps | s2 w×gain | s2 Σw |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| −6 | 68 | 37 | 37 | 106.31 | 226.88 | 2.062 | 1.063 | 49 | 33 | 33 | 99.18 | 183.89 | 2.295 | 0.880 |
| −5 | 71 | 51 | 51 | 1.471 | 2.802 | 2.182 | 1.185 | 102 | 64 | 64 | 21.55 | 57.75 | 2.066 | 1.190 |
| −4 | 75 | 53 | 53 | 1.462 | 2.588 | 2.088 | 1.048 | 166 | 111 | 111 | 5.268 | 14.49 | 2.324 | 1.316 |
| −3 | 80 | 57 | 57 | 1.399 | 2.531 | 2.224 | 1.180 | 174 | 113 | 113 | 1.851 | 5.292 | 2.401 | 1.348 |
| −2 | 94 | 71 | 71 | 1.297 | 2.192 | 2.410 | 1.111 | 223 | 158 | 158 | 1.012 | 1.275 | 2.631 | 1.263 |
| −1 | 146 | 117 | 117 | 1.057 | 1.691 | 2.267 | 1.131 | 311 | 230 | 230 | 0.946 | 1.355 | 2.626 | 1.361 |
| all | 534 | 386 | 386 | | | | | 1025 | 709 | 709 | | | | |

## exp010 — Does a hungry mother's gift to her neediest weaned child still pay her if the child's projection counts the food it usually receives (its last 30 days) instead of nothing coming in?
**Pre-registered:** 2026-11-16
**Script:** probes/mothergift.mjs (since exp010 it also tracks each weaned child's food received
through exchange over its last 30 days, and computes the child's gain with that mean added to
its projection each day; with nothing received the two gains agree, checked on a scratch run).
**Code:** as exp007–009 (past `267c629`, uncommitted; no model change).
**Settings:** as exp009: the colonies' saved parameters, `--set injury.minorCut=0.6`;
`exp002/limit_s1_y30` 7 years and `exp002/limit_s2_y10` 10 years; runs `exp002_limit_s1_y30`,
`exp002_limit_s2_y10`.
**Seeds / reps / length:** the two colonies, one run each, 7 and 10 years.
**Measures:** exp009's, plus by her food level: the gift pays with the child's usual inflow
counted (weight × gain with inflow > her cost as is), mean weight × gain with inflow, mean
child inflow a day.

**Results (raw, 2026-11-16):** both runs complete (`results/exp010_child-inflow/`). Days,
"pays", "gave" and "died ≤30 d" equal exp009's in every row (same runs). Columns: her level;
days; pays (nothing coming in, as is); pays with the child's usual inflow counted; gave; died
≤30 d; mean her cost; mean weight × gain (as is); mean weight × gain with inflow; mean child
inflow a day (food-level units).

| level | s1 days | s1 pays | s1 pays w/ inflow | s1 w×gain | s1 w×gain w/ inflow | s1 inflow | s2 days | s2 pays | s2 pays w/ inflow | s2 w×gain | s2 w×gain w/ inflow | s2 inflow |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| −6 | 68 | 37 | 53 | 2.062 | 5.064 | 0.327 | 49 | 33 | 37 | 2.295 | 5.406 | 0.311 |
| −5 | 71 | 51 | 64 | 2.182 | 5.420 | 0.319 | 102 | 64 | 77 | 2.066 | 4.898 | 0.296 |
| −4 | 75 | 53 | 66 | 2.088 | 4.958 | 0.336 | 166 | 111 | 127 | 2.324 | 5.142 | 0.346 |
| −3 | 80 | 57 | 72 | 2.224 | 5.337 | 0.341 | 174 | 113 | 144 | 2.401 | 5.772 | 0.322 |
| −2 | 94 | 71 | 82 | 2.410 | 4.947 | 0.328 | 223 | 158 | 202 | 2.631 | 6.128 | 0.335 |
| −1 | 146 | 117 | 117 | 2.267 | 4.522 | 0.320 | 311 | 230 | 268 | 2.626 | 5.934 | 0.324 |
| all | 534 | 386 | 454 | | | | 1025 | 709 | 855 | | | |

## exp009 — When a hungry mother weighs a day's food for her neediest weaned child, does the gift pay her, and would it still pay if her projection kept her hunger instead of fading it back toward her usual level?
**Pre-registered:** 2026-11-16
**Script:** probes/mothergift.mjs
**Code:** as exp007–008 (past `267c629`, uncommitted; no model change).
**Settings:** as saved in the colonies, except `--set injury.minorCut=0.6`. Starts from
`exp002/limit_s1_y30` run 7 years and `exp002/limit_s2_y10` run 10 years. Runs
`exp002_limit_s1_y30`, `exp002_limit_s2_y10`. The probe calls the model's own cost functions
before each day's gifts and sets, then restores, the mother's `livedFood`; if any of this draws
on the generator or leaves a cache changed, the runs diverge from exp007–008.
**Seeds / reps / length:** the two colonies, one run each, 7 and 10 years.
**Measures:** each day a woman below food level 0 is at exchange with a weaned child in her care
below food level 1 (her neediest such child), the model's gift sum for one day of its food in
the food she holds most of: her cost of giving it, her weight on the child, the child's gain,
whether it pays. The same sum with her `livedFood` (all seasons) set to her food level now (her
hunger kept, not faded). Her usual level as read; whether she gave food that day; whether she
died of hunger within 30 days. Tallied by her food level [−6,−5) … [−1,0).

**Results (raw, 2026-11-16):** both runs complete (`results/exp009_mother-gift-sum/`). Columns:
her level; days; the sum pays; pays with her hunger kept; she gave food; she died of hunger
within 30 days; mean her cost (as is); mean her cost (hunger kept); mean weight × child's gain;
mean her usual level as read.

From `limit_s1_y30`, 7 years:

| level | days | pays | pays kept | gave | died ≤30 d | loss | loss kept | w×gain | usual |
|---|---|---|---|---|---|---|---|---|---|
| −6 | 68 | 37 | 48 | 56 | 10 | 106.31 | 29.25 | 2.062 | −1.451 |
| −5 | 71 | 51 | 55 | 58 | 8 | 1.471 | 3.596 | 2.182 | −0.994 |
| −4 | 75 | 53 | 53 | 67 | 5 | 1.462 | 3.640 | 2.088 | −0.877 |
| −3 | 80 | 57 | 58 | 71 | 5 | 1.399 | 1.354 | 2.224 | −0.480 |
| −2 | 94 | 71 | 74 | 91 | 15 | 1.297 | 1.323 | 2.410 | 0.049 |
| −1 | 146 | 117 | 110 | 128 | 6 | 1.057 | 1.970 | 2.267 | 0.337 |
| all | 534 | 386 | 398 | 471 | 49 | | | | |

From `limit_s2_y10`, 10 years:

| level | days | pays | pays kept | gave | died ≤30 d | loss | loss kept | w×gain | usual |
|---|---|---|---|---|---|---|---|---|---|
| −6 | 49 | 33 | 42 | 38 | 27 | 99.18 | 5.251 | 2.295 | −1.534 |
| −5 | 102 | 64 | 76 | 93 | 33 | 21.55 | 1.471 | 2.066 | −1.041 |
| −4 | 166 | 111 | 108 | 155 | 41 | 5.268 | 5.349 | 2.324 | −0.766 |
| −3 | 174 | 113 | 129 | 161 | 33 | 1.851 | 1.635 | 2.401 | −0.279 |
| −2 | 223 | 158 | 155 | 205 | 16 | 1.012 | 5.207 | 2.631 | 0.047 |
| −1 | 311 | 230 | 224 | 287 | 16 | 0.946 | 1.148 | 2.626 | 0.382 |
| all | 1025 | 709 | 734 | 939 | 166 | | | | |

## exp008 — Why do mothers starve: in the 45 days before a woman with children in her care dies of hunger, what does she gather, hold, eat and pass to her children through exchange, against other mothers in her camp who live through the same days?
**Pre-registered:** 2026-11-16
**Script:** probes/mothersprobe.mjs
**Code:** as exp007 (past `267c629`, uncommitted; no model change).
**Settings:** as saved in the colonies, except `--set injury.minorCut=0.6`. Starts from
`exp002/limit_s1_y30` run 7 years and `exp002/limit_s2_y10` run 10 years (exp007's colonies and
spans). Runs `exp002_limit_s1_y30`, `exp002_limit_s2_y10`. The probe wraps nothing in the model.
**Seeds / reps / length:** the two colonies, one run each, 7 and 10 years.
**Measures:** for every woman with children alive in her care, a daily record over the last 45
days: her evening food level; food held after the evening (hand and store); food gathered;
her net food through exchange (gifts and barter, out negative); her charges' net food through
exchange, their mean food level, their number and infants; her hours after care. Food in
food-level units. For each such woman dead of hunger: her window, and the same days for up to
two other women with children in her camp alive at the end.

**Results (raw, 2026-11-16):** both runs complete (`results/exp008_mothers-starve/`;
`python probes/exp008sum.py`, which prints each case too).
- Cases: 9 mothers dead of hunger (s1), with 18 peer windows; 15 (s2), with 24.
- Each cell is the daily mean over the window's first 30 days → its last 15. "Ate" is by
  balance: held before + gathered + exchange net − held after.

| | s1 dead | s1 peers | s2 dead | s2 peers |
|---|---|---|---|---|
| evening food level | −0.32 → −3.74 | 0.32 → −0.83 | −0.91 → −3.92 | 0.75 → 0.35 |
| food held | 0.59 → 0.00 | 5.11 → 4.47 | 0.53 → 0.00 | 2.61 → 1.00 |
| gathered | 0.52 → 0.43 | 0.63 → 0.54 | 0.62 → 0.57 | 0.74 → 0.68 |
| her net through exchange | −0.36 → −0.33 | −0.36 → −0.32 | −0.36 → −0.44 | −0.35 → −0.35 |
| her charges' net through exchange | 0.52 → 0.49 | 0.48 → 0.47 | 0.61 → 0.63 | 0.55 → 0.56 |
| ate | 0.21 → 0.10 | 0.31 → 0.28 | 0.29 → 0.13 | 0.51 → 0.35 |
| children in care | 3.10 → 3.11 | 2.61 → 2.61 | 3.49 → 3.53 | 2.63 → 2.72 |
| infants in care | 0.88 → 0.89 | 0.62 → 0.61 | 0.82 → 0.80 | 0.61 → 0.58 |
| hours after care | 8.01 → 8.21 | 10.16 → 10.00 | 8.61 → 8.70 | 10.98 → 11.01 |

## exp007 — exp006 with its build fault fixed (a weaned child shares its carer's drinking and also drinks for itself at water where it is): who dies, of what, at what age, from the same colonies and spans; and were the women who starve carers?
**Pre-registered:** 2026-11-16
**Script:** probes/deathprobe.mjs (as exp006).
**Code:** past `267c629` (uncommitted): exp006's three changes, with change 1 fixed: a child
shares its carer's drinking (her evening water) as before, and from weaning also drinks for
itself at water anywhere it was with her (`followCarer`, `dependentEvening`). Smoke PASS,
including a check that fails on exp006's build (child water −0.3 with its carer at 0.9).
**Settings:** as saved in the colonies, except `--set injury.minorCut=0.6`. Starts from
`exp002/limit_s1_y30` run 7 years and `exp002/limit_s2_y10` run 10 years. Runs
`exp002_limit_s1_y30`, `exp002_limit_s2_y10`.
**Seeds / reps / length:** the two colonies, one run each, 7 and 10 years.
**Measures:** as exp006. Compared against exp005 and exp002 over the same years.

**Results (raw, 2026-11-16):** both runs complete (`results/exp007_self-care-fixed/`;
`python probes/exp005sum.py exp007_self-care-fixed`); saved `_parameters.injury.minorCut` 0.6.

| group | s1 hunger | s1 injury | s1 old age | s1 thirst | s2 hunger | s2 injury | s2 old age | s2 thirst |
|---|---|---|---|---|---|---|---|---|
| infant | 8 | 0 | 0 | 0 | 12 | 0 | 0 | 0 |
| child 2–14 | 17 | 0 | 0 | 0 | 40 | 0 | 0 | 0 |
| woman 15–44 | 9 | 1 | 0 | 0 | 14 | 2 | 0 | 0 |
| man 15–44 | 6 | 0 | 1 | 4 | 2 | 1 | 1 | 0 |
| woman 45+ | 1 | 1 | 5 | 0 | 1 | 1 | 1 | 0 |
| man 45+ | 2 | 1 | 5 | 0 | 2 | 0 | 4 | 0 |

s1: 61 deaths; s2: 81.
- Thirst, s1: four men aged 17–31, all on day 4.08 y, food 1, none hurt. s2: none.
- Women dead, as they woke that day: with children in their care 11 of 17 (s1), 18 of 19 (s2).
  Of those dead of hunger: 9 of 10 (s1), 15 of 15 (s2). None hurt.
- Children dead of hunger, carer alive / mother alive: s1 17 / 9 of 25; s2 40 / 22 of 52.
- Hunger deaths by quarter of the year (0 = the colony's year start, spring), s1: 11 / 6 / 1 /
  25; s2: 30 / 2 / 15 / 24.
- s1 adult hunger deaths cluster at years 0.94–0.98 (5), 2.96–3.02 (6), 4.75–4.91 (3).
- Census (alive/adults/children/infants/women with charges):
  - s1: y0 163/99/64/15/23 → y7 136/77/59/8/16.
  - s2: y0 151/77/74/17/29 → y10 112/64/48/4/13.
- Against exp005 (same colonies and spans): child thirst 0 vs 13 (s1), 0 vs 9 (s2); adult hunger
  18 vs 17, 19 vs 22; child hunger (infants included) 25 vs 15, 52 vs 47; alive at the end 136
  vs 136, 112 vs 97. exp002, the same years: adult hunger 11, 3; child hunger 29, 49; alive 145,
  128.

## exp006 — With weaned children drinking on their own, care never taking a carer's drinking hours, and a minor injury keeping 60% of the day (all 2026-11-16), who dies, of what, at what age, from the same colonies and spans as exp005; and were the women who starve carers?
**Pre-registered:** 2026-11-16
**Script:** probes/deathprobe.mjs (since exp006 each death also carries `woke`: as it woke that
day, children alive in its care, injury, hours after care, care, carer id; exp005's `charges`
read 0 because a dead carer's charges are passed on within the day).
**Code:** past `267c629` (uncommitted). Three model changes from exp005:
1. From weaning a child drinks at water anywhere it was with its carer, camp included, whatever
   its carer did (`followCarer`, `dependentEvening`; ODD §7.4 Children drink and eat on their
   own, Decided 2026-11-16, build Default).
2. Care never takes the hours a carer needs to drink, her drink trip; care beyond that lapses
   (`careTaken`, used in `capacity` and the injury forecast; ODD §7.4 A hurt carer puts her own
   recovery first, Decided 2026-11-16, build Default).
3. `injury.minorCut` 0.3 → 0.6 (Default 2026-11-16).
**Settings:** as saved in the colonies, except `--set injury.minorCut=0.6` (a colony's saved
parameters override current defaults, so the new default is set after loading). Starts from `exp002/limit_s1_y30` run 7 years and
`exp002/limit_s2_y10` run 10 years. Runs `exp002_limit_s1_y30`, `exp002_limit_s2_y10`.
**Seeds / reps / length:** the two colonies, one run each, 7 and 10 years.
**Measures:** exp005's, plus `woke` per death. Compared against exp005 and exp002 over the same
years.

**Results (raw, 2026-11-16):** `limit_s1_y30` complete (`results/exp006_self-care/exp002_limit_s1_y30.json`;
`python probes/exp005sum.py exp006_self-care`); saved `_parameters.injury.minorCut` 0.6.
`limit_s2_y10` was stopped part way and saved nothing.
- **Build fault:** change 1 as built dropped a child's sharing of its carer's drinking (her
  evening water, gourd included), so a weaned child away from water did not drink. The fault
  is fixed and re-run as exp007; these numbers are from the faulty build.
- s1, 60 deaths:

| group | hunger | injury | old age | thirst |
|---|---|---|---|---|
| infant | 5 | 0 | 0 | 0 |
| child 2–14 | 12 | 0 | 1 | 13 |
| woman 15–44 | 7 | 0 | 0 | 0 |
| man 15–44 | 1 | 1 | 0 | 0 |
| woman 45+ | 1 | 0 | 5 | 0 |
| man 45+ | 3 | 2 | 9 | 0 |

- Children dead of thirst: ages 2.3–3.6; carer alive 13 of 13, mother alive 12 of 13.
- Women dead, as they woke that day: 8 of 13 had children in their care. Of the 8 dead of
  hunger, 7 had 2–5 children in their care (care 2–4.5 h, hours after care 2.9–12); none hurt.
- Census (alive/adults/children/infants/women with charges): y0 163/99/64/15/23 → y7
  143/83/60/8/18.

## exp005 — Under the projected-need and neediest-first gift rules, who dies, of what, at what age, from the same colonies and spans as exp004: do adults (mothers in particular) die more, and where do the infant, child-thirst and other child hunger deaths come from?
**Pre-registered:** 2026-11-16
**Script:** probes/deathprobe.mjs
**Code:** the same model code as exp004 (working tree past `fefbe89`, or the commit that carries
it if committed first; no model change between).
**Settings:** defaults (as saved in the colonies). Starts from `exp002/limit_s1_y30` run 7 years
and `exp002/limit_s2_y10` run 10 years. Runs `exp002_limit_s1_y30`, `exp002_limit_s2_y10`. The
probe wraps nothing in the model, so a run may differ from exp004's only if exp004's probe drew on
the generator.
**Seeds / reps / length:** the two colonies, one run each, 7 and 10 years.
**Measures:** every death, the day it happens: age, sex, cause, food and water levels, child,
infant, children alive in its care; for a child, carer alive and mother alive. Yearly census:
alive, adults, children, infants, women with children in their care. Tally of cause by age group
(infant; child 2–14; adult 15–44, 45+, by sex). Compared against exp002's seasons table (deaths
by cause, adult and child) over the same years.

**Results (raw, 2026-11-16):** both runs complete (`results/exp005_deaths/exp002_limit_s1_y30.json`,
`exp002_limit_s2_y10.json`; summarizer `probes/exp005sum.py`). Deaths by group and cause:

| group | s1 hunger | s1 injury | s1 old age | s1 thirst | s2 hunger | s2 injury | s2 old age | s2 thirst |
|---|---|---|---|---|---|---|---|---|
| infant | 6 | 0 | 0 | 3 | 12 | 0 | 0 | 3 |
| child 2–14 | 9 | 0 | 0 | 10 | 35 | 0 | 0 | 6 |
| woman 15–44 | 8 | 0 | 0 | 4 | 13 | 1 | 0 | 2 |
| man 15–44 | 0 | 3 | 1 | 0 | 2 | 3 | 0 | 0 |
| woman 45+ | 1 | 0 | 6 | 0 | 4 | 0 | 2 | 1 |
| man 45+ | 8 | 0 | 4 | 0 | 3 | 0 | 6 | 0 |
| all | | | | | | | | |

s1: 63 deaths; s2: 93.
- exp002 over the same years: s1 adult hunger 11, injury 1, old age 13, thirst 1; child hunger
  29, thirst 5. s2 adult hunger 3, injury 4, old age 9, thirst 1; child hunger 49, thirst 4.
- Children dead of thirst with carer alive / mother alive: s1 0/0 of 13, s2 0/0 of 9.
- Children dead of hunger, the same: s1 9/6 of 15, s2 35/19 of 47.
- Thirst deaths by day (a woman and children dying the same day):
  - s1: 0.28 y (F 27.2 and 4 children), 1.54 (F 29.6 and 3), 2.98 (F 27.6 and 3), 5.61 (F 26.4
    and 3). All 17 of s1's thirst deaths are in these four groups.
  - s2: 0.20 (F 31.6 and 2), 0.61 (F 28.6 and 2), 2.95 (F 45.1 and 5).
- Adult hunger deaths in s2 (year, sex, age): 17 of 22 are women, 12 of them aged 29–43 in years
  1.7–4.8.
- **Instrument fault:** "women dead with children in care" reads 0 of 19 (s1) and 0 of 23 (s2).
  The probe reads charges after the day's update, by which time a dead carer's charges have been
  passed on, so this measure is void.
- Census at years 0 and end (alive / adults / children / infants / women with charges):
  - s1: 163/99/64/15/23 → 136/76/60/8/15.
  - s2: 151/77/74/17/29 → 97/56/41/3/13.

## exp004 — With a child's need projected over its coming days (Decided 2026-11-14), do carers holding food feed their hungry children: how many child-days are spent in deficit and at the brink, how often does a day's food pay, and how many children die of hunger, from the same colonies and spans as exp003?
**Pre-registered:** 2026-11-15
**Script:** probes/giftprobe.mjs (since exp004 it also totals child-days past nursing, children's
deaths by cause, births, and the living and adults at the end; exp003's measures unchanged).
**Code:** working tree past `fefbe89` (uncommitted). Two model changes from exp003, both in
`exchange.js`:
1. `needsCost` for a child with a carer, past nursing: its evening, then its coming days one at
   a time to a year at discount 0.99, eating what it holds, nothing coming in, other needs held
   at tonight's; the night that kills costs its evening, every day after it the worst cost (ODD
   §7.4 Gifts to children, Decided 2026-11-14; day-by-day build Default). Before: its evening
   only, plus the worst cost on every projected day if tonight would kill it.
2. `giftsAt`: of those short of a good at a place, the gift that pays its giver most goes first,
   until none pays (ODD §2 Ties, Who is given to first, Decided 2026-11-15). Before: receivers
   in stored order, oldest-born first. Each giver still gives a receiver at most once per good.
**Settings:** defaults (as saved in the colonies). Starts from the same exp002 colonies as
exp003: `exp002/limit_s1_y30` run 7 years, `exp002/limit_s2_y10` run 10 years. Runs
`exp002_limit_s1_y30`, `exp002_limit_s2_y10`. The colonies' children start as the old rule left
them (many deep in deficit), so the first weeks are a transition.
**Seeds / reps / length:** the two colonies, one run each, 7 and 10 years.
**Measures:** exp003's, by the child's level [−6,−5) … [−1,0); plus the totals above; plus, on
days the sum says a day's food pays but the child got none, where the carer's gifts went that
day (another of her charges, another child, an adult, nobody).

**Results (raw, 2026-11-15):** both runs complete (`results/exp004_child-projection/exp002_limit_s1_y30.json`,
`exp002_limit_s2_y10.json`; summarizer `probes/exp004sum.py`). Columns as exp003, plus: days the
sum paid but the child got no food; on those days, the carer's gifts went to another of her
charges / another child / an adult / nobody (a day can count in more than one).

From `limit_s1_y30`, 7 years:

| level | days | in hand | store | got | died | pays | loss | weight | w×gain | carer | paid, got none | charge / child / adult / nobody |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| −6 | 51 | 32 | 0 | 22 | 9 | 10/32 | 0.626 | 0.213 | 1.394 | −0.77 | 3 | 3 / 0 / 0 / 0 |
| −5 | 87 | 64 | 0 | 44 | 0 | 32/66 | 1.246 | 0.193 | 1.104 | 0.26 | 6 | 4 / 2 / 0 / 0 |
| −4 | 104 | 75 | 0 | 44 | 0 | 44/83 | 1.152 | 0.210 | 1.324 | 0.47 | 15 | 11 / 4 / 1 / 0 |
| −3 | 122 | 84 | 0 | 62 | 0 | 49/89 | 0.520 | 0.187 | 1.136 | 0.59 | 17 | 13 / 5 / 0 / 0 |
| −2 | 196 | 155 | 1 | 95 | 0 | 88/163 | 0.910 | 0.207 | 1.290 | 0.55 | 35 | 25 / 13 / 0 / 0 |
| −1 | 502 | 386 | 1 | 258 | 0 | 176/388 | 0.913 | 0.185 | 1.175 | 0.28 | 42 | 34 / 8 / 0 / 0 |
| all | 1062 | 796 | | 525 | 9 | 399/821 | | | | | 118 | |

Totals: child-days past nursing with a carer 127427; children's deaths hunger 15, thirst 13;
births 36; at the end 136 alive, 76 adults.

From `limit_s2_y10`, 10 years:

| level | days | in hand | store | got | died | pays | loss | weight | w×gain | carer | paid, got none | charge / child / adult / nobody |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| −6 | 169 | 95 | 0 | 57 | 35 | 51/134 | 0.423 | 0.240 | 0.869 | 0.64 | 18 | 15 / 3 / 0 / 0 |
| −5 | 218 | 126 | 0 | 95 | 0 | 90/180 | 0.745 | 0.226 | 0.921 | 0.87 | 33 | 26 / 8 / 1 / 0 |
| −4 | 324 | 220 | 0 | 158 | 0 | 116/270 | 0.585 | 0.210 | 0.924 | 0.88 | 31 | 27 / 5 / 1 / 0 |
| −3 | 410 | 266 | 0 | 215 | 0 | 140/334 | 0.610 | 0.223 | 0.958 | 0.90 | 30 | 26 / 5 / 0 / 0 |
| −2 | 714 | 406 | 6 | 400 | 0 | 252/535 | 2.392 | 0.252 | 1.076 | 0.78 | 50 | 43 / 8 / 1 / 0 |
| −1 | 1496 | 859 | 19 | 846 | 0 | 578/1075 | 1.618 | 0.264 | 1.193 | 0.77 | 113 | 95 / 18 / 5 / 0 |
| all | 3331 | 1972 | | 1771 | 35 | 1227/2528 | | | | | 275 | |

Totals: child-days past nursing with a carer 194558; children's deaths hunger 47, thirst 9;
births 39; at the end 97 alive, 56 adults.

Same spans in exp002 (old rule; seasons table of `results/exp002_founding-wave/limit_s{1,2}.json`):
s1 years 30–37, start 163 alive (99 adults), end 145 (87 adults), births 42, children's deaths
hunger 29, thirst 5. s2 years 10–20, start 151 (77 adults), end 128 (80 adults), births 47,
children's deaths hunger 49, thirst 4. In exp003 (old rule, the probe's spans): child-days in
deficit 91475 (s1) and 130165 (s2); died in deficit 27 and 50.

## exp003 — When a child with a carer is in food deficit, does its carer hold food at exchange time, and does the model's gift sum say giving a day's food pays her?
**Pre-registered:** 2026-11-15
**Script:** probes/giftprobe.mjs
**Code:** working tree past `fefbe89` (uncommitted), the same model code as exp001–002.
**Settings:** defaults (as saved in the colonies). Starts from exp002 colonies: `exp002/limit_s1_y30`
(child hunger 11 and 24 in years 31–35 and 36–40) run 7 years; `exp002/limit_s2_y10` (26 and 23
in years 11–15 and 16–20) run 10 years. Runs `exp002_limit_s1_y30`, `exp002_limit_s2_y10`.
The probe calls the model's own cost functions (`costWith`, `needsCost`) before each day's
gifts; if these draw on the generator, the runs diverge from exp002's.
**Seeds / reps / length:** the two colonies above, one run each, 7 and 10 years.
**Measures:** every day a child with a carer (not an infant) is below food level 0, at exchange
time, bucketed by the child's level [−6,−5) … [−1,0): child-days; carer held ≥ one day of the
child's food in hand; in her store; the child got food that day; the child died that day; the
model's gift sum for one day of the child's food in the food she holds most of (her cost of
giving it, her weight on the child, the child's gain, weight × gain, whether it pays: weight ×
gain > her cost); mean carer food level. Up to 400 child-days below −4.5 kept whole.

**Results (raw, 2026-11-15):** both runs complete (`results/exp003_child-gifts/exp002_limit_s1_y30.json`,
`exp002_limit_s2_y10.json`). Columns: child's level; child-days; carer held ≥ 1 day of the
child's food in hand; in store; child got food; child died; gift sum pays / sums run; mean
carer cost of giving; mean weight; mean weight × child gain; mean carer food level.

From `limit_s1_y30`, 7 years:

| level | days | in hand | store | got | died | pays | loss | weight | w×gain | carer |
|---|---|---|---|---|---|---|---|---|---|---|
| −6 | 42933 | 38475 | 110 | 21274 | 24 | 12923/39565 | 1.441 | 0.335 | 105.99 | 0.75 |
| −5 | 13546 | 12777 | 73 | 3589 | 1 | 1453/12891 | 0.769 | 0.327 | 0.036 | 0.89 |
| −4 | 9741 | 9309 | 57 | 2624 | 0 | 925/9356 | 0.970 | 0.333 | 0.033 | 0.97 |
| −3 | 8498 | 8210 | 61 | 2218 | 1 | 835/8241 | 0.765 | 0.333 | 0.030 | 1.00 |
| −2 | 7977 | 7751 | 68 | 2008 | 1 | 796/7728 | 0.638 | 0.335 | 0.026 | 1.02 |
| −1 | 8780 | 8588 | 73 | 2241 | 0 | 895/8498 | 0.635 | 0.332 | 0.023 | 1.03 |
| all | 91475 | 85110 | | 33954 | 27 | 17827/86279 | | | | |

From `limit_s2_y10`, 10 years:

| level | days | in hand | store | got | died | pays | loss | weight | w×gain | carer |
|---|---|---|---|---|---|---|---|---|---|---|
| −6 | 61331 | 53817 | 221 | 30518 | 48 | 17717/55967 | 0.908 | 0.292 | 95.69 | 0.91 |
| −5 | 20689 | 19213 | 134 | 4921 | 2 | 2149/19466 | 0.703 | 0.300 | 0.037 | 0.96 |
| −4 | 14197 | 13339 | 96 | 3343 | 0 | 1429/13514 | 0.745 | 0.297 | 0.033 | 1.00 |
| −3 | 11753 | 11157 | 85 | 2864 | 0 | 1340/11296 | 0.716 | 0.292 | 0.029 | 1.01 |
| −2 | 10787 | 10292 | 82 | 2783 | 0 | 1286/10412 | 0.595 | 0.292 | 0.026 | 1.02 |
| −1 | 11408 | 11029 | 120 | 3115 | 0 | 1467/11081 | 0.617 | 0.295 | 0.023 | 1.03 |
| all | 130165 | 118847 | | 47544 | 50 | 25388/121736 | | | | |

For scale: in exp002 over the same spans, all children alive (infants included) came to
172800 child-days (s1, years 30–37) and 228600 (s2, years 10–20). Year = 360 days.

## exp002 — Starting from 100 adults and no children, does the birth/death wave settle after a generation or two over 40 years, or keep pulsing; and when children die of hunger, did their carers and camp hold food?
**Pre-registered:** 2026-11-14
**Script:** probes/carryprobe.mjs (as for exp001, plus births, the age profile, the hunger trace
and colony saves; changes made 2026-11-14 before this run)
**Code:** working tree past `fefbe89` (uncommitted), the same model code as exp001.
**Settings:** defaults; arm `limit`. Fresh worlds (100 adults, ages uniform 15–45, no children;
ODD §5 Starting ages). `--save`: colony every 10 years (`limit_s<seed>_y{10,20,30,40}`), as
candidate burn-in starts.
**Seeds / reps / length:** seeds 1, 2, 3; one run each (`limit_s1..3`); 40 years.
**Measures:** the exp001 season rows, plus births per season and the age profile (5-year bins,
the last 60+). For each child that dies of hunger, on the day it died: its age, infant or not,
food-days it held, mother alive; its carer (alive, is the mother, food level, food-days held,
other children in care); its carer's camp (adults, food-days held by them, per adult).
Food-days include stores; caches lying in the world are only in the season total.

**Results (raw, 2026-11-14):** all three runs complete (`results/exp002_founding-wave/limit_s{1,2,3}.json`,
colonies `limit_s<seed>_y{10,20,30,40}.colony.bin`). Summed by `probes/exp002sum.py` (per year)
and an inline 5-year sum of the same JSON.

By 5-year span: alive/adults at its end, births, child hunger deaths, adult hunger deaths, other deaths.

| years | s1 | s2 | s3 |
|---|---|---|---|
| 1–5 | 160/98, 63, 1, 0, 2 | 150/93, 57, 0, 0, 7 | 158/95, 63, 0, 0, 5 |
| 6–10 | 165/90, 49, 36, 3, 5 | 151/77, 52, 29, 6, 16 | 127/80, 46, 61, 10, 6 |
| 11–15 | 143/78, 25, 23, 1, 23 | 142/71, 27, 26, 1, 9 | 115/71, 16, 15, 1, 12 |
| 16–20 | 139/91, 18, 6, 1, 15 | 128/80, 20, 23, 2, 9 | 113/73, 12, 4, 1, 9 |
| 21–25 | 151/98, 25, 3, 2, 8 | 135/76, 35, 9, 5, 14 | 114/77, 18, 10, 1, 6 |
| 26–30 | 163/99, 36, 5, 3, 16 | 114/68, 25, 19, 9, 18 | 115/75, 18, 0, 1, 16 |
| 31–35 | 162/92, 31, 11, 3, 18 | 107/65, 21, 6, 4, 18 | 125/69, 28, 1, 2, 15 |
| 36–40 | 149/89, 34, 24, 11, 12 | 96/61, 23, 6, 6, 22 | 128/67, 28, 4, 0, 21 |

Children alive at year end, s1: peak 84 (year 8), low 45 (year 22), peak 75 (year 33), 60 (year 40).
s2: peak 77 (year 9), 35 (year 40). s3: peak 73 (year 7), low 31 (year 24), 61 (year 40).

Age profile (5-year bins, last 60+):

| year | s1 | s2 | s3 |
|---|---|---|---|
| 10 | 41 34 0 0 0 21 14 20 14 11 10 0 0 | 41 33 0 0 0 11 18 14 10 13 11 0 0 | 28 19 0 0 0 11 17 16 18 6 12 0 0 |
| 20 | 14 17 17 22 0 0 0 17 9 14 13 10 6 | 19 17 12 19 0 0 0 9 16 11 9 10 6 | 11 14 15 12 0 0 0 9 14 13 14 5 6 |
| 30 | 33 20 11 15 14 21 0 0 0 15 7 11 16 | 17 18 11 13 7 9 0 0 0 6 12 7 14 | 17 16 7 9 11 10 0 0 0 8 12 11 14 |
| 40 | 30 13 17 16 5 13 12 14 0 0 0 13 16 | 17 12 6 12 9 9 5 7 0 0 0 5 14 | 28 22 11 14 6 8 8 10 0 0 0 8 13 |

Child hunger trace (s1 / s2 / s3):
- Deaths traced: 109 / 118 / 95; infants 13 / 16 / 10, older 96 / 102 / 85. None had no carer.
- Infants: carer is the mother 13/13, 15/16, 10/10; carer alive at the day's end 0 in every
  case; carer food-days held 0 (median), carer food level −6 (median); camp held ≥ 1 food-day
  per adult 8/13, 12/16, 2/10 (median per adult 2.3, 4.7, 0.3).
- Older children: carer is the mother 83/96, 85/102, 78/85; carer alive 96/96, 102/102, 85/85;
  carer held ≥ 1 food-day 4, 3, 5 (median 0); carer food level ≥ 0.5: 71, 67, 39; 0–0.5: 8, 20,
  23; below 0: 17, 15, 23 (median 0.76, 0.65, 0.46; full is 1, death at −6); carer's other
  children in care, median 1; camp held ≥ 1 food-day per adult 28/96, 29/102, 16/85 (median 0);
  child held ≥ 1 food-day 0 in every case; median age 5.26, 6.33, 4.72.

## exp001 — Does counting the children she already has hold back mothers with full hands, and do fewer children die of hunger over 10 years?
**Pre-registered:** 2026-11-14
**Script:** probes/carryprobe.mjs
**Code:** working tree past `fefbe89` (uncommitted): fetch trips, learned gear returns, and the
mother's crowding cost (`crowding` in `src/life.js`; ODD §7.4 She counts the children she
already has, Decided 2026-11-13).
**Settings:** defaults; arm `limit` (carrying limits on). Fresh worlds, no saved colony.
**Seeds / reps / length:** seeds 1, 2, 3; one run each (`limit_s1`, `limit_s2`, `limit_s3`);
10 years.
**Measures:** one row a season: alive, adults, food held per adult, camp moves, food lying,
gear held and known, deaths by cause, fetch trips, learned gathering returns (`rbare`,
`rbasket`, `rbag`), and the monthly weighings by children in her care (0, 1, 2, 3+):
weighings, found a child worth it, would have without the crowding cost, mean crowding cost (h).
**Baseline (not part of this experiment):** the same probe before the crowding cost, seeds 1–3,
10 years, unregistered: `../analysis/archive/` (`cp_gear10_{1,2,3}.txt`). Child hunger deaths,
years 6–10: 33, 35, 44.

**Results (raw, 2026-11-14):** all three runs complete (`results/exp001_mothers-count/limit_s{1,2,3}.json`).
Summed by `probes/exp001sum.py` (reads the JSON and the baseline files).

Child hunger deaths by year 1–10, and years 6–10:

| seed | baseline | exp001 |
|---|---|---|
| 1 | 0 0 0 0 0 2 4 5 3 19 → 33 | 0 0 0 0 1 0 5 9 14 8 → 36 |
| 2 | 0 0 0 0 0 0 10 10 9 6 → 35 | 0 0 0 0 0 1 20 1 1 6 → 29 |
| 3 | 0 0 0 0 4 0 9 16 12 7 → 44 | 0 0 0 0 0 2 10 27 17 5 → 61 |

At year 10, alive / adults: baseline 162/83, 166/88, 138/80; exp001 165/90, 151/77, 127/80.

All deaths over 10 years, exp001:
- s1: adult hunger 3, adult injury 4, adult old age 3, child hunger 37
- s2: adult hunger 6, adult injury 7, adult old age 8, adult thirst 2, child hunger 29, child thirst 6
- s3: adult hunger 10, adult injury 3, adult old age 7, child hunger 61, child old age 1

Weighings over 10 years, by children in her care: [weighings, found a child worth it, would have
without the crowding cost, mean crowding cost h]:

| seed | 0 | 1 | 2 | 3+ |
|---|---|---|---|---|
| 1 | 330, 298, 303, 608 | 276, 215, 223, 897 | 133, 106, 106, 480 | 42, 33, 33, 526 |
| 2 | 338, 313, 317, 301 | 238, 178, 184, 1116 | 145, 116, 122, 459 | 22, 22, 22, 997 |
| 3 | 348, 266, 270, 598 | 371, 234, 241, 821 | 132, 68, 69, 715 | 12, 7, 8, 1407 |
