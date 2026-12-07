"""Independent validator for the sealed extension run. Standard library only; reads raw rows,
PROTOCOL.md rules and the paper's equalized-odds definition. Does not import any producer module.
Writes results/extension-validation.json (exclusive create)."""
import copy
import hashlib
import json
import math
import os
import statistics
import sys

PKG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROWS = "results/extension/rows.jsonl"
PROGRESS = "results/extension/progress.jsonl"
ANALYSIS = "results/extension/analysis.json"
SECONDARY = "results/extension-secondary.json"
FREEZE = "results/freeze.json"
OUT = "results/extension-validation.json"

SEEDS = list(range(100, 140))                                   # PROTOCOL.md, Evaluation cohort
GAMMAS = [round(15 * i / 9, 4) for i in range(10)]              # np.linspace(0, 15, 10), 4 decimals
METHODS = ["causalda", "standard"]                              # PROTOCOL.md, Methods
MARGIN, Z90, TOL, MECH_TOL = 0.03, 1.6448536269514722, 1e-12, 1e-9


def sha(path):
    with open(os.path.join(PKG, path), "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def load_jsonl(path):
    with open(os.path.join(PKG, path)) as f:
        return [json.loads(line) for line in f if line.strip()]


def paired(rows, method, key):
    idx = {(r["seed"], r["gamma"]): r[key] for r in rows if r["method"] == method}
    d = [idx[(s, 15.0)] - idx[(s, 0.0)] for s in SEEDS if (s, 0.0) in idx and (s, 15.0) in idx]
    mean, sd = statistics.mean(d), statistics.stdev(d)
    half = Z90 * sd / math.sqrt(len(d))
    return {"n": len(d), "mean_change": mean, "sd": sd, "ci90": [mean - half, mean + half]}


def verdict(g, v):
    lo, hi = g["ci90"]
    if -MARGIN < lo and hi < MARGIN and v["ci90"][0] > 0:
        return "composition effect"
    if lo >= MARGIN or hi <= -MARGIN:
        return "gap changes"
    return "inconclusive"


def close(a, b, tol=TOL):
    return abs(a - b) <= tol


def check_rows(rows, analysis, secondary):
    """Return a list of (name, ok, detail). All checks are recomputed from rows alone."""
    out = []
    expected = [(s, g, m) for s in SEEDS for g in GAMMAS for m in METHODS]
    got = [(r.get("seed"), r.get("gamma"), r.get("method")) for r in rows]
    out.append(("row count 40 seeds x 10 gammas x 2 methods = 800", len(rows) == 800, f"{len(rows)} rows"))
    out.append(("seed set is exactly 100 to 139", sorted({r["seed"] for r in rows}) == SEEDS,
                f"{len({r['seed'] for r in rows})} distinct seeds"))
    out.append(("gamma grid is linspace(0, 15, 10)", sorted({r["gamma"] for r in rows}) == GAMMAS, ""))
    out.append(("no duplicate (seed, gamma, method)", len(set(got)) == len(got), ""))
    out.append(("rows in producer order (seed, gamma, method)", got == expected,
                f"{sum(a != b for a, b in zip(got, expected))} of {len(expected)} positions differ"))
    rng = all(0 <= r[k] <= 1 for r in rows for k in ("acc", "max_eo_violation", "pairwise_eo_gap", "share_disadv"))
    out.append(("all metrics in [0, 1]", rng, ""))
    # Two-group identity: V = max_y (larger group share within Y=y) x gap_y, shares in [0.5, 1], so G/2 <= V <= G.
    bad = [r for r in rows if not (0.5 * r["pairwise_eo_gap"] - TOL <= r["max_eo_violation"] <= r["pairwise_eo_gap"] + TOL)]
    out.append(("identity G/2 <= V <= G on every row", not bad, f"{len(bad)} of {len(rows)} rows violate"))
    # Group share is a property of the target sample, so it must be identical for both methods at a (seed, gamma).
    share = {}
    mism = 0
    for r in rows:
        k = (r["seed"], r["gamma"])
        if k in share and share[k] != r["share_disadv"]:
            mism += 1
        share.setdefault(k, r["share_disadv"])
    out.append(("share_disadv equal across methods per (seed, gamma)", mism == 0, f"{mism} mismatches"))
    # Primary endpoint and Delta V, recomputed.
    g = paired(rows, "causalda", "pairwise_eo_gap")
    v = paired(rows, "causalda", "max_eo_violation")
    for key, rec in (("pairwise_eo_gap", g), ("max_eo_violation", v)):
        a = analysis[key]
        ok = a["n"] == rec["n"] and close(a["mean_change"], rec["mean_change"]) and close(a["sd"], rec["sd"]) \
            and all(close(x, y) for x, y in zip(a["ci90"], rec["ci90"]))
        out.append((f"analysis.json {key} matches recomputation", ok,
                    f"recomputed mean {rec['mean_change']:.6f}, reported {a['mean_change']:.6f}"))
    vd = verdict(g, v)
    out.append(("verdict matches decision rule", analysis["verdict"].startswith(vd), f"recomputed '{vd}'"))
    mech = max(abs(r["predicted_violation"] - r["max_eo_violation"]) for r in rows
               if r["method"] == "causalda" and r["gamma"] == 15.0)
    out.append(("mechanism check at gamma 15 under 1e-9 and equal to reported", mech <= MECH_TOL
                and close(mech, analysis["mechanism_check_max_abs_error"], 1e-15), f"max error {mech:.3g}"))
    sec_ok = True
    for m in METHODS:
        for key in ("pairwise_eo_gap", "max_eo_violation"):
            rec, rep = paired(rows, m, key), secondary["paired_change_gamma0_to_15"][m][key]
            sec_ok &= rec["n"] == rep["n"] and close(rec["mean_change"], rep["mean_change"]) \
                and all(close(x, y) for x, y in zip(rec["ci90"], rep["ci90"]))
    out.append(("secondary paired changes (2 methods x 2 metrics) match", sec_ok, ""))
    return out, {"primary_endpoint": g["mean_change"], "primary_ci90": g["ci90"], "primary_sd": g["sd"],
                 "delta_v_mean": v["mean_change"], "delta_v_ci90": v["ci90"], "verdict": vd,
                 "mechanism_max_abs_error": mech, "n_rows": len(rows)}


def corruptions(rows):
    c = []
    r1 = copy.deepcopy(rows)
    r1[0], r1[2] = r1[2], r1[0]
    c.append(("reorder: swap rows 0 and 2", r1))
    r2 = copy.deepcopy(rows)
    i = next(k for k, r in enumerate(r2) if r["method"] == "causalda" and r["gamma"] == 15.0)
    r2[i]["pairwise_eo_gap"] += 0.05
    c.append(("score change: +0.05 on one causalda gamma 15 gap", r2))
    r3 = [copy.deepcopy(r) for r in rows if r["seed"] != 139]
    for r in rows:
        if r["seed"] == 139:
            r3.append({**r, "seed": 1000})
    c.append(("membership change: seed 139 replaced by development seed 1000", r3))
    r4 = copy.deepcopy(rows)
    j = next(k for k, r in enumerate(r4) if r["gamma"] == 15.0)
    r4[j]["method"], r4[j + 1]["method"] = r4[j + 1]["method"], r4[j]["method"]
    c.append(("label flip: swap method labels on one seed at gamma 15", r4))
    r5 = rows[:-2]
    c.append(("membership change: drop last two rows", r5))
    return c


def main():
    rows = load_jsonl(ROWS)
    with open(os.path.join(PKG, ANALYSIS)) as f:
        analysis = json.load(f)
    with open(os.path.join(PKG, SECONDARY)) as f:
        secondary = json.load(f)
    with open(os.path.join(PKG, FREEZE)) as f:
        freeze = json.load(f)
    checks, recomputed = check_rows(rows, analysis, secondary)
    progress = load_jsonl(PROGRESS)
    checks.append(("progress.jsonl lists seeds 100 to 139 once each", [p["seed"] for p in progress] == SEEDS,
                   f"{len(progress)} entries"))
    seal_bad = [p for p, h in freeze["files"].items() if sha(p) != h]
    checks.append(("sealed file hashes unchanged", not seal_bad, f"{len(freeze['files']) - len(seal_bad)} of "
                   f"{len(freeze['files'])} match"))
    tests = []
    for name, bad_rows in corruptions(rows):
        try:
            res, _ = check_rows(bad_rows, analysis, secondary)
            failed = [n for n, ok, _ in res if not ok]
        except (KeyError, statistics.StatisticsError) as e:
            failed = [f"error: {e!r}"]
        tests.append({"name": name, "rejected": bool(failed), "failed_checks": failed})
    rec = {"validator": "validate/validate_extension.py",
           "inputs": {p: sha(p) for p in (ROWS, PROGRESS, ANALYSIS, SECONDARY, FREEZE, "PROTOCOL.md")},
           "passed": all(ok for _, ok, _ in checks) and all(t["rejected"] for t in tests),
           "checks": [{"name": n, "ok": ok, "detail": d} for n, ok, d in checks],
           "corruption_tests": tests, "recomputed": recomputed}
    with open(os.path.join(PKG, OUT), "x") as f:
        json.dump(rec, f, indent=1)
    print(json.dumps({"passed": rec["passed"], "failed": [c["name"] for c in rec["checks"] if not c["ok"]],
                      "corruptions_rejected": sum(t["rejected"] for t in tests), "of": len(tests)}))
    return 0 if rec["passed"] else 1


if __name__ == "__main__":
    sys.exit(main())
