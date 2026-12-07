# Ideas

## Candidates

1. Decompose the CausalDA EO rise into group-composition change and between-group gap change (selected). Cheap: reuses the baseline pipeline and adds one metric.
2. Violate Assumption 2 on purpose with a small direct shift in R given A and measure how fast the CausalDA+FairLearn target violation grows. Needs a new generator branch and a dose grid; more runs.
3. Finite-sample check of the eps = 0.01 constraint: source size N in {250, 500, 2000} and the target violation of CausalDA+FairLearn against eps. The paper states finite-sample behaviour as future work.

## Novelty check

Not searched (quick depth). Closest paper met in the reading: Agarwal et al., A Reductions Approach to Fair Classification (ICML 2018), the source of the marginal-deviation EO metric used here. It defines the metric but does not study it under group-composition shift.

## Chosen hypothesis

Candidate 1. Mechanism: under Assumption 2 the CausalDA classifier's between-group gap in TPR and FPR is invariant to C, and the reported max EO violation equals the larger within-label group share times that gap. So the gap should stay flat while the violation rises with the share of the disadvantaged group.

Outcomes that can be told apart: (a) gap change within plus or minus 0.03 (equivalence) together with a violation rise: composition effect; (b) gap change outside the margin: the shift changes how groups are treated; (c) interval too wide: inconclusive.
