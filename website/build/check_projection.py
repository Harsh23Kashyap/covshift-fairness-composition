"""Compare every field in dist/data.json back to claims.json and results/. Exit 1 on any difference."""
import json
import os
import sys

PKG = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DIST = os.path.join(os.path.dirname(__file__), "..", "dist", "data.json")


def main():
    data = json.load(open(DIST))
    claims = {c["id"]: c for c in json.load(open(os.path.join(PKG, "claims.json")))["claims"]}
    problems = []
    for c in data["claims"]:
        src = claims.get(c["id"])
        if not src:
            problems.append(f"claim {c['id']} not in claims.json")
        elif any(src[k] != c[k] for k in ("text", "label", "display_values")):
            problems.append(f"claim {c['id']} differs from claims.json")
    rows = [json.loads(line) for line in open(os.path.join(PKG, "results", "extension", "rows.jsonl"))]
    seen = 0
    for r in rows:
        series = data["cases"].get(str(r["seed"]), {}).get(r["method"], [])
        match = [p for p in series if p["gamma"] == r["gamma"]]
        if len(match) != 1 or any(match[0][k] != r[k] for k in ("share_disadv", "pairwise_eo_gap", "max_eo_violation", "acc")):
            problems.append(f"row seed {r['seed']} gamma {r['gamma']} {r['method']} differs")
        seen += 1
    shown = sum(len(s) for seed in data["cases"].values() for s in seed.values())
    if shown != seen:
        problems.append(f"{shown} projected points against {seen} rows")
    if data["gammas"] != sorted({r["gamma"] for r in rows}):
        problems.append("gamma grid differs")
    for p in problems:
        print("FAIL", p)
    print("projection check", "FAIL" if problems else "PASS")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
