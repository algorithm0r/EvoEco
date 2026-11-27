// Food flows by sex and tie (exp020, 2026-11-17). Starts from a saved colony and records every
// gift and every barter as it happens, without changing the model: gifts through a wrapper on
// `bookGift` (life.js; who gave to whom, and whether through a child's keeper or to the giver's
// own child) completed by the `giftAmounts` tally exchange.js keeps (the good and the amount);
// barter from `world.tradesToday` (seller, buyer, the two goods, the lot and the rate). Food is
// counted in food-level units (amount × restores; a day's food is 0.3 × foodScale).
// Kept:
//  - per adult and season (`rows`): food given and received as gifts (level, and how many),
//    food out and in through barter, the goods that came back for food sold (units), food
//    gathered, days present, days pregnant and late in pregnancy, mean foodScale, mean ties,
//    two-way ties (each side's faded tally at least 1: kindness received and given), belonging,
//    and whether it died that season and of what;
//  - per pair (`pairs`): food given as gifts each way, food sold in barter, and the relation
//    (parent/child, mates, siblings, other) and both sexes;
//  - for each adult hunger death, its last 30 days (`cases`).
// Ties are read without fading them in place (agent.tie() writes its record), so the run is the
// same as without the probe.
//   node probes/flows.mjs --exp expNNN --from expNNN/<run> --years N [--days D] [--set a.b=v ...]
import { loadSim, openExperiment, flag, resolveColony, beat } from '../exp.mjs';
const P = loadSim();
const { loadColony } = await import('../colony.mjs');
const fromRef = flag('from'), years = +flag('years', 5), days = +flag('days', 0);
const { db, ex } = await openExperiment('probes/flows.mjs');   // first: --register exits here
const w = loadColony(resolveColony(fromRef));
const sets = process.argv.flatMap((x, i) => x === '--set' ? [process.argv[i + 1]] : []);
for (const s of sets) {
  const [path, v] = s.split('='), keys = path.split('.');
  let o = PARAMETERS; for (const k of keys.slice(0, -1)) o = o[k];
  if (!(keys[keys.length - 1] in o)) throw new Error('no parameter ' + path);
  o[keys[keys.length - 1]] = JSON.parse(v);
}
const run = ex.run(P, { name: fromRef.replace('/', '_'), from: fromRef, years, sets });
await run.start();
const Y = P.year.days, T = days || years * Y, G = P.goods, L = P.life, E = P.exchange;
const r3 = (x) => +x.toFixed(3);
const lv = (g, q) => FOOD_SET[g] ? q * G[g].restores : 0;
const SEAS = ['spring', 'summer', 'autumn', 'winter'];

// ── relation of two agents ──
const relOf = (i, j) => {
  if (isParent(i, j) || isParent(j, i)) return 'parent';
  const both = (c) => (c.mother === i && c.father === j) || (c.mother === j && c.father === i);
  if (i.kids.some(both) || j.kids.some(both)) return 'mates';
  if (i.mother && i.mother === j.mother) return 'sibling';
  return 'other';
};
const pairs = new Map();   // 'from>to' -> record
const pairOf = (i, j) => {
  const k = i.id + '>' + j.id;
  let p = pairs.get(k);
  if (!p) { p = { from: i.id, to: j.id, fF: i.female ? 1 : 0, tF: j.female ? 1 : 0, fChild: i.child ? 1 : 0, tChild: j.child ? 1 : 0,
    rel: relOf(i, j), gift: 0, giftN: 0, sold: 0, soldN: 0 }; pairs.set(k, p); }
  return p;
};

// ── today's flows, per agent ──
let today = new Map();
const day0 = () => ({ gOut: 0, gOutN: 0, gIn: 0, gInN: 0, bOut: 0, bIn: 0, back: {}, fx: 0 });   // fx: net in FLOW_GOODS foods (the check)
const FLOWF = new Set(FLOW_GOODS.filter((g) => FOOD_SET[g]));
const fl = (a) => today.get(a.id) || (today.set(a.id, day0()), today.get(a.id));

// gifts: bookGift says who and how; the giftAmounts tally, set just after, says what and how much
let pend = null;
const _book = globalThis.bookGift;
globalThis.bookGift = function (i, j, terms, d) { pend = { i, j, terms }; return _book(i, j, terms, d); };
if (!w.giftAmounts) w.giftAmounts = {};
const tally = w.giftAmounts;
w.giftAmounts = new Proxy(tally, {
  set(t, g, v) {
    const q = v - (t[g] || 0); t[g] = v;
    if (pend && q > 0 && FOOD_SET[g]) {
      const { i, j } = pend, f = lv(g, q);
      const a = fl(i), b = fl(j);
      a.gOut += f; a.gOutN++; b.gIn += f; b.gInN++;
      if (FLOWF.has(g)) { a.fx -= f; b.fx += f; }
      const p = pairOf(i, j); p.gift += f; p.giftN++;
    }
    pend = null;
    return true;
  },
});

// ── per adult, per season ──
const rows = [], acc = new Map();   // id -> season accumulator
const read = (a, d) => {            // ties as faded today, without writing them
  let n = 0, two = 0;
  for (const t of a.ties.values()) {
    const f = Math.exp(-(d - t.last) / (E.tallyMemory * (1 + t.n / E.familiarity)));
    const k = t.kind * f, g = t.given * f;
    if (k > 0.05 || g > 0.05) n++;
    if (k >= 1 && g >= 1) two++;
  }
  return { n, two };
};
const flush = (id) => {
  const r = acc.get(id); if (!r || !r.days) return;
  const D = r.days;
  rows.push({ id, F: r.F, age: r3(r.age), year: r.year, season: r.season, days: D,
    gOut: r3(r.gOut), gOutN: r.gOutN, gIn: r3(r.gIn), gInN: r.gInN, bOut: r3(r.bOut), bIn: r3(r.bIn),
    back: Object.fromEntries(Object.entries(r.back).map(([g, q]) => [g, r3(q)])),
    got: r3(r.got), preg: r.preg, late: r.late, scale: r3(r.scale / D), ties: r3(r.ties / D), two: r3(r.two / D),
    bel: r3(r.bel / D), infants: r3(r.inf / D), weaned: r3(r.wean / D), died: r.died || null });
  acc.delete(id);
};

// ── last 30 days, per adult ──
const buf = new Map(), cases = [];
let seen = w.dead.length, lastSeason = null;
const chk = { n: 0, off: 0, abs: 0, diff: 0 };   // adult-days; days mine differs from xnet; sums
for (let d = 1; d <= T; d++) {
  beat(d, T, ex.label + ' ' + run.name + ' year ' + (d / Y).toFixed(1));
  today = new Map();
  w.update();
  const season = w.season().name, yr = Math.floor((d - 1) / Y);
  if (season !== lastSeason) { for (const id of [...acc.keys()]) flush(id); lastSeason = season; }
  // barter
  for (const t of w.tradesToday || []) {
    const i = w.agents.find((a) => a.id === t.seller) || w.dead.find((a) => a.id === t.seller);
    const j = w.agents.find((a) => a.id === t.buyer) || w.dead.find((a) => a.id === t.buyer);
    if (!i || !j) continue;
    const r = t.key.split('|')[0] === t.get ? t.p : 1 / t.p;    // units of `get` per unit of `give`
    const gq = t.qty, lq = t.qty * r;                               // i gives gq of give, gets lq of get
    const a = fl(i), b = fl(j);
    if (FOOD_SET[t.give]) {
      a.bOut += lv(t.give, gq); b.bIn += lv(t.give, gq);
      if (FLOWF.has(t.give)) { a.fx -= lv(t.give, gq); b.fx += lv(t.give, gq); } a.back[t.get] = (a.back[t.get] || 0) + lq;
      const p = pairOf(i, j); p.sold += lv(t.give, gq); p.soldN++;
    }
    if (FOOD_SET[t.get]) {
      b.bOut += lv(t.get, lq); a.bIn += lv(t.get, lq);
      if (FLOWF.has(t.get)) { b.fx -= lv(t.get, lq); a.fx += lv(t.get, lq); } b.back[t.give] = (b.back[t.give] || 0) + gq;
      const p = pairOf(j, i); p.sold += lv(t.get, lq); p.soldN++;
    }
  }
  const dead = new Set(w.dead.slice(seen));
  for (const a of [...w.agents, ...dead]) {
    if (a.child) continue;
    const f = today.get(a.id) || day0();
    const got = FOODS.reduce((s, g) => s + (a.got[g] || 0) * G[g].restores, 0);
    const preg = a.pregnant ? 1 : 0, late = a.pregnant && a.pregnant.due - L.lateDays <= a.pregnant.today ? 1 : 0;
    const scale = foodScale(a), tt = read(a, w.day);
    const inf = a.charges.filter((c) => c.alive && isInfant(c)).length, wean = a.charges.filter((c) => c.alive && c.child && !isInfant(c)).length;
    let r = acc.get(a.id);
    if (!r) { r = { F: a.female ? 1 : 0, age: a.ageDays / Y, year: yr, season, days: 0, gOut: 0, gOutN: 0, gIn: 0, gInN: 0, bOut: 0, bIn: 0,
      back: {}, got: 0, preg: 0, late: 0, scale: 0, ties: 0, two: 0, bel: 0, inf: 0, wean: 0 }; acc.set(a.id, r); }
    r.days++; r.gOut += f.gOut; r.gOutN += f.gOutN; r.gIn += f.gIn; r.gInN += f.gInN; r.bOut += f.bOut; r.bIn += f.bIn;
    for (const g in f.back) r.back[g] = (r.back[g] || 0) + f.back[g];
    r.got += got; r.preg += preg; r.late += late; r.scale += scale; r.ties += tt.n; r.two += tt.two; r.bel += a.need.belonging;
    r.inf += inf; r.wean += wean;
    const rec = { day: d, food: r3(a.need.food), gOut: r3(f.gOut), gIn: r3(f.gIn), bOut: r3(f.bOut), bIn: r3(f.bIn), got: r3(got),
      scale: r3(scale), preg, late, ties: tt.n, two: tt.two, bel: r3(a.need.belonging), inf, wean };
    // check against the model's own net through exchange (xnet: the raw foods in FLOW_GOODS)
    if (a.xnet) {
      const xn = FLOW_GOODS.reduce((s, g) => s + lv(g, a.xnet[g] || 0), 0), mine = f.fx;
      chk.n++; chk.abs += Math.abs(xn); chk.diff += Math.abs(xn - mine); if (Math.abs(xn - mine) > 1e-6) chk.off++;
    }
    const B = buf.get(a.id) || (buf.set(a.id, []), buf.get(a.id));
    B.push(rec); if (B.length > 30) B.shift();
  }
  for (; seen < w.dead.length; seen++) {
    const a = w.dead[seen];
    if (a.child) continue;
    const r = acc.get(a.id); if (r) r.died = a.cause;
    flush(a.id);
    if (a.cause === 'hunger' && buf.has(a.id))
      cases.push({ day: d, year: r3(d / Y), season, id: a.id, F: a.female ? 1 : 0, age: r3(a.ageDays / Y), window: buf.get(a.id) });
    buf.delete(a.id);
  }
  if (!w.agents.length) break;
}
for (const id of [...acc.keys()]) flush(id);
const P2 = [...pairs.values()];
console.log('rows', rows.length, 'pairs', P2.length, 'cases', cases.length,
  'check', JSON.stringify(Object.fromEntries(Object.entries(chk).map(([k, v]) => [k, r3(v)]))), 'gift food', r3(P2.reduce((s, p) => s + p.gift, 0)), 'sold food', r3(P2.reduce((s, p) => s + p.sold, 0)));
await run.save({ rows, pairs: P2, cases, check: chk });
await db.close();
