"""exp024 summary: the shortlist change (arm `new`, this experiment) against exp023's arms `off`
(planning for others off) and `on` (planning for others without it), colony by colony, read by
the rules fixed in EXPLOG before the data. Readings: new against off; new against on reported.
    python probes/exp024sum.py results/exp023_plan-for-others results/exp024_shortlist-others
"""
import json, sys, os, re
sys.path.insert(0, os.path.dirname(__file__))
from exp023sum import summary, GROUPS, KINDS

runs = {}
for d in sys.argv[1:]:
    for f in sorted(os.listdir(d)):
        m = re.match(r'exp012_limit_s(\d)_y20_(on|off|new)\.json$', f)
        if m: runs.setdefault(int(m.group(1)), {})[m.group(2)] = summary(json.load(open(os.path.join(d, f))))

def show(arm, x):
    fp = x['fp'] or {}
    print('  %-3s alive %s dead %s | hours: %s | walk %.2f moveCamp %.2f free %.2f' % (arm, fp.get('alive'), fp.get('dead'),
          ' '.join('%s %.2f' % (g, x['hours'][g]) for g in GROUPS), x['hours']['walk'], x['hours']['moveCamp'], x['hours']['free']))
    sd, cd, md = x['dist']
    print('      distance: own yesterday %.3f, campmates %.3f (campmates - self %.3f) | main group same as yesterday %.3f' % (sd, cd, cd - sd, x['same']))
    for k in KINDS:
        t = x['flows'][k]
        print('      %-5s own %.3f found %.3f gIn %.3f bIn %.3f | median own share %.3f, exchange share %.3f' % (
            k, t['prod'], t['found'], t['gIn'], t['bIn'], x['shares'][k][0], x['shares'][k][1]))
    if 'arm' in x and x['arm'].get('none', 1) < 1:
        print('      chosen use of end holdings: ' + ', '.join('%s %.3f' % kv for kv in x['arm'].items()))
        for f in ('pGive', 'pSell'):
            if f in x: print('      %-5s a day: %s' % (f, ', '.join('%s %.3f' % (k, x[f][k]) for k in KINDS)))

def compare(a, b):
    dsplit = (a['dist'][1] - a['dist'][0]) - (b['dist'][1] - b['dist'][0])
    dex = max(a['shares']['food'][1] - b['shares']['food'][1], a['shares']['wood'][1] - b['shares']['wood'][1])
    dwalk = b['hours']['walk'] - a['hours']['walk']
    return dsplit, dex, dwalk

votes = {'split': 0, 'exch': 0, 'walk': 0}
for s in sorted(runs):
    A = runs[s]
    print('== s%d' % s)
    for arm in ('off', 'on', 'new'):
        if arm in A: show(arm, A[arm])
    if 'new' in A and 'off' in A:
        dsplit, dex, dwalk = compare(A['new'], A['off'])
        print('  readings, new vs off: work splits (>= +0.05): %s (%+.3f); exchange carries more (>= +0.05): %s (%+.3f); walking saved (>= 0.25 h): %s (%+.3f)' % (
            dsplit >= 0.05, dsplit, dex >= 0.05, dex, dwalk >= 0.25, dwalk))
        votes['split'] += dsplit >= 0.05; votes['exch'] += dex >= 0.05; votes['walk'] += dwalk >= 0.25
    if 'new' in A and 'on' in A:
        print('  reported, new vs on: work splits %+.3f; exchange share %+.3f; walking saved %+.3f' % compare(A['new'], A['on']))
print('colonies with each reading, new vs off (holds at 2 of 3):', votes)
