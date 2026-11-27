// The gift sum, for adults and children alike (exp021, 2026-11-18). Starts from a saved colony
// and, on every `--every`th day (default 5), at each hex's gifts (a wrapper on `giftsAt`), takes
// every hungry receiver there (food level below `--below`, default 0.3 = a day's food; infants
// excluded, they live on milk) and every adult there who holds food, and works the model's own
// gift sum (exchange.js giftsAt; ODD §2 Ties, §7.4) for one day of the receiver's food
// (foodDecay × foodScale) in the food the giver holds most of, capped by what it holds:
//   terms   giftTerms(i, j): null when i will not consider it (no trust, or a grudge)
//   weight  the giver's weight on the receiver (its tie; its own child: weightOn; another's
//           child: its tie to the child's keeper)
//   gain    the receiver's need cost now less with the gift (needsCost: an adult's evening and
//           projection; a child with a carer, its evening and coming days with nothing coming in)
//   loss    the giver's cost with the gift less without (costWith, belonging as the gift moves it)
//   pays    weight × gain > loss (the rule)
// Receiver classes: adult woman, adult man, giver's own child, another's child. Also per adult
// on the same days: its number of ties, the largest weight on one, the sum of its weights, and
// its weight on a child of its own (expectedChildWeight).
// Every value the sum caches or fades (ties, the daily bond sum, hour costs, marginal values,
// inflows) is saved before and restored after, so the run is the run without the probe:
// `--nohook` runs it with no measurement, and the end-of-run fingerprint must match.
//   node probes/giftsum.mjs --exp expNNN --from expNNN/<run> --years N [--every 5] [--below 0.3]
import { loadSim, openExperiment, flag, has, resolveColony, beat } from '../exp.mjs';
const P = loadSim();
const { loadColony } = await import('../colony.mjs');
const fromRef = flag('from'), years = +flag('years', 5), days = +flag('days', 0), every = +flag('every', 5), below = +flag('below', 0.3);
const nohook = has('nohook'), norestore = has('norestore'), perturb = has('perturb');   // --perturb: one extra random draw on day 1, proves the fingerprint can fail
const { db, ex } = await openExperiment('probes/giftsum.mjs');   // first: --register exits here
const w = loadColony(resolveColony(fromRef));
const run = ex.run(P, { name: fromRef.replace('/', '_') + (nohook ? '_nohook' : ''), from: fromRef, years, every, below, nohook });
await run.start();
const Y = P.year.days, T = days || years * Y, G = P.goods, N = P.needs, r4 = (x) => +x.toFixed(4);
const lvl = (h) => FOODS.reduce((s, g) => s + (h[g] || 0) * G[g].restores, 0);

// save and restore everything the sum may cache or fade
function snap(agents) {
  return agents.map((a) => ({ a, costs: a.costs, mu: a.mu, inflow: a._inflow, inflowDay: a._inflowDay, bondDay: a._bondDay, bondSum: a._bondSum,
    ties: [...a.ties].map(([k, t]) => [k, { ...t }]) }));
}
function restore(S) {
  if (norestore) return;
  for (const s of S) {
    const a = s.a;
    a.costs = s.costs; a.mu = s.mu; a._inflow = s.inflow; a._inflowDay = s.inflowDay; a._bondDay = s.bondDay; a._bondSum = s.bondSum;
    const keep = new Set(s.ties.map(([k]) => k));
    for (const k of [...a.ties.keys()]) if (!keep.has(k)) a.ties.delete(k);
    for (const [k, t] of s.ties) { const cur = a.ties.get(k); if (cur) Object.assign(cur, t); else a.ties.set(k, t); }
  }
}

const sums = [];   // [day, cls, jFood, iF, iAge, terms, weight, gain, loss, pays, x]
const ties = [];   // [day, F, age, nTies, maxW, sumW, childW]
const CLS = { F: 0, M: 1, own: 2, other: 3 };
let measureDay = false, seenPairs = new Set();   // each giver-receiver pair once a day
const gi0 = globalThis.giftsAt;
if (!nohook) globalThis.giftsAt = function (world, here) {
  if (measureDay) {
    const recv = here.filter((j) => !(j.child && isInfant(j)) && j.need.food < below);
    const givers = here.filter((i) => !i.child && !i.carer && FOODS.some((g) => i.hold[g] > 0));
    if (recv.length && givers.length) {
      const S = snap([...new Set([...here, ...here.map((j) => j.keeper).filter(Boolean)])]);
      const day = world.day;
      for (const j of recv) {
        const cls = !j.child ? (j.female ? 'F' : 'M') : null;
        for (const i of givers) {
          if (i === j || seenPairs.has(i.id + '>' + j.id)) continue;
          seenPairs.add(i.id + '>' + j.id);
          const c = cls || (isParent(i, j) ? 'own' : 'other');
          const g = FOODS.filter((f) => i.hold[f] > 0).sort((a, b) => i.hold[b] * G[b].restores - i.hold[a] * G[a].restores)[0];
          const x = Math.min(i.hold[g], N.foodDecay * foodScale(j) / G[g].restores);
          const terms = giftTerms(i, j, day);
          if (!terms) { sums.push([day, CLS[c], r4(j.need.food), i.female ? 1 : 0, r4(i.ageDays / Y), 0, 0, 0, 0, 0, r4(x * G[g].restores)]); continue; }
          const gain = needsCost(j, world, j.hold) - needsCost(j, world, { ...j.hold, [g]: j.hold[g] + x });
          const before = costWith(i, world, i.hold), hold2 = { ...i.hold }; hold2[g] -= x;
          const loss = costWith(i, world, hold2, terms.parent ? i.need.belonging : i.belongingIfGave((terms.via || j).id, day)) - before;
          sums.push([day, CLS[c], r4(j.need.food), i.female ? 1 : 0, r4(i.ageDays / Y), 1, r4(terms.weight), r4(gain), r4(loss),
            terms.weight * gain > loss ? 1 : 0, r4(x * G[g].restores)]);
          restore(S);
        }
      }
      restore(S);
    }
  }
  return gi0(world, here);
};

for (let d = 1; d <= T; d++) {
  beat(d, T, ex.label + ' ' + run.name + ' year ' + (d / Y).toFixed(1));
  measureDay = !nohook && d % every === 0; seenPairs = new Set();
  if (perturb && d === 1) w.rng();
  w.update();
  if (measureDay) {
    const S = snap(w.agents);
    for (const a of w.agents) {
      if (a.child) continue;
      let s = 0, m = 0;
      for (const [k] of a.ties) { const wt = a.tieWeight(k, w.day); s += wt; if (wt > m) m = wt; }
      ties.push([w.day, a.female ? 1 : 0, r4(a.ageDays / Y), a.ties.size, r4(m), r4(s), r4(expectedChildWeight(a, w.day))]);
    }
    restore(S);
  }
  if (!w.agents.length) break;
}
// fingerprint: the run is the same with and without the probe only if these match
const fp = { day: w.day, alive: w.agents.length, dead: w.dead.length, food: r4(w.agents.reduce((s, a) => s + a.need.food + lvl(a.hold), 0)),
  gifts: Object.fromEntries(Object.entries(w.giftAmounts || {}).map(([g, q]) => [g, r4(q)])) };
console.log('fingerprint', JSON.stringify(fp), 'sums', sums.length, 'ties', ties.length);
await run.save({ fingerprint: fp, cols: { sums: ['day', 'cls(F,M,own,other)', 'jFood', 'iF', 'iAge', 'terms', 'weight', 'gain', 'loss', 'pays', 'x'],
  ties: ['day', 'F', 'age', 'nTies', 'maxW', 'sumW', 'childW'] }, sums, ties });
await db.close();
