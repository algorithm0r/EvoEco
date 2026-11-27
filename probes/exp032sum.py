"""exp032 summary: do hearths merge, and who are the extra dead? Arms `pays` and `hearth`
(as exp031), read by the rules fixed in EXPLOG before the data. Each run's fingerprint must
equal exp031's (given exp031's directory as a second argument).
    python probes/exp032sum.py results/exp032_hearth-camps-deaths [results/exp031_hearth]
"""
import json, sys, os, re
from collections import Counter

Y = 360

def load(d):
    out = {}
    for dd in d.split(','):   # several directories, joined by commas (exp034: its hearth with exp033's pays)
        for f in sorted(os.listdir(dd)):
            m = re.match(r'exp012_limit_s(\d)_y20_(pays|hearth)\.json$', f)
            if m and m.group(2) not in out.get(int(m.group(1)), {}):   # the first directory with a run wins
                out.setdefault(int(m.group(1)), {})[m.group(2)] = json.load(open(os.path.join(dd, f)))
    return out

def ageclass(age, child):
    return 'child' if child else ('adult<50' if age < 50 else '50+')

runs = load(sys.argv[1])
ref = load(sys.argv[2]) if len(sys.argv) > 2 else {}
votes = 0
for s in sorted(runs):
    A = runs[s]
    print('== s%d' % s)
    last = {}
    for arm in ('pays', 'hearth'):
        if arm not in A: continue
        o = A[arm]
        if s in ref and arm in ref[s]:
            print('  %-6s reproduces exp031: %s' % (arm, o['fingerprint'] == ref[s][arm]['fingerprint']))
        L = o['campLog']
        T = max(r[0] for r in L)
        years = {}
        for r in L:
            y = (r[0] - 1) // Y
            sz = r[1:]
            tot = sum(sz)
            years.setdefault(y, []).append((len(sz), sz[0] / tot if tot else 0))
        print('  %-6s camps by year (mean count / largest share): %s' % (arm, ', '.join(
            'y%d %.1f / %.2f' % (y, sum(c for c, _ in v) / len(v), sum(x for _, x in v) / len(v)) for y, v in sorted(years.items()))))
        ly = max(years)
        last[arm] = (sum(c for c, _ in years[ly]) / len(years[ly]), sum(x for _, x in years[ly]) / len(years[ly]))
        D = o['deaths']
        c = Counter((ageclass(a, ch), cause) for _, a, ch, cause in D)
        k = Counter(ageclass(a, ch) for _, a, ch, cause in D)
        print('  %-6s deaths %d: by age class %s' % (arm, len(D), dict(k)))
        print('         by age class and cause: %s' % ', '.join('%s %s %d' % (a, b, n) for (a, b), n in sorted(c.items())))
        A[arm]['_c'], A[arm]['_k'] = c, k
    if 'pays' in last and 'hearth' in last:
        (cp, _), (ch, xh) = last['pays'], last['hearth']
        merge = ch <= 0.5 * cp or xh >= 0.5
        votes += merge
        print('  reading, hearths merge (last year: count <= half of pays, or largest share >= 0.5): %s (count %.1f vs %.1f, largest share %.2f)' % (merge, ch, cp, xh))
        dk = {a: A['hearth']['_k'][a] - A['pays']['_k'][a] for a in ('child', 'adult<50', '50+')}
        keys = sorted(set(A['hearth']['_c']) | set(A['pays']['_c']))
        dc = {'%s %s' % kk: A['hearth']['_c'][kk] - A['pays']['_c'][kk] for kk in keys}
        print('  deaths, hearth - pays: by age class %s' % dk)
        print('         by age class and cause: %s' % ', '.join('%s %+d' % (kk, v) for kk, v in dc.items() if v))
print('colonies where hearths merge (holds at 2 of 3):', votes)
