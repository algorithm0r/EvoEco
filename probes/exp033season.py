"""exp033, post hoc (not pre-registered, 2026-11-26): when in the year are the hunger deaths,
and when do adults have free time and bring in food, by arm. Quarters of the year by the run's
day (runs start on day 7200, a year boundary); seasons from the adult-season rows.
    python probes/exp033season.py results/exp033_hearth-fixed-probe
"""
import json, sys, os
from collections import Counter, defaultdict
d = sys.argv[1]
SE = ['spring', 'summer', 'autumn', 'winter']
for s in (1, 2, 3):
    for arm in ('pays', 'hearth'):
        f = [os.path.join(dd, 'exp012_limit_s%d_y20_%s.json' % (s, arm)) for dd in d.split(',')]   # several directories, joined by commas
        o = json.load(open([x for x in f if os.path.exists(x)][0]))
        q = Counter(int(((day - 1) % 360) / 90) for day, age, ch, cause in o['deaths'] if cause == 'hunger')
        acc = defaultdict(lambda: [0, 0, 0])   # adult days, free hours, food brought in
        for r in o['rows']:
            if r['F']: continue
            a = acc[r['season']]; a[0] += r['days']; a[1] += r['hours'].get('free', 0); a[2] += r['prod']['food']
        print('s%d %-6s hunger deaths by quarter %s | per adult day: %s' % (s, arm, [q[i] for i in range(4)],
              ', '.join('%s free %.1f h food %.2f' % (x[:3], acc[x][1] / acc[x][0], acc[x][2] / acc[x][0]) for x in SE if acc[x][0])))
