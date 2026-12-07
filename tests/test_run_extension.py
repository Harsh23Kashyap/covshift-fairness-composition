import importlib.util
import os
import random

import pytest

PATH = os.path.join(os.path.dirname(__file__), "..", "scripts", "run_extension.py")
spec = importlib.util.spec_from_file_location("run_extension", PATH)
rx = importlib.util.module_from_spec(spec)
spec.loader.exec_module(rx)


def _rows(gap_shift, n=40):
    rng = random.Random(0)
    rows = []
    for s in range(n):
        for g, shift, share in ((0.0, 0.0, 0.5), (15.0, gap_shift, 0.94)):
            gap = 0.42 + shift + rng.gauss(0, 0.01)
            rows.append(dict(seed=s, gamma=g, method="causalda", pairwise_eo_gap=gap,
                             max_eo_violation=share * gap, predicted_violation=share * gap))
    return rows


def test_flat_gap_is_composition():
    assert rx.analyse(_rows(0.0))["verdict"].startswith("composition")


def test_moved_gap_is_detected():
    assert rx.analyse(_rows(0.08))["verdict"].startswith("gap changes")


def test_refuses_when_seal_broken(monkeypatch):
    monkeypatch.setattr(rx.integrity, "check_seal", lambda pkg: ["changed: PROTOCOL.md"])
    with pytest.raises(SystemExit):
        rx.main()


def test_refuses_to_overwrite(monkeypatch, tmp_path):
    monkeypatch.setattr(rx.integrity, "check_seal", lambda pkg: [])
    monkeypatch.setattr(rx, "OUT", str(tmp_path))
    (tmp_path / "rows.jsonl").write_text("{}\n")
    with pytest.raises(SystemExit, match="exists"):
        rx.main()
