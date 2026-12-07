"""Secondary measures from PROTOCOL.md, read from the sealed run's rows.jsonl. Writes results/extension-secondary.json."""
import json
import os
import statistics

PKG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROWS = os.path.join(PKG, "results", "extension", "rows.jsonl")
OUT = os.path.join(PKG, "results", "extension-secondary.json")
Z90 = 1.6448536269514722


def paired(rows, method, key):
    a = {r["seed"]: r[key] for r in rows if r["method"] == method and r["gamma"] == 0.0}
    b = {r["seed"]: r[key] for r in rows if r["method"] == method and r["gamma"] == 15.0}
    d = [b[s] - a[s] for s in sorted(a)]
    mean, half = statistics.mean(d), Z90 * statistics.stdev(d) / len(d) ** 0.5
    return {"n": len(d), "mean_change": mean, "ci90": [mean - half, mean + half]}


def main():
    with open(ROWS) as f:
        rows = [json.loads(line) for line in f]
    gammas = sorted({r["gamma"] for r in rows})
    out = {"source": "results/extension/rows.jsonl", "paired_change_gamma0_to_15": {}, "median_over_seeds_by_gamma": {},
           "share_disadv_mean_by_gamma": {}}
    for m in ("causalda", "standard"):
        out["paired_change_gamma0_to_15"][m] = {k: paired(rows, m, k) for k in ("pairwise_eo_gap", "max_eo_violation")}
        out["median_over_seeds_by_gamma"][m] = {
            str(g): {k: statistics.median(r[k] for r in rows if r["method"] == m and r["gamma"] == g)
                     for k in ("pairwise_eo_gap", "max_eo_violation", "acc")} for g in gammas}
    for g in gammas:
        out["share_disadv_mean_by_gamma"][str(g)] = statistics.mean(
            r["share_disadv"] for r in rows if r["method"] == "causalda" and r["gamma"] == g)
    with open(OUT, "x") as f:
        json.dump(out, f, indent=1)


if __name__ == "__main__":
    main()
