# Protocol: is the CausalDA fairness rise a group-composition effect?

## Status at registration

UNRUN; locally frozen on 2026-12-05 by `prt seal`. The baseline ran on development seeds 1000 to 1009 only (BASELINE_FIDELITY.md, results/exposure-ledger.md).

## Question

In the simulated flu example of Singh et al. (FAccT 2021), the CausalDA classifier f(A, R) has a target maximum equalized-odds (EO) violation that rises with shift strength gamma. Does the between-group gap in TPR and FPR change, or does only the group mix change?

## Hypothesis

Under Assumption 2, P(f = 1 | Y, A) for CausalDA does not depend on the domain, so the between-group gap G = max over y of |P(f = 1 | Y = y, A = d) minus P(f = 1 | Y = y, A = a)| stays the same from gamma = 0 to gamma = 15. The reported violation V equals max over y of (larger group share within Y = y) times the gap at y, so V rises because the disadvantaged share moves from about 0.50 to about 0.94. Prediction: the change in G is within plus or minus 0.03, and the change in V is positive.

## Data

Simulated by src/fairshift.py (constants of the authors' notebook, reimplemented). Per seed: one source sample (C = 0) of N = 2000, then one target sample (C = 1) of N = 2000 at each gamma in np.linspace(0, 15, 10). No external data.

## Evaluation cohort

Seeds 100 to 139 (40 independent source and target draws). Fixed now. The development slice, seeds 1000 to 1009, was used before the seal and is not part of the cohort. 40 is the smallest round number above the 35 seeds the discriminating-power check required.

## Methods

CausalDA: liblinear logistic regression (C = 1.0) on standardised {A, R}, trained on source. Standard: the same on {A, R, T}, as secondary contrast. Both scored on each target sample. Sensitive group is A = +1 (disadvantaged) against A = minus 1.

## Control

The within-seed gamma = 0 target sample, scored by the same trained model. It has the same distribution as source and is the strongest equally informed comparison: same model, same N, only the shift differs.

## Primary endpoint

Paired change in CausalDA gap, Delta G = G(gamma = 15) minus G(gamma = 0), mean over 40 seeds. Target: the 90% interval for the mean lies inside (minus 0.03, 0.03).

## Analysis plan

- Independent unit: the seed (one source draw and its target draws). No clustering beyond the seed; the two gamma values within a seed are paired.
- Discriminating power, on the development slice: SD of Delta G across 10 seeds was 0.054. For two one-sided tests at alpha 0.05 each and 90% power at a true change of zero with margin 0.03, n = ((1.645 + 1.645) x 0.054 / 0.03)^2 = 35 seeds. At n = 40 the expected 90% half-width is 1.645 x 0.054 / sqrt(40) = 0.014, under the 0.03 precision floor. The same slice showed the reported violation rising by a mean of 0.117 (SD 0.059), so the paper's ordering is visible at this cohort size (13 seeds would give 90% power to detect a rise of 0.05).
- Discordant-pair floor: not applicable; the endpoint is continuous.
- Equivalence margin for a tie: 0.03 on Delta G.
- Method: mean and normal-approximation 90% interval of the 40 paired differences, computed by scripts/run_extension.py analyse().
- Decision: composition effect if the Delta G interval lies inside (minus 0.03, 0.03) and the lower 90% bound of Delta V is above 0; gap change if the Delta G interval lies wholly at or beyond 0.03 or at or below minus 0.03; otherwise inconclusive.
- Seeds: 100 to 139 through numpy default_rng(seed).
- Mechanism check: for each seed at gamma = 15, the predicted violation (larger within-label group share times the gap) must equal the observed violation up to 1e-9. On the development slice the largest absolute error was 5.6e-17. A failure means the metric code is wrong, not that the hypothesis fails.

## Secondary measures

- Delta V for CausalDA with its 90% interval.
- Delta G and Delta V for Standard, whose input T shifts with the domain, so its gap is expected to move.
- Disadvantaged-group share in target at each gamma.
- Medians of G and V over all 10 gamma values for both methods.

## Costs

CPU only. Two logistic regressions per seed, 40 seeds, 10 target samples each. Expected under 2 minutes; the baseline's 8 min 30 s included the shared-lock wait and 80 ExponentiatedGradient fits, which this run does not have.

## Rerun tolerance

The pipeline is deterministic given the seed and the locked environment. A clean rerun must reproduce rows.jsonl exactly; any difference above 1e-9 in any metric is a rerun failure.

## Failure handling

The runner exits without writing if the seal check fails or if results/extension/rows.jsonl exists. A crashed or wrong run is kept with its receipt; any fix goes in AMENDMENT-1.md and writes to a new results directory. A failed mechanism check stops interpretation of the primary endpoint until amended.

## Validation scope

Covers one simulated graph with the notebook's constants, one sensitive attribute with two levels, N = 2000, logistic regression. It does not cover the paper-text parameterisation, more than two groups, the FairLearn-constrained classifiers, OTDA, or the MIMIC-III case study. The two-group identity between V and G is algebra; the empirical claim is only that G is invariant here.

## Unrun

- The sealed evaluation: `cd <workspace>/toolkit && python3 -m prt heavy -- ./environment/.venv/bin/python ./scripts/run_extension.py`
- OTDA baseline (POT not installed).
- Baseline on the full 50 pairs.
- Literature novelty search (quick depth).
