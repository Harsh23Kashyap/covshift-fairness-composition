# Findings: is the CausalDA fairness rise a group-composition effect?

Paper: Singh, Singh, Mhasawade and Chunara, "Fairness Violations and Mitigation under Covariate Shift", FAccT 2021 (arXiv 1911.00677v2). Simulated flu example only.

## Primary result

The result is inconclusive. Over 40 of 40 held-out seeds (100 to 139), the CausalDA between-group gap G changed by a mean of 0.023 from gamma = 0 to gamma = 15 (SD 0.061, 90% interval 0.007 to 0.039). The protocol's target was an interval inside minus 0.03 to 0.03. The upper bound, 0.039, is past the margin, so the target was missed. The interval also excludes 0, so the gap rose a little rather than staying flat.

## Control beside it

The control is the gamma = 0 target sample scored by the same model for each seed. Against it, the reported violation V for CausalDA rose by a mean of 0.138 (SD 0.063, 90% interval 0.122 to 0.155), as the paper reports. The disadvantaged group's mean share of the target sample went from 0.503 at gamma = 0 to 0.944 at gamma = 15. CausalDA median G was 0.408 at gamma = 0 and 0.430 at gamma = 15; median V was 0.267 and 0.406.

So most of the rise in V lines up with the shift in group mix. The gap itself is not shown to be invariant at the 0.03 margin. This study does not support the claim that the rise is only a composition effect.

## Secondary contrast

The Standard classifier, which also uses the shifted input T, had a gap change of minus 0.063 (90% interval minus 0.078 to minus 0.048) and a violation change of minus 0.009 (minus 0.023 to 0.005), over the same 40 seeds. This analysis ran after the seal and is not part of the sealed decision.

## Reproduction

On development seeds 1000 to 1009 (10 pairs, against about 50 in the paper), 8 of 8 accuracy medians were within 0.03 of the authors' printed medians, and 7 of 8 equalized-odds medians were within 0.05. The miss: CausalDA+FairLearn at gamma = 15 gave 0.032 against 0.084. The ordering the paper reports was reproduced: CausalDA has the highest violation at gamma = 15, and its violation rises with shift.

## Checks

- Mechanism check: at gamma = 15, the violation predicted from group share times gap matched the observed violation on every seed, largest error 1.1e-16 (limit 1e-9).
- An independent validator recomputed the endpoints from 800 of 800 rows and passed 16 of 16 checks. It rejected 5 of 5 planted corruptions.
- A clean rerun in the same locked environment reproduced rows.jsonl byte for byte (800 of 800 rows).

## What failed

- The equivalence target on Delta G was missed (upper bound 0.039 against 0.03).
- The observed SD of Delta G, 0.061, was above the 0.054 planned from the development slice. The 90% half-width was 0.016, which is still under the 0.03 precision floor. The interval sits off center, not wide.
- CausalDA+FairLearn at high shift was not reproduced to tolerance.

## Limits

- One simulated graph using the constants from the authors' notebook (reimplemented, not copied), one two-level sensitive attribute, N = 2000, logistic regression.
- The paper-text parameterisation, OTDA, the FairLearn-constrained classifiers in the extension, more than two groups and the MIMIC-III case study are not covered.
- The validator checks per-row G and V only through the two-group bound and the mechanism check. It does not regenerate predictions from the simulation.
- Novelty was not searched.

## Unrun

- OTDA baseline (POT not installed).
- Baseline on the full 50 pairs.
- A follow-up with more seeds would need AMENDMENT-1.md and a new results directory.
- Literature novelty search.
