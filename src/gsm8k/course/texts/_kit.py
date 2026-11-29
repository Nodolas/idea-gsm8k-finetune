"""Helpers the step text modules use: plain dicts that `gsm8k.course.steps` turns into a Step."""

from __future__ import annotations


def q(prompt: str, options: list[str], right: int, explanation: str) -> dict:
    """One multiple-choice question: exactly one right option (0-based) and why it is right."""
    return {"prompt": prompt, "options": list(options), "right": right, "explanation": explanation}


def step(number: int, part: int, title: str, kind: str, **fields: object) -> dict:
    """A step of kind gpu, inspect or read (fields: why, body, questions, own_words_prompt, model_answer)."""
    return {"number": number, "part": part, "title": title, "kind": kind, **fields}


def lab(number: int, title: str, **fields: object) -> dict:
    """A lab step (part 3, kind lab; its lesson is l<number - 6>)."""
    return {"lab": True, "number": number, "title": title, **fields}
