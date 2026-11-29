"""u12-learning-course, AC12.5.18: the inspection also cuts a fixed contrast text per model.

Reuses the fixtures of test_u12_course_inspect (fake config and tokenizer seams, nothing downloaded).
"""

import re

from tests.test_u12_course_inspect import (  # noqa: F401
    PROBLEM_TEXT,
    inspected,
    seams,
    tokenizer,
)

from gsm8k.course import inspect as course_inspect


def test_AC12_5_18_contrast_text_has_numbers_money_a_decimal_a_year_and_a_long_word():
    text = course_inspect.CONTRAST_TEXT
    assert re.search(r"\b(19|20)\d\d\b", text)
    assert re.search(r"\d{1,3}(,\d{3})+", text)
    assert re.search(r"\$\d+\.\d+", text)
    assert re.search(r"\b\d+\.\d{3,}", text)
    assert any(len(word) >= 11 for word in re.findall(r"[A-Za-z]+", text))


def test_AC12_5_18_the_file_carries_contrast_text_at_top_level(inspected):  # noqa: F811
    _, data, _ = inspected
    assert data["contrast_text"] == course_inspect.CONTRAST_TEXT


def test_AC12_5_18_every_model_has_contrast_tokens_that_rebuild_the_text(inspected):  # noqa: F811
    _, data, used = inspected
    expected = [used.tokenizer.decode([i]) for i in used.tokenizer(course_inspect.CONTRAST_TEXT)["input_ids"]]
    for item in data["models"]:
        assert item["contrast_tokens"] == expected
        assert all(isinstance(t, str) for t in item["contrast_tokens"])
        assert "".join(item["contrast_tokens"]) == course_inspect.CONTRAST_TEXT
    assert PROBLEM_TEXT  # the sample problem is untouched
