"""Step c17: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import lab, q

STEP = lab(
    17,
    "Seed noise",
    why=(
        "Before you believe any difference between two runs, you need to know how much a run differs "
        "from itself. Lesson 11 measures that with nothing changed but the seed. Afterwards you can say "
        "how big a difference has to be before it counts."
    ),
    body="""
### The big picture

Release three identical paper boats on the same river, a hand's width apart. Same boat, same water, same
push, and still they end up in three different places. Training is like that: the **seed** is the small
difference in the start, and the three results are the three places the boats land.

Lesson 11 runs the same fine-tune three times, with seeds 1, 2 and 3 and nothing else changed. The three
results differ a little. That difference is the **noise** of this setup, the ruler every other difference
has to be measured against. Watch the orange band in the "See it" animation: it is the noise.

### Under the hood

- The seed decides two things: the **order** in which the training examples are shuffled, and the
  **starting values** of the LoRA adapter.
- Everything else is fixed: the model, the data, the learning rate, the number of steps.
- The page reads the last dev loss of each run and works out the **spread**: the largest minus the smallest.
- A difference between two variants in any other lesson that is smaller than the spread may be luck, not an
  effect of the dial. A difference clearly larger than the spread is a finding.

The spread is usually small next to the gain of a good learning rate, which is why such effects can be
trusted. The seed dial of a big run runs from 0 to 2,147,483,647; before you say one setting beats another,
repeat the best and the default with a second seed.

### In this project

The same idea holds for accuracy. On the 496 dev problems of the reference runs, luck alone moves one
accuracy number by about 4 points, and on 100 dev problems by about 10. That is why GRPO's 26 problems newly
right against 17 newly wrong (+1.8 points, p = 0.22) was reported as within noise, not as a win.
""",
    questions=[
        q(
            "Three runs differ only in the seed. What is the spread of their dev losses?",
            [
                "The noise of the setup: how much a result moves by luck alone.",
                "The gain the best seed gives over the default.",
                "A bug, because identical settings must give identical results.",
            ],
            0,
            "Nothing but the seed changed, so every difference between the runs is luck. That is the noise.",
        ),
        q(
            "A change of the learning rate lowers the dev loss by less than the seed spread. What "
            "do you conclude?",
            [
                "The change worked.",
                "The change may be luck; it is within the noise of the setup.",
                "The change made things worse.",
            ],
            1,
            "A difference only counts when it is clearly larger than what the seed alone can cause.",
        ),
        q(
            "What does the seed change in a run?",
            [
                "The model's design.",
                "The order of the training examples and the start of the adapter.",
                "The test problems.",
            ],
            1,
            "Everything else is fixed, which makes the spread a clean measure of noise.",
        ),
    ],
    own_words_prompt="In your own words: how do you decide whether a difference between two runs is real?",
    model_answer=(
        "Compare it with the noise: the spread you get when only the seed changes, or the interval of the "
        "accuracy. Only a difference clearly larger than that is a finding; otherwise repeat the runs with "
        "another seed. GRPO's +1.8 points on dev was inside that noise."
    ),
)
