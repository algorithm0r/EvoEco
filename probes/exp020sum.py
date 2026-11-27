"""exp020 summary: food flows by sex and age band, ties, the starved against the living, and where
gift food goes, read by the rules fixed in EXPLOG before the data (a day's food 0.3).
    python probes/exp020sum.py results/exp020_food-flows/*.json
"""
import json, sys
from collections import defaultdict
from statistics import median

DAY = 0.3
def band(a): return '<=30' if a <= 30 else ('31-57' if a < 58 else '58+')
def find(x, k):
    if isinstance(x, dict):
        if k in x: return x[k]
        for v in x.values():
            r = find(v, k)
            if r is not None: return r
def mean(xs): return sum(xs) / len(xs) if xs else float('nan')
def med(xs): return median(xs) if xs else float('nan')

for p in sys.argv[1:]:
    o = json.load(open(p))
    rows, pairs, cases, chk = find(o, 'rows'), find(o, 'pairs'), find(o, 'cases'), find(o, 'check')
    print('==', p.replace('\\', '/').split('/')[-1], '| check', chk)
    rows = [r for r in rows if r['days'] >= 10]   # seasons it was present at least 10 days
    for label, sel in (('all seasons', lambda r: True), ('winter', lambda r: r['season'] == 'winter')):
        print('-- per adult-season (>= 10 days present), %s: medians a day; means for ties' % label)
        print('   band  sex   n | gift out  gift in  gift net | barter net | gathered | ties  two-way  belong | preg late')
        res = {}
        for b in ('<=30', '31-57', '58+'):
            for F in (1, 0):
                R = [r for r in rows if sel(r) and band(r['age']) == b and r['F'] == F]
                if not R: continue
                pd = lambda k: [r[k] / r['days'] for r in R]
                gnet = [(r['gIn'] - r['gOut']) / r['days'] for r in R]
                bnet = [(r['bIn'] - r['bOut']) / r['days'] for r in R]
                res[(b, F)] = (med(gnet), med(bnet), mean([r['two'] for r in R]))
                print('   %-5s %s %4d | %8.3f %8.3f %9.3f | %10.3f | %8.3f | %5.1f %8.2f %7.2f | %.2f %.2f' % (
                    b, 'F' if F else 'M', len(R), med(pd('gOut')), med(pd('gIn')), med(gnet), med(bnet), med(pd('got')),
                    mean([r['ties'] for r in R]), mean([r['two'] for r in R]), mean([r['bel'] for r in R]),
                    sum(r['preg'] for r in R) / sum(r['days'] for r in R), sum(r['late'] for r in R) / sum(r['days'] for r in R)))
        for b in ('<=30', '31-57', '58+'):
            if (b, 1) in res and (b, 0) in res:
                f, m = res[(b, 1)], res[(b, 0)]
                print('   %s: women give more, get less (gifts): %s (F %.3f vs M %.3f); barter: %s (F %.3f vs M %.3f); women more tied: %s (two-way F %.2f vs M %.2f)' % (
                    b, f[0] < m[0] - DAY / 10, f[0], m[0], f[1] < m[1] - DAY / 10, f[1], m[1], f[2] >= 1.1 * m[2], f[2], m[2]))
    # the starved against the living
    print('-- adult hunger deaths, last 30 days, against living adult-seasons of the same sex, band and season (a day)')
    print('   case                 | gift out gift in barter net gathered | preg late scale two-way | living: gift out gift in barter net gathered preg late scale two-way (n)')
    for c in cases:
        W = c['window']; n = len(W)
        m = lambda k: sum(x[k] for x in W) / n
        L = [r for r in rows if r['F'] == c['F'] and band(r['age']) == band(c['age']) and r['season'] == c['season'] and not r['died']]
        lm = lambda k: med([r[k] / r['days'] for r in L])
        print('   y%5.2f %-6s %s%2.0f   | %8.3f %7.3f %10.3f %8.3f | %.2f %.2f %5.2f %7.1f | %8.3f %7.3f %10.3f %8.3f %.2f %.2f %5.2f %5.1f (%d)' % (
            c['year'], c['season'], 'F' if c['F'] else 'M', c['age'], m('gOut'), m('gIn'), m('bIn') - m('bOut'), m('got'),
            m('preg'), m('late'), m('scale'), m('two'),
            lm('gOut'), lm('gIn'), med([(r['bIn'] - r['bOut']) / r['days'] for r in L]), lm('got'),
            sum(r['preg'] for r in L) / max(1, sum(r['days'] for r in L)), sum(r['late'] for r in L) / max(1, sum(r['days'] for r in L)),
            med([r['scale'] for r in L]), mean([r['two'] for r in L]), len(L)))
    # where gift food goes
    tot = sum(x['gift'] for x in pairs) or 1
    by = defaultdict(float)
    for x in pairs:
        by[('rel', x['rel'])] += x['gift']
        s = lambda F, ch: 'child' if ch else ('F' if F else 'M')
        by[('sex', s(x['fF'], x['fChild']) + '>' + s(x['tF'], x['tChild']))] += x['gift']
    print('-- gift food: total %.1f food-levels; share by relation:' % tot,
          ', '.join('%s %.2f' % (k[1], v / tot) for k, v in sorted(by.items(), key=lambda kv: -kv[1]) if k[0] == 'rel'))
    print('   share by giver > receiver:', ', '.join('%s %.2f' % (k[1], v / tot) for k, v in sorted(by.items(), key=lambda kv: -kv[1]) if k[0] == 'sex'))
    sold = sum(x['sold'] for x in pairs) or 1
    bs = defaultdict(float)
    for x in pairs: bs[('F' if x['fF'] else 'M') + '>' + ('F' if x['tF'] else 'M')] += x['sold']
    print('   barter food sold %.1f; by seller > buyer:' % sold, ', '.join('%s %.2f' % (k, v / sold) for k, v in sorted(bs.items(), key=lambda kv: -kv[1])))
    back = defaultdict(float)
    for r in rows:
        for g, q in r['back'].items(): back[g] += q
    print('   goods back for food sold (units):', dict((g, round(q, 1)) for g, q in sorted(back.items(), key=lambda kv: -kv[1])))
    # whole run, per adult (band by its first season): gift food out to adults and to children,
    # and in from adults, a day present (not part of the fixed reading)
    first, present = {}, defaultdict(int)
    for r in rows:
        present[r['id']] += r['days']
        if r['id'] not in first or (r['year'], r['season']) < (first[r['id']]['year'], first[r['id']]['season']): first[r['id']] = r
    outA, outC, inA = defaultdict(float), defaultdict(float), defaultdict(float)
    for x in pairs:
        if not x['fChild']: (outC if x['tChild'] else outA)[x['from']] += x['gift']
        if not x['tChild'] and not x['fChild']: inA[x['to']] += x['gift']
    print('-- whole run, per adult, a day present (medians): gift out to adults, out to children, in from adults')
    for b in ('<=30', '31-57', '58+'):
        for F in (1, 0):
            ids = [i for i, r in first.items() if band(r['age']) == b and r['F'] == F]
            if not ids: continue
            d = lambda M: med([M[i] / present[i] for i in ids])
            print('   %-5s %s %4d | %.3f %.3f %.3f' % (b, 'F' if F else 'M', len(ids), d(outA), d(outC), d(inA)))
