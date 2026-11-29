"""RunCommands: ``gsm8k lab list|run`` (US11.1, US11.2, contract C8).

This module imports no torch, transformers or peft and sets no environment variable on import
(``gsm8k`` imports every command module when it builds its parser). The ``run`` handler hides the GPU
before CUDA is first used and imports the training code only then.
"""

from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path

from gsm8k.lab import config as lab_config
from gsm8k.lab.lessons import LESSONS

EXIT_FINISHED = 0
EXIT_INVALID = 2


def _outputs_root(given: Path | None) -> Path:
    if given is not None:
        return Path(given)
    from gsm8k.run_records.paths import outputs_root

    return outputs_root()


def run_list(args: argparse.Namespace) -> int:
    for lesson in LESSONS:
        count = len(lesson.variants)
        noun = "variant" if count == 1 else "variants"
        minutes = lab_config.estimate_minutes(lesson)
        print(f"{lesson.id}  {lesson.title}  ({count} {noun}, about {minutes} min)")
    return EXIT_FINISHED


def run_run(args: argparse.Namespace) -> int:
    lesson = next((item for item in LESSONS if item.id == args.lesson), None)
    if lesson is None:
        print(f"Unknown lesson: {args.lesson}", file=sys.stderr)
        return EXIT_INVALID
    wanted = list(dict.fromkeys(args.variant or []))
    known = {v.name for v in lesson.variants}
    unknown = [name for name in wanted if name not in known]
    if unknown:
        print(f"Unknown variant of {lesson.id}: {', '.join(unknown)}", file=sys.stderr)
        return EXIT_INVALID
    names = [v.name for v in lesson.variants if not wanted or v.name in wanted]
    device = choose_device()
    if device == "cpu":
        # Hide the GPU before torch can initialise CUDA.
        os.environ["CUDA_VISIBLE_DEVICES"] = ""
    offline = lab_files_cached()
    saved = {name: os.environ.get(name) for name in OFFLINE_VARS}
    if offline:
        # Everything is in the project cache: no request to the Hub (AC11.2.12).
        _set_offline(True)
    from gsm8k.lab import runner

    try:
        return runner.run_lesson(lesson, names, _outputs_root(args.outputs), args.threads, device=device)
    finally:
        if offline:
            for name, value in saved.items():
                if value is None:
                    os.environ.pop(name, None)
                else:
                    os.environ[name] = value
            _set_offline(False)


OFFLINE_VARS = ("HF_HUB_OFFLINE", "HF_DATASETS_OFFLINE")


def _set_offline(on: bool) -> None:
    """Set the offline variables and the copies huggingface_hub and datasets took at import time."""
    if on:
        for name in OFFLINE_VARS:
            os.environ[name] = "1"
    copies = (("huggingface_hub.constants", "HF_HUB_OFFLINE"), ("datasets.config", "HF_HUB_OFFLINE"))
    for module_name, attr in copies:
        module = sys.modules.get(module_name)
        if module is not None and hasattr(module, attr):
            value = on or os.environ.get(attr, "").upper() in {"1", "ON", "YES", "TRUE"}
            setattr(module, attr, value)


# ---------------------------------------------- device and cache seams (AC11.2.11, AC11.2.12)

CHECK_TIMEOUT_SECONDS = 30


def gpu_check() -> int:
    """The exit code of ``scripts/run-detached.sh --check``: 0 free, 3 busy, 4 nvidia-smi failed."""
    import subprocess

    from gsm8k._env import ROOT

    script = str(ROOT / "scripts" / "run-detached.sh")
    done = subprocess.run(
        [script, "--check"], capture_output=True, text=True, timeout=CHECK_TIMEOUT_SECONDS, cwd=ROOT
    )
    return done.returncode


def cuda_available() -> bool:
    import torch

    return bool(torch.cuda.is_available())


def choose_device() -> str:
    """``cuda`` when asked for the GPU, the GPU check says free and CUDA is there, else ``cpu``."""
    if os.environ.get("GSM8K_LAB_DEVICE") != "gpu":
        return "cpu"
    try:
        code = gpu_check()
    except Exception as exc:  # timeout, missing script: the CPU is always safe
        print(f"GPU check failed ({exc.__class__.__name__}); running on the CPU.", file=sys.stderr)
        return "cpu"
    if code != 0:
        print(f"The GPU is not free (check exit {code}); running on the CPU.", file=sys.stderr)
        return "cpu"
    handed = os.environ.get("GSM8K_LAB_CUDA_DEVICES")
    if handed is None:
        os.environ.pop("CUDA_VISIBLE_DEVICES", None)
    else:
        os.environ["CUDA_VISIBLE_DEVICES"] = handed
    if not cuda_available():
        return "cpu"
    print("The GPU is free; the lab runs on the GPU.", file=sys.stderr)
    return "cuda"


def lab_files_cached() -> bool:
    """Whether the lab model at its pinned revision and the GSM8K dataset are in the project cache."""
    try:
        from huggingface_hub import try_to_load_from_cache

        from gsm8k.datasets_prompts import hub

        cfg = lab_config.LabConfig()
        for name in ("config.json", "model.safetensors", "tokenizer.json"):
            found = try_to_load_from_cache(cfg.model, name, revision=cfg.model_revision)
            if not isinstance(found, str):
                return False
        hf_home = Path(os.environ.get("HF_HOME", ""))
        datasets_cache = Path(os.environ.get("HF_DATASETS_CACHE", hf_home / "datasets"))
        owner, name = hub.DATASET_ID.split("/")
        return any(datasets_cache.glob(f"{owner}___{name}/{hub.DATASET_CONFIG}/*/{hub.DATASET_REVISION}"))
    except Exception:
        return False


def _threads(text: str) -> int:
    try:
        value = int(text)
    except ValueError as exc:
        raise argparse.ArgumentTypeError(f"expected a whole number, got {text!r}") from exc
    if not 1 <= value <= 8:
        raise argparse.ArgumentTypeError(f"threads must be from 1 to 8, got {value}")
    return value


def register(subparsers) -> None:
    lab = subparsers.add_parser(
        "lab",
        help="the fine-tuning lab: short CPU experiments on a very small model",
        description="List the lab lessons, or run one on the CPU (it never uses the GPU).",
    )
    lab_sub = lab.add_subparsers(dest="lab_command", required=True)
    listing = lab_sub.add_parser("list", help="print one line per lesson")
    listing.set_defaults(func=run_list)
    run = lab_sub.add_parser("run", help="run a lesson on the CPU")
    run.add_argument("lesson", help="lesson id, for example l01")
    run.add_argument("--variant", action="append", help="run only this variant (repeatable)")
    run.add_argument("--outputs", type=Path, help="outputs folder (default outputs/)")
    run.add_argument("--threads", type=_threads, help="CPU threads (default from the configuration)")
    run.set_defaults(func=run_run)
