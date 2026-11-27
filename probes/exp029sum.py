"""exp029 summary: sales planned on what each has learned it sells (arm `learn`)
against sales only into tonight's lack (arm `fixed`, exp028's `sized` rerun), colony by colony, read by the rules
fixed in EXPLOG before the data. `fixed` must reproduce exp028's `sized` fingerprint (given exp028's
directory as a second argument).
    python probes/exp029sum.py results/exp029_learn-sales [results/exp028_barter-days]
"""
import json, sys, os, re
sys.path.insert(0, os.path.dirname(__file__))
from exp023sum import summary, GROUPS, KINDS
from tradeclass import tradeclass

def load(d, arms):
    out = {}
    for f in sorted(os.listdir(d)):
        m = re.match(r'exp012_limit_s(\d)_y20_(\w+)\.json$', f)
        if m and m.group(2) in arms:
            o = json.load(open(os.path.join(d, f)))
            x = summary(o)
            x['tc'] = tradeclass(o)
            R = o['rows']
            if R and 'bel' in R[0]:
                D = sum(r['days'] for r in R)
                x['bel'] = (sum(r['bel'][0] for r in R) / D, sum(r['bel'][1] for r in R) / D)
            if R and 'prom' in R[0]:
                x['prom'] = {k: (sum(r['prom'][k] for r in R), sum(r['kept'][k] for r in R)) for k in KINDS}
            out.setdefault(int(m.group(1)), {})[m.group(2)] = x
    return out

runs = load(sys.argv[1], ('fixed', 'learn'))
ref = load(sys.argv[2], ('sized',)) if len(sys.argv) > 2 else {}
votes = {'cross': 0, 'split': 0, 'exch': 0, 'walk': 0}
ks = lambda x, k: x['prom'][k][1] / x['prom'][k][0] if x['prom'][k][0] > 0 else float('nan')
for s in sorted(runs):
    A = runs[s]
    print('== s%d' % s)
    if s in ref and 'fixed' in A:
        print('  fixed reproduces exp028 sized:', A['fixed']['fp'] == ref[s]['sized']['fp'])
    for arm in ('fixed', 'learn'):
        if arm not in A: continue
        x = A[arm]; fp = x['fp'] or {}
        print('  %-5s alive %s dead %s | belonging mean %.3f, share full %.3f | walk %.2f free %.2f | hours: %s' % (
            arm, fp.get('alive'), fp.get('dead'), x['bel'][0], x['bel'][1], x['hours']['walk'], x['hours']['free'],
            ' '.join('%s %.2f' % (g, x['hours'][g]) for g in GROUPS)))
        tc = x['tc']
        print('      cross-class share %.3f %s | persistent specialists %s | work-mix dissimilarity q50 %.3f, persistence r %.3f' % (tc['cross'], tc['crossKinds'], tc['specialists'], tc['diss50'], tc['persist']))
        print('      promised / kept: ' + ', '.join('%s %.1f / %.1f (%.3f)' % (k, x['prom'][k][0], x['prom'][k][1], ks(x, k)) for k in KINDS))
        sd, cd, md = x['dist']
        print('      distance: own yesterday %.3f, campmates %.3f (campmates - self %.3f)' % (sd, cd, cd - sd))
        for k in KINDS:
            t = x['flows'][k]
            print('      %-5s own %.3f found %.3f gIn %.3f bIn %.3f | median exchange share %.3f' % (
                k, t['prod'], t['found'], t['gIn'], t['bIn'], x['shares'][k][1]))
    if 'fixed' in A and 'learn' in A:
        a, b = A['learn'], A['fixed']
        dsplit = (a['dist'][1] - a['dist'][0]) - (b['dist'][1] - b['dist'][0])
        dex = max(a['shares']['food'][1] - b['shares']['food'][1], a['shares']['wood'][1] - b['shares']['wood'][1])
        dwalk = b['hours']['walk'] - a['hours']['walk']
        dk = max(ks(a, 'wood') - ks(b, 'wood'), ks(a, 'food') - ks(b, 'food'))
        dbel = b['bel'][1] - a['bel'][1]
        dcross = a['tc']['cross'] - b['tc']['cross']
        print('  not readings: promises kept (larger of food/wood) %+.3f; share full belonging falls %+.3f' % (dk, dbel))
        print('  readings, learn vs fixed: cross-class trade (share >= +0.03): %s (%+.3f); work splits (>= +0.05): %s (%+.3f); exchange carries more (>= +0.05): %s (%+.3f); walking saved (>= 0.25 h): %s (%+.3f)' % (
            dcross >= 0.03, dcross, dsplit >= 0.05, dsplit, dex >= 0.05, dex, dwalk >= 0.25, dwalk))
        votes['cross'] += dcross >= 0.03; votes['split'] += dsplit >= 0.05; votes['exch'] += dex >= 0.05; votes['walk'] += dwalk >= 0.25
print('colonies with each reading, learn vs fixed (holds at 2 of 3):', votes)
