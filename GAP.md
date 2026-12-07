# Gap

## Demonstrated

Singh, Singh, Mhasawade and Chunara (FAccT 2021, arXiv 1911.00677v2) show on a simulated flu example (structural equation model in Figure 3a, 50 source and target pairs of N = 2000) that a classifier restricted to a separating set S = {A, R} keeps target accuracy flat as shift grows, while its maximum equalized-odds (EO) violation on target data rises from about 0.26 at gamma = 0 to about 0.38 at gamma = 15 (released notebook medians). Adding the FairLearn EO constraint on S keeps the violation under about 0.09. The assumptions are a known causal graph, a separating set, and Assumption 2 (C independent of S given Y and A for EO).

## Reproducible here

The simulated experiment, without OTDA. Our development slice (10 pairs) matches 8 of 8 accuracy medians within 0.03 and 7 of 8 EO medians within 0.05 at gamma in {0, 15}; see BASELINE_FIDELITY.md. The AKI case study needs MIMIC-III and is out of scope.

## Weakness

The paper reads the rising CausalDA violation as unfairness caused by the shift. Under Assumption 2, the group-conditional rates P(f(S) = 1 | Y, A) of a classifier on S do not depend on C, so the classifier treats each group the same way in source and target. The reported metric, max over (y, a) of |P(f | Y = y, A = a) minus P(f | Y = y)|, measures each group against the pooled rate. With two groups it equals max_y (largest group share within Y = y) times the between-group gap at Y = y. A shift that only moves the group mix from about 50/50 to about 6/94 raises this metric even when the between-group gap is unchanged. The paper does not separate the two parts.

## Prior work

Not searched (quick depth). In the reading, the paper's metric is taken from Agarwal et al. (ICML 2018, reference [1]), which defines EO through deviation from the label-conditional marginal. The paper's own Assumption 2 implies the gap is invariant but the paper does not report the gap. Whether later work splits shift-driven EO change into composition and gap is unknown here.

## Outcomes

- Useful: on held-out seeds, the CausalDA between-group gap at gamma = 15 equals its gap at gamma = 0 within a 0.03 margin, while the reported violation rises; the rise is then a composition effect.
- Also useful: the gap moves by more than 0.03, which would mean real change in how the groups are treated, contradicting the invariance the paper relies on in this simulation.
- Inconclusive: the 90% interval for the gap change crosses 0.03 or minus 0.03 without excluding zero.
- Failure of the setup: the pipeline no longer reproduces the CausalDA rise in the reported violation.
