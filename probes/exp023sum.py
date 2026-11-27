"""exp023 summary: planning for others on vs off, colony by colony, read by the rules fixed in
EXPLOG before the data.
    python probes/exp023sum.py results/exp023_plan_for_others
Files: <dir>/exp012_limit_s<N>_y20_{on,off}.json (probes/labor.mjs).
"""
import json, sys, os, re
from statistics import median

GROUPS = ['forage', 'hunt', 'wood', 'water', 'farm', 'make', 'other', 'care']
GROUP_OF = {}
for n in ('greens', 'seeds', 'roots', 'nuts', 'smallgame', 'gourds'): GROUP_OF[n] = 'forage'
for n in ('hunt', 'snare'): GROUP_OF[n] = 'hunt'
GROUP_OF.update(wood='wood', drink='water', sow='farm', reap='farm', care='care')
for n in ('craft', 'build', 'tinker', 'process'): GROUP_OF[n] = 'make'
for n in ('scout', 'quarry', 'dig', 'fibre', 'fetch'): GROUP_OF[n] = 'other'
KINDS = ('food', 'wood', 'water')

def summary(o):
    R, S = o['rows'], o['seq']
    D = sum(r['days'] for r in R)
    out = {'fp': o.get('fingerprint'), 'adultDays': D}
    h = {g: 0.0 for g in GROUPS + ['walk', 'moveCamp', 'free']}
    for r in R:
        for k, x in r['hours'].items():
            if k in GROUP_OF: h[GROUP_OF[k]] += x
            elif k in ('walk', 'moveCamp', 'free'): h[k] += x
    out['hours'] = {k: v / D for k, v in h.items()}
    sd = sum(r['self'][0] for r in R) / max(1, sum(r['self'][1] for r in R))
    cd = sum(r['camp'][0] for r in R) / max(1, sum(r['camp'][1] for r in R))
    md = sum(r['mate'][0] for r in R) / max(1, sum(r['mate'][1] for r in R))
    out['dist'] = (sd, cd, md)
    same = n = 0
    for a in S:
        s = a['s']
        for x, y in zip(s, s[1:]):
            if x not in ' -' and y not in ' -': n += 1; same += x == y
    out['same'] = same / max(1, n)
    flows = {}
    for k in KINDS:
        t = {f: sum(r[f][k] for r in R) / D for f in ('prod', 'found', 'gIn', 'bIn', 'gOut', 'bOut')}
        flows[k] = t
    out['flows'] = flows
    shares = {}
    for k in KINDS:
        own, exs = [], []
        for r in R:
            if r['days'] < 10: continue
            inflow = r['prod'][k] + r['found'][k] + r['gIn'][k] + r['bIn'][k]
            if inflow <= 0: continue
            own.append(r['prod'][k] / inflow); exs.append((r['gIn'][k] + r['bIn'][k]) / inflow)
        shares[k] = (median(own) if own else float('nan'), median(exs) if exs else float('nan'))
    out['shares'] = shares
    if R and 'arm' in R[0]:
        arm = {}
        for r in R:
            for k, v in r['arm'].items(): arm[k] = arm.get(k, 0) + v
        out['arm'] = {k: v / D for k, v in arm.items()}
        for f in ('lack', 'want', 'pGive', 'pSell'):
            if f in R[0]: out[f] = {k: sum(r[f][k] for r in R) / D for k in KINDS}
    return out

if __name__ == '__main__':
    d = sys.argv[1]
    runs = {}
    for f in sorted(os.listdir(d)):
        m = re.match(r'exp012_limit_s(\d)_y20_(on|off)\.json$', f)
        if m: runs.setdefault(int(m.group(1)), {})[m.group(2)] = summary(json.load(open(os.path.join(d, f))))
    votes = {'split': 0, 'exch': 0, 'walk': 0}
    for s in sorted(runs):
        A = runs[s]
        print('== s%d' % s)
        for arm in ('off', 'on'):
            if arm not in A: continue
            x = A[arm]
            fp = x['fp'] or {}
            print('  %-3s alive %s dead %s | hours: %s | walk %.2f moveCamp %.2f free %.2f' % (arm, fp.get('alive'), fp.get('dead'),
                  ' '.join('%s %.2f' % (g, x['hours'][g]) for g in GROUPS), x['hours']['walk'], x['hours']['moveCamp'], x['hours']['free']))
            sd, cd, md = x['dist']
            print('      distance: own yesterday %.3f, campmates %.3f, mates %.3f (campmates - self %.3f) | main group same as yesterday %.3f' % (sd, cd, md, cd - sd, x['same']))
            for k in KINDS:
                t = x['flows'][k]
                print('      %-5s own %.3f found %.3f gIn %.3f bIn %.3f | gOut %.3f bOut %.3f | median own share %.3f, exchange share %.3f' % (
                    k, t['prod'], t['found'], t['gIn'], t['bIn'], t['gOut'], t['bOut'], x['shares'][k][0], x['shares'][k][1]))
            if 'arm' in x:
                print('      chosen use of end holdings (share of adult-days): ' + ', '.join('%s %.3f' % kv for kv in x['arm'].items()))
                for f in ('lack', 'want', 'pGive', 'pSell'):
                    if f in x: print('      %-5s a day: %s' % (f, ', '.join('%s %.3f' % (k, x[f][k]) for k in KINDS)))
        if 'on' in A and 'off' in A:
            on, off = A['on'], A['off']
            dsplit = (on['dist'][1] - on['dist'][0]) - (off['dist'][1] - off['dist'][0])
            dex = max(on['shares']['food'][1] - off['shares']['food'][1], on['shares']['wood'][1] - off['shares']['wood'][1])
            dwalk = off['hours']['walk'] - on['hours']['walk']
            print('  readings: work splits (campmates - self rises >= 0.05): %s (%+.3f); exchange carries more (food or wood median exchange share >= +0.05): %s (%+.3f); walking saved (>= 0.25 h): %s (%+.2f)' % (
                dsplit >= 0.05, dsplit, dex >= 0.05, dex, dwalk >= 0.25, dwalk))
            votes['split'] += dsplit >= 0.05; votes['exch'] += dex >= 0.05; votes['walk'] += dwalk >= 0.25
    print('colonies with each reading (holds at 2 of 3):', votes)
