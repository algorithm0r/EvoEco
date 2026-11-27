"""exp019 summary: deaths by cause and season, hunger clusters, and each adult hunger death read
by the rules fixed in EXPLOG before the data (a day's food 0.3 food level).
    python probes/exp019sum.py results/exp019_winter-famine/*.json
"""
import json, sys
from collections import Counter

DAY = 0.3

def load(p):
    o = json.load(open(p))
    def find(x, k):
        if isinstance(x, dict):
            if k in x: return x[k]
            for v in x.values():
                r = find(v, k)
                if r is not None: return r
    return find(o, 'deaths'), find(o, 'cases')

for p in sys.argv[1:]:
    deaths, cases = load(p)
    print('==', p.split('/')[-1].split('\\')[-1])
    by = Counter((d['cause'], d['season']) for d in deaths)
    causes = sorted({d['cause'] for d in deaths})
    print('deaths by cause x season (spring summer autumn winter):')
    for c in causes:
        print('  %-8s' % c, [by[(c, s)] for s in ('spring', 'summer', 'autumn', 'winter')])
    hung = [d for d in deaths if d['cause'] == 'hunger']
    ad = [d for d in hung if not d['child']]
    print('hunger: %d (adults %d: F %d, M %d, with children in care %d; children %d, infants %d)' % (
        len(hung), len(ad), sum(d['female'] for d in ad), sum(not d['female'] for d in ad),
        sum(d['charges'] > 0 for d in ad), sum(d['child'] and not d['infant'] for d in hung), sum(d['infant'] for d in hung)))
    print('adult hunger by season:', [sum(d['season'] == s for d in ad) for s in ('spring', 'summer', 'autumn', 'winter')])
    # clusters: 3+ hunger deaths in one camp within 30 days (greedy, by first death)
    hs = sorted([d for d in hung if d['camp'] is not None], key=lambda d: d['day'])
    used, clusters = set(), []
    for i, d in enumerate(hs):
        if i in used: continue
        grp = [j for j, e in enumerate(hs) if j not in used and e['camp'] == d['camp'] and 0 <= e['day'] - d['day'] <= 30]
        if len(grp) >= 3:
            used.update(grp)
            g = [hs[j] for j in grp]
            clusters.append(g)
    print('clusters (3+ hunger deaths, one camp, 30 days): %d, holding %d of %d hunger deaths' % (len(clusters), sum(map(len, clusters)), len(hung)))
    for g in clusters:
        print('  year %.2f %s camp %s: %s' % (g[0]['year'], g[0]['season'], g[0]['camp'],
            ', '.join('%s%s%.0f%s' % ('child ' if x['child'] else '', 'F' if x['female'] else 'M', x['age'], ' +%dk' % x['charges'] if x['charges'] else '') for x in g)))
    # each adult hunger death, last 30 days
    tally = Counter()
    print('adult hunger deaths, last 30 days: means of got, xnet, held, cap; days hurt; camp members, wild food in reach, herd, most a camp-mate holds; reading')
    for c in cases:
        W = [r for r in c['window'] if r['day'] > c['day'] - 30]
        K = [k for k in c['camps'] if k and k.get('members') and k['day'] > c['day'] - 30]
        m = lambda xs: sum(xs) / len(xs) if xs else float('nan')
        got, xnet, held, cap = m([r['got'] for r in W]), m([r['xnet'] for r in W]), m([r['held'] for r in W]), m([r['cap'] for r in W])
        hurt = sum(r['hurt'] for r in W)
        mem, food, herd, mx = m([k['members'] for k in K]), m([k['food'] for k in K]), m([k['herd'] for k in K]), m([k['maxHeld'] for k in K])
        # a camp-mate's holding: the most one member holds, less its own (it may be the one)
        mates = [k['maxHeld'] for k, r in zip(c['camps'], c['window']) if k and k.get('members') and k['day'] > c['day'] - 30 and k['maxHeld'] > r['held'] + 1e-9]
        r = []
        if food < mem * 30 * DAY and herd == 0: r.append('lacking')
        elif got < DAY / 2: r.append('not gathered')
        if sum(1 for x in mates if x >= 10 * DAY) > len(W) / 2 and xnet < DAY / 10: r.append('held, not given')
        if not r: r.append('none')
        tally[' + '.join(r)] += 1
        print('  y%.2f %-6s %s%.0f camp %s: got %.2f xnet %.2f held %.2f cap %.1f hurt %d | mem %.0f food %.0f herd %.0f mate %.2f | %s' % (
            c['year'], c['season'], 'F' if c['female'] else 'M', c['age'], c['camp'], got, xnet, held, cap, hurt, mem, food, herd, mx, ' + '.join(r)))
    print('readings:', dict(tally))
