"""Clean rerun of the sealed extension: same locked venv, bytecode and caches off, both methods and the
gamma = 0 control re-run for seeds 100 to 139 into results/rerun/, then compared with results/extension/rows.jsonl
under the PROTOCOL.md rule (exact rows; any metric difference above 1e-9 fails). Writes results/rerun.json."""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
PKG = os.path.dirname(HERE)
OUT = os.path.join(PKG, "results", "rerun")
ORIG = os.path.join(PKG, "results", "extension", "rows.jsonl")
KEYS = ("acc", "max_eo_violation", "pairwise_eo_gap", "predicted_violation", "share_disadv")
TOL = 1e-9


def work():
    sys.path.insert(0, os.path.join(PKG, "src"))
    import fairshift as fs
    with open(os.path.join(OUT, "rows.jsonl"), "x") as f:
        for seed in range(100, 140):
            for r in fs.run_seed(seed, methods=("causalda", "standard")):
                f.write(json.dumps(r) + "\n")


def compare():
    with open(ORIG) as f:
        a = [json.loads(x) for x in f]
    with open(os.path.join(OUT, "rows.jsonl")) as f:
        b = [json.loads(x) for x in f]
    diffs = []
    if len(a) != len(b):
        diffs.append(f"row count {len(a)} vs {len(b)}")
    for i, (x, y) in enumerate(zip(a, b)):
        for k in ("seed", "gamma", "method"):
            if x[k] != y[k]:
                diffs.append(f"row {i} {k}: {x[k]} vs {y[k]}")
        for k in KEYS:
            if abs(x[k] - y[k]) > TOL:
                diffs.append(f"row {i} {k}: {x[k]} vs {y[k]}")
    exact = open(ORIG, "rb").read() == open(os.path.join(OUT, "rows.jsonl"), "rb").read()
    rec = {"label": "clean rerun",
           "environment": "same locked venv (environment/.venv, uv.lock), python -B, PYTHONDONTWRITEBYTECODE=1, "
                          "PYTHONHASHSEED=0, no new environment build",
           "commands": [" ".join(sys.argv)],
           "compared": [f"results/extension/rows.jsonl[*].{k}" for k in ("seed", "gamma", "method") + KEYS],
           "excluded_fields": ["timings (none recorded in rows)"],
           "tolerances": {k: TOL for k in KEYS},
           "rows_compared": min(len(a), len(b)), "byte_identical": exact,
           "matched": not diffs, "differences": diffs[:50]}
    with open(os.path.join(PKG, "results", "rerun.json"), "x") as f:
        json.dump(rec, f, indent=1)
    print(json.dumps({"matched": rec["matched"], "byte_identical": exact, "n_diffs": len(diffs)}))


if __name__ == "__main__":
    if "--work" in sys.argv:
        work()
    else:
        os.makedirs(OUT, exist_ok=False)
        work()
        compare()
