#!/usr/bin/env python3
"""Relational mathematics - minimal F simulation (Ori Cohen, 2027-01-01).

No coordinates, no spacetime, no dimension, no metric are put in.
Only events E_i and relation strengths R_ij in [0,1] exist.
One dynamical law F creates/destroys relations from relations:

  overlap_ij = |N(i) cap N(j)| / |N(i) cup N(j)|   (shared relations)
  hub_ij     = max(0, (deg_i+deg_j)/2 - 8) / 8     (finite relation budget)
  dR_ij      = 0.25 * (0.30*(overlap_ij - 0.05) - 0.03*hub_ij)
  relations with no shared relation decay; isolated pairs never ignite.

Update steps are meta-time of the simulation, NOT physical time.
That limitation is stated, not hidden: this model has no causality yet.
Requires numpy. Run: python3 simulation.py
"""
import math
from collections import deque
import numpy as np

def run(seed=1, n=200, steps=100, p0=0.05, alpha=0.30, theta=0.05, beta=0.03):
    rng = np.random.default_rng(seed)
    mask = np.triu(rng.random((n, n)) < p0, 1)
    r = np.where(mask, rng.uniform(0.3, 0.7, (n, n)), 0.0)
    r = r + r.T
    for _ in range(steps):
        a = (r > 0.25).astype(float)
        deg = a.sum(1)
        inter = a @ a
        union = deg[:, None] + deg[None, :] - inter
        overlap = np.divide(inter, union, out=np.zeros_like(inter), where=union > 0)
        hub = np.maximum(0, (deg[:, None] + deg[None, :]) / 2 - 8) / 8
        delta = alpha * (overlap - theta) - beta * hub
        delta = np.where((r == 0) & (inter == 0), 0, delta)
        delta = np.where((r > 0) & (inter == 0), delta - 0.02, delta)
        r = np.clip(r + 0.25 * delta, 0, 1)
        r[r < 0.08] = 0
        np.fill_diagonal(r, 0)
        r = np.maximum(r, r.T)
    return r

def metrics(r):
    n = len(r)
    adj = [list(np.where(r[i] > 0.25)[0]) for i in range(n)]
    deg = [len(a) for a in adj]
    balls, dists = {}, []
    for s in range(n):
        d = [-1] * n; d[s] = 0; q = deque([s])
        while q:
            u = q.popleft()
            for v in adj[u]:
                if d[v] < 0:
                    d[v] = d[u] + 1; q.append(v)
        for rad in range(1, 9):
            balls[rad] = balls.get(rad, 0) + sum(1 for x in d if 0 <= x <= rad)
        dists += [x for x in d if x > 0]
    balls = {k: v / n for k, v in balls.items()}
    pts = [(math.log(rad), math.log(balls[rad])) for rad in range(1, 7)
           if 1 < balls[rad] < n * 0.9]
    dim = None
    if len(pts) >= 2:
        mx = np.mean([x for x, _ in pts]); my = np.mean([y for _, y in pts])
        dim = float(sum((x - mx) * (y - my) for x, y in pts) /
                    sum((x - mx) ** 2 for x, _ in pts))
    a = r > 0.25; cl = []
    for i in range(n):
        nb, k = adj[i], len(adj[i])
        if k >= 2:
            cl.append(a[np.ix_(nb, nb)].sum() / (k * (k - 1)))
    return {
        "edges": sum(deg) // 2, "avg_deg": round(float(np.mean(deg)), 2),
        "balls": {k: round(v, 1) for k, v in balls.items()},
        "dim_estimate": round(dim, 2) if dim else None,
        "avg_path": round(float(np.mean(dists)), 2) if dists else None,
        "clustering": round(float(np.mean(cl)), 3) if cl else 0.0,
        "reachable": round(len(dists) / (n * (n - 1)), 3),
        "causality": "none - relations are symmetric; no arrow of time emerges",
        "lorentz": "not recovered - no light cone, no invariant speed",
    }

if __name__ == "__main__":
    for label, steps in (("baseline (no F)", 0), ("with F", 100)):
        print(label)
        for seed in range(1, 6):
            print(" seed", seed, metrics(run(seed=seed, steps=steps)))
