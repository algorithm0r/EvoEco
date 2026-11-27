"""exp021 summary: the model's own gift sum by receiver class, read by the rules fixed in EXPLOG.
    python probes/exp021sum.py results/exp021_gift-sum/*.json
"""
import json, sys
from statistics import median

NAMES = ['adult woman', 'adult man', "giver's own child", "another's child"]
def med(xs): return median(xs) if xs else float('nan')
def q(xs, p):
    xs = sorted(xs)
    return xs[min(len(xs) - 1, int(p * len(xs)))] if xs else float('nan')

for p in sys.argv[1:]:
    o = json.load(open(p))
    S, Tt = o['sums'], o['ties']
    print('==', p.replace('\\', '/').split('/')[-1], '| fingerprint', o['fingerprint'], '| sums', len(S), 'ties', len(Tt))
    print('receiver class      pairs  no-terms | with terms: weight (med, p90)  gain (med, p90)  loss (med)  w*gain (med)  pays')
    M = {}
    for c in range(4):
        A = [r for r in S if r[1] == c]
        W = [r for r in A if r[5]]
        if not A: continue
        wt, gn, ls = [r[6] for r in W], [r[7] for r in W], [r[8] for r in W]
        M[c] = (med(wt), med(gn), med(ls), med([r[6] * r[7] for r in W]))
        print('%-18s %6d  %7.2f  | %6.3f %6.3f   %8.3f %8.3f   %8.3f   %8.4f   %5.3f' % (
            NAMES[c], len(A), 1 - len(W) / len(A), med(wt), q(wt, .9), med(gn), q(gn, .9), med(ls), M[c][3],
            sum(r[9] for r in W) / len(A)))
    ad = [r for r in S if r[1] in (0, 1) and r[5]]
    if ad:
        wa, ga, la, wga = med([r[6] for r in ad]), med([r[7] for r in ad]), med([r[8] for r in ad]), med([r[6] * r[7] for r in ad])
        print('adults (F+M) with terms: weight %.3f, gain %.3f, loss %.3f, weight x gain %.4f' % (wa, ga, la, wga))
        print('reading: ties too weak: %s (weight < 0.1: %s; w*gain < loss: %s)' % (wa < 0.1 and wga < la, wa < 0.1, wga < la))
        if 2 in M: print('reading: own child valued at least twice an adult: %s (%.3f vs %.3f)' % (M[2][0] >= 2 * wa, M[2][0], wa))
        for c in (2, 3):
            if c in M: print('reading: %s gain at least twice an adult\'s: %s (%.3f vs %.3f)' % (NAMES[c], M[c][1] >= 2 * ga, M[c][1], ga))
    # by receiver's food level, adults
    print('adults with terms by receiver food level: n, weight, gain, loss, pays')
    for lo, hi in ((-9, -0.5), (-0.5, 0), (0, 0.3)):
        B = [r for r in ad if lo <= r[2] < hi]
        if B: print('  %5.1f..%4.1f %5d %6.3f %8.3f %7.3f %5.3f' % (lo, hi, len(B), med([r[6] for r in B]), med([r[7] for r in B]), med([r[8] for r in B]), sum(r[9] for r in B) / len(B)))
    print('per adult (sampled days): ties (med), largest weight on one (med), sum of weights (med), weight on own child (med)')
    for F in (1, 0):
        R = [r for r in Tt if r[1] == F]
        if R: print('  %s %6d  %5.0f  %6.3f  %6.3f  %6.3f' % ('F' if F else 'M', len(R), med([r[3] for r in R]), med([r[4] for r in R]), med([r[5] for r in R]), med([r[6] for r in R])))
    # by giver's weight on the receiver (not part of the fixed reading): share of pairs with terms, and pays
    print('pairs with terms by weight band: share, pays (adults | another\'s child | own child)')
    for lo, hi in ((0, 0.0001), (0.0001, 0.01), (0.01, 0.1), (0.1, 0.3), (0.3, 1.01)):
        out = []
        for cs in ((0, 1), (3,), (2,)):
            A = [r for r in S if r[1] in cs and r[5]]
            B = [r for r in A if lo <= r[6] < hi]
            out.append('%5.3f %5.3f' % (len(B) / len(A) if A else 0, sum(r[9] for r in B) / len(B) if B else float('nan')))
        print('  %6.4f..%-6.4f %s' % (lo, hi, ' | '.join(out)))
    print('share of all paying pairs by class:', {NAMES[c]: round(sum(r[9] for r in S if r[1] == c) / max(1, sum(r[9] for r in S)), 3) for c in range(4)})
