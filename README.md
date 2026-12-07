# Covariate shift and fairness: is the CausalDA rise a group-mix effect?

An independent reproduction and one sealed extension of Singh, Singh, Mhasawade and Chunara, "Fairness Violations and Mitigation under Covariate Shift", FAccT 2021 (arXiv 1911.00677v2). Only the paper's simulated flu example is covered.

## Question

In the paper, the equalized-odds violation of the causal domain adaptation method (CausalDA) rises as covariate shift grows. As the shift grows, the target sample also fills up with the disadvantaged group. We asked whether the rise is only that change in group mix: does the between-group gap G stay flat while the reported violation V rises?

## Finding

The result is inconclusive. Over 40 of 40 held-out seeds (100 to 139), CausalDA's gap G changed by a mean of 0.023 from gamma = 0 to gamma = 15 (SD 0.061, 90% interval 0.007 to 0.039). The sealed target was an interval inside minus 0.03 to 0.03. The upper bound is past the margin, so the target was missed, and the interval excludes 0.

Control: the gamma = 0 target sample, scored by the same model for each seed. Against it, V rose by a mean of 0.138 (90% interval 0.122 to 0.155), and the disadvantaged group's mean share of the target sample went from 0.503 to 0.944. Most of the rise in V lines up with the group mix, but this study does not show that the gap is invariant at a 0.03 margin.

Main limit: one simulated graph with the constants from the authors' notebook (reimplemented, not copied), two groups, N = 2000, logistic regression. The 0.03 margin is ours, not the paper's.

## What was done

- Reproduced: on development seeds 1000 to 1009 (10 pairs, against about 50 in the paper), 8 of 8 accuracy medians within 0.03 of the authors' printed medians and 7 of 8 equalized-odds medians within 0.05. The miss was CausalDA+FairLearn at gamma = 15 (0.032 against 0.084). See BASELINE_FIDELITY.md.
- Extended and measured: the protocol in PROTOCOL.md was sealed (results/freeze.json) before the 40-seed run. Results are in results/extension/, the secondary Standard-classifier contrast in results/extension-secondary.json.
- Checked: an independent validator (validate/) recomputed the endpoints from 800 of 800 rows, passed 16 of 16 checks and rejected 5 of 5 planted corruptions. A clean rerun reproduced rows.jsonl byte for byte.
- Application: website/ is a static viewer. Pick one of the 40 held-out seeds, step through the shift levels for CausalDA or Standard, compare both methods on that seed, and export the seed record as JSON. website/tools/check_export.py checks an export against the site data.

## Install and run

Needs uv (tested with 0.11.31) and Node with npm.

```
cd environment
uv sync --frozen
.venv/bin/python -m pytest -q ../tests
```

- Baseline (development slice): `environment/.venv/bin/python scripts/baseline.py`. It refuses to overwrite results/baseline/.
- Sealed run: `environment/.venv/bin/python scripts/run_extension.py`. It checks the seal and refuses to overwrite results/extension/.
- Validator: `python3 validate/validate_extension.py` (standard library only). It writes results/extension-validation.json with exclusive create, so move the existing file aside first.
- Clean rerun: `PYTHONDONTWRITEBYTECODE=1 PYTHONHASHSEED=0 environment/.venv/bin/python -B scripts/rerun_clean.py`, into results/rerun/.
- Site: `cd website && npm ci && npm run build && npm run check`, then `npm run preview` (binds 127.0.0.1).

## Evidence labels

- Baseline reproduction: actual local execution.
- Extension: locally frozen, then actual local execution.
- Validator: separately implemented local validation.
- Rerun: clean rerun.
- Site: locally QA checked; awaiting deployment.
- OTDA, the full 50-pair baseline and a novelty search: unrun.

## Limits

- One simulated graph, one two-level sensitive attribute, N = 2000, logistic regression.
- Not covered: the paper-text parameterisation, OTDA, FairLearn-constrained classifiers in the extension, more than two groups, and the MIMIC-III case study.
- The validator checks per-row G and V only through the two-group bound and the mechanism check; it does not regenerate predictions from the simulation.

## Licenses and credits

Our code is under the MIT license (LICENSE). Third-party tools and their licenses are in THIRD_PARTY_NOTICES.md; data and paper terms in DATA_AND_LICENSES.md. The authors' repository has no license file, so nothing from it is included here.

This study was prepared with AI coding and writing assistance; every number comes from the runs recorded in results/. It is independent work and is not affiliated with or endorsed by the paper's authors or New York University.

## Running the scripts from this repository

The scripts import one helper module, prt.integrity (file hashes and run receipts), which is included in vendor/prt/. Run them from the repository root with PYTHONPATH=vendor, for example `PYTHONPATH=vendor python3 -B scripts/<script>.py`. Where a command above sets PYTHONPATH=../../toolkit, use PYTHONPATH=vendor instead.
