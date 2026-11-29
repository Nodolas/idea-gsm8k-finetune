"""Step c24: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import q, step

STEP = step(
    24,
    5,
    "What moved the score, and noise",
    "read",
    why=(
        "You have run every stage of the pipeline. Now you put all the runs side by side and ask "
        "the question the project rests on: which differences are real, and which are luck?"
        " After this step you can "
        "read any results table without being fooled."
    ),
    body="""
### The big picture

Picture runners at a finish line, each with a fuzzy box around them because the stopwatch is not exact. If
two boxes overlap, you cannot say who was faster. Only a runner whose box **clears** the other's is
really ahead. A score on 100 problems is the same: it is a measurement with a fuzzy box (the 95 % interval).
Watch the orange bars in the animation: they are the runs whose box stays clear of the baseline's.

### Under the hood

The comparison lists every finished course run (except `cotgen`, whose row is a keep rate): model, method,
accuracy with its interval, the gain over your c01 base run for Qwen3-0.6B runs, and the minutes. A gain is
labelled "within noise" when the intervals overlap.

- 100 problems give an interval of about plus or minus 10 points, so two runs near 60 % must be about 20
  points apart to stand out. Only very different models (step c05) manage that.
- The reference runs use 496 dev problems: one score then moves about plus or minus 3.6 to 4.3 points by luck.
- A **paired count** is sharper than two intervals: run and base answer the same problems, so count only
  the ones where they disagree (newly right against newly wrong) and apply a sign test.

### In this project

On Qwen3-1.7B-Base (dev, 496 problems) the **model choice** mattered most: 79.0 % against 59.7 % for
Qwen3-0.6B-Base. The fine-tunes did not beat the noise: SFT at the default dials -0.4 points (41 newly
right, 43 newly wrong), self-taught reasoning -2.8 (30 against 44, p = 0.13), GRPO +1.8 (26 against 17,
p = 0.22, within noise). The course did not make a model better; it showed how each stage works and how to
tell a result from luck.
""",
    questions=[
        q(
            "Two course runs score 62 % and 55 % on 100 problems each. Is the 7-point gap real?",
            [
                "Yes: 7 points is a lot.",
                "Not shown: the intervals (about plus or minus 10 points) overlap, so it is within noise.",
                "No, they are exactly equal.",
            ],
            1,
            'The label "within noise" means the two intervals overlap.',
        ),
        q(
            "Why do the project's reference runs use 496 problems and not 100?",
            [
                "The interval narrows with more problems (about plus or minus 4 points instead of 10), so "
                "smaller differences can be seen.",
                "496 is the size of the training split.",
                "100 problems are too slow to score.",
            ],
            0,
            "The interval shrinks with the square root of the number of problems.",
        ),
        q(
            "What moved the score the most in this project?",
            [
                "The learning rate.",
                "The size of the model: Qwen3-1.7B-Base scores about 19 points above Qwen3-0.6B-Base on dev.",
                "GRPO.",
            ],
            1,
            "That gap is far outside the noise. The tuned runs so far were within it or below it.",
        ),
    ],
    own_words_prompt=(
        "In your own words: look at the comparison table. What can you conclude from it, and what "
        "can you not?"
    ),
    model_answer=(
        "You can conclude things only where the gaps are larger than the intervals, such as the larger model "
        "against the smaller one. The small gains and losses between the fine-tuning runs overlap, so with "
        "100 problems they are noise and need the 496-problem reference runs and several seeds before they "
        "count."
    ),
)
