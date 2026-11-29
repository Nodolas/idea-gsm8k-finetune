"""Step c05: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import q, step

STEP = step(
    5,
    2,
    "Same test, five designs",
    "gpu",
    why=(
        "You have seen how the designs differ on paper. Here they all take the same test, with the same "
        "prompt, decoding and scoring, so the differences in the score come from the models."
    ),
    body="""
### The big picture

Imagine five students sitting the same exam, with the same questions, the same pencil and the same marker.
If their marks differ, the difference is in the students. This step does that for five language models: the
same 100 dev problems, the same prompt, the same greedy decoding and the same scoring. Watch the orange bar
in the animation: it is the model that gets furthest.

**Same test, different models: the score tells you about the model.**

### Under the hood

The step queues one evaluation per model: Pythia-31M, SmolLM2-360M, Qwen2.5-0.5B and Qwen3-1.7B-Base. The
fifth, Qwen3-0.6B-Base, is your c01 run. They run one after another on the GPU, a few minutes each.

- **Size matters, but not alone.** Pythia has 31 million weights and cannot calculate. SmolLM2-360M and
  Qwen2.5-0.5B are close in size, yet their scores can be far apart: what a model was trained on counts as
  much as how big it is.
- **Every score has an interval.** With 100 problems a score is known to roughly plus or minus 10 points.
  The animation draws it as a vertical bar; when the bars of two neighbours overlap (the orange band), the
  gap between them is not a finding.

### In this project

On this PC today, on 100 dev problems: Pythia-31M 0 %, SmolLM2-360M 5 %, Qwen2.5-0.5B 41 %, Qwen3-0.6B-Base
53 % (your c01 run) and Qwen3-1.7B-Base 76 %. SmolLM2 has 360 million weights and scores far below Qwen2.5
with about 500 million: the training data and recipe explain the gap, not size alone. Pythia and SmolLM2
(0 % and 5 %) overlap, so ranking those two is not a result. On the full 496 dev problems the reference
runs gave 59.7 % for Qwen3-0.6B-Base and 79.0 % for Qwen3-1.7B-Base.
""",
    questions=[
        q(
            "Pythia-31M scores close to 0 %. What is the best explanation?",
            [
                "The prompt does not work with its tokenizer.",
                "It is far too small (31 million weights) to do the calculation, even though it can copy the "
                "answer format.",
                "It was trained on the test problems and refuses to answer them.",
            ],
            1,
            "It writes text in the right shape, but the numbers are wrong. Size and training data matter "
            "for maths.",
        ),
        q(
            "Why can the five scores be compared with each other?",
            [
                "Every model is trained for the same number of steps first.",
                "Every model gets the same prompt, the same greedy decoding and the same scoring on the same "
                "100 problems.",
                "All five models have the same design.",
            ],
            1,
            "The test is fixed, so the models are the only thing that changes. The designs are different.",
        ),
        q(
            "Qwen2.5-0.5B scores 4 points above SmolLM2-360M on your 100 problems. What do you conclude?",
            [
                "Qwen2.5 is the better design.",
                "SmolLM2 has a bug.",
                "Nothing yet: 4 points is well within the plus or minus 10 points of 100 problems.",
            ],
            2,
            "To call two models different you need a gap larger than the intervals, or many more problems.",
        ),
    ],
    own_words_prompt=(
        "In your own words: what did you learn from the five scores, and what can't you conclude from them?"
    ),
    model_answer=(
        "Size and training matter a lot for maths: Pythia is near 0 %, and the larger Qwen3 model is far "
        "ahead of the smaller ones. With only 100 problems the models in the middle cannot be told apart "
        "by a few points, so the ranking among close models is not a result."
    ),
)
