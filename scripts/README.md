# scripts

- baseline.py: reproduction on development seeds 1000 to 1009, into results/baseline/.
- run_extension.py: the sealed run on seeds 100 to 139, into results/extension/. Checks the seal and refuses to overwrite. Sealed.
- extension_secondary.py: secondary paired changes read from the saved rows, into results/extension-secondary.json. Written after the seal.
- rerun_clean.py: clean rerun of the sealed run into results/rerun/, compared with results/extension/rows.jsonl.
