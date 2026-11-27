"""exp025 summary: recent, capped belonging (arm `bel`) against the old slow, uncapped tally
(arm `old`, exp024's `new` rerun), colony by colony, read by the rules fixed in EXPLOG before the
data. `old` must reproduce exp024's fingerprint (given exp024's directory as a second argument).
    python probes/exp025sum.py results/exp025_recent-belonging [results/exp024_shortlist-others]
"""
import json, sys, os, re
sys.path.insert(0, os.path.dirname(__file__))
from exp023sum import summary, GROUPS, KINDS

def load(d, arms):
    out = {}
    for f in sorted(os.listdir(d)):
        m = re.match(r'exp012_limit_s(\d)_y20_(\w+)\.json$', f)
        if m and m.group(2) in arms:
            o = json.load(open(os.path.join(d, f)))
            x = summary(o)
            R = o['rows']
            if R and 'bel' in R[0]:
                D = sum(r['days'] for r in R)
                x['bel'] = (sum(r['bel'][0] for r in R) / D, sum(r['bel'][1] for r in R) / D)
            out.setdefault(int(m.group(1)), {})[m.group(2)] = x
    return out

runs = load(sys.argv[1], ('old', 'bel'))
ref = load(sys.argv[2], ('new',)) if len(sys.argv) > 2 else {}
votes = {'bel': 0, 'split': 0, 'exch': 0, 'walk': 0}
for s in sorted(runs):
    A = runs[s]
    print('== s%d' % s)
    if s in ref and 'old' in A:
        print('  old reproduces exp024 new:', A['old']['fp'] == ref[s]['new']['fp'])
    for arm in ('old', 'bel'):
        if arm not in A: continue
        x = A[arm]; fp = x['fp'] or {}
        print('  %-3s alive %s dead %s | belonging mean %.3f, share full %.3f | walk %.2f free %.2f | hours: %s' % (
            arm, fp.get('alive'), fp.get('dead'), x['bel'][0], x['bel'][1], x['hours']['walk'], x['hours']['free'],
            ' '.join('%s %.2f' % (g, x['hours'][g]) for g in GROUPS)))
        sd, cd, md = x['dist']
        print('      distance: own yesterday %.3f, campmates %.3f (campmates - self %.3f)' % (sd, cd, cd - sd))
        for k in KINDS:
            t = x['flows'][k]
            print('      %-5s own %.3f found %.3f gIn %.3f bIn %.3f | median exchange share %.3f' % (
                k, t['prod'], t['found'], t['gIn'], t['bIn'], x['shares'][k][1]))
    if 'old' in A and 'bel' in A:
        a, b = A['bel'], A['old']
        dsplit = (a['dist'][1] - a['dist'][0]) - (b['dist'][1] - b['dist'][0])
        dex = max(a['shares']['food'][1] - b['shares']['food'][1], a['shares']['wood'][1] - b['shares']['wood'][1])
        dwalk = b['hours']['walk'] - a['hours']['walk']
        full = a['bel'][1]
        print('  readings, bel vs old: belonging responds (full < 0.9): %s (%.3f); work splits (>= +0.05): %s (%+.3f); exchange carries more (>= +0.05): %s (%+.3f); walking saved (>= 0.25 h): %s (%+.3f)' % (
            full < 0.9, full, dsplit >= 0.05, dsplit, dex >= 0.05, dex, dwalk >= 0.25, dwalk))
        votes['bel'] += full < 0.9; votes['split'] += dsplit >= 0.05; votes['exch'] += dex >= 0.05; votes['walk'] += dwalk >= 0.25
print('colonies with each reading, bel vs old (holds at 2 of 3):', votes)
