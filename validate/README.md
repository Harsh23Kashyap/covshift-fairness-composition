# validate

validate_extension.py recomputes the primary endpoint, Delta V, the verdict and the secondary changes from results/extension/rows.jsonl, checks the sealed hashes, and runs 5 planted corruptions. Standard library only; it imports no producer module. It writes results/extension-validation.json with exclusive create, so it refuses to run while that file exists.
