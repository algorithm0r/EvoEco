// Winter famine (exp019, 2026-11-17). Starts from a saved colony and records every death (day,
// season, cause, age, sex, child, the children in its care, its camp), and keeps for every adult a
// daily record over the last `--window` days (default 60): its food level after the evening; food
// it holds with it and in its store; what it gathered (`got`); its net through exchange (`xnet`,
// gifts and barter, out negative); its hours after care; whether it is hurt; its belonging and
// ties; and its camp. For every camp, each day: members; the food its members hold (sum, and the
// most one member holds); food lying at the camp's hex; wild plant food standing in season within
// `--reach` hours of the camp (default 4; food-level units: amount × restores; small game
// included, as meat); and big-game animals within reach. All food in food-level units. When an
// adult dies of hunger, its window is saved with its camps' days.
//   node probes/famine.mjs --exp expNNN --from expNNN/<run> --years N [--set a.b=v ...]
import { loadSim, openExperiment, flag, resolveColony, beat } from '../exp.mjs';
const P = loadSim();
const { loadColony } = await import('../colony.mjs');
const fromRef = flag('from'), years = +flag('years', 5), days = +flag('days', 0), win = +flag('window', 60), reach = +flag('reach', 4);
const { db, ex } = await openExperiment('probes/famine.mjs');   // first: --register exits here
const w = loadColony(resolveColony(fromRef));
const sets = process.argv.flatMap((x, i) => x === '--set' ? [process.argv[i + 1]] : []);
for (const s of sets) {
  const [path, v] = s.split('='), keys = path.split('.');
  let o = PARAMETERS; for (const k of keys.slice(0, -1)) o = o[k];
  if (!(keys[keys.length - 1] in o)) throw new Error('no parameter ' + path);
  o[keys[keys.length - 1]] = JSON.parse(v);
}
const run = ex.run(P, { name: fromRef.replace('/', '_'), from: fromRef, years, sets, window: win, reach });
await run.start();
const Y = P.year.days, T = days || years * Y, G = P.goods, r2 = (x) => +x.toFixed(2);
const lvl = (h) => h ? FOODS.reduce((s, g) => s + (h[g] || 0) * G[g].restores, 0) : 0;
const net = (a) => a.xnet ? FOODS.reduce((s, g) => s + (a.xnet[g] || 0) * G[g].restores, 0) : 0;
const got = (a) => FOODS.reduce((s, g) => s + (a.got[g] || 0) * G[g].restores, 0);
const held = (a) => lvl(a.hold) + lvl(a.store);
// camps have no id: number them as first seen
const campIds = new WeakMap(); let nextCamp = 0;
const campOf = (a) => { const c = a.camp; if (!c) return null; if (!campIds.has(c)) campIds.set(c, nextCamp++); return campIds.get(c); };
// wild food in reach of a hex, today
const FOOD_RES = FORAGE.map((k) => [ACT_RES[k], GOOD_OF[k]]);
function inReach(hex) {
  const t = w.travel(hex);
  let food = 0, herd = 0;
  for (const [res, good] of FOOD_RES) {
    if (!w.inSeason(res)) continue;
    const rs = G[good].restores;
    for (const h in t) if (t[h] <= reach) food += w.amount(res, +h) * rs;
  }
  for (const x of w.game.herds) { const th = t[x.hex]; if (th != null && th <= reach) herd += x.n; }
  return { food: r2(food), herd };
}
const buf = new Map();       // adult id -> [day records]
const campDays = new Map();  // day -> Map(campId -> camp record)
const deaths = [], cases = [];
let seen = w.dead.length;
for (let d = 1; d <= T; d++) {
  beat(d, T, ex.label + ' ' + run.name + ' year ' + (d / Y).toFixed(1));
  const cap = new Map();
  for (const a of w.agents) if (!a.child) cap.set(a.id, r2(a.capacity()));
  const campWoke = new Map();
  for (const a of w.agents) campWoke.set(a.id, campOf(a));
  w.update();
  const season = w.season().name;
  // camps today
  const C = new Map();
  for (const a of w.agents) {
    const k = campOf(a); if (k == null) continue;
    let c = C.get(k);
    if (!c) { const L = w.caches && w.caches.get(a.camp.hex); c = { hex: a.camp.hex, members: 0, held: 0, maxHeld: 0, lying: r2(lvl(L)), ...inReach(a.camp.hex) }; C.set(k, c); }
    const h = held(a); c.members++; c.held += h; c.maxHeld = Math.max(c.maxHeld, h);
  }
  for (const c of C.values()) { c.held = r2(c.held); c.maxHeld = r2(c.maxHeld); }
  campDays.set(d, C); campDays.delete(d - win);
  for (const a of w.agents) {
    if (!cap.has(a.id)) continue;
    const rec = { day: d, food: r2(a.need.food), held: r2(held(a)), got: r2(got(a)), xnet: r2(net(a)), cap: cap.get(a.id),
      hurt: a.hurt > 0 ? 1 : 0, bel: r2(a.need.belonging), ties: a.ties.size, camp: campOf(a), out: a.out ? 1 : 0 };
    const B = buf.get(a.id) || (buf.set(a.id, []), buf.get(a.id));
    B.push(rec); if (B.length > win) B.shift();
  }
  for (; seen < w.dead.length; seen++) {
    const a = w.dead[seen];
    const camp = campWoke.get(a.id) ?? null;
    deaths.push({ day: d, year: r2(d / Y), season, cause: a.cause, age: r2(a.ageDays / Y), female: !!a.female, child: !!a.child,
      infant: a.child ? isInfant(a) : false, charges: a.charges.filter((c) => c.alive).length, camp });
    if (a.child || a.cause !== 'hunger' || !buf.has(a.id)) continue;
    const W = buf.get(a.id);
    cases.push({ day: d, year: r2(d / Y), season, id: a.id, age: r2(a.ageDays / Y), female: !!a.female, camp, window: W,
      camps: W.map((r) => r.camp == null ? null : { day: r.day, ...(campDays.get(r.day) && campDays.get(r.day).get(r.camp)) }) });
    console.log('case', cases.length, 'year', r2(d / Y), season, 'adult', a.id, a.female ? 'F' : 'M', r2(a.ageDays / Y));
  }
  for (const id of [...buf.keys()]) if (!w.agents.some((a) => a.id === id && !a.child)) buf.delete(id);
  if (!w.agents.length) break;
}
if (process.argv.includes('--selftest')) {
  const [id, B] = [...buf.entries()][0] || [];
  console.log('selftest', id, JSON.stringify(B && B.slice(-2)), JSON.stringify([...(campDays.get(T) || new Map()).entries()].slice(0, 2)));
}
await run.save({ deaths, cases });
await db.close();
