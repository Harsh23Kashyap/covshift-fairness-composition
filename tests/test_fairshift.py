import os
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "src"))
import fairshift as fs  # noqa: E402


def test_metric_identity_two_groups():
    rng = np.random.default_rng(0)
    y = rng.integers(0, 2, 4000)
    g = rng.integers(0, 2, 4000)
    pred = (rng.random(4000) < 0.3 + 0.2 * g).astype(int)
    m = fs.metrics(y, pred, g)
    assert abs(m["max_eo_violation"] - m["predicted_violation"]) < 1e-12


def test_shift_moves_group_share():
    rng = np.random.default_rng(1)
    x0, _ = fs.simulate(rng, 20000, 0.0, 1)
    x15, _ = fs.simulate(rng, 20000, 15.0, 1)
    assert abs((x0[:, 0] > 0).mean() - 0.5) < 0.02
    assert (x15[:, 0] > 0).mean() > 0.9


def test_run_seed_shape_and_determinism():
    a = fs.run_seed(3, n=300, gammas=(0.0, 15.0), methods=("standard", "causalda"))
    b = fs.run_seed(3, n=300, gammas=(0.0, 15.0), methods=("standard", "causalda"))
    assert len(a) == 4 and a == b
