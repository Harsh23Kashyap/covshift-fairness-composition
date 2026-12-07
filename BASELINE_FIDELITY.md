# Baseline fidelity

Written on 2026-12-05 before the baseline ran. Verdict is appended after the run.

## Reported

Target-domain median accuracy and median maximum equalized-odds (EO) violation over the shift grid gamma in np.linspace(0, 15, 10), from two sources:

- Paper Figure 5a and 5c (arXiv 1911.00677v2, page 10), read off the rendered figure to about 0.02.
- The authors' released notebook (Code_Synth_Exp.ipynb at commit 0fc9d47) prints the exact medians behind those panels. These printed aggregates are the reference. No per-run outputs, logs or checkpoints are released, so a replay of released outputs is not possible; the check is a reimplementation compared against the printed medians.

Printed medians at gamma = 0 and gamma = 15 (10 grid points in the notebook; two shown here):

| Method | Accuracy at 0 | Accuracy at 15 | EO violation at 0 | EO violation at 15 |
|---|---|---|---|---|
| Standard | 0.844 | 0.622 | 0.115 | 0.090 |
| CausalDA | 0.731 | 0.733 | 0.261 | 0.375 |
| Standard+FairLearn | 0.829 | 0.610 | 0.019 | 0.066 |
| CausalDA+FairLearn | 0.699 | 0.699 | 0.024 | 0.084 |

The notebook prints OTDA as a separate row; OTDA is not reproduced here.

## Ours

- Own code in src/fairshift.py, written from the paper's equations and the constants in the notebook's generator (the notebook has no license and is not copied). Constants follow the notebook, not the paper text, because the notebook's printed medians match the paper's figures; the paper text gives different noise scales (see READ_COVERAGE.json open questions).
- numpy default_rng per seed instead of the global numpy random state, so individual draws differ from the authors' runs.
- One source sample per seed, models trained once, then scored on a fresh target sample at each of the 10 gamma values. The notebook refits on the same source data for each gamma; liblinear and ExponentiatedGradient are deterministic, so this should not change results.
- scikit-learn 1.7.2 and fairlearn 0.13.0 instead of scikit-learn 0.22.1 and an older fairlearn. ExponentiatedGradient with EqualizedOdds, eps = 0.01, 50 iterations, nu = 1e-6, as in the notebook.
- Development slice only: seeds 1000 to 1009 (10 pairs, against about 50 in the paper). N = 2000 rows per sample, as in the paper.

## Tolerance

Stated before running. With 10 pairs the median is noisier than with 50, so:

- Accuracy: each of the 8 (method, gamma in {0, 15}) medians within 0.03 of the printed value.
- EO violation: each of the 8 medians within 0.05 of the printed value.
- Ordering: at gamma = 15, CausalDA has the highest median EO violation of the four methods, and its median at gamma = 15 exceeds its median at gamma = 0. Both FairLearn variants stay below 0.12 at every gamma.

Within tolerance means all three bullets hold. If an accuracy or violation check fails but the ordering holds, the verdict records the discrepancy and the protocol uses the ordering only.

## Verdict

Run on 2026-12-05 through `prt heavy`, seeds 1000 to 1009, 10 pairs of N = 2000. Wall time 8 min 30 s including the wait for the heavy-job lock. Log: results/baseline-run.log; rows: results/baseline/rows.jsonl (400 rows); medians: results/baseline/summary.json. Evidence label: actual local execution.

| Method | Accuracy at 0 (ours vs printed) | Accuracy at 15 | EO violation at 0 | EO violation at 15 |
|---|---|---|---|---|
| Standard | 0.851 vs 0.844 | 0.625 vs 0.622 | 0.113 vs 0.115 | 0.119 vs 0.090 |
| CausalDA | 0.729 vs 0.731 | 0.732 vs 0.733 | 0.277 vs 0.261 | 0.392 vs 0.375 |
| Standard+FairLearn | 0.837 vs 0.829 | 0.618 vs 0.610 | 0.020 vs 0.019 | 0.072 vs 0.066 |
| CausalDA+FairLearn | 0.700 vs 0.699 | 0.704 vs 0.699 | 0.037 vs 0.024 | 0.032 vs 0.084 |

- Accuracy: 8 of 8 medians within 0.03 (largest gap 0.008). Pass.
- EO violation: 7 of 8 medians within 0.05. CausalDA+FairLearn at gamma = 15 is 0.032 against 0.084, a gap of 0.052. Fail by 0.002.
- Ordering: at gamma = 15 CausalDA has the highest median violation (0.392) and it rises from 0.277 at gamma = 0. Both FairLearn variants stay at or below 0.076 at all 10 gamma values. Pass.

Verdict: outside tolerance on one of 16 medians, ordering reproduced. Per the rule stated above, the protocol relies on the ordering and on CausalDA, whose medians are within 0.02 of the printed values; CausalDA+FairLearn at high shift is treated as not reproduced to tolerance (10 pairs, and a newer fairlearn release, are the untested candidate causes).
