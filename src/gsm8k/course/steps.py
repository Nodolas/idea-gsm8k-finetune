"""The learning course as data: 24 steps, their runs and the five course models (US12.1; contract C9).

The Course Steps, Course Runs and Course Models tables of stories.md are the structure; the texts of the
steps are the teaching (a "why" read before acting, a body with the numbers to look at, two or three
multiple-choice questions the service checks, an "in your own words" prompt and a model answer).

Pure data. Importing this module stays light: no torch, transformers, peft or bitsandbytes, and no
environment change. The model revisions come from ``gsm8k.datasets_prompts.hub``.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from pathlib import Path

from gsm8k.datasets_prompts import hub

COURSE_RESULTS = "outputs/course/runs.csv"
ATTEMPT_ID_PATTERN = re.compile(r"^course-c[0-9]{2}-[a-z0-9-]+-[1-9][0-9]*$")

PYTHIA = "EleutherAI/pythia-31m"
SMOLLM2 = "HuggingFaceTB/SmolLM2-360M"
QWEN25 = "Qwen/Qwen2.5-0.5B"
QWEN3_06 = "Qwen/Qwen3-0.6B-Base"
QWEN3_17 = "Qwen/Qwen3-1.7B-Base"


def course_dir(outputs: Path) -> Path:
    """``<outputs>/course``: the course's shared files (runs.csv, architectures.json, progress.json)."""
    return Path(outputs) / "course"


def model_revision(model: str) -> str:
    """The pinned revision of a course model (project models from ``MODEL_REVISIONS``)."""
    revision = hub.revision_of(model)
    if revision is None:
        raise KeyError(model)
    return revision


@dataclass(frozen=True)
class Question:
    prompt: str
    options: tuple[str, ...]
    right: int
    explanation: str


@dataclass(frozen=True)
class Step:
    id: str
    number: int
    part: int
    part_title: str
    title: str
    kind: str  # gpu | inspect | lab | read
    runs: tuple[str, ...]
    lesson: str
    why: str
    body: str
    questions: tuple[Question, ...]
    own_words_prompt: str
    model_answer: str


@dataclass(frozen=True)
class CourseRunSpec:
    step: str
    run: str
    command: str  # evaluate | train | cot-generate
    model: str
    changes: dict = field(default_factory=dict)
    changes_text: str = ""


@dataclass(frozen=True)
class CourseModel:
    id: str
    revision: str
    weights_label: str
    why: str
    licence: str = "Apache-2.0"


PARTS: tuple[tuple[int, str], ...] = (
    (1, "Scoring a base model"),
    (2, "Model designs"),
    (3, "How fine-tuning works (lab, CPU)"),
    (4, "Fine-tuning approaches"),
    (5, "The training pipeline"),
)
_PART_TITLE = dict(PARTS)


# --- Course Runs and Course Models (stories.md tables) ---


def _run(step: str, run: str, command: str, text: str, **changes: object) -> CourseRunSpec:
    return CourseRunSpec(step, run, command, str(changes["model"]), dict(changes), text)


COURSE_RUNS: tuple[CourseRunSpec, ...] = (
    _run("c01", "base-06", "evaluate", "Scores Qwen3-0.6B-Base as it is", model=QWEN3_06, method="base"),
    _run("c05", "pythia", "evaluate", "Scores Pythia-31M", model=PYTHIA, method="base"),
    _run("c05", "smollm2", "evaluate", "Scores SmolLM2-360M", model=SMOLLM2, method="base"),
    _run("c05", "qwen25", "evaluate", "Scores Qwen2.5-0.5B", model=QWEN25, method="base"),
    _run("c05", "qwen3-17", "evaluate", "Scores Qwen3-1.7B-Base", model=QWEN3_17, method="base"),
    _run(
        "c20",
        "lora",
        "train",
        "LoRA fine-tune on 300 training problems, then scores 100 dev problems",
        model=QWEN3_06,
        method="sft",
        train_examples=300,
    ),
    _run(
        "c20",
        "qlora",
        "train",
        "The same fine-tune with the frozen base model in 4-bit (QLoRA)",
        model=QWEN3_06,
        method="sft",
        train_examples=300,
        quantize="4bit",
    ),
    _run(
        "c21",
        "sft",
        "train",
        "Supervised LoRA fine-tune on 400 training problems, then scores 100 dev problems",
        model=QWEN3_06,
        method="sft",
        train_examples=400,
    ),
    _run(
        "c22",
        "cotgen",
        "cot-generate",
        "Samples 4 solutions for each of 100 training problems and keeps the correct ones",
        model=QWEN3_06,
        method="cotgen",
        split="train",
        cot_problems=100,
        cot_samples=4,
        limit=None,
    ),
    _run(
        "c22",
        "selfcot",
        "train",
        "Fine-tunes on up to 100 of the model's own correct solutions, then scores 100 dev problems",
        model=QWEN3_06,
        method="selfcot",
        train_examples=100,
    ),
    _run(
        "c23",
        "grpo",
        "train",
        "GRPO for 20 steps with 4 answers per problem, from the c21 adapter when there is one",
        model=QWEN3_06,
        method="grpo",
        grpo_steps=20,
        grpo_generations=4,
    ),
)


def runs_of(step_id: str) -> tuple[CourseRunSpec, ...]:
    """The runs of a step in table order (empty for steps without runs and unknown ids)."""
    return tuple(spec for spec in COURSE_RUNS if spec.step == step_id)


_MODEL_ROWS = (
    (PYTHIA, "30.5 M", "the lab's model (group 11): an older GPT-NeoX design, far too small for math"),
    (SMOLLM2, "362 M", "a Llama-style design trained on fewer, more curated tokens"),
    (QWEN25, "494 M", "the previous Qwen generation, the same family a size step below"),
    (QWEN3_06, "0.6 B", "the project's small model"),
    (QWEN3_17, "1.7 B", "the project's main model"),
)
COURSE_MODELS: tuple[CourseModel, ...] = tuple(
    CourseModel(id=model, revision=model_revision(model), weights_label=label, why=why)
    for model, label, why in _MODEL_ROWS
)


# --- the steps ---


def _flow(text: str) -> str:
    """Markdown with each paragraph and each list item on one line (hard-wrapped source lines joined)."""
    lines: list[str] = []
    for raw in text.strip().splitlines():
        line = raw.strip()
        if not line:
            if lines and lines[-1] != "":
                lines.append("")
        elif lines and lines[-1] != "" and not line.startswith("- "):
            lines[-1] += " " + line
        else:
            lines.append(line)
    return "\n".join(lines)


def _q(prompt: str, options: list[str], right: int, explanation: str) -> Question:
    return Question(prompt=prompt, options=tuple(options), right=right, explanation=explanation)


def _step(
    number: int,
    part: int,
    title: str,
    kind: str,
    *,
    why: str,
    body: str,
    questions: list[Question],
    own_words_prompt: str,
    model_answer: str,
    lesson: str = "",
) -> Step:
    step_id = f"c{number:02d}"
    return Step(
        id=step_id,
        number=number,
        part=part,
        part_title=_PART_TITLE[part],
        title=title,
        kind=kind,
        runs=tuple(spec.run for spec in runs_of(step_id)),
        lesson=lesson,
        why=why,
        body=_flow(body),
        questions=tuple(questions),
        own_words_prompt=own_words_prompt,
        model_answer=model_answer,
    )


def _lab(
    number: int,
    title: str,
    *,
    why: str,
    body: str,
    questions: list[Question],
    own_words_prompt: str,
    model_answer: str,
) -> Step:
    return _step(
        number,
        3,
        title,
        "lab",
        why=why,
        body=body,
        questions=questions,
        own_words_prompt=own_words_prompt,
        model_answer=model_answer,
        lesson=f"l{number - 6:02d}",
    )


def _from_text(data: dict) -> Step:
    fields = dict(data)
    fields["questions"] = [_q(**question) for question in fields["questions"]]
    if fields.pop("lab", False):
        return _lab(**fields)
    return _step(**fields)


def _load_texts() -> tuple[Step, ...]:
    from importlib import import_module

    return tuple(
        _from_text(import_module(f"gsm8k.course.texts.c{number:02d}").STEP) for number in range(1, 25)
    )


STEPS: tuple[Step, ...] = _load_texts()
STEP_IDS: tuple[str, ...] = tuple(step.id for step in STEPS)
_BY_ID = {step.id: step for step in STEPS}


def get_step(step_id: str) -> Step | None:
    """The step with this id, or None when there is none."""
    return _BY_ID.get(step_id)
