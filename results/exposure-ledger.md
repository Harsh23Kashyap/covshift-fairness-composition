# Exposure ledger

Which data the analyst has seen before the seal.

| Date | Seeds | What was looked at | Purpose |
|---|---|---|---|
| 2026-12-05 | 1000 to 1009 | all four methods, all 10 gamma values, all metrics in src/fairshift.py | baseline fidelity and discriminating-power check |
| 2026-12-05 | 0, 1, 3 | synthetic draws in tests/test_fairshift.py | unit tests only; no endpoint computed |

Evaluation seeds 100 to 139 were run once after the seal (below).

| Date | Seeds | What was looked at | Purpose |
|---|---|---|---|
| 2026-12-05 | 100 to 139 | CausalDA and Standard, all 10 gamma values, after the seal | sealed evaluation (results/extension/) |
