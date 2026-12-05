"""Every number in the everyone-jumps episode, computed from the sourced inputs in sources.md.  python3 src/episodes/everyone-jumps/physics.py"""
from math import sqrt
N = 8.2e9            # people (UN World Population Prospects 2024: 8.2 billion in 2025)
m_each = 52.0        # kg per person, all ages (Live Science: 7 billion people weigh about 363 billion kg -> 51.9 kg; EGU blog: 350 billion kg -> 50 kg)
M_earth = 5.972e24   # kg (NASA Earth fact sheet)
g = 9.81             # m/s^2
h = 0.30             # m, jump height (Live Science: "the average human could jump one foot (30 cm) high")
RI_land = 2678e6     # m^2, Rhode Island land area 1,034 sq mi = 2,678 km^2 (US Census)
RI_len, RI_wid = 77e3, 60e3   # m, 48 mi x 37 mi (Britannica / Wikipedia)
c_sound = 343.0      # m/s at 20 C
a0 = 5.29177e-11     # m, Bohr radius (CODATA); hydrogen atom width ~ 2 a0
r_p = 0.84e-15       # m, proton charge radius
PVD = 4.0e6          # passengers a year through T. F. Green, about (flyri.com stats)
WORLD_AIR = 5.0e9    # passengers a year, all airlines (IATA: over 5 billion in 2025)

m_all = N * m_each
v0 = sqrt(2 * g * h)
t_air = 2 * v0 / g
v_earth = m_all * v0 / M_earth
d_earth = h * m_all / M_earth                # centre of mass stays put: M d = m h
H_atom = 2 * a0
ratio_earth = M_earth / m_all
E = m_all * g * h
far = sqrt((RI_len / 2) ** 2 + (RI_wid / 2) ** 2)
rows = [
  ('people', f'{N:.3g}'),
  ('total mass, kg', f'{m_all:.3g}  (= {m_all/1e9:.0f} billion kg)'),
  ('Earth / people mass ratio', f'{ratio_earth:.3g}  (= {ratio_earth/1e12:.1f} trillion)'),
  ('people per m^2 in Rhode Island', f'{N/RI_land:.2f}'),
  ('take-off speed, m/s', f'{v0:.2f}'),
  ('time in the air, s', f'{t_air:.3f}'),
  ('Earth recoil speed, m/s', f'{v_earth:.3g}'),
  ('Earth moves, m', f'{d_earth:.3g}  (= {d_earth*1e15:.1f} fm = {d_earth*1e9:.6f} nm)'),
  ('hydrogen atom width (2 a0), m', f'{H_atom:.3g}'),
  ('Earth move / hydrogen atom', f'{d_earth/H_atom:.3g}  (1 / {H_atom/d_earth:.0f})'),
  ('Earth move in proton widths', f'{d_earth/(2*r_p):.1f}'),
  ('landing energy, J', f'{E:.3g}  (= {E/4.184e9:.0f} tonnes of TNT)'),
  ('farthest jumper from the middle, km', f'{far/1e3:.0f}'),
  ('sound from the farthest jumper, s', f'{far/c_sound:.0f}  (= {far/c_sound/60:.1f} min)'),
  ('years to fly everyone out of T. F. Green', f'{N/PVD:.0f}  (at 4.5 M: {N/4.5e6:.0f}, at 5 M: {N/5e6:.0f})'),
  ('years with every airline on Earth', f'{N/WORLD_AIR:.2f}  (at 5.2 B: {N/5.2e9:.2f})'),
]
for k, v in rows: print(f'{k:<42} {v}')
