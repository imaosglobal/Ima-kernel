#!/usr/bin/env python3
"""Preregistered controlled model: internet use ~ literacy + controls.
World Bank WDI open API (CC BY 4.0). See PREREGISTRATION.md (written first)."""
import json, math, urllib.request
import numpy as np
from scipy import stats

IND = {
    "internet": "IT.NET.USER.ZS",
    "literacy": "SE.ADT.LITR.ZS",
    "gdp_ppp": "NY.GDP.PCAP.PP.CD",
    "mobile": "IT.CEL.SETS.P2",
    "electricity": "EG.ELC.ACCS.ZS",
    "urban": "SP.URB.TOTL.IN.ZS",
}

def fetch(code):
    url = (f"https://api.worldbank.org/v2/country/all/indicator/{code}"
           f"?format=json&per_page=20000&date=2015:2024")
    with urllib.request.urlopen(url, timeout=60) as r:
        data = json.load(r)
    out = {}
    for row in (data[1] or []):
        if row["value"] is None:
            continue
        iso = row["countryiso3code"]
        if not iso:
            continue
        out.setdefault(iso, []).append(
            (int(row["date"]), float(row["value"]), row["country"]["value"]))
    return out

def fetch_countries():
    url = "https://api.worldbank.org/v2/country/all?format=json&per_page=20000"
    with urllib.request.urlopen(url, timeout=60) as r:
        data = json.load(r)
    return {c["id"]: c for c in data[1] if c["region"]["value"] != "Aggregates"}

raw = {k: fetch(v) for k, v in IND.items()}
countries = fetch_countries()

rows = []
for iso in countries:
    if iso not in raw["internet"] or iso not in raw["literacy"]:
        continue
    iy, iv, name = max(raw["internet"][iso])          # latest internet
    ly, lv, _ = max(raw["literacy"][iso])             # latest literacy
    if abs(iy - ly) > 3:
        continue
    row = {"iso": iso, "name": name, "internet": iv, "internet_year": iy,
           "literacy": lv, "literacy_year": ly}
    for k in ("gdp_ppp", "mobile", "electricity", "urban"):
        cands = [(abs(y - iy), y, v) for y, v, _ in raw[k].get(iso, [])
                 if abs(y - iy) <= 3]
        if cands:
            _, y, v = min(cands)
            row[k], row[k + "_year"] = v, y
        else:
            row[k] = None
    row["log_gdp"] = math.log(row["gdp_ppp"]) if row["gdp_ppp"] else None
    rows.append(row)

def ols(rows, xs):
    use = [r for r in rows if all(r[x] is not None for x in xs)]
    X = np.column_stack([np.ones(len(use))] + [[r[x] for r in use] for x in xs])
    y = np.array([r["internet"] for r in use])
    beta, *_ = np.linalg.lstsq(X, y, rcond=None)
    resid = y - X @ beta
    dof = len(use) - X.shape[1]
    s2 = (resid @ resid) / dof
    se = np.sqrt(np.diag(s2 * np.linalg.inv(X.T @ X)))
    t = beta / se
    p = 2 * stats.t.sf(np.abs(t), dof)
    r2 = 1 - (resid @ resid) / ((y - y.mean()) @ (y - y.mean()))
    return {"n": len(use), "xs": ["intercept"] + xs, "beta": beta.tolist(),
            "se": se.tolist(), "p": p.tolist(), "r2": float(r2),
            "resid_sd": float(np.sqrt(s2)),
            "residuals": {r["iso"]: float(e) for r, e in zip(use, resid)},
            "names": {r["iso"]: r["name"] for r in use}}

models = {
    "M0": ols(rows, ["literacy"]),
    "M1": ols(rows, ["literacy", "log_gdp"]),
    "M2": ols(rows, ["literacy", "log_gdp", "mobile", "electricity", "urban"]),
}
# M0 restricted to M2 complete cases, for apples-to-apples residual shrinkage
m2_isos = set(models["M2"]["residuals"])
models["M0_on_M2sample"] = ols([r for r in rows if r["iso"] in m2_isos], ["literacy"])

corr = float(np.corrcoef([r["literacy"] for r in rows],
                         [r["internet"] for r in rows])[0, 1])
out = {"n_scan_sample": len(rows), "corr_literacy_internet": corr,
       "mean_literacy": float(np.mean([r["literacy"] for r in rows])),
       "mean_internet": float(np.mean([r["internet"] for r in rows])),
       "models": models, "rows": rows}
with open("data_and_results.json", "w") as f:
    json.dump(out, f, indent=1)

print(f"scan sample n={len(rows)} corr={corr:.3f} "
      f"mean_lit={out['mean_literacy']:.1f} mean_net={out['mean_internet']:.1f}")
for name, m in models.items():
    print(f"\n{name}: n={m['n']} R2={m['r2']:.3f} residSD={m['resid_sd']:.1f}")
    for x, b, s, p in zip(m["xs"], m["beta"], m["se"], m["p"]):
        print(f"  {x:12s} b={b:8.3f} se={s:.3f} p={p:.3g}")
    for iso in ("BTN", "UGA", "SEN", "GMB", "MLI", "MWI", "MDG", "TZA", "MMR"):
        if iso in m["residuals"]:
            print(f"  resid {iso} {m['names'][iso]}: {m['residuals'][iso]:+.1f}")
    top = sorted(m["residuals"].items(), key=lambda kv: -kv[1])[:5]
    bot = sorted(m["residuals"].items(), key=lambda kv: kv[1])[:5]
    print("  top+:", [(i, round(v, 1)) for i, v in top])
    print("  top-:", [(i, round(v, 1)) for i, v in bot])
