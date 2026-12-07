"""Development-slice baseline: seeds 1000 to 1009. Writes results/baseline/ once; refuses to overwrite."""
import json
import os
import statistics
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
PKG = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(PKG, "src"))
sys.path.insert(0, "../../toolkit")
import fairshift as fs  # noqa: E402
from prt import integrity  # noqa: E402

DEV_SEEDS = range(1000, 1010)


def main():
    out = os.path.join(PKG, "results", "baseline")
    progress = os.path.join(out, "progress.jsonl")
    with integrity.open_new(os.path.join(out, "rows.jsonl")) as f:
        rows = []
        for seed in DEV_SEEDS:
            seed_rows = fs.run_seed(seed)
            rows += seed_rows
            for r in seed_rows:
                f.write(json.dumps(r) + "\n")
            integrity.append_progress(progress, {"seed": seed, "rows": len(seed_rows)})
    summary = {}
    for m in fs.METHODS:
        for g in sorted({r["gamma"] for r in rows}):
            sel = [r for r in rows if r["method"] == m and r["gamma"] == g]
            summary[f"{m}@{g}"] = {k: statistics.median(r[k] for r in sel)
                                   for k in ("acc", "max_eo_violation", "pairwise_eo_gap", "share_disadv")}
    with integrity.open_new(os.path.join(out, "summary.json")) as f:
        json.dump(summary, f, indent=1)
    print(json.dumps({k: v for k, v in summary.items() if k.endswith("@0.0") or k.endswith("@15.0")}, indent=1))


if __name__ == "__main__":
    main()
