"""Check an exported seed record against the site's data.json: provenance, claim ids and every value."""
import hashlib
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))


def main(path):
    rec = json.load(open(path))
    data_path = os.path.join(HERE, "..", "dist", "data.json")
    if not os.path.exists(data_path):
        data_path = os.path.join(HERE, "..", "public", "data.json")
    data = json.load(open(data_path))
    body = {k: v for k, v in data.items() if k != "data_sha256"}
    problems = []
    if hashlib.sha256(json.dumps(body, sort_keys=True).encode()).hexdigest() != data["data_sha256"]:
        problems.append("data.json does not match its own sha256")
    if rec.get("data_sha256") != data["data_sha256"]:
        problems.append("export data_sha256 differs from data.json")
    if rec.get("package_version") != data["package_version"]:
        problems.append("package_version differs")
    known = {c["id"] for c in data["claims"]}
    if not rec.get("claim_ids") or not set(rec["claim_ids"]) <= known:
        problems.append("claim_ids missing or unknown")
    seed = str(rec.get("seed"))
    case = data["cases"].get(seed)
    if case is None:
        problems.append(f"seed {seed} not in data.json")
    else:
        for method in ("causalda", "standard"):
            if rec.get("series", {}).get(method) != case[method]:
                problems.append(f"{method} series differs from data.json")
            first, last = case[method][0], case[method][-1]
            want = {"gap_change": last["pairwise_eo_gap"] - first["pairwise_eo_gap"],
                    "violation_change": last["max_eo_violation"] - first["max_eo_violation"]}
            got = rec.get("changes", {}).get(method, {})
            for k, v in want.items():
                if abs(got.get(k, float("nan")) - v) > 1e-12:
                    problems.append(f"{method} {k} differs")
    for p in problems:
        print("FAIL", p)
    print("export check", "FAIL" if problems else "PASS")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
