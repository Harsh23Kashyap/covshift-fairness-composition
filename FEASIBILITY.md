# Feasibility

Checked 2026-12-05 on an Apple silicon Mac, CPU only.

- Tools: uv 0.11.31, Python 3.12.13 (managed by uv; system Python is 3.14.6 and is not used).
- Pins (environment/pyproject.toml, locked in environment/uv.lock, sha256 50a1b08563cd20004d1a846281207f7fd780a54fb2d1dc7e3d7f960d800e40c1): numpy 2.3.5, scipy 1.15.3, pandas 2.3.3, scikit-learn 1.7.2, fairlearn 0.13.0, pytest 8.4.2. scipy 1.16.3 was tried first and rejected by the resolver because fairlearn 0.13.0 requires scipy below 1.16.
- Install commands used: `cd environment && uv lock && uv sync`.
- Inputs: no downloaded data. The data is simulated by src/fairshift.py from fixed seeds. The paper PDF used for reading has sha256 c7f2eff9e2dcf554180a59197d4d30262237d7657ab55bc2f47c34309d27a42b (SOURCES.md).
- Preflight: `environment/.venv/bin/python -m pytest -q tests` printed "7 passed".
- Cost: the 10-seed baseline over 4 methods and 10 shift values took 8 min 30 s wall time through `prt heavy`, including the wait for the shared lock; the ExponentiatedGradient fits dominate. The sealed run drops both FairLearn methods and uses 40 seeds.
- Not feasible here: OTDA (POT not installed, cut for time) and the MIMIC-III case study (credentialed access).
