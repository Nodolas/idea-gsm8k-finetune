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
        "You have run every stage of the pipeline. The last step puts all the course runs in one table and "
        "asks the question the whole project rests on: which of these differences are real?"
    ),
    body="""
The comparison on the page lists every finished course run (except `cotgen`, whose row is a keep rate): its
model, method, accuracy on its 100 problems with the 95 % interval, its gain over your c01 base run for
Qwen3-0.6B runs, and the minutes. A gain is labelled "within noise" when the two intervals overlap.

Read it with three facts in mind:

- 100 problems give an interval about plus or minus 10 points for one run, so two runs near 60 % have to
  be about 20 points apart before their intervals stop overlapping. Nothing in the course comes close to that,
  except the comparisons between very different models in step c05.
- The reference runs in `results/runs.csv` use 496 problems, and one run's interval is about plus or
  minus 4 points. Those are the numbers to trust, and even there a dev gain needs about 4 points to stand
  out from noise.
- What moved the score in the project: model size (Qwen3-1.7B-Base over Qwen3-0.6B-Base, 19 points on
  dev). The fine-tuned runs so far did not beat their base models.

The course did not make Qwen3-0.6B better; it showed you how each stage works and how to tell a result from
luck.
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
