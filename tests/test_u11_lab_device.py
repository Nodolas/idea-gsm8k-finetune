"""u11-finetune-lab, batch-14: the lab picks the GPU when it is free (AC11.2.11), loads from the cache
without Hub requests (AC11.2.12), and the service's launcher asks for the GPU (AC11.3.3).

The handler's seams are module attributes of ``gsm8k.lab_cmd`` read at call time: ``gpu_check()`` (the
exit code of ``scripts/run-detached.sh --check``), ``cuda_available()`` and ``lab_files_cached()``.
``runner.run_lesson`` is replaced so nothing trains; the runner's own status file is checked with a
stubbed ``trainer.run_variant``.
"""

import json
import os
import subprocess

import pytest

from gsm8k import cli, lab_cmd
from gsm8k.lab import runner
from gsm8k.lab import trainer as lab_trainer
from gsm8k.lab.lessons import LESSONS


@pytest.fixture
def handler(monkeypatch, tmp_path):
    """Run `gsm8k lab run l01` with the runner replaced; returns what the runner was given."""
    seen: dict = {}

    def fake_run_lesson(lesson, names, outputs, threads=None, device="cpu"):
        seen.update(
            lesson=lesson.id,
            device=device,
            cuda=os.environ.get("CUDA_VISIBLE_DEVICES"),
            hub_offline=os.environ.get("HF_HUB_OFFLINE"),
            datasets_offline=os.environ.get("HF_DATASETS_OFFLINE"),
        )
        return 0

    monkeypatch.setattr(runner, "run_lesson", fake_run_lesson)
    monkeypatch.delenv("GSM8K_LAB_DEVICE", raising=False)
    monkeypatch.delenv("HF_HUB_OFFLINE", raising=False)
    monkeypatch.delenv("HF_DATASETS_OFFLINE", raising=False)
    monkeypatch.setenv("CUDA_VISIBLE_DEVICES", "-1")
    monkeypatch.setattr(lab_cmd, "lab_files_cached", lambda: False)
    monkeypatch.setattr(lab_cmd, "cuda_available", lambda: True)
    calls = {"check": 0}

    def run(check_code=0):
        def check():
            calls["check"] += 1
            if isinstance(check_code, Exception):
                raise check_code
            return check_code

        monkeypatch.setattr(lab_cmd, "gpu_check", check)
        code = cli.main(["lab", "run", "l01", "--outputs", str(tmp_path / "outputs")])
        return code, seen, calls

    return run


def test_AC11_2_11_gpu_when_asked_and_the_check_says_free(handler, monkeypatch):
    monkeypatch.setenv("GSM8K_LAB_DEVICE", "gpu")
    code, seen, calls = handler(0)
    assert code == 0
    assert calls["check"] == 1
    assert seen["device"] == "cuda"
    assert seen["cuda"] != "", "the GPU must stay visible for a GPU run"


@pytest.mark.parametrize("check_code", [3, 4])
def test_AC11_2_11_cpu_when_the_gpu_is_busy_or_the_check_fails(handler, monkeypatch, check_code):
    monkeypatch.setenv("GSM8K_LAB_DEVICE", "gpu")
    code, seen, calls = handler(check_code)
    assert code == 0
    assert calls["check"] == 1
    assert seen["device"] == "cpu"
    assert seen["cuda"] == ""


def test_AC11_2_11_cpu_when_the_check_times_out(handler, monkeypatch):
    monkeypatch.setenv("GSM8K_LAB_DEVICE", "gpu")
    code, seen, _ = handler(subprocess.TimeoutExpired(["run-detached.sh", "--check"], 30))
    assert code == 0
    assert seen["device"] == "cpu"
    assert seen["cuda"] == ""


def test_AC11_2_11_cpu_without_cuda_even_when_free(handler, monkeypatch):
    monkeypatch.setenv("GSM8K_LAB_DEVICE", "gpu")
    monkeypatch.setattr(lab_cmd, "cuda_available", lambda: False)
    code, seen, _ = handler(0)
    assert code == 0
    assert seen["device"] == "cpu"
    assert seen["cuda"] == ""


def test_AC11_2_11_without_the_variable_no_check_and_the_cpu(handler):
    code, seen, calls = handler(0)
    assert code == 0
    assert calls["check"] == 0
    assert seen["device"] == "cpu"
    assert seen["cuda"] == ""


def test_AC11_2_11_gpu_check_runs_the_detached_check_script(monkeypatch):
    seen = {}

    def fake_run(argv, **kwargs):
        seen["argv"] = list(argv)
        seen["timeout"] = kwargs.get("timeout")
        return subprocess.CompletedProcess(argv, 3, "", "")

    monkeypatch.setattr(subprocess, "run", fake_run)
    assert lab_cmd.gpu_check() == 3
    assert seen["argv"][0].endswith("scripts/run-detached.sh")
    assert seen["argv"][1:] == ["--check"]
    assert seen["timeout"] == 30


def test_AC11_2_11_status_records_the_device(monkeypatch, tmp_path):
    lesson = next(item for item in LESSONS if item.id == "l01")

    def fake_variant(lesson_id, name, label, cfg, variant_dir, stop_check):
        variant_dir.mkdir(parents=True, exist_ok=True)
        return {"v": 1, "variant": name}

    monkeypatch.setattr(lab_trainer, "run_variant", fake_variant)
    monkeypatch.setattr(os, "nice", lambda inc: 0)
    import torch

    monkeypatch.setattr(torch, "set_num_threads", lambda n: None)
    outputs = tmp_path / "outputs"
    names = [v.name for v in lesson.variants]
    assert runner.run_lesson(lesson, names, outputs, None, device="cpu") == 0
    status = json.loads((outputs / "lab" / "l01" / "status.json").read_text(encoding="utf-8"))
    assert status["device"] == "cpu"
    assert status["state"] == "finished"


def test_AC11_2_11_trainer_device_defaults_to_cpu():
    assert lab_trainer.device_name() == "cpu"
    lab_trainer.set_device("cuda")
    try:
        assert lab_trainer.device_name() == "cuda"
    finally:
        lab_trainer.set_device("cpu")
    assert lab_trainer.device_name() == "cpu"


def test_AC11_2_12_offline_when_the_lab_files_are_cached(handler, monkeypatch):
    monkeypatch.setattr(lab_cmd, "lab_files_cached", lambda: True)
    code, seen, _ = handler(0)
    assert code == 0
    assert seen["hub_offline"] == "1"
    assert seen["datasets_offline"] == "1"


def test_AC11_2_12_online_when_a_lab_file_is_missing(handler):
    code, seen, _ = handler(0)
    assert code == 0
    assert seen["hub_offline"] is None
    assert seen["datasets_offline"] is None


def test_AC11_2_12_lab_files_cached_is_false_with_an_empty_cache(monkeypatch, tmp_path):
    monkeypatch.setenv("HF_HOME", str(tmp_path / "hf"))
    monkeypatch.setenv("HF_HUB_CACHE", str(tmp_path / "hf" / "hub"))
    monkeypatch.setenv("HF_DATASETS_CACHE", str(tmp_path / "hf" / "datasets"))
    assert lab_cmd.lab_files_cached() is False


def test_AC11_3_3_the_launcher_asks_for_the_gpu(monkeypatch, tmp_path):
    from gsm8k.service import lab_routes

    seen = {}

    class FakePopen:
        def __init__(self, argv, **kwargs):
            seen["argv"] = argv
            seen["env"] = kwargs.get("env")
            seen["new_session"] = kwargs.get("start_new_session")

    monkeypatch.setattr(subprocess, "Popen", FakePopen)
    monkeypatch.setenv("CUDA_VISIBLE_DEVICES", "0")
    lab_routes.launch(["python", "-m", "gsm8k", "lab", "run", "l01"], tmp_path / "l01.log")
    assert seen["env"]["GSM8K_LAB_DEVICE"] == "gpu"
    assert seen["env"]["CUDA_VISIBLE_DEVICES"] == ""
    assert seen["env"]["GSM8K_LAB_CUDA_DEVICES"] == "0"
    assert seen["new_session"] is True


def test_AC11_2_11_free_gpu_makes_the_gpu_visible_again(handler, monkeypatch):
    monkeypatch.setenv("GSM8K_LAB_DEVICE", "gpu")
    monkeypatch.setenv("GSM8K_LAB_CUDA_DEVICES", "0")
    code, seen, _ = handler(0)
    assert code == 0
    assert seen["device"] == "cuda"
    assert seen["cuda"] == "0"


def test_AC11_2_11_free_gpu_without_a_handed_value_unsets_the_variable(handler, monkeypatch):
    monkeypatch.setenv("GSM8K_LAB_DEVICE", "gpu")
    monkeypatch.delenv("GSM8K_LAB_CUDA_DEVICES", raising=False)
    code, seen, _ = handler(0)
    assert seen["device"] == "cuda"
    assert seen["cuda"] is None


def test_AC11_3_3_an_empty_service_value_is_not_handed_over(monkeypatch, tmp_path):
    from gsm8k.service import lab_routes

    seen = {}

    class FakePopen:
        def __init__(self, argv, **kwargs):
            seen["env"] = kwargs.get("env")

    monkeypatch.setattr(subprocess, "Popen", FakePopen)
    monkeypatch.setenv("CUDA_VISIBLE_DEVICES", "")
    monkeypatch.setenv("GSM8K_LAB_CUDA_DEVICES", "stale")
    lab_routes.launch(["python", "-m", "gsm8k", "lab", "run", "l01"], tmp_path / "l01.log")
    assert seen["env"]["CUDA_VISIBLE_DEVICES"] == ""
    assert "GSM8K_LAB_CUDA_DEVICES" not in seen["env"]


def test_AC11_2_11_free_gpu_with_an_empty_handed_value_unsets_the_variable(handler, monkeypatch):
    monkeypatch.setenv("GSM8K_LAB_DEVICE", "gpu")
    monkeypatch.setenv("GSM8K_LAB_CUDA_DEVICES", "")
    code, seen, _ = handler(0)
    assert code == 0
    assert seen["device"] == "cuda"
    assert seen["cuda"] is None
