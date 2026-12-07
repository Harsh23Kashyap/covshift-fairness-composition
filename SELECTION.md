# Paper selection

Quick depth: two candidates shortlisted from her arXiv author listing (export.arxiv.org query on 2026-12-05) and her stated focus areas (fairness and generalization of ML across populations; public-health data). The first candidate passed the feasibility gate, so the search stopped there.

## Candidate 1: Fairness Violations and Mitigation under Covariate Shift

- Venue and year: ACM FAccT 2021 (DOI 10.1145/3442188.3445865); arXiv 1911.00677v2, 22 Jan 2021.
- Authors: Harvineet Singh (Center for Data Science, NYU), Rina Singh (Tandon, NYU; footnote gives later affiliation Fusemachines Inc.), Vishwali Mhasawade (Tandon, NYU), Rumi Chunara (Tandon School of Engineering and School of Global Public Health, NYU). Chunara is last author. Verified on page 1 of the arXiv PDF.
- Open-access URL: https://arxiv.org/abs/1911.00677v2
- Code: https://github.com/ChunaraLab/fair_domain_adaptation, commit 0fc9d476ce763d209ce91565206121bc407fd192 (20 Jan 2021). One notebook, Code_Synth_Exp.ipynb, and a one-line README. No LICENSE file in the repository. The notebook stays in private/ and the mechanism is reimplemented from the paper's equations. Its dependencies are on PyPI: scikit-learn (BSD-3-Clause), fairlearn (MIT), POT (MIT).
- Data: the primary experiment (Section 6.2, Figures 1, 3 and 5) uses data simulated from a structural equation model printed in Figure 3a and Appendix G. No download and no data-use agreement. The secondary case study (Section 6.4) uses MIMIC-III, which needs credentialed access, so it is out of scope.
- Feasibility gate:
  - Authorship: pass (professor is senior author with NYU affiliation).
  - Access: pass (arXiv open access).
  - Artifact: pass with caveat (code exists but has no license, so it is read in private/ and the method is reimplemented; the notebook targets an old fairlearn API).
  - Data: pass (simulated; the SEM is fully specified in the paper).
  - Compute fit: pass. 50 source and target pairs of N = 2000 rows, logistic regression, fairlearn ExponentiatedGradient with T = 50. Estimated a few minutes per pass on a laptop CPU without the OTDA baseline, under 15 minutes each for the run and the clean rerun.
  - Scale: pass. The claimed effect (CausalDA raises the equalized-odds violation on target data; adding fairness constraints on the separating set brings it down at small accuracy cost) is a property of the simulated graph and shows at the paper's own scale, so no downscaling is needed. OTDA can be cut or run on fewer pairs if time is short.
- Substance scores: scientific value 22/30, centrality 22/25 (fairness under distribution shift in a health setting is her core theme), headroom 15/20 (the code and the paper's equations disagree on several constants and noise scales, and the paper flags untestable assumptions), scale invariance 14/15, application and fit 8/10. Total 81/100.

## Candidate 2: Understanding Disparities in Post Hoc Machine Learning Explanation

- Venue and year: arXiv 2401.14539v1, 25 Jan 2024.
- Authors: Vishwali Mhasawade, Salman Rahman, Zoe Haskell-Craig, Rumi Chunara, all New York University. Chunara is last author. Verified on page 1 of the arXiv PDF.
- Open-access URL: https://arxiv.org/abs/2401.14539v1
- Code: no repository link found in the PDF text (searched for "github" and "code"). Not searched further because candidate 1 passed first.
- Data: simulations plus the UCI Adult income dataset (public).
- Feasibility gate: not completed. Without released code the LIME-based experiments would need a full reimplementation; stopped here under the speed-first rule.
- Substance scores: not scored.

## Chosen paper

Chosen paper: Fairness Violations and Mitigation under Covariate Shift (FAccT 2021, arXiv 1911.00677v2). It was the first candidate to pass the gate: the primary experiment needs only pip packages and simulated data, fits well under 30 minutes on a CPU for a run plus a clean rerun, and sits on her core theme of fair ML under population shift in health settings. Reproduction target: Figure 3b and 3c and Figure 5a to 5c (accuracy and maximum equalized-odds violation on target data across shift magnitude for Standard, CausalDA, Standard+FairLearn and CausalDA+FairLearn, with OTDA optional).
