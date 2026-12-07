# Substance

## What an expert learns

In this simulation, most of the CausalDA rise in reported equalized-odds violation (mean 0.138 over 40 seeds) tracks a shift in group mix from 0.503 to 0.944 disadvantaged, but the between-group gap also rose by 0.023 (90% interval 0.007 to 0.039), so "only composition" is not supported at a 0.03 margin.

## Strongest objection

The 0.03 margin was chosen by us, not taken from the paper, and the gap change interval sits only 0.009 past it; a slightly wider margin would have called this a composition effect, and a tighter one a gap change. The result also rests on one graph, the notebook's constants, two groups and N = 2000, and the validator does not regenerate predictions from the simulation.

## Auditor verdict

Accept. All 13 of 13 claims in claims.json resolve to their evidence files and the values match at the shown precision; the result is reported as inconclusive against the stated 0.03 margin, not as a composition effect; the separation scan, the PUBLIC_RELEASE privacy scan and the offline check (5 of 5 steps from a moved copy) pass. The study is small (one simulated graph, two groups, 40 seeds) and says so, but it answers a question the paper leaves open with a sealed, validated and rerun test, so it is not thin.
