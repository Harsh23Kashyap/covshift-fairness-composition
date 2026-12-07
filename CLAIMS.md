# Claims

Every sentence and number intended for the site or the email. Evidence pointers are relative to the package folder.

## C1

Over 40 of 40 held-out seeds, the CausalDA between-group gap changed by a mean of 0.023 from gamma 0 to gamma 15 (90% interval 0.007 to 0.039).

- Label: actual local execution
- Evidence: results/extension/analysis.json#/pairwise_eo_gap/mean_change; results/extension/analysis.json#/pairwise_eo_gap/ci90
- Display values: 40, 0.023, 0, 15, 90%, 0.007, 0.039

## C2

The target was an interval inside minus 0.03 to 0.03; the upper bound is past it, so the result is inconclusive.

- Label: actual local execution
- Evidence: results/extension/analysis.json#/verdict; PROTOCOL.md
- Display values: 0.03

## C3

The interval excludes 0: the gap rose a little rather than staying flat.

- Label: actual local execution
- Evidence: results/extension/analysis.json#/pairwise_eo_gap/ci90
- Display values: 0

## C4

Against the gamma 0 control, the reported violation for CausalDA rose by a mean of 0.138 (90% interval 0.122 to 0.155), as the paper reports.

- Label: actual local execution
- Evidence: results/extension/analysis.json#/max_eo_violation/mean_change; results/extension/analysis.json#/max_eo_violation/ci90
- Display values: 0, 0.138, 90%, 0.122, 0.155

## C5

The disadvantaged group's mean share of the target sample went from 0.503 at gamma 0 to 0.944 at gamma 15.

- Label: actual local execution (secondary, unsealed analysis)
- Evidence: results/extension-secondary.json#/share_disadv_mean_by_gamma/0.0; results/extension-secondary.json#/share_disadv_mean_by_gamma/15.0
- Display values: 0.503, 0, 0.944, 15

## C6

CausalDA median gap was 0.408 at gamma 0 and 0.430 at gamma 15; median violation was 0.267 and 0.406.

- Label: actual local execution (secondary, unsealed analysis)
- Evidence: results/extension-secondary.json#/median_over_seeds_by_gamma/causalda
- Display values: 0.408, 0, 0.430, 15, 0.267, 0.406

## C7

The Standard classifier had a gap change of minus 0.063 (90% interval minus 0.078 to minus 0.048) and a violation change of minus 0.009 (minus 0.023 to 0.005).

- Label: actual local execution (secondary, unsealed analysis)
- Evidence: results/extension-secondary.json#/paired_change_gamma0_to_15/standard
- Display values: 0.063, 90%, 0.078, 0.048, 0.009, 0.023, 0.005

## C8

On 10 development seeds, 8 of 8 accuracy medians were within 0.03 of the authors' printed medians and 7 of 8 equalized-odds medians within 0.05.

- Label: actual local execution (development slice, compared with authors' printed medians)
- Evidence: BASELINE_FIDELITY.md; results/baseline/summary.json
- Display values: 10, 8, 0.03, 7, 0.05

## C9

CausalDA+FairLearn at gamma 15 gave 0.032 against the printed 0.084.

- Label: actual local execution (development slice)
- Evidence: BASELINE_FIDELITY.md; results/baseline/summary.json
- Display values: 15, 0.032, 0.084

## C10

At gamma 15, predicted violation from group share times gap matched the observed violation on every seed, largest error 1.1e-16.

- Label: actual local execution
- Evidence: results/extension/analysis.json#/mechanism_check_max_abs_error
- Display values: 15, 1.1e-16

## C11

An independent validator recomputed the endpoints from 800 of 800 rows, passed 16 of 16 checks and rejected 5 of 5 planted corruptions.

- Label: independent validation
- Evidence: results/extension-validation.json#/passed; results/extension-validation.json#/checks; results/extension-validation.json#/corruption_tests
- Display values: 800, 16, 5

## C12

A clean rerun reproduced all 800 rows byte for byte.

- Label: clean rerun, matched
- Evidence: results/rerun.json#/byte_identical; results/rerun.json#/rows_compared
- Display values: 800

## C13

Observed SD of the gap change was 0.061 against 0.054 planned; the 90% half-width was 0.016, under the 0.03 precision floor.

- Label: actual local execution
- Evidence: results/extension/analysis.json#/pairwise_eo_gap/sd; PROTOCOL.md
- Display values: 0.061, 0.054, 90%, 0.016, 0.03
