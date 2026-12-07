"""Sealed evaluation run: CausalDA and Standard on seeds 100 to 139. Refuses to start if the seal is broken
or if results/extension/ already holds rows."""
import json
import os
import statistics
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
PKG = os.path.dirname(HERE)
TOOLKIT = "../../toolkit"
sys.path.insert(0, os.path.join(PKG, "src"))
sys.path.insert(0, TOOLKIT)
from prt import integrity  # noqa: E402

EVAL_SEEDS = range(100, 140)
METHODS = ("causalda", "standard")
OUT = os.path.join(PKG, "results", "extension")
MARGIN = 0.03
Z90 = 1.6448536269514722


def work():
    import fairshift as fs
    progress = os.path.join(OUT, "progress.jsonl")
    with integrity.open_new(os.path.join(OUT, "rows.jsonl")) as f:
        for seed in EVAL_SEEDS:
            for r in fs.run_seed(seed, methods=METHODS):
                f.write(json.dumps(r) + "\n")
            integrity.append_progress(progress, {"seed": seed})


def analyse(rows):
    def by_seed(method, gamma, key):
        return {r["seed"]: r[key] for r in rows if r["method"] == method and r["gamma"] == gamma}
    res = {}
    for key in ("pairwise_eo_gap", "max_eo_violation"):
        g0, g15 = by_seed("causalda", 0.0, key), by_seed("causalda", 15.0, key)
        d = [g15[s] - g0[s] for s in sorted(g0)]
        mean, sd = statistics.mean(d), statistics.stdev(d)
        half = Z90 * sd / len(d) ** 0.5
        res[key] = dict(n=len(d), mean_change=mean, sd=sd, ci90=(mean - half, mean + half))
    lo, hi = res["pairwise_eo_gap"]["ci90"]
    rise_lo = res["max_eo_violation"]["ci90"][0]
    if -MARGIN < lo and hi < MARGIN and rise_lo > 0:
        verdict = "composition effect: gap equivalent within 0.03 and violation rises"
    elif lo >= MARGIN or hi <= -MARGIN:
        verdict = "gap changes: outside the 0.03 margin"
    else:
        verdict = "inconclusive"
    pred = by_seed("causalda", 15.0, "predicted_violation")
    obs = by_seed("causalda", 15.0, "max_eo_violation")
    res["mechanism_check_max_abs_error"] = max(abs(pred[s] - obs[s]) for s in pred)
    res["verdict"] = verdict
    return res


def main():
    problems = integrity.check_seal(PKG)
    if problems:
        sys.exit(f"seal check failed: {problems}")
    if os.path.exists(os.path.join(OUT, "rows.jsonl")):
        sys.exit("results/extension/rows.jsonl exists; a new run needs an amendment and a new directory")
    os.makedirs(OUT, exist_ok=True)
    receipt = integrity.run_with_receipt([sys.executable, os.path.abspath(__file__), "--work"],
                                         os.path.join(OUT, "receipt.json.gz"), cwd=PKG, timeout=3600)
    if receipt["returncode"] != 0:
        sys.exit(f"worker failed: {receipt['stderr'][-2000:]}")
    with open(os.path.join(OUT, "rows.jsonl")) as f:
        rows = [json.loads(line) for line in f]
    with integrity.open_new(os.path.join(OUT, "analysis.json")) as f:
        json.dump(analyse(rows), f, indent=1)


if __name__ == "__main__":
    work() if "--work" in sys.argv else main()
