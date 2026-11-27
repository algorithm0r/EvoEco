"""exp022 summary: who works at what, day by day, and where each one's food, wood and water come
from, read by the rules fixed in EXPLOG before the data.
    python probes/exp022sum.py results/exp022_labor/*.json
"""
import json, sys
from collections import Counter, defaultdict
from statistics import median

GROUPS = ['forage', 'hunt', 'wood', 'water', 'farm', 'make', 'other', 'care']
GROUP_OF = {}
for n in ('greens', 'seeds', 'roots', 'nuts', 'smallgame', 'gourds'): GROUP_OF[n] = 'forage'
for n in ('hunt', 'snare'): GROUP_OF[n] = 'hunt'
GROUP_OF.update(wood='wood', drink='water', sow='farm', reap='farm', care='care')
for n in ('craft', 'build', 'tinker', 'process'): GROUP_OF[n] = 'make'
for n in ('scout', 'quarry', 'dig', 'fibre', 'fetch'): GROUP_OF[n] = 'other'
def med(xs): return median(xs) if xs else float('nan')
def mean(xs): return sum(xs) / len(xs) if xs else float('nan')
def gh(h):
    v = dict.fromkeys(GROUPS, 0.0)
    for k, x in h.items():
        if k in GROUP_OF: v[GROUP_OF[k]] += x
    return v
def dis(p, q): return 0.5 * sum(abs(p[k] - q[k]) for k in GROUPS)
def norm(v):
    s = sum(v.values())
    return {k: x / s for k, x in v.items()} if s > 1e-9 else None

for p in sys.argv[1:]:
    o = json.load(open(p))
    R, S = o['rows'], o['seq']
    print('==', p.replace('\\', '/').split('/')[-1], '| check', o['check'], '| rows', len(R), 'adults', len(S))
    # 1. the day: hours a day by group, walking, moving camp, free (adult-days)
    print('-- hours a day (all adult-days):', ' '.join('%s' % g for g in GROUPS), 'walk moveCamp free | work total')
    tot = {}
    for F in (1, 0, None):
        X = [r for r in R if F is None or r['F'] == F]
        D = sum(r['days'] for r in X)
        v = defaultdict(float)
        for r in X:
            for k, x in gh(r['hours']).items(): v[k] += x
            for k in ('walk', 'moveCamp', 'free'): v[k] += r['hours'].get(k, 0)
        tot[F] = {k: x / D for k, x in v.items()}
        work = sum(tot[F][g] for g in GROUPS) + tot[F]['walk']
        print('   %-3s' % ({1: 'F', 0: 'M', None: 'all'}[F]), ' '.join('%5.2f' % tot[F][g] for g in GROUPS),
              '%5.2f %5.2f %5.2f | %5.2f' % (tot[F]['walk'], tot[F]['moveCamp'], tot[F]['free'], work))
    # by sex: groups where one sex puts in at least twice the other's hours (groups over 0.5 h a day)
    sexsplit = [g for g in GROUPS if max(tot[1][g], tot[0][g]) >= 0.5 and max(tot[1][g], tot[0][g]) >= 2 * max(1e-9, min(tot[1][g], tot[0][g]))]
    print('reading: division of labor by sex: %s %s' % (bool(sexsplit), sexsplit))
    # 2. one season's mix: concentration, and distance from the colony's mix that season
    colmix = {}
    for (y, s) in {(r['year'], r['season']) for r in R}:
        v = defaultdict(float)
        for r in R:
            if (r['year'], r['season']) == (y, s):
                for k, x in gh(r['hours']).items(): v[k] += x
        colmix[(y, s)] = norm(v)
    top, far = [], []
    for r in R:
        if r['worked'] < 10: continue
        m = norm(gh(r['hours']))
        if not m: continue
        top.append(max(m.values())); far.append(dis(m, colmix[(r['year'], r['season'])]))
    print('-- adult-seasons with 10+ days of work (%d): share of hours in its top group (med %.2f, p10 %.2f, p90 %.2f); distance from the colony\'s mix (med %.2f, p90 %.2f)' % (
        len(top), med(top), sorted(top)[len(top) // 10], sorted(top)[9 * len(top) // 10], med(far), sorted(far)[9 * len(far) // 10]))
    # 3. day to day
    sd = sum(r['self'][0] for r in R) / max(1, sum(r['self'][1] for r in R))
    cd = sum(r['camp'][0] for r in R) / max(1, sum(r['camp'][1] for r in R))
    md = sum(r['mate'][0] for r in R) / max(1, sum(r['mate'][1] for r in R))
    print('-- mix distance (0 same, 1 nothing in common): own yesterday %.3f (n %d) | campmates the same day %.3f (n %d) | mates the same day %.3f (n %d)' % (
        sd, sum(r['self'][1] for r in R), cd, sum(r['camp'][1] for r in R) // 2, md, sum(r['mate'][1] for r in R) // 2))
    print('reading: people differ from each other more than from themselves: %s (%.3f vs %.3f); mates split the work: %s (%.3f vs %.3f)' % (
        cd >= sd + 0.1, cd, sd, md >= cd + 0.1, md, cd))
    same = n = 0
    freq = Counter()
    for a in S:
        s = a['s']
        for c in s:
            if c not in ' -': freq[c] += 1
        for x, y in zip(s, s[1:]):
            if x not in ' -' and y not in ' -': n += 1; same += x == y
    tf = sum(freq.values())
    chance = sum((c / tf) ** 2 for c in freq.values())
    print('-- main group of the day: shares', ', '.join('%s %.2f' % (GROUPS['FHWDAMOC'.index(c)], k / tf) for c, k in freq.most_common()),
          '| same as yesterday %.3f (n %d) vs chance %.3f' % (same / max(1, n), n, chance))
    print('reading: the same main work day after day beyond chance: %s' % (same / max(1, n) >= chance + 0.1))
    # 4. where food, wood and water come from
    print('-- inflow (own work, found, gifts in, barter in) and outflow (gifts out, barter out), all adult-days, a day:')
    D = sum(r['days'] for r in R)
    for k in ('food', 'wood', 'water'):
        t = {f: sum(r[f][k] for r in R) / D for f in ('prod', 'found', 'gIn', 'bIn', 'gOut', 'bOut')}
        inflow = t['prod'] + t['found'] + t['gIn'] + t['bIn']
        print('   %-5s own %.3f found %.3f gifts %.3f barter %.3f | out: gifts %.3f barter %.3f | own share of inflow %.3f, exchange share %.3f' % (
            k, t['prod'], t['found'], t['gIn'], t['bIn'], t['gOut'], t['bOut'], t['prod'] / inflow if inflow else float('nan'),
            (t['gIn'] + t['bIn']) / inflow if inflow else float('nan')))
    own, exs, outs = defaultdict(list), defaultdict(list), defaultdict(list)
    for r in R:
        if r['days'] < 10: continue
        inflow = r['prod']['food'] + r['found']['food'] + r['gIn']['food'] + r['bIn']['food']
        if inflow <= 0: continue
        for F in (r['F'], 'all'):
            own[F].append(r['prod']['food'] / inflow); exs[F].append((r['gIn']['food'] + r['bIn']['food']) / inflow)
            if r['prod']['food'] > 0: outs[F].append((r['gOut']['food'] + r['bOut']['food']) / r['prod']['food'])
    for F in (1, 0, 'all'):
        print('   food, adult-seasons (10+ days) %-3s n %4d: own share of inflow med %.3f (p10 %.3f); exchange share med %.3f (p90 %.3f); share of own food passed on med %.3f (p90 %.3f)' % (
            {1: 'F', 0: 'M', 'all': 'all'}[F], len(own[F]), med(own[F]), sorted(own[F])[len(own[F]) // 10], med(exs[F]),
            sorted(exs[F])[9 * len(exs[F]) // 10], med(outs[F]), sorted(outs[F])[9 * len(outs[F]) // 10]))
    oa, ea = med(own['all']), med(exs['all'])
    print('reading: food mostly their own work: %s (median own share %.3f >= 0.75); mostly through exchange: %s (median exchange share %.3f >= 0.5)' % (
        oa >= 0.75, oa, ea >= 0.5, ea))
