"""Measure the rock removed from the open court of Cave 16 on a public 3D scan.
  python scripts/measure_volume.py ellora.glb        needs numpy and scipy
Scan: "Ellora Caves | India" by GSXNet, CC BY 4.0, https://doi.org/10.5281/zenodo.10269303 (not copied here, 12 MB).
Scale: least-squares fit of six landmarks to the 1880 survey plan (Fergusson & Burgess, Plate LXXXI).
Volume: height difference between the scan and a straight line joining the two rims of the pit, row by row.
Frame: metres, x = south (+), y = east/uphill (+), z = up, z 0 = court floor. Writes results/volume.json."""
import json, struct, sys
from pathlib import Path
import numpy as np
from scipy import ndimage as N

src, out = Path(sys.argv[1]), Path(__file__).resolve().parent.parent / 'results' / 'volume.json'
b = src.read_bytes(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]
def acc(i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]
    T = {5126: 'f4', 5125: 'u4', 5123: 'u2'}[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
    o = v.get('byteOffset', 0) + a.get('byteOffset', 0); w = np.dtype(T).itemsize * k; s = v.get('byteStride') or w; c = a['count']
    raw = np.frombuffer(B, 'u1', (c - 1) * s + w, o); idx = np.arange(c)[:, None] * s + np.arange(w)
    return raw[idx].copy().view(T).reshape(c, k)
V, U, F, o = [], [], [], 0
for me in j['meshes']:
    p = me['primitives'][0]; P = acc(p['attributes']['POSITION']); V.append(P); U.append(acc(p['attributes']['TEXCOORD_0'])); F.append(acc(p['indices']).reshape(-1, 3).astype('i8') + o); o += len(P)
V, U, F = np.concatenate(V).astype('f8'), np.concatenate(U), np.concatenate(F)

# --- scale and frame: least-squares similarity between six landmarks on Burgess's plan (feet) and the scan -----------
PXF = 219 / 60                                   # plan pixels per foot, from the engraved scale bar (130 dpi render)
plan = np.array([[303, 967], [553, 955], [222, 1051], [428, 965], [400, 205], [428, 1190]], float)   # two flagstaffs, north elephant, Nandi shrine, back rock line, gopura
k0 = 648 * .04 / 1100; sx = lambda c: V[:, 0].min() + c * k0; sy = lambda c: V[:, 1].min() + (1099 - c) * k0
scan = np.array([(sx(a), sy(c)) for a, c in [(320, 628), (436, 627), (281, 663), (380, 628), (380, 272), (380, 735)]])
ft = np.c_[(plan[:, 0] - 428) / PXF * .3048, -(plan[:, 1] - 690) / PXF * .3048]          # metres on the plan, origin mid-court
A, r = [], []
for (x, y), (u, v) in zip(scan, ft): A += [[x, -y, 1, 0], [y, x, 0, 1]]; r += [u, v]
s = np.linalg.lstsq(np.array(A), np.array(r), rcond=None)[0]; m = float(np.hypot(s[0], s[1])); resid = (np.array(A) @ s - r).reshape(-1, 2)
X = V[:, 0] * s[0] - V[:, 1] * s[1] + s[2]; Y = V[:, 1] * s[0] + V[:, 0] * s[1] + s[3]; Zr = V[:, 2] * m

# --- height map (top surface) ------------------------------------------------------------------------------------------
S, R = 720, 96.0; g = 2 * R / S; cx, cy = (X.min() + X.max()) / 2, (Y.min() + Y.max()) / 2
T = np.stack([X - cx + R, Y - cy + R, Zr], 1)[F]; e = np.max([np.abs(T[:, a] - T[:, c]).max(1) for a, c in ((1, 0), (2, 0), (2, 1))], 0)
q = np.clip(np.ceil(e / g * 1.6).astype(int), 1, 60); H = np.full(S * S, -1e9)
for k in np.unique(q):
    a, c = np.meshgrid(np.arange(k + 1), np.arange(k + 1)); w = a + c <= k; a, c = a[w] / k, c[w] / k; t = T[q == k]
    for i in range(0, len(t), max(1, 3000000 // len(a))):
        u = t[i:i + max(1, 3000000 // len(a))]; P = u[:, None, 0] * (1 - a - c)[None, :, None] + u[:, None, 1] * a[None, :, None] + u[:, None, 2] * c[None, :, None]
        ix, iy = (P[..., 0] / g).astype(int).ravel(), (P[..., 1] / g).astype(int).ravel(); ok = (ix >= 0) & (ix < S) & (iy >= 0) & (iy < S)
        np.maximum.at(H, iy[ok] * S + ix[ok], P[..., 2].ravel()[ok])
H = H.reshape(S, S); idx = N.distance_transform_edt(H < -1e8, return_distances=False, return_indices=True); H = H[tuple(idx)]
xs = (np.arange(S) + .5) * g - R + cx; ys = (np.arange(S) + .5) * g - R + cy
court = lambda x0, x1, y0, y1: H[np.ix_((ys > y0) & (ys < y1), (xs > x0) & (xs < x1))]
floor = float(np.median(np.r_[court(-20, -14, -5, 15).ravel(), court(15, 20, -5, 15).ravel()])); H -= floor; Z = Zr - floor

# --- the hill before the cut: straight line between the two rims, row by row ----------------------------------------------
gx = np.gradient(N.gaussian_filter1d(H, 1, axis=1), axis=1); lo, hi = (xs > -34) & (xs < -16), (xs > 16) & (xs < 34)
Lw = N.gaussian_filter1d(xs[lo][np.argmin(gx[:, lo], 1)], 5); Rw = N.gaussian_filter1d(xs[hi][np.argmax(gx[:, hi], 1)], 5)
back = float(ys[(ys > 25)][np.argmax(np.gradient(N.gaussian_filter1d(H[:, np.abs(xs) < 12].mean(1), 1))[ys > 25])])
front, fore = -46.0, -68.0
G = H.copy(); inside = np.zeros_like(H, bool)
prof = np.zeros((S, 2))
for i in range(S): prof[i] = np.median(H[i][(xs > Lw[i] - 9) & (xs < Lw[i] - 2.5)]), np.median(H[i][(xs > Rw[i] + 2.5) & (xs < Rw[i] + 9)])
prof = N.gaussian_filter1d(prof, 4, axis=0)
for i, y in enumerate(ys):
    if not fore < y < back + 1.5: continue
    w = (xs > Lw[i] - .6) & (xs < Rw[i] + .6); f = np.clip((xs - Lw[i]) / (Rw[i] - Lw[i]), 0, 1); h = prof[i, 0] + (prof[i, 1] - prof[i, 0]) * f
    ease = np.clip((y - fore) / 14, 0, 1); ease = ease * ease * (3 - 2 * ease); h = H[i] + (h - H[i]) * ease
    G[i] = np.where(w, np.maximum(h, H[i]), H[i]); inside[i] = w
Gs = N.gaussian_filter(G, 1.6); G = np.where(inside & (G > H + .3), np.maximum(Gs, H), G); G = np.maximum(G, H)
c = g * g; ct = inside & (ys[:, None] > front); D = G - H
num = dict(metres_per_unit=round(m, 3), fit_error_m=round(float(np.sqrt((resid ** 2).sum(1).mean())), 2), court_volume_m3=round(float((D * ct).sum() * c)), forecourt_volume_m3=round(float((D * (inside & ~ct)).sum() * c)),
           court_area_m2=round(float(ct.sum() * c)), spire_m=round(float(court(-6, 6, 15, 33).max()), 1), back_wall_m=round(float(np.median(prof[(ys > back - 6) & (ys < back)])), 1), back_y=round(back, 1), length_m=round(back - front, 1),
           floor_by_depth={int(z): round(float((ct & (H < z) & (G > z)).sum() * c)) for z in range(0, 40, 2)})
out.write_text(json.dumps(num, indent=1) + '\n'); print(json.dumps(num))
