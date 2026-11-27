// Who works at what, and where each one's goods come from (exp022, 2026-11-18). Starts from a
// saved colony and, without changing the model, records for every adult every day:
//  - hours by activity: each stop of the day's plan (ACT_NAMES), walking (the day's busy hours
//    less its stops' hours: the walk out, between stops and home), the morning's walk moving camp,
//    care (careTaken, as `capacity()` takes it), and the waking hours left (rest or idle);
//  - goods it took itself (production): what `world.take` gives it during its own day (gathering,
//    its weaned children's help counted as its own, drinking), its snares' catch, the meat it
//    takes up at a kill, the grain it reaps; goods picked up lying away from camp ("found");
//  - gifts and barter in and out (as probes/flows.mjs: a wrapper on `bookGift` completed by the
//    `giftAmounts` tally; barter from `world.tradesToday`).
// Food in food-level units (amount × restores); wood and water in units.
// Kept:
//  - per adult and season (`rows`): hours by activity summed, days, flows, and the day-to-day
//    sums below; with trustPromises, what campmates promised it and how much they kept, by
//    class, and its mean trust in promises (`trust`, [sum, days]); its belonging at the end of
//    each day (`bel`, [sum, days at full]);
//  - day-to-day: each day's work mix over groups (forage, hunt, wood, water, farm, make, other,
//    care; walking left out), compared by d = ½ Σ|p − q| (0 the same mix, 1 nothing in common)
//    with its own mix the day before (`self`), with every other adult in its camp that day
//    (`camp`), and with its mate (a living child in common) when in the same camp (`mate`);
//  - per adult (`seq`): its main group each day, one character a day;
//  - `sample`: the group hours of every adult on the days of one 28-day window in each season of
//    the second year.
// Checks: the fingerprint (as probes/giftsum.mjs) with and without the probe (`--nohook`); and
// production against the model's own tally `got` (food gathered, snared and hunted, bare-handed
// equivalent: a tool's share divided out; reaped grain and children's help left out), which it
// can never fall below and equals on days with neither (`chk`).
//   node probes/labor.mjs --exp expNNN --from expNNN/<run> --years N [--days D] [--nohook]
//     [--set a.b=v,...] [--arm name] [--whykept]
import { loadSim, openExperiment, flag, has, resolveColony, beat } from '../exp.mjs';
const P = loadSim();
const { loadColony } = await import('../colony.mjs');
const fromRef = flag('from'), years = +flag('years', 5), days = +flag('days', 0), nohook = has('nohook'), perturb = has('perturb');
const { db, ex } = await openExperiment('probes/labor.mjs');
const w = loadColony(resolveColony(fromRef));
// --set a.b=v[,c.d=w]: parameters over the colony's (values as JSON), and an arm name for the run
const sets = (flag('set', '') || '').split(',').filter(Boolean);
for (const s of sets) {
  const [k, v] = s.split('='), ks = k.split('.');
  let o = P;
  for (const x of ks.slice(0, -1)) o = o[x];
  if (!(ks[ks.length - 1] in o)) throw new Error('no parameter ' + k);
  o[ks[ks.length - 1]] = JSON.parse(v);
}
const arm = flag('arm', '');
const run = ex.run(P, { name: fromRef.replace('/', '_') + (arm ? '_' + arm : '') + (nohook ? '_nohook' : ''), from: fromRef, years, nohook, set: sets });
await run.start();
const Y = P.year.days, T = days || years * Y, G = P.goods, I = P.injury;
const r3 = (x) => +x.toFixed(3), r4 = (x) => +x.toFixed(4);
const lvl = (h) => FOODS.reduce((s, g) => s + (h[g] || 0) * G[g].restores, 0);
const SEAS = ['spring', 'summer', 'autumn', 'winter'];

// ── activity groups ──
const GROUPS = ['forage', 'hunt', 'wood', 'water', 'farm', 'make', 'other', 'care'];
const GCHAR = 'FHWDAMOC';   // forage, hunt, wood, drink (water), agriculture, make, other, care; '-' no work; ' ' absent
const groupOf = {};
for (const n of ['greens', 'seeds', 'roots', 'nuts', 'smallgame', 'gourds']) groupOf[n] = 'forage';
for (const n of ['hunt', 'snare']) groupOf[n] = 'hunt';
groupOf.wood = 'wood'; groupOf.drink = 'water';
for (const n of ['sow', 'reap']) groupOf[n] = 'farm';
for (const n of ['craft', 'build', 'tinker', 'process']) groupOf[n] = 'make';
for (const n of ['scout', 'quarry', 'dig', 'fibre', 'fetch']) groupOf[n] = 'other';
const RES_GOOD = { seeds: 'grain', smallgame: 'meat', gourds: 'gourdFruit' };   // otherwise the resource's own name
const KINDS = ['food', 'wood', 'water'];
const kindOf = (g) => FOOD_SET[g] ? 'food' : (g === 'wood' || g === 'water') ? g : null;
const amt = (g, q) => FOOD_SET[g] ? q * G[g].restores : q;

// ── today, per agent ──
let today = new Map();
const blank = () => ({ hours: null, prod: { food: 0, wood: 0, water: 0 }, found: { food: 0, wood: 0, water: 0 },
  gIn: { food: 0, wood: 0, water: 0 }, gOut: { food: 0, wood: 0, water: 0 }, bIn: { food: 0, wood: 0, water: 0 }, bOut: { food: 0, wood: 0, water: 0 },
  arm: null, lack: { food: 0, wood: 0, water: 0 }, want: { food: 0, wood: 0, water: 0 }, pGive: { food: 0, wood: 0, water: 0 }, pSell: { food: 0, wood: 0, water: 0 },
  prom: { food: 0, wood: 0, water: 0 }, kept: { food: 0, wood: 0, water: 0 }, trust: null,
  hIn: { food: 0, wood: 0, water: 0 }, hOut: { food: 0, wood: 0, water: 0 } });   // the hearth: drawn, put in (class units)
const T0 = (a) => today.get(a.id) || (today.set(a.id, blank()), today.get(a.id));
const add = (o, g, q) => { const k = kindOf(g); if (k && q > 0) o[k] += amt(g, q); };

if (!nohook) {
  // production during its own day
  let cur = null;
  const act0 = Agent.prototype.act;
  Agent.prototype.act = function (world) { cur = this; try { return act0.call(this, world); } finally { cur = null; } };
  const take0 = w.take.bind(w);
  w.take = function (res, i, amount) {
    const got = take0(res, i, amount);
    if (cur && res !== 'soil') add(T0(cur).prod, RES_GOOD[res] || res, got);
    return got;
  };
  const snare0 = w.tendSnares.bind(w);
  w.tendSnares = function (a, hex, hours) { const got = snare0(a, hex, hours); add(T0(a).prod, 'meat', got); return got; };
  const takeUp0 = w.takeUp.bind(w);
  w.takeUp = function (a, g, q) { const got = takeUp0(a, g, q); add(T0(a).prod, g, got); return got; };   // only at a kill (settleHunts)
  const reap0 = w.reap.bind(w);
  w.reap = function (a, hex, want) { const got = reap0(a, hex, want); add(T0(a).prod, 'grain', got); return got; };
  const pick0 = w.pickUp.bind(w);
  w.pickUp = function (a, hex, home) {
    if (home) return pick0(a, hex, home);
    const before = { ...a.hold }; const r = pick0(a, hex, home);
    for (const g in a.hold) if (a.hold[g] > (before[g] || 0)) add(T0(a).found, g, a.hold[g] - (before[g] || 0));
    return r;
  };
  // hours, read at the evening before `consume` clears the morning's walk
  const cons0 = Agent.prototype.consume;
  Agent.prototype.consume = function (world) {
    if (!this.child) {
      const h = {};
      let stops = 0;
      for (const s of this.plan || []) { const n = ACT_NAMES[s.act]; h[n] = (h[n] || 0) + s.hours; stops += s.hours; }
      h.walk = Math.max(0, this.busy - stops);
      h.moveCamp = this.walked || 0;
      const waking = workingHours(this) * (this.hurt > 0 ? I.minorCut : 1);
      h.care = careTaken(this, waking - this.walked);
      h.free = Math.max(0, waking - h.moveCamp - h.care - this.busy);
      T0(this).hours = h;
    }
    return cons0.call(this, world);
  };
  // planning for others (exchange.planForOthers, ODD §7.6 2026-11-18): which use of the end
  // holdings scores its chosen route best (keep, a gift arm or a barter arm), and the lack it
  // planned against (gift slots by class; lack among campmates who trade). Re-scores the chosen
  // route once with the arms read; the planner draws no random numbers, so the run is unchanged.
  const plan0 = globalThis.planDay;
  globalThis.planDay = function (a, world) {
    const plan = plan0(a, world), D = a.demand, t = T0(a);
    if (!D || !plan.length || plan.out) { t.arm = !D ? 'none' : plan.out ? 'out' : 'keep'; return plan; }
    for (const c of KINDS) { for (const sl of D.gift[c]) t.lack[c] += sl.q; t.want[c] = D.want[c]; }
    a.demand = null;
    const cKeep = planCost(a, world, plan.slice(), true);
    a.demand = D;
    let cg = Infinity, cb = Infinity;
    const g0 = globalThis.giveArm, b0 = globalThis.barterArm;
    globalThis.giveArm = function (...x) { const c = g0(...x); cg = Math.min(cg, c); return c; };
    globalThis.barterArm = function (...x) { const c = b0(...x); cb = Math.min(cb, c); return c; };
    try { planCost(a, world, plan.slice(), true); } finally { globalThis.giveArm = g0; globalThis.barterArm = b0; }
    t.arm = cg < cKeep - 1e-9 && cg <= cb ? 'give' : cb < cKeep - 1e-9 ? 'barter' : 'keep';
    return plan;
  };
  // what each adult said at camp it would give (by class) and sell (by class), from pledge()
  const pledge0 = globalThis.pledge;
  globalThis.pledge = function (a, world, plan) {
    const tot = () => { const o = { food: 0, wood: 0, water: 0 }; if (world.pledges) for (const p of world.pledges.values()) for (const c of KINDS) o[c] += p[c]; return o; };
    const g0 = tot(), s0 = { ...(world.pledgedSale || {}) };
    const r = pledge0(a, world, plan);
    const g1 = tot(), t = T0(a);
    for (const c of KINDS) { t.pGive[c] += g1[c] - g0[c]; t.pSell[c] += ((world.pledgedSale || {})[c] || 0) - (s0[c] || 0); }
    return r;
  };
  // promises (exchange.trustPromises, ODD §7.6 2026-11-18): what campmates promised it this
  // morning and how much of it they gave this evening, by class (food-levels), read just before
  // the model learns from them; then its mean trust in promises over the ties that have one
  const learn0 = globalThis.learnReliability;
  globalThis.learnReliability = function (world) {
    if (world.promises) for (const a of world.agents) {
      if (a.carer || a.child) continue;
      const M = world.promises.get(a.id);
      if (!M) continue;
      const t = T0(a);
      for (const [bid, pr] of M) {
        const got = a.gotBy && a.gotBy.get(bid);
        for (const c of KINDS) { t.prom[c] += pr[c]; t.kept[c] += Math.min(pr[c], (got && got[c]) || 0); }
      }
    }
    const r = learn0(world);
    for (const a of world.agents) {
      if (a.child) continue;
      let s = 0, n = 0;
      for (const tie of a.ties.values()) if (tie.prom) { s += tie.prom.v; n++; }
      if (n) T0(a).trust = [s / n, 1];
    }
    return r;
  };
  // --whykept: why promises to adults go unkept, by promised amount (printed, not saved): the
  // promiser never at a place with it this evening; at the first place they meet (gifts are
  // given at every place an agent was today), the promiser holding none of the class; the one
  // promised not short of any good of the class; else short and held (the gift rule did not
  // give it all)
  if (has('whykept')) {
    globalThis.WHY = { apart: {}, none: {}, notShort: {}, shortHeld: {}, kept: {}, total: {}, heldFilled: {}, heldDeclined: {} };
    const held = new Set();   // promises judged short and held
    // --whykept decomposition: for each promise judged short and held, what the evening gift
    // rule weighs for giving it (the promised amount, at most what the promiser holds of its
    // largest good of the class and the receiver's shortfall of it), against the morning's value
    const evAt = new Map();
    globalThis.WHYD = { declined: {}, kept: {} };   // by class: sums of x (food-levels), own loss, belonging, receiver gain, morning value, n, n paying
    const seenP = new Set();   // promises (receiver|promiser|class) met today, each judged at the first place they meet
    const ofClass = (c) => (c === 'food' ? FOODS : [c]);
    const gifts0 = globalThis.giftsAt;
    globalThis.giftsAt = function (world, here) {
      if (world.promises) for (const j of here) {
        if (j.carer || j.child) continue;
        const M = world.promises.get(j.id);
        if (!M) continue;
        for (const [bid, pr] of M) {
          const i = here.find((x) => x.id === bid);
          if (!i) continue;
          for (const c of KINDS) {
            const key = j.id + '|' + bid + '|' + c;
            if (!(pr[c] > 0) || seenP.has(key)) continue;
            seenP.add(key);
            const k = !ofClass(c).some((g) => i.hold[g] > 0) ? 'none'
              : !ofClass(c).some((g) => shortfall(j, g) > 0) ? 'notShort' : 'shortHeld';
            WHY[k][c] = (WHY[k][c] || 0) + pr[c];
            if (k === 'shortHeld') {
              held.add(key);
              const goods = ofClass(c).filter((g) => i.hold[g] > 0 && shortfall(j, g) > 0);
              const lv = (g) => i.hold[g] * ((PARAMETERS.goods[g] && PARAMETERS.goods[g].restores) || 1);
              const g = goods.sort((a, b) => lv(b) - lv(a))[0], r = (g && PARAMETERS.goods[g] && PARAMETERS.goods[g].restores) || 1;
              const x = g ? Math.min(pr[c] / r, i.hold[g], shortfall(j, g)) : 0;
              if (!g) WHYD.noGood = (WHYD.noGood || 0) + 1;
              const terms = giftTerms(i, j, world.day);
              if (terms && x > 1e-9) {
                const before = costWith(i, world, i.hold), h2 = { ...i.hold, [g]: i.hold[g] - x };
                const own = costWith(i, world, h2) - before;
                const bel = costWith(i, world, h2, terms.parent ? i.need.belonging : i.belongingIfGave((terms.via || j).id, world.day)) - before - own;
                const gain = terms.weight > 0 ? terms.weight * (needsCost(j, world, j.hold) - needsCost(j, world, { ...j.hold, [g]: j.hold[g] + x })) : 0;
                evAt.set(key, { xl: x * r, own, bel, gain, valM: pr.val ? pr.val[c] * Math.min(1, x * r / pr[c]) : 0, w: terms.weight,
                  haveM: pr.have ? pr.have[c] : 0, haveE: ofClass(c).reduce((t, gg) => t + (i.hold[gg] || 0) * ((PARAMETERS.goods[gg] && PARAMETERS.goods[gg].restores) || 1), 0), bel0: Math.abs(bel) < 1e-9 ? 1 : 0,
                  full: i.need.belonging >= 1 - 1e-9 ? 1 : 0, noRoom: (() => { const t = i.tie((terms.via || j).id, world.day); return t.given >= t.kind ? 1 : 0; })(),
                  belM: pr.belM || 0, bel0M: pr.belM0 || 0 });
              }
            }
          }
        }
      }
      return gifts0(world, here);
    };
    const learn1 = globalThis.learnReliability;
    globalThis.learnReliability = function (world) {
      if (world.promises) for (const a of world.agents) {
        if (a.carer || a.child) continue;
        const M = world.promises.get(a.id);
        if (!M) continue;
        for (const [bid, pr] of M) for (const c of KINDS) {
          if (!(pr[c] > 0)) continue;
          if (!seenP.has(a.id + '|' + bid + '|' + c)) WHY.apart[c] = (WHY.apart[c] || 0) + pr[c];
          WHY.total[c] = (WHY.total[c] || 0) + pr[c];
          const got = a.gotBy && a.gotBy.get(bid);
          const kept = Math.min(pr[c], (got && got[c]) || 0);
          WHY.kept[c] = (WHY.kept[c] || 0) + kept;
          // of the unkept part of a short-and-held promise: the one promised no longer short
          // after the evening's gifts (someone else, or another good, filled it), or still short
          if (held.has(a.id + '|' + bid + '|' + c)) {
            const k = (c === 'food' ? FOODS : [c]).some((g) => shortfall(a, g) > 1e-9) ? 'heldDeclined' : 'heldFilled';
            WHY[k][c] = (WHY[k][c] || 0) + (pr[c] - kept);
            const e = evAt.get(a.id + '|' + bid + '|' + c);
            const kk = kept > 1e-9 ? 'kept' : k === 'heldDeclined' ? 'declined' : null;
            if (e && kk) {
              const o = WHYD[kk][c] || (WHYD[kk][c] = { xl: 0, own: 0, bel: 0, gain: 0, valM: 0, w: 0, haveM: 0, haveE: 0, bel0: 0, full: 0, noRoom: 0, n: 0, pays: 0 });
              for (const f of ['xl', 'own', 'bel', 'gain', 'valM', 'w', 'haveM', 'haveE', 'bel0', 'full', 'noRoom']) o[f] += e[f];
              o.n++; if (e.own + e.bel - e.gain < 0) o.pays++;
            }
          }
        }
      }
      seenP.clear(); held.clear(); evAt.clear();
      return learn1(world);
    };
  }
  // gifts
  let pend = null;
  const book0 = globalThis.bookGift;
  // forward every argument: dropping the 5th (days of use, ODD §2 Ties) made each evening gift count 1
  // under this probe, exp027–exp032 (fixed 2026-11-26)
  globalThis.bookGift = function (...x) { pend = { i: x[0], j: x[1] }; return book0(...x); };
  if (!w.giftAmounts) w.giftAmounts = {};
  const tally = w.giftAmounts;
  w.giftAmounts = new Proxy(tally, {
    set(t, g, v) {
      const q = v - (t[g] || 0); t[g] = v;
      if (pend && q > 0) { add(T0(pend.i).gOut, g, q); add(T0(pend.j).gIn, g, q); }
      pend = null;
      return true;
    },
  });
}

// ── mixes ──
const mixOf = (h) => {
  const v = GROUPS.map(() => 0);
  if (!h) return null;
  for (const k in h) { const gr = groupOf[k] || (k === 'care' ? 'care' : null); if (gr) v[GROUPS.indexOf(gr)] += h[k]; }
  const s = v.reduce((x, y) => x + y, 0);
  return s > 1e-9 ? v.map((x) => x / s) : null;
};
const dis = (p, q) => 0.5 * p.reduce((s, x, k) => s + Math.abs(x - q[k]), 0);
const mainChar = (h) => {
  if (!h) return '-';
  const v = GROUPS.map(() => 0);
  for (const k in h) { const gr = groupOf[k] || (k === 'care' ? 'care' : null); if (gr) v[GROUPS.indexOf(gr)] += h[k]; }
  let m = -1, b = 0;
  v.forEach((x, k) => { if (x > b + 1e-9) { b = x; m = k; } });
  return m < 0 ? '-' : GCHAR[m];
};
const mates = (i, j) => i.kids.some((c) => c.alive && ((c.mother === i && c.father === j) || (c.mother === j && c.father === i)));

// ── per adult, per season ──
const rows = [], acc = new Map(), seq = new Map(), sample = [], lastMix = new Map();
const campLog = [], deaths = [];   // exp032: camp sizes weekly (do hearths merge?), every death (who dies?)
const storeLog = [];   // exp034: weekly, the stores' food and wood (class units) and the members at camps
const flush = (id) => {
  const r = acc.get(id); if (!r || !r.days) return;
  const o = { id, F: r.F, age: r3(r.age), year: r.year, season: r.season, days: r.days, worked: r.worked,
    hours: Object.fromEntries(Object.entries(r.hours).map(([k, v]) => [k, r3(v)])) };
  for (const f of ['prod', 'found', 'gIn', 'gOut', 'bIn', 'bOut', 'lack', 'want', 'pGive', 'pSell', 'prom', 'kept', 'hIn', 'hOut']) o[f] = Object.fromEntries(KINDS.map((k) => [k, r3(r[f][k])]));
  o.arm = r.arm;
  o.trust = [r4(r.trust[0]), r.trust[1]];   // [sum over days of its mean promise trust, days with any]
  o.bel = [r4(r.bel[0]), r.bel[1]];         // [sum over days of its belonging, days at full]
  o.ht = [r4(r.ht[0]), r.ht[1]];            // [sum over days of its trust in the hearth, days]
  for (const f of ['self', 'camp', 'mate']) o[f] = [r4(r[f][0]), r[f][1]];   // [sum of d, n]
  rows.push(o); acc.delete(id);
};
const sampleDay = (d) => { const y = Math.floor((d - 1) / Y), dy = (d - 1) % Y, q = Math.floor(dy / (Y / 4)); return y === 1 && dy - q * (Y / 4) < 28; };

let lastSeason = null, seen = w.dead.length, d0 = w.day;
const chk = { n: 0, below: 0, equal: 0 };   // adult-days; production below got (never); equal to it
for (let d = 1; d <= T; d++) {
  beat(d, T, ex.label + ' ' + run.name + ' year ' + (d / Y).toFixed(1));
  today = new Map();
  if (perturb && d === 1) w.rng();
  w.update();
  if (nohook) { if (!w.agents.length) break; continue; }
  const season = w.season().name, yr = Math.floor((d - 1) / Y);
  if (season !== lastSeason) { for (const id of [...acc.keys()]) flush(id); lastSeason = season; }
  // barter
  const byId = new Map(); for (const a of w.agents) byId.set(a.id, a); for (const a of w.dead.slice(seen)) byId.set(a.id, a);
  for (const t of w.tradesToday || []) {
    const i = byId.get(t.seller), j = byId.get(t.buyer);
    if (!i || !j) continue;
    const r = t.key.split('|')[0] === t.get ? t.p : 1 / t.p, gq = t.qty, lq = t.qty * r;
    add(T0(i).bOut, t.give, gq); add(T0(j).bIn, t.give, gq);
    add(T0(j).bOut, t.get, lq); add(T0(i).bIn, t.get, lq);
  }
  // the hearth's store (ODD §2 Households): put in and drawn, by class, food in food levels
  if (w.hearthToday) for (const [id, h] of w.hearthToday) {
    const a = byId.get(id);
    if (!a) continue;
    for (const k of KINDS) { T0(a).hOut[k] += h.put[k]; T0(a).hIn[k] += h.drew[k]; }
  }
  const adults = [...w.agents, ...w.dead.slice(seen)].filter((a) => !a.child);
  const mixes = new Map();
  for (const a of adults) {
    const f = today.get(a.id) || blank();
    const gotF = FOODS.reduce((x, g) => x + (a.got[g] || 0) * G[g].restores, 0);
    chk.n++; if (f.prod.food < gotF - 1e-6) chk.below++; else if (f.prod.food <= gotF + 1e-6) chk.equal++;
    let r = acc.get(a.id);
    if (!r) { r = { F: a.female ? 1 : 0, age: a.ageDays / Y, year: yr, season, days: 0, worked: 0, hours: {},
      prod: {}, found: {}, gIn: {}, gOut: {}, bIn: {}, bOut: {}, self: [0, 0], camp: [0, 0], mate: [0, 0], trust: [0, 0], bel: [0, 0], ht: [0, 0] };
      for (const k of ['prod', 'found', 'gIn', 'gOut', 'bIn', 'bOut', 'lack', 'want', 'pGive', 'pSell', 'prom', 'kept', 'hIn', 'hOut']) r[k] = { food: 0, wood: 0, water: 0 };
      r.arm = { none: 0, out: 0, keep: 0, give: 0, barter: 0 };
      acc.set(a.id, r); }
    r.days++;
    if (f.hours) for (const k in f.hours) r.hours[k] = (r.hours[k] || 0) + f.hours[k];
    for (const k of ['prod', 'found', 'gIn', 'gOut', 'bIn', 'bOut', 'lack', 'want', 'pGive', 'pSell', 'prom', 'kept', 'hIn', 'hOut']) for (const kk of KINDS) r[k][kk] += f[k][kk];
    if (f.arm) r.arm[f.arm]++;
    if (f.trust) { r.trust[0] += f.trust[0]; r.trust[1]++; }
    r.bel[0] += a.need.belonging; if (a.need.belonging >= 0.999) r.bel[1]++;
    if (a.hearthT != null && w.hearthToday && w.hearthToday.size) { r.ht[0] += a.hearthT; r.ht[1]++; }   // trust in the hearth
    const m = mixOf(f.hours);
    if (m) { r.worked++; mixes.set(a.id, m); const p = lastMix.get(a.id); if (p && p.day === d - 1) { r.self[0] += dis(m, p.m); r.self[1]++; } lastMix.set(a.id, { day: d, m }); }
    // main group, one character a day
    let s = seq.get(a.id);
    if (!s) { s = { id: a.id, F: a.female ? 1 : 0, age0: r3(a.ageDays / Y), d0: d, s: '' }; seq.set(a.id, s); }
    s.s += ' '.repeat(Math.max(0, d - s.d0 - s.s.length)) + mainChar(f.hours);
    if (sampleDay(d) && f.hours) sample.push([d, a.id, a.female ? 1 : 0, r3(a.ageDays / Y), ...GROUPS.map((g) => {
      let x = 0; for (const k in f.hours) if ((groupOf[k] || (k === 'care' ? 'care' : null)) === g) x += f.hours[k]; return r3(x); }), r3(f.hours.walk), r3(f.hours.free)]);
  }
  // the same day, against others in its camp and its mate
  for (const c of w.camps || []) {
    const M = c.members.filter((a) => !a.child && mixes.has(a.id));
    for (let x = 0; x < M.length; x++) for (let y = x + 1; y < M.length; y++) {
      const i = M[x], j = M[y], dd = dis(mixes.get(i.id), mixes.get(j.id));
      for (const a of [i, j]) { const r = acc.get(a.id); r.camp[0] += dd; r.camp[1]++; if (mates(i, j)) { r.mate[0] += dd; r.mate[1]++; } }
    }
  }
  if (d % 7 === 1) campLog.push([d, ...(w.camps || []).map((c) => c.members.length).sort((x, y) => y - x)]);
  if (d % 7 === 1) { let f = 0, wd = 0, n = 0; for (const c of w.camps || []) { n += c.members.length; if (c.store) { f += haveClass(c.store.hold, 'food'); wd += c.store.hold.wood || 0; } } storeLog.push([d, r3(f), r3(wd), n]); }
  for (; seen < w.dead.length; seen++) { const a = w.dead[seen]; deaths.push([d, r3(a.ageDays / Y), a.child ? 1 : 0, a.cause || null]); if (!a.child) flush(a.id); }
  if (!w.agents.length) break;
}
for (const id of [...acc.keys()]) flush(id);
const fp = { day: w.day, alive: w.agents.length, dead: w.dead.length, food: r4(w.agents.reduce((s, a) => s + a.need.food + lvl(a.hold), 0)),
  gifts: Object.fromEntries(Object.entries(w.giftAmounts || {}).map(([g, q]) => [g, r4(q)])) };
if (globalThis.WHY) console.log('whykept', JSON.stringify(WHY));
if (globalThis.WHYD) console.log('whyparts', JSON.stringify(WHYD));
console.log('fingerprint', JSON.stringify(fp), 'rows', rows.length, 'seq', seq.size, 'sample', sample.length, 'check', JSON.stringify(chk));
await run.save({ fingerprint: fp, check: chk, groups: GROUPS, gchar: GCHAR, startDay: d0, rows, seq: [...seq.values()],
  sampleCols: ['day', 'id', 'F', 'age', ...GROUPS, 'walk', 'free'], sample, campLog, deaths, storeLog });
await db.close();
