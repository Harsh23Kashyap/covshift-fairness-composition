# Environment

Needs uv (tested with 0.11.31). uv downloads Python 3.12 if it is missing.

```
cd environment
uv sync --frozen
.venv/bin/python -m pytest -q ../tests
```

`uv sync --frozen` installs exactly the versions in uv.lock. No data download, no network access at run time, no credentials.

Baseline on the development slice (seeds 1000 to 1009): `.venv/bin/python ../scripts/baseline.py`. It writes results/baseline/ and refuses to run if that output exists.

Sealed run (seeds 100 to 139): `.venv/bin/python ../scripts/run_extension.py`. It checks results/freeze.json first and refuses to overwrite results/extension/.
