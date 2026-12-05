#!/usr/bin/env python3
"""The arithmetic behind paper-fold (every derived number in sources.md comes from here).  python3 src/episodes/paper-fold/fold_math.py
Thickness after n folds in half = t * 2**n.  Minimum strip length for n single-direction folds (Gallivan's formula):
L = pi * t / 6 * (2**n + 4) * (2**n - 1)."""
from math import pi
T = 0.1e-3                 # m, one sheet of copy paper (about 0.004 in, 0.1 mm)
HOST = 1.8                 # m, the host as the kit draws him
HOUSE = (5.5, 7.6)         # m, a two-storey house (18 to 25 ft)
EVEREST = 8848.86          # m
KARMAN = 100e3             # m
ISS = 400e3                # m, about 400 km (it varies with reboosts)
MOON = 384_400e3           # m, average distance
LY = 9_460_730_472_580_800 # m, one light year (IAU)
th = lambda n: T * 2 ** n
first = lambda h: next(n for n in range(100) if th(n) > h)
def fmt(m):
    return f'{m * 1000:.1f} mm' if m < 1 else f'{m:.2f} m' if m < 1000 else f'{m / 1000:,.1f} km'
for n in [1, 2, 3, 4, 5, 6, 7, 10, 12, 14, 15, 16, 17, 20, 23, 26, 27, 29, 30, 31, 32, 41, 42]:
    print(f'fold {n:>2}: {2 ** n:>17,} layers  {fmt(th(n))}')
print('first fold taller than the host (1.8 m):', first(HOST))
print('fold 16 vs a two-storey house 5.5 to 7.6 m:', fmt(th(16)), HOUSE[0] < th(16) < HOUSE[1])
print('first fold past Everest:', first(EVEREST), fmt(th(first(EVEREST))))
print('first fold past 100 km:', first(KARMAN), fmt(th(first(KARMAN))))
print('first fold past the ISS (400 km):', first(ISS), fmt(th(first(ISS))), '| fold 31:', fmt(th(31)))
print('first fold past the Moon:', first(MOON), fmt(th(first(MOON))), '| fold 41:', fmt(th(41)))
print('fold 42 overshoots the Moon by', fmt(th(42) - MOON))
print('Moon at perigee 363,300 km / apogee 405,500 km: fold 42 still past both:', th(42) > 405_500e3)
L = lambda n, t=T: pi * t / 6 * (2 ** n + 4) * (2 ** n - 1)
print(f'Gallivan length, 0.1 mm paper, 7 folds: {L(7):.2f} m; 12 folds: {L(12):,.0f} m')
print(f'Gallivan length, 0.1 mm paper, 42 folds: {L(42):.3e} m = {L(42) / LY:,.0f} light years')
print(f'fold 7 of 0.1 mm paper: {2 ** 7} layers, {th(7) * 1000:.1f} mm')
print(f'Gallivan record: 12 folds = {2 ** 12:,} layers')
