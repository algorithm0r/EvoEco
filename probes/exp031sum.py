"""exp031 summary: the hearth (arm `hearth`: a common store at each camp, ODD §2 Households)
against gifts whenever they pay without it (arm `pays`, exp030's `pays` rerun), colony by
colony, read by the rules fixed in EXPLOG before the data. `pays` must reproduce exp030's `pays`
fingerprint (given exp030's directory as a second argument).
Store share: drawn from the store over drawn, gifts in and barter in, adults, by class.
    python probes/exp031sum.py results/exp031_hearth [results/exp030_gift-when-pays]
"""
import json, sys, os, re
sys.path.insert(0, os.path.dirname(__file__))
from exp023sum import summary, GROUPS, KINDS
from tradeclass import tradeclass

def q(v, p):
    v = sorted(v)
    return v[min(len(v) - 1, int(p * len(v)))] if v else float('nan')

def load(d, arms):
    out = {}
    # several directories may be given, joined by commas; the first with a run wins (exp034:
    # its hearth with exp033's pays)
    for dd, f in [(dd, f) for dd in d.split(',') for f in sorted(os.listdir(dd))]:
        m = re.match(r'exp012_limit_s(\d)_y20_(\w+)\.json$', f)
        if m and m.group(2) in arms and m.group(2) not in out.get(int(m.group(1)), {}):
            o = json.load(open(os.path.join(dd, f)))
            x = summary(o)
            try: x['tc'] = tradeclass(o)
            except ZeroDivisionError: x['tc'] = {'cross': float('nan'), 'crossKinds': None, 'specialists': None, 'diss50': float('nan'), 'persist': float('nan')}   # too short a run
            R = o['rows']
            D = sum(r['days'] for r in R)
            x['bel'] = (sum(r['bel'][0] for r in R) / D, sum(r['bel'][1] for r in R) / D)
            x['h'] = {k: (sum(r.get('hIn', {}).get(k, 0) for r in R), sum(r.get('hOut', {}).get(k, 0) for r in R),
                          sum(r['gIn'][k] for r in R), sum(r['bIn'][k] for r in R)) for k in KINDS}
            x['ht'] = [r['ht'][0] / r['ht'][1] for r in R if r.get('ht') and r['ht'][1] > 0]
            out.setdefault(int(m.group(1)), {})[m.group(2)] = x
    return out

runs = load(sys.argv[1], ('pays', 'hearth'))
ref = load(sys.argv[2], ('pays',)) if len(sys.argv) > 2 else {}
votes = {'store': 0, 'split': 0, 'free': 0, 'alive': 0, 'walk': 0}
ss = lambda x, k: x['h'][k][0] / sum(x['h'][k][i] for i in (0, 2, 3)) if sum(x['h'][k][i] for i in (0, 2, 3)) > 0 else float('nan')
for s in sorted(runs):
    A = runs[s]
    print('== s%d' % s)
    if s in ref and 'pays' in A:
        print('  pays reproduces exp030 pays:', A['pays']['fp'] == ref[s]['pays']['fp'])
    for arm in ('pays', 'hearth'):
        if arm not in A: continue
        x = A[arm]; fp = x['fp'] or {}
        print('  %-6s alive %s dead %s | belonging mean %.3f, share full %.3f | walk %.2f free %.2f | hours: %s' % (
            arm, fp.get('alive'), fp.get('dead'), x['bel'][0], x['bel'][1], x['hours']['walk'], x['hours']['free'],
            ' '.join('%s %.2f' % (g, x['hours'][g]) for g in GROUPS)))
        tc = x['tc']
        print('      cross-class share %.3f %s | persistent specialists %s | work-mix dissimilarity q50 %.3f, persistence r %.3f' % (tc['cross'], tc['crossKinds'], tc['specialists'], tc['diss50'], tc['persist']))
        print('      store share of what is taken in: ' + ', '.join('%s %.3f' % (k, ss(x, k)) for k in KINDS))
        print('      drawn / put in / gifts in / barter in: ' + ', '.join('%s %.1f / %.1f / %.1f / %.1f' % ((k,) + x['h'][k]) for k in KINDS))
        if x['ht']:
            print('      trust in the hearth, adult-season means: q10 %.3f q50 %.3f q90 %.3f (n %d)' % (q(x['ht'], 0.1), q(x['ht'], 0.5), q(x['ht'], 0.9), len(x['ht'])))
        sd, cd, md = x['dist']
        print('      distance: own yesterday %.3f, campmates %.3f (campmates - self %.3f)' % (sd, cd, cd - sd))
        for k in KINDS:
            t = x['flows'][k]
            print('      %-5s own %.3f found %.3f gIn %.3f bIn %.3f | median exchange share %.3f' % (
                k, t['prod'], t['found'], t['gIn'], t['bIn'], x['shares'][k][1]))
    if 'pays' in A and 'hearth' in A:
        a, b = A['hearth'], A['pays']
        dstore = sorted(ss(a, k) for k in KINDS)[1]   # the second largest of three: holds in at least two classes
        dsplit = (a['dist'][1] - a['dist'][0]) - (b['dist'][1] - b['dist'][0])
        dfree = a['hours']['free'] - b['hours']['free']
        dwalk = b['hours']['walk'] - a['hours']['walk']
        alive = (a['fp'] or {}).get('alive', 0) >= (b['fp'] or {}).get('alive', 0)
        print('  readings, hearth vs pays: store carries most (share >= 0.5 in 2 of 3 classes): %s (second largest %.3f)' % (dstore >= 0.5, dstore))
        print('  readings, hearth vs pays: work splits (>= +0.05): %s (%+.3f); free time returns (>= +0.25 h): %s (%+.3f); as many alive: %s; walking saved (>= 0.25 h): %s (%+.3f)' % (
            dsplit >= 0.05, dsplit, dfree >= 0.25, dfree, alive, dwalk >= 0.25, dwalk))
        votes['store'] += dstore >= 0.5; votes['split'] += dsplit >= 0.05; votes['free'] += dfree >= 0.25
        votes['alive'] += alive; votes['walk'] += dwalk >= 0.25
print('colonies with each reading, hearth vs pays (holds at 2 of 3):', votes)
