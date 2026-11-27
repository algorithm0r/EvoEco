'use strict';
// The exchange phase (ODD §3 phase 3): first the hearth at each camp (a common store, put in
// by trust and drawn by tonight's need, ODD §2 Households); then, at every hex where agents met
// today, from what each kept back, gifts, then barter in rounds, one good at a time, scarcest
// first.
//
// Goods: GOODS in tree.js, water included (Chris, 2026-11-03), up to the room in the
// receiver's gourd and pot (ODD §2 water ladder). A barter price is an exchange ratio
// (ODD §7.2) for a pair of goods, quoted one way: for the pair (a, b) with a before b in
// GOODS, `p` is units of a per unit of b. Each pair has its own going rate (n(n−1)/2 of them).
//
// Rules, all from the ODD:
// - Gifts (§7.1, §7.6 Give arm): a tie gives, with no price, whenever giving lowers its own
//   cost, not only to a shortfall tonight — the gift is a trade for belonging (Chris). Its size
//   is what pays the giver most, capped at the receiver's shortfall; it counts toward belonging
//   by its days of the receiver's use (§2 Ties). Strongest ties first; not to someone whose
//   unreturned gifts have passed the giver's limit (the owing balance, §2).
// - Barter (§7.2): each side values a good by the hours it would cost to get it itself,
//   adjusted by need; its fair bid is the geometric middle of its own limit and its estimate of
//   the other's, it bids the better for itself of that and the going rate, and the deal lands
//   at the geometric midpoint of the two bids. Walk-away guard: each side must still gain, by
//   its limit and by its own need (lot by lot, through the same cost the planner uses).
// - Matching (§4.7): rounds per good, scarcest first (wanted ÷ held at the place); holders
//   of that good, in random order, pick the partner and good giving them the largest gain,
//   among at most a dozen partners, known and trusted ones first (Chris, 2026-11-03).

// Room left for good g in the agent's containers (only water needs one so far)
function room(agent, g) { return g === 'water' ? Math.max(0, waterCarried(agent.hold) - agent.hold.water) : Infinity; }

function pairKey(a, b) { return GOODS.indexOf(a) < GOODS.indexOf(b) ? a + '|' + b : b + '|' + a; }

function exchangeDay(world, live) {
  const at = new Map();
  for (const a of live) {
    a.costs = null;                     // hour costs are worked out once per day, when needed
    a.mu = null;                        // marginal values, recomputed when holdings change
    a.tradedToday = false;
    for (const h of a.places) {
      let list = at.get(h);
      if (!list) at.set(h, list = []);
      if (list.indexOf(a) < 0) list.push(a);
    }
  }
  world.tradesToday = [];
  hearthDay(world);   // the hearth's store first; gifts and barter from what is kept back (ODD §2 Households)
  const hexes = [...at.keys()].filter((h) => at.get(h).length > 1);
  shuffleInPlace(hexes, world.rng);
  for (const h of hexes) {
    const here = at.get(h);
    giftsAt(world, here);
    barterAt(world, h, here.filter((a) => !a.carer));   // a child with a carer does not barter
  }
  learnReliability(world);   // planning together: what announced hauls brought back (planner.js)
  // trades seen where one stood: every agent at the hex learns the rate (price norms, §7.2)
  for (const t of world.tradesToday) for (const a of at.get(t.hex)) a.observePrice(t.key, t.p);
  for (const a of live) a.tradeRel += PARAMETERS.exchange.relRate * ((a.tradedToday ? 1 : 0) - a.tradeRel);
  // what it sells by barter in a day, by class: a running mean (ODD §7.6, Decided 2026-11-22)
  if (PARAMETERS.exchange.learnSales) for (const a of live) {
    const S = a.sells || (a.sells = { food: 0, wood: 0, water: 0 }), T = a.soldToday, k = PARAMETERS.exchange.relRate;
    for (const c in S) S[c] += k * ((T ? T[c] : 0) - S[c]);
    a.soldToday = null;
  }
}
// x units of g sold by a today, by class (food in food levels)
function soldAdd(a, g, x) {
  const G = PARAMETERS.goods[g];
  const c = g === 'wood' ? 'wood' : g === 'water' ? 'water' : G && G.restores ? 'food' : null;
  if (!c) return;
  const T = a.soldToday || (a.soldToday = { food: 0, wood: 0, water: 0 });
  T[c] += c === 'food' ? x * G.restores : x;
}

// units a received from b today (planning together learns from them, planner.js)
function received(a, b, units) {
  if (!a.recv) a.recv = new Map();
  a.recv.set(b.id, (a.recv.get(b.id) || 0) + units);
}

function shuffleInPlace(arr, rng) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = rng.int(i + 1);
    const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
  }
  return arr;
}

// ── own valuation ──────────────────────────────────────────────────────────────────────
// Hours per unit of each good: gathered goods at the agent's best known source within reach
// (a trip yields rate × fullness × tool × chunk units for 2 × travel + chunk hours), a food
// out of its season costing what it would cost as the food in season (Stage 5g: hours per unit
// of food); a made good is its recipe's hours plus its inputs' hours, and a processed food its
// input's hours plus the processing.
function hourCosts(agent, world) {
  if (agent.costs) return agent.costs;
  const A = PARAMETERS.agents;
  const reach = agent.capacity() / 2, tr = world.travel(agent.home);
  const out = {};
  for (const act of GATHER) {
    const tool = TOOL_FOR[act], mult = tool && agent.hold[tool] > 0 ? TOOLS[tool].mult : 1;
    const rate = agent.rate(act) * mult;
    let best = Infinity;
    for (let h = 0; h < world.grid.n && world.inSeason(ACT_RES[act]); h++) {
      if (!agent.known[h] || !(tr[h] <= reach)) continue;
      const seen = seenLand(agent, act, h);   // less any thinning expected at a site being scored
      if (!(seen > 0.02)) continue;
      const c = (2 * tr[h] + A.chunk) / (rate * seen * A.chunk);
      if (c < best) best = c;
    }
    out[GOOD_OF[act]] = best;
  }
  foodHours(out);
  out.water = waterHours(agent, world, reach);
  madeHours(out);
  return (agent.costs = out);
}
// Foods that cannot be had now (out of season, or no source known) cost what the cheapest food
// to hand costs, per unit of food (Stage 5g).
function foodHours(out) {
  const G = PARAMETERS.goods;
  let perFood = Infinity;
  for (const k of FOODS) if (out[k] < Infinity) perFood = Math.min(perFood, out[k] / G[k].restores);
  for (const k of FOODS) if (!(out[k] < Infinity)) out[k] = perFood * G[k].restores;
}
// made goods: a recipe's hours plus its inputs'; a processed food, its input's hours per unit
// made plus the processing hours, if cheaper than the food as it stands
function madeHours(out) {
  for (const r in RECIPES) {
    let c = RECIPES[r].hours;
    for (const g in RECIPES[r].inputs) c += RECIPES[r].inputs[g] * out[g];
    out[r] = c;
  }
  for (const p in PROCESSES) {
    const P = PROCESSES[p];
    const c = (out[P.from] + 1 / P.perHour + (P.wood ? P.wood * out.wood : 0)) / P.ratio;
    if (!(out[P.to] <= c)) out[P.to] = c;
  }
}

// Hours per unit of water: a trip to the nearest known water within reach and back, a drink,
// and what its containers carry home.
function waterHours(agent, world, reach) {
  const tr = world.travel(agent.home);
  let best = Infinity;
  for (let h = 0; h < world.grid.n; h++) {
    if (world.waterAt[h] >= 0 && agent.known[h] && tr[h] <= reach) best = Math.min(best, 2 * tr[h]);
  }
  return (best + PARAMETERS.agents.drinkHours) / waterCarried(agent.hold);
}

// Marginal value of one more unit of good g to the agent's cost (tonight plus Keep), by
// central difference on its holdings; cached until its holdings change.
function marginal(agent, world, g) {
  if (!agent.mu) agent.mu = {};
  if (agent.mu[g] != null) return agent.mu[g];
  const d = WHOLE[g] ? 1 : PARAMETERS.exchange.marginalLot, h = agent.hold;
  const lo = { ...h }, hi = { ...h };
  lo[g] = Math.max(0, h[g] - d);
  hi[g] = h[g] + Math.min(d, room(agent, g));
  if (!(hi[g] > lo[g])) return (agent.mu[g] = 0);
  const v = (costWith(agent, world, lo) - costWith(agent, world, hi)) / (hi[g] - lo[g]);
  return (agent.mu[g] = Math.max(0, v));
}

// The agent's own limit for the pair (a, b): units of a that one unit of b is worth to it —
// the hours each would cost it to get, adjusted by need (ODD §7.2). The need part is the
// ratio of marginal values; plain hour costs are a small baseline that decides when its
// needs are flat in both goods.
function ownRatio(agent, world, a, b) {
  const c = hourCosts(agent, world), E = PARAMETERS.exchange;
  const ua = marginal(agent, world, a) + E.hoursBaseline / c[a];
  const ub = marginal(agent, world, b) + E.hoursBaseline / c[b];
  return ub / ua;
}

// Its estimate of another's limit (ODD §7.2): the particular other if it has traded this
// pair with it before, else cost norms (the generalized other: others' rates), as hours.
function estRatio(agent, other, a, b, world) {
  const t = agent.ties.get(other.id), key = a + '|' + b;
  if (t && t.ratio && t.ratio[key]) return t.ratio[key];
  const c = normCosts(agent, world);
  return c[b] / c[a];
}
// (water: no norm of trips is kept, so its own hours stand in)
function normCosts(agent, world) {
  const out = {};
  for (const act of GATHER) {
    const r = agent.yld[act].nn ? agent.yld[act].n : agent.rate(act);
    out[GOOD_OF[act]] = 1 / r;
  }
  for (const k of FOODS) if (out[k] == null) out[k] = Infinity;
  foodHours(out);
  out.water = hourCosts(agent, world).water;
  madeHours(out);
  return out;
}

// What the agent's day ends at with `hold` instead of its current holdings (lower = better).
function costWith(agent, world, hold, belonging) {
  return holdingsCost(agent, world, hold, agent.shelter, agent.busy, agent.drank,
    belonging == null ? agent.need.belonging : belonging, false);
}

// ── gifts ──────────────────────────────────────────────────────────────────────────────
// Units of a good the agent lacks for tonight (a food: food to its set point, counting every
// food it holds, in units of that food; wood for one fire; water to its set point if it has
// not drunk today, up to the room in its containers).
function shortfall(agent, g) {
  const N = PARAMETERS.needs, G = PARAMETERS.goods;
  if (G[g] && G[g].restores) {
    if (isInfant(agent)) return 0;   // lives on milk
    const tonight = agent.need.food - N.foodDecay * foodScale(agent) - N.workBurn * agent.busy;
    let lack = 1 - tonight;
    for (const k of FOODS) lack -= agent.hold[k] * G[k].restores;
    return Math.max(0, lack) / G[g].restores;
  }
  if (g === 'wood') return agent.carer ? 0 : Math.max(0, G.fireWood - agent.hold.wood);   // a child sits at its carer's fire
  if (g === 'water') {
    if (agent.drank || agent.carer) return 0;   // a child drinks with its carer
    const tonight = agent.need.water - N.waterDecay;
    return Math.min(room(agent, g), Math.max(0, 1 - tonight - agent.hold.water));
  }
  return 0;
}

// ── the hearth (ODD §2 Households, Decided — Chris, 2026-11-23/24) ─────────────────────────
// A common store at each camp. Each evening, before gifts and barter, every member sleeping
// at the camp puts in a share of what it brought home today, set by its trust in the hearth
// and lessened by its need (it keeps (1 − t) of what it, with the children it keeps, needs
// tonight, and puts in t of the rest); then the store meets tonight's need, of members and of
// the children they keep, in proportion to need when it is short, with no account of who put
// in what. A draw is a gift from those whose goods were drawn, by share, for ties and
// belonging, with nothing owed back. What is not drawn stays in the store, spoiling as held.
// Trust in the hearth: its mean tie trust in the others at the camp, plus a fading tally of
// the nights the store met its need (the share met), as t = s / (s + half).
var HEARTH_CLASSES = ['food', 'wood', 'water'];
// the classes the store keeps from night to night (water goes back to its vessels each night)
var HEARTH_KEPT = ['food', 'wood'];
function newHearthStore() { return { hold: {}, by: {}, lived: null }; }
// The store's seasons as lived (ODD §2 Households, the look-ahead, Decided 2026-11-26): per
// season, per member-night, what is put in, what its members lack against it, and the value
// per unit to those short (learned only on nights someone is short), at `flowRate`.
function hearthLived(S) {
  if (!S.lived) S.lived = [0, 1, 2, 3].map(() => {
    const o = {};
    for (const c of HEARTH_KEPT) o[c] = { put: newLearned(0), lack: newLearned(0), per: newLearned(0) };
    return o;
  });
  return S.lived;
}
function hearthCare(a, day) {
  const c = a.hcare;
  if (!c) return 0;
  const dt = day - c.last;
  if (dt > 0) { c.v *= Math.exp(-dt / PARAMETERS.exchange.tallyMemory); c.last = day; }
  return c.v;
}
function hearthTrust(a, members, day) {
  let s = 0, n = 0;
  for (const b of members) if (b !== a && !b.carer) { s += a.trust(b.id, day); n++; }
  s = (n ? s / n : 0) + hearthCare(a, day);
  return s / (s + PARAMETERS.hearth.half);
}
// what x lacks of class c tonight with `hold` (as shortfall, any holdings)
function lackClass(x, c, hold) {
  const N = PARAMETERS.needs, G = PARAMETERS.goods;
  if (c === 'food') {
    if (isInfant(x)) return 0;
    const tonight = x.need.food - N.foodDecay * foodScale(x) - N.workBurn * (x.busy || 0);
    let lack = 1 - tonight;
    for (const k of FOODS) lack -= (hold[k] || 0) * G[k].restores;
    return Math.max(0, lack);
  }
  if (x.carer) return 0;   // a child sits at its carer's fire and drinks with it
  if (c === 'wood') return Math.max(0, G.fireWood - (hold.wood || 0));
  if (x.drank) return 0;
  const room = Math.max(0, waterCarried(hold) - (hold.water || 0));
  return Math.min(room, Math.max(0, 1 - (x.need.water - N.waterDecay) - (hold.water || 0)));
}
function goodsOf(c) { return c === 'food' ? FOODS : [c]; }
function unitValue(g) { const G = PARAMETERS.goods[g]; return G && G.restores ? G.restores : 1; }
function keptCharges(a) { return a.charges.filter((ch) => ch.alive && ch.carer === a); }
// a draw from the store booked as a gift from giver to j (to a child: as gifts to children are,
// via its keeper), `share` of one gift, `w` days of use; no owing (nothing is owed back)
function bookDraw(giver, j, keeper, share, w, day) {
  if (j.child && isParent(giver, j)) {
    const t = giver.tie(j.id, day); t.given += share; t.rg += w; t.n += share;
    const u = j.tie(giver.id, day); u.kind += share; u.rk += w; u.n += share;
    return;
  }
  const to = j.child && keeper && keeper !== giver ? keeper : j;
  const t = giver.tie(to.id, day); t.given += share; t.rg += w; t.n += share;
  const u = to.tie(giver.id, day); u.kind += share; u.rk += w; u.n += share;
  if (to !== j) { const v = j.tie(giver.id, day); v.kind += share; v.rk += w; v.n += share; }
}
function hearthDay(world) {
  if (!PARAMETERS.hearth.on || !world.camps) return;
  const day = world.day, live = new Map(world.agents.map((a) => [a.id, a]));
  const rec = world.hearthToday = new Map();   // id -> { put, drew } by class (measures)
  const R = (id) => rec.get(id) || (rec.set(id, { put: { food: 0, wood: 0, water: 0 }, drew: { food: 0, wood: 0, water: 0 } }), rec.get(id));
  if (!world.hearthAmounts) world.hearthAmounts = {};
  for (const camp of world.camps) {
    const M = camp.members.filter((a) => a.alive && !a.out && !a.carer);
    if (!M.length) continue;
    const S = camp.store || (camp.store = newHearthStore());
    // 1. put in
    for (const a of M) {
      const t = a.hearthT = hearthTrust(a, M, day);
      const AM = a.holdAM || {}, kids = keptCharges(a);
      for (const c of HEARTH_CLASSES) {
        const gs = goodsOf(c);
        let haul = 0;
        const hk = gs.map((g) => { const x = Math.max(0, (a.hold[g] || 0) - (AM[g] || 0)); haul += x * unitValue(g); return x; });
        if (!(haul > 1e-9) || !(t > 0)) continue;
        const before = { ...a.hold };
        gs.forEach((g, q) => { before[g] -= hk[q]; });
        let need = lackClass(a, c, before);
        for (const ch of kids) need += lackClass(ch, c, ch.hold);
        const put = t * (haul - Math.min(haul, (1 - t) * need));
        if (!(put > 1e-9)) continue;
        const phi = put / haul;
        gs.forEach((g, q) => {
          const x = phi * hk[q];
          if (!(x > 0)) return;
          a.hold[g] -= x;
          S.hold[g] = (S.hold[g] || 0) + x;
          const by = S.by[g] || (S.by[g] = new Map());
          by.set(a.id, (by.get(a.id) || 0) + x);
        });
        a.mu = null;
        R(a.id).put[c] += put;
      }
    }
    // 2. draw tonight's need, in proportion to need when short
    const short = new Map();   // member -> [lack, met] summed over its short classes
    for (const c of HEARTH_CLASSES) {
      const gs = goodsOf(c), S0 = gs.map((g) => S.hold[g] || 0);
      const A = gs.reduce((s, g, q) => s + S0[q] * unitValue(g), 0);
      const drawers = [], shortC = [];
      let L = 0;
      for (const a of M) {
        const own = lackClass(a, c, a.hold);
        let mine = own;
        if (own > 1e-9) { drawers.push({ j: a, keeper: null, l: own, m: a }); L += own; }
        for (const ch of keptCharges(a)) {
          const l = lackClass(ch, c, ch.hold);
          if (l > 1e-9) { drawers.push({ j: ch, keeper: a, l, m: a }); L += l; mine += l; }
        }
        if (mine > 1e-9) shortC.push(a);
      }
      // the store's season as lived, per member-night (the look-ahead, ODD §2 Households)
      if (HEARTH_KEPT.indexOf(c) >= 0) {
        const Lv = hearthLived(S)[world.seasonIndex][c], r = PARAMETERS.agents.flowRate;
        let put = 0;
        for (const a of M) { const o = rec.get(a.id); if (o) put += o.put[c]; }
        learnOwn(Lv.put, put / M.length, r); learnOwn(Lv.lack, L / M.length, r);
        if (L > 1e-9) {   // the value per unit to those short, as hearthPer (planner.js)
          let gain = 0;
          for (const d of drawers) {
            const h2 = { ...d.j.hold };
            addClass(h2, c, d.l);
            gain += Math.max(0, needsCost(d.j, world, d.j.hold) - needsCost(d.j, world, h2));
          }
          learnOwn(Lv.per, gain / L, r);
        }
      }
      if (!(L > 1e-9)) continue;
      const f = A > 1e-9 ? Math.min(1, A / L) : 0;
      for (const a of shortC) { const s = short.get(a) || [0, 0]; s[0] += 1; s[1] += f; short.set(a, s); }
      if (!(f > 0)) continue;
      const B0 = gs.map((g) => (S.by[g] ? [...S.by[g]] : []));
      for (const d of drawers) {
        const take = f * d.l, frac = take / A, cred = new Map();
        gs.forEach((g, q) => {
          const x = S0[q] * frac;
          if (!(x > 0)) return;
          d.j.hold[g] = (d.j.hold[g] || 0) + x;
          S.hold[g] -= x;
          world.hearthAmounts[g] = (world.hearthAmounts[g] || 0) + x;   // all time, by good (measures)
          for (const [cid, u] of B0[q]) {
            const y = u * frac;
            S.by[g].set(cid, S.by[g].get(cid) - y);
            cred.set(cid, (cred.get(cid) || 0) + y * unitValue(g));
          }
        });
        d.j.mu = null;
        R(d.m.id).drew[c] += take;
        const w = giftDays(d.j, c, take);
        for (const [cid, x] of cred) {
          const giver = live.get(cid);
          if (!giver || giver === d.j || !(x > 1e-12)) continue;
          const share = x / take;
          bookDraw(giver, d.j, d.keeper, share, w * share, day);
          if (c === 'food') (d.keeper || d.j).tie(cid, day).food += x;   // food a giver brings (ODD §7.4)
        }
      }
    }
    // 3. the store's care: the share of its need met, on each night it was short
    for (const [a, [n, met]] of short) {
      hearthCare(a, day);
      if (!a.hcare) a.hcare = { v: 0, last: day };
      a.hcare.v += met / n;
    }
    // 4. what stays: water sits in the vessels it came in, so what is not drawn goes back to
    // them (to those here, by share, up to their room; the rest spills); food spoils as held
    if (S.hold.water > 0) {
      const by = S.by.water ? [...S.by.water] : [];
      let tot = 0;
      for (const [, u] of by) tot += u;
      for (const [cid, u] of by) {
        const a = live.get(cid);
        if (!a || M.indexOf(a) < 0 || !(tot > 0)) continue;
        const x = Math.min(S.hold.water * u / tot, Math.max(0, waterCarried(a.hold) - a.hold.water));
        a.hold.water += x; R(a.id).put.water -= x;
      }
      S.hold.water = 0; S.by.water = new Map();
    }
    for (const k of FOODS) if (S.hold[k] > 0) scaleStore(S, k, 1 - PARAMETERS.goods[k].rot);
    for (const g in S.by) for (const [cid, u] of S.by[g]) if (!(u > 1e-9)) S.by[g].delete(cid);
  }
}
function scaleStore(S, g, f) {
  S.hold[g] *= f;
  if (S.by[g]) for (const [cid, u] of S.by[g]) S.by[g].set(cid, u * f);
}
// a camp's store split when its members part (moving camp): a share to each destination, by
// heads (Default, Claude, 2026-11-25), carried at no weight
function splitStore(src, parts) {
  const S = src.store;
  if (!S) return;
  const H = { ...S.hold }, B = {};
  for (const g in S.by) B[g] = [...S.by[g]];
  for (const [dst, f] of parts) {
    if (!(f > 0)) continue;
    const D = dst.store || (dst.store = newHearthStore());
    // its seasons as lived go with it (per member-night, so they hold for a part); a store that
    // has its own keeps them
    if (S.lived && !D.lived) D.lived = JSON.parse(JSON.stringify(S.lived));
    for (const g in H) {
      const x = H[g] * f;
      if (!(x > 0)) continue;
      D.hold[g] = (D.hold[g] || 0) + x; S.hold[g] -= x;
      const db = D.by[g] || (D.by[g] = new Map());
      for (const [cid, u] of B[g] || []) { db.set(cid, (db.get(cid) || 0) + u * f); S.by[g].set(cid, S.by[g].get(cid) - u * f); }
    }
  }
}

// goods given on need: every food, wood and water
var GIFT_GOODS = FOODS.concat(['wood', 'water']);
function giftsAt(world, here) {
  const day = world.day;
  // A speed-up only (2026-11-26): the giver's and receiver's costs (costWith, needsCost) are
  // kept for the evening at this hex, per agent, until a gift moves that agent's goods. Nothing
  // else they read changes here (ties enter only through the belonging passed in, part of the
  // key), so each kept value is the one the call would return.
  const memo = new Map();
  const memoOf = (a) => {
    let m = memo.get(a);
    if (!m) memo.set(a, (m = { before: null, need0: null, after: new Map(), needAfter: new Map() }));
    return m;
  };
  for (const g of GIFT_GOODS) {
    const G = PARAMETERS.goods[g];
    // j's gift of g, as it stands: givers who will consider it (a tie to j, j's parent, or a tie
    // to the keeper of the child j, Stage 6: giftTerms), most weight on j's need first, then
    // most trust; the first whose gift pays gives, each giver once. Returns { i, terms, amount,
    // pay } or null.
    const giftFor = (j, need, gave, short) => {
      const givers = [];
      for (const i of here) {
        if (i === j || i.carer || !(i.hold[g] > 0) || gave.has(i)) continue;
        const terms = giftTerms(i, j, day);
        if (terms) givers.push({ i, terms, t: i.trust((terms.via || j).id, day) });
      }
      givers.sort((x, y) => y.terms.weight - x.terms.weight || y.t - x.t);
      for (const { i, terms } of givers) {
        // the whole shortfall, or if that does not pay, a day's food (Stage 6: one deep in
        // hunger's debt needs more at once than anyone gives, and got nothing)
        // with giftSize (ODD §2 Ties, Decided 2026-11-20), the shortfall only caps the gift: a
        // quarter, half, three quarters or all of the most it could give, whichever pays most
        const most = Math.min(need, i.hold[g], room(j, g)), sized = PARAMETERS.exchange.giftSize;
        const sizes = sized ? [0.25, 0.5, 0.75, 1].map((f) => f * most) : [most];
        // giving whenever it pays (ODD §2 Ties, Decided 2026-11-23): the shortfall is one size more
        if (short > 1e-9 && short < most) sizes.push(short);
        if (!sized && G && G.restores) sizes.push(Math.min(sizes[0], PARAMETERS.needs.foodDecay * foodScale(j) / G.restores));
        const mi = memoOf(i);
        const before = mi.before !== null ? mi.before : (mi.before = costWith(i, world, i.hold));
        let pick = null;
        for (const x of sizes) {
          if (!(x > 1e-6)) continue;
          const bel = terms.parent ? i.need.belonging : i.belongingIfGave((terms.via || j).id, day);
          const ka = g + '|' + x + '|' + bel;
          let cAfter = mi.after.get(ka);
          if (cAfter === undefined) {
            const hold2 = { ...i.hold };
            hold2[g] -= x;
            mi.after.set(ka, (cAfter = costWith(i, world, hold2, bel)));
          }
          // the receiver's need weighs in the giver's own cost, by the giver's weight on it (ODD
          // §2 Ties, Decided 2026-11-05; a parent's weight on its child, §7.4, Decided 2026-11-06)
          if (terms.weight > 0) {
            const mj = memoOf(j), kb = g + '|' + x;
            const n0 = mj.need0 !== null ? mj.need0 : (mj.need0 = needsCost(j, world, j.hold));
            let n1 = mj.needAfter.get(kb);
            if (n1 === undefined) mj.needAfter.set(kb, (n1 = needsCost(j, world, ({ ...j.hold, [g]: j.hold[g] + x }))));
            cAfter -= terms.weight * (n0 - n1);
          }
          if (!sized) { if (cAfter < before) return { i, terms, amount: x, pay: before - cAfter }; continue; }   // giving must pay the giver
          if (cAfter < before && (!pick || before - cAfter > pick.pay)) pick = { i, terms, amount: x, pay: before - cAfter };
        }
        if (pick) return pick;
      }
      return null;
    };
    // the receivers short of g, each with its gift as it stands
    // (with giftWhenPays, ODD §2 Ties, Decided 2026-11-23: every campmate it may go to, short or
    // not, with no cap but what is held and the receiver's room)
    const open = [], GWP = PARAMETERS.exchange.giftWhenPays, fd = !!(G && G.restores);
    for (const j of here) {
      const short = shortfall(j, g);
      const need = GWP ? (fd ? !isInfant(j) : !j.carer) ? Infinity : 0 : short;
      if (need > 0) { const gave = new Set(); open.push({ j, need, short, gave, gift: giftFor(j, need, gave, short) }); }
    }
    // the gift that pays its giver most goes first (ODD §2 Ties, Who is given to first, Decided
    // 2026-11-15), until none pays; after each, those whose giver just gave are weighed again
    for (;;) {
      let r = null;
      for (const o of open) if (o.gift && (!r || o.gift.pay > r.gift.pay)) r = o;
      if (!r) break;
      const { j } = r, { i, terms, amount } = r.gift;
      i.hold[g] -= amount; i.mu = null;
      j.hold[g] += amount; j.mu = null;
      memo.delete(i); memo.delete(j);
      received(j, i, amount);
      if (world.promises) gotGift(j, i, g, amount);   // promises kept (planner.js, ODD §7.6)
      r.need -= amount; r.short = Math.max(0, r.short - amount); r.gave.add(i);
      if (g === 'grain') world.creditReturn(i, j, amount);
      bookGift(i, j, terms, day, giftDays(j, G && G.restores ? 'food' : g, G && G.restores ? amount * G.restores : amount));
      // food a giver brings (what a woman expects of a father, ODD §7.4): in the record of
      // the one the gift is to, or of the child's keeper
      if (G && G.restores) {
        const to = terms.via || (j.child && j.keeper && j.keeper !== i ? j.keeper : j);
        to.tie(i.id, day).food += amount * G.restores;
      }
      world.giftsToday = (world.giftsToday || 0) + 1;
      world.giftAmounts[g] = (world.giftAmounts[g] || 0) + amount;   // all time, by good (measures)
      for (const o of open) if (o === r || (o.gift && o.gift.i === i)) o.gift = o.need > 1e-9 ? giftFor(o.j, o.need, o.gave, o.short) : null;
    }
  }
}
// What the receiver's need costs it with `hold`: anyone but a child with a carer, its evening
// and projection (costWith). A child with a carer: its evening, then its coming days on what it
// holds (ODD §7.4 Gifts to children, Decided — Chris, 2026-11-14): the projection's weeks, the
// food it holds eaten as it needs it, nothing coming in (it neither gathers for itself nor
// plans), and every day it is dead the worst cost, tonight's lethal night included (keepCost).
// Only food is projected: its water, warmth and bed are its carer's, and a gift of food does
// not change them.
function needsCost(j, world, hold) {
  if (!j.carer) return costWith(j, world, hold);
  const e = Agent.evening(j.need, hold, shelterIns(j.shelter), j.busy, true, world.season().cold,
    PARAMETERS.agents.wakingHours, 1, foodScale(j));
  let c = needCost(e, true, j.need.belonging, j.coldDays);
  if (isInfant(j)) return c;   // lives on milk
  // day by day, at the giver's discount, to the projection's far horizon (a year): with nothing
  // coming in, a day's food moves its death by a day, which weekly steps would not see
  const A = PARAMETERS.agents, N = PARAMETERS.needs, RF = needReserve('food'), H = A.horizonFar, D = A.discount;
  const deadFrom = (t) => WORST_NEED_COST * Math.pow(D, t) * (1 - Math.pow(D, H - t + 1)) / (1 - D);   // days t..H, dead
  if (e.food <= -RF) return c + deadFrom(1);
  const sq = (x) => (1 - x) * (1 - x), fq = FQ_SCRATCH, NF = FOODS.length;
  const other = c - sq(needLevel('food', e.food));   // its other needs, held at tonight's
  for (let q = 0; q < NF; q++) fq[q] = e.hold[FOODS[q]] || 0;
  const daily = N.foodDecay * foodScale(j) + N.workBurn * j.busy;   // a child of 6+ works beside its carer
  let food = e.food, beta = 1;
  for (let t = 1; t <= H; t++) {
    beta *= D;
    food -= daily;
    for (let q = 0; q < NF && food < 1; q++) {
      if (!(fq[q] > 0)) continue;
      const eat = Math.min(fq[q], (1 - food) / FOOD_REST[q]);
      food += eat * FOOD_REST[q]; fq[q] -= eat;
    }
    for (let q = 0; q < NF; q++) fq[q] *= CHILD_KEEP[q];
    food = Math.min(food, 1);
    const fl = food >= 0 ? food : Math.max(-1, food / RF);
    if (fl <= -1) return c + beta * (sq(-1) + other) + deadFrom(t + 1);   // the night that kills, then dead
    c += beta * (sq(fl) + other);
  }
  return c;
}
var CHILD_KEEP = FOODS.map((k) => 1 - PARAMETERS.goods[k].rot);   // each food's keeping a day

// ── barter ─────────────────────────────────────────────────────────────────────────────
function barterAt(world, hex, here) {
  // scarcity of each good here: wanted (tonight's shortfalls) ÷ held
  const scar = GOODS.map((g) => {
    let wanted = 0, held = 0;
    for (const a of here) { wanted += shortfall(a, g); held += a.hold[g]; }
    return held > 0 ? wanted / held : (wanted > 0 ? Infinity : 0);
  });
  const rounds = GOODS.map((g, k) => k).filter((k) => here.some((a) => canGive(a, GOODS[k])));
  shuffleInPlace(rounds, world.rng).sort((x, y) => scar[y] - scar[x]);
  for (const k of rounds) {
    const g = GOODS[k];
    const holders = shuffleInPlace(here.filter((a) => canGive(a, g)), world.rng);
    const done = new Set();
    for (const i of holders) {
      // i offers g; pick the partner and the good in return giving i the largest gain
      let best = null;
      for (const j of partnersFor(world, i, here)) {
        if (done.has(j.id)) continue;
        for (const l of GOODS) {
          if (l === g || !canGive(j, l)) continue;
          const deal = priceFor(world, i, g, j, l);
          if (!deal) continue;
          const gain = lotGain(world, i, g, j, l, deal).gi;
          if (gain > 0 && (!best || gain > best.gain)) best = { j, l, deal, gain };
        }
      }
      if (!best) continue;
      done.add(best.j.id);
      trade(world, hex, i, g, best.j, best.l, best.deal);
    }
  }
}

// Whom a holder tries (ODD §4.7, Chris 2026-11-03: no one can check every other person).
// Those it has dealt with, most trusted first, skipping any it holds a grudge against; then the others at the place in random order; a dozen at most.
function partnersFor(world, i, here) {
  const E = PARAMETERS.exchange, day = world.day, known = [], others = [];
  for (const j of here) {
    if (j === i) continue;
    if (!i.ties.has(j.id)) others.push(j);
    else if (!i.grudge(j.id, day)) known.push(j);
  }
  known.sort((x, y) => i.trust(y.id, day) - i.trust(x.id, day));
  shuffleInPlace(others, world.rng);
  return known.concat(others).slice(0, E.partnersTried);
}

function canGive(a, g) { return WHOLE[g] ? a.hold[g] >= 1 : a.hold[g] > 1e-6; }

// Bid rule (ODD §7.2) for i giving g to j for l. Returns r, the units of l per unit of g, and
// a lot size in units of g, or null if the limits leave no gain.
function priceFor(world, i, g, j, l) {
  // limits as units of l per unit of g: i accepts at least vi, j pays at most vj
  const vi = ownRatio(i, world, l, g), vj = ownRatio(j, world, l, g);
  if (!(vj > vi)) return null;
  const going = (a) => {
    const P = a.price[pairKey(g, l)];
    if (!P) return null;
    const p = Math.exp(P.logp);   // units of the first per unit of the second
    return GOODS.indexOf(l) < GOODS.indexOf(g) ? p : 1 / p;
  };
  const fairI = Math.sqrt(vi * estRatio(i, j, l, g, world)), fairJ = Math.sqrt(vj * estRatio(j, i, l, g, world));
  const gi = going(i), gj = going(j);
  const bidI = gi ? Math.max(fairI, gi) : fairI;      // i wants much l for its g
  const bidJ = gj ? Math.min(fairJ, gj) : fairJ;      // j wants to pay little l
  const r = Math.sqrt(bidI * bidJ);
  if (!(r >= vi && r <= vj)) return null;              // walk-away guard, by limits
  const lot = WHOLE[g] ? 1 : Math.max(1, 0.1 * i.hold[g]);
  return { r, lot, fairI, fairJ };
}

// Change in each side's cost from one lot (i gives `lot` of g for lot × r of l); + = gain.
function lotGain(world, i, g, j, l, deal) {
  let w = Math.min(deal.lot, i.hold[g], j.hold[l] / deal.r, room(j, g), room(i, l) / deal.r);
  if (WHOLE[g]) w = Math.floor(w);
  if (WHOLE[l] && w * deal.r > j.hold[l] + 1e-9) w = 0;
  if (!(w > 1e-6)) return { gi: -1, gj: -1, w: 0 };
  const hi = { ...i.hold }, hj = { ...j.hold };
  hi[g] -= w; hi[l] += w * deal.r;
  hj[g] += w; hj[l] -= w * deal.r;
  return {
    gi: costWith(i, world, i.hold) - costWith(i, world, hi),
    gj: costWith(j, world, j.hold) - costWith(j, world, hj),
    w,
  };
}

// Trade lot by lot while both still gain by their own need (walk-away guard), then record
// the price and the kindness each side judges it received.
function trade(world, hex, i, g, j, l, deal) {
  const E = PARAMETERS.exchange;
  let moved = 0;
  for (let n = 0; n < E.maxLots; n++) {
    const x = lotGain(world, i, g, j, l, deal);
    if (!(x.gi > 0 && x.gj > 0)) break;
    i.hold[g] -= x.w; i.hold[l] += x.w * deal.r;
    j.hold[g] += x.w; j.hold[l] -= x.w * deal.r;
    i.mu = j.mu = null;
    received(i, j, x.w * deal.r); received(j, i, x.w);
    moved += x.w;
  }
  if (moved <= 0) return;
  i.tradedToday = j.tradedToday = true;
  // what each side sold, for learning what its extra fetches (ODD §7.6, Decided 2026-11-22)
  if (E.learnSales) { soldAdd(i, g, moved); soldAdd(j, l, moved * deal.r); }
  // the price in the pair's own quote: units of the first good per unit of the second
  const key = pairKey(g, l), first = key.split('|')[0];
  const p = first === l ? deal.r : 1 / deal.r;
  world.tradesToday.push({ hex, key, p, give: g, get: l, qty: moved, seller: i.id, buyer: j.id,
    // the model knows true limits; log each side's estimate error (ODD §7.2 measurement)
    errI: Math.log(estRatio(i, j, l, g, world) / ownRatio(j, world, l, g)),
    errJ: Math.log(estRatio(j, i, l, g, world) / ownRatio(i, world, l, g)) });
  // kindness, judged against each side's own fair middle (ODD §2 Ties)
  // each side's days of use, what it adds to the recent tallies (ODD §2 Ties, Decided 2026-11-21):
  // g in j's use, l in i's; a leg that is not food, wood or water takes the other's; neither, 1
  let dg = 1, dl = 1;
  if (E.barterDays) {
    const a = goodDays(j, g, moved), b = goodDays(i, l, moved * deal.r);
    dg = a !== null ? a : b !== null ? b : 1;
    dl = b !== null ? b : dg;
  }
  i.traded(j.id, world.day, deal.r >= deal.fairI, key, p, dl, dg);
  j.traded(i.id, world.day, deal.r <= deal.fairJ, key, p, dg, dl);
}
