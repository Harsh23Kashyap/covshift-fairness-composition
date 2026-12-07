"""Simulated covariate shift study, reimplemented from Singh et al., FAccT 2021 (arXiv 1911.00677v2).

Constants follow the released notebook's generator, because its printed medians match the paper's
Figures 3 and 5. A and Y are drawn in {-1, +1}; Y is mapped to {0, 1}; A = +1 is the disadvantaged group.
"""
import numpy as np
from fairlearn.reductions import EqualizedOdds, ExponentiatedGradient
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler

COEF = dict(AC=0.2, TC=0.2, RA=-0.1, YA=-0.8, YR=0.8, TY=0.8, TR=0.1, TA=-0.8)
SCALE_E = 0.64
SCALE_T = 1.0
GAMMAS = tuple(float(g) for g in np.linspace(0, 15, 10))
METHODS = ("standard", "causalda", "standard_fl", "causalda_fl")


def _pm1(rng, logit):
    return 2 * rng.binomial(1, 1.0 / (1.0 + np.exp(-logit))) - 1


def simulate(rng, n, gamma, c):
    a = _pm1(rng, gamma * COEF["AC"] * c + rng.normal(0.0, SCALE_E, n))
    r = COEF["RA"] * a + rng.normal(0.0, 1.0 + SCALE_E, n)
    y = _pm1(rng, COEF["YA"] * a + COEF["YR"] * r + rng.normal(0.0, SCALE_E, n))
    t = COEF["TY"] * y + COEF["TR"] * r + COEF["TA"] * a + rng.normal(0.0, SCALE_T + gamma * COEF["TC"] * c, n)
    x = np.stack([a, r, t], axis=1).astype(float)
    return x, (y + 1) // 2


def _lr():
    return LogisticRegression(solver="liblinear", C=1.0, fit_intercept=True)


def fit(method, x, y):
    cols = [0, 1, 2] if method.startswith("standard") else [0, 1]
    scaler = StandardScaler().fit(x)
    xs = scaler.transform(x)[:, cols]
    group = (x[:, 0] > 0).astype(int)
    if method.endswith("_fl"):
        model = ExponentiatedGradient(_lr(), constraints=EqualizedOdds(), eps=0.01, max_iter=50, nu=1e-6)
        model.fit(xs, y, sensitive_features=group)
    else:
        model = _lr().fit(xs, y)
    return lambda xt: model.predict(scaler.transform(xt)[:, cols])


def rates(y, pred, group):
    """Per (label, group) positive-prediction rate, the label-marginal rate, and group shares within label."""
    out = {}
    for lab in (0, 1):
        m = y == lab
        marg = pred[m].mean()
        by_g = {g: pred[m & (group == g)].mean() for g in (0, 1)}
        share = {g: float((group[m] == g).mean()) for g in (0, 1)}
        out[lab] = dict(marginal=float(marg), by_group={g: float(v) for g, v in by_g.items()}, share=share)
    return out


def metrics(y, pred, group):
    rt = rates(y, pred, group)
    max_dev = max(abs(rt[lab]["by_group"][g] - rt[lab]["marginal"]) for lab in (0, 1) for g in (0, 1))
    gap = max(abs(rt[lab]["by_group"][1] - rt[lab]["by_group"][0]) for lab in (0, 1))
    predicted_dev = max(max(rt[lab]["share"].values()) * abs(rt[lab]["by_group"][1] - rt[lab]["by_group"][0])
                        for lab in (0, 1))
    return dict(acc=float((pred == y).mean()), max_eo_violation=float(max_dev), pairwise_eo_gap=float(gap),
                predicted_violation=float(predicted_dev), share_disadv=float((group == 1).mean()))


def run_seed(seed, n=2000, gammas=GAMMAS, methods=METHODS):
    rng = np.random.default_rng(seed)
    xs, ys = simulate(rng, n, 0.0, 0)
    models = {m: fit(m, xs, ys) for m in methods}
    rows = []
    for gamma in gammas:
        xt, yt = simulate(rng, n, gamma, 1)
        group = (xt[:, 0] > 0).astype(int)
        for m in methods:
            pred = models[m](xt).astype(int)
            rows.append(dict(seed=seed, gamma=round(gamma, 4), method=m, **metrics(yt, pred, group)))
    return rows
