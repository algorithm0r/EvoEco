"""Division of labour, adult by adult, from a labor.mjs run (rows per adult-season):
- work mix: share of work hours in each group, against the camp's mean that season
  (dissimilarity = half the summed absolute difference);
- persistence: correlation of an adult's deviation from the camp mix with its own deviation in
  the same season a year later;
- specialists: adults whose share in one non-forage group is >= camp + 0.15 in >= 3 seasons;
- cross-class traders: adult-seasons that send out one class (gifts + barter, net) and take in
  another, each >= 0.25 days of use a day (food 0.3 food levels a day, wood 2, water 0.5).
Adult-seasons of at least 30 days.
    python probes/tradeclass.py results/expNNN_<slug>/<run>.json ...
"""
import json, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from exp023sum import GROUP_OF

WORK = ['forage', 'hunt', 'wood', 'water', 'farm', 'make', 'other']
DAY = {'food': 0.3, 'wood': 2.0, 'water': 0.5}


def tradeclass(o):
    R = [r for r in o['rows'] if r['days'] >= 30]
    mix = {}
    for r in R:
        h = {g: 0.0 for g in WORK}
        for a, v in r['hours'].items():
            g = GROUP_OF.get(a)
            if g in h: h[g] += v
        t = sum(h.values())
        if t > 0: mix[(r['id'], r['year'], r['season'])] = {g: h[g] / t for g in WORK}
    by = {}
    for (i, y, s), m in mix.items(): by.setdefault((y, s), []).append(m)
    mean = {k: {g: sum(m[g] for m in v) / len(v) for g in WORK} for k, v in by.items()}
    dev = {k: {g: m[g] - mean[(k[1], k[2])][g] for g in WORK} for k, m in mix.items()}
    diss = sorted(0.5 * sum(abs(d[g]) for g in WORK) for d in dev.values())
    q = lambda v, p: v[int(p * (len(v) - 1))]
    xs, ys = [], []
    for (i, y, s), d in dev.items():
        n = dev.get((i, y + 1, s))
        if n: xs += [d[g] for g in WORK]; ys += [n[g] for g in WORK]
    mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
    cov = sum((a - mx) * (b - my) for a, b in zip(xs, ys))
    rho = cov / (sum((a - mx) ** 2 for a in xs) * sum((b - my) ** 2 for b in ys)) ** 0.5
    spec = {}
    for (i, y, s), d in dev.items():
        for g in WORK:
            if g != 'forage' and d[g] >= 0.15: spec[(i, g)] = spec.get((i, g), 0) + 1
    pers = {}
    for (i, g), n in spec.items():
        if n >= 3: pers[g] = pers.get(g, 0) + 1
    tr, ex = 0, {}
    for r in R:
        net = {k: ((r['gOut'][k] + r['bOut'][k]) - (r['gIn'][k] + r['bIn'][k])) / DAY[k] / r['days'] for k in DAY}
        out = [k for k in DAY if net[k] >= 0.25]; inn = [k for k in DAY if net[k] <= -0.25]
        if out and inn:
            tr += 1; key = '+'.join(out) + ' for ' + '+'.join(inn); ex[key] = ex.get(key, 0) + 1
    return {'n': len(R), 'diss50': q(diss, .5), 'diss90': q(diss, .9), 'persist': rho,
            'specialists': pers, 'cross': tr / len(R), 'crossKinds': ex}


if __name__ == '__main__':
    for f in sys.argv[1:]:
        x = tradeclass(json.load(open(f)))
        print(os.path.basename(f), 'adult-seasons', x['n'], '| dissimilarity q50/90 %.3f %.3f | persistence r %.3f' % (x['diss50'], x['diss90'], x['persist']))
        print('  persistent specialists by group:', x['specialists'], '| cross-class share %.3f' % x['cross'], x['crossKinds'])
