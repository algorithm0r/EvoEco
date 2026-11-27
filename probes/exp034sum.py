"""exp034 readings that need a yearly cut: winter (Q4) hunger deaths over years 1-4 against
exp033's pays (and hearth), and whether the store stocks (food per member at camps at the start
of winter, the last weekly sample before day 270 of the year, against midsummer, the last before
day 135). Run day d is world day 7200 + d, a year boundary.
    python probes/exp034sum.py results/exp034_hearth-ahead results/exp033_hearth-fixed-probe
"""
import json, sys, os
Y = 360
new, old = sys.argv[1], sys.argv[2]
def q4(o):
    return sum(1 for d, a, ch, c in o['deaths'] if c == 'hunger' and (d - 1) // Y >= 1 and ((d - 1) % Y) >= 270)
votes = {'winter': 0, 'stocks': 0}
for s in (1, 2, 3):
    f = lambda d, arm: json.load(open(os.path.join(d, 'exp012_limit_s%d_y20_%s.json' % (s, arm))))
    h, p, h33 = f(new, 'hearth'), f(old, 'pays'), f(old, 'hearth')
    w = q4(h) <= q4(p) + 2
    votes['winter'] += w
    L = h['storeLog']
    yrs = []
    for y in range(1, 5):
        mid = [r for r in L if (r[0] - 1) // Y == y and r[0] % Y < 135]
        win = [r for r in L if (r[0] - 1) // Y == y and r[0] % Y < 270]
        pm = lambda r: r[1] / max(1, r[3])
        yrs.append((pm(mid[-1]), pm(win[-1])))
    st = sum(b > a for a, b in yrs) >= 3
    votes['stocks'] += st
    print('s%d  Q4 hunger deaths, years 1-4: hearth %d, pays %d, exp033 hearth %d -> winter hunger goes: %s' % (s, q4(h), q4(p), q4(h33), w))
    print('    store food per member, midsummer -> start of winter, years 1-4: %s -> stocks: %s' % (
        ', '.join('%.1f -> %.1f' % yy for yy in yrs), st))
print('colonies with each reading (holds at 2 of 3):', votes)
