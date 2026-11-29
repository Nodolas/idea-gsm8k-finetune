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
This step queues one evaluation per model: Pythia-31M, SmolLM2-360M, Qwen2.5-0.5B and Qwen3-1.7B-Base. (The
fifth, Qwen3-0.6B-Base, is your c01 run.) They run one after another on the GPU, a few minutes each.

What to look at in the results:

- **Pythia-31M should be near 0 %.** It has 31 million weights and was trained on text in general. It can
  continue the format, but it has no way to calculate. This is the floor of the scale.
- **The Qwen3 models are close to the top.** In this project's reference runs on 496 dev problems,
  Qwen3-0.6B-Base got 59.7 % and Qwen3-1.7B-Base 79.0 %. On your 100 problems expect Qwen3-1.7B-Base near
  79 %, give or take 8 points.
- **The models in between** (SmolLM2-360M and Qwen2.5-0.5B) show how much the design and the training data
  matter beyond size: look at how each compares with Qwen3-0.6B-Base, which has only a little more weight.

Read each accuracy with its interval of about plus or minus 10 points. A gap of 5 points between two of
the middle models is within noise; a gap of 30 points is not.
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
