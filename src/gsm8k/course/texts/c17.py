"""Step c17: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import lab, q

STEP = lab(
    17,
    "Seed noise",
    why=(
        "Before you believe any difference between two runs, you need to know how much a run differs from "
        "itself. Lesson 11 measures that with nothing changed but the seed."
    ),
    body="""
Open lesson 11 in the Lab. It trains the same setup with seeds 1, 2 and 3 and shows the last dev loss of each
and the spread between the largest and the smallest.

What it shows: the seed decides the order of the examples and the start of the adapter, so each seed gives a
slightly different run, though nothing else changed. The spread is the noise of this setup. A difference
between two variants in any other lesson that is smaller than this spread may be luck. It is usually small
compared with the gain of a good learning rate, which is why such effects can be trusted.

What it shows for the big runs: the seed dial runs from 0 to 2,147,483,647. Before you say one setting beats
another, repeat the best and the default with a second seed. The same holds for accuracy: on 100 dev problems
the sampling noise alone is plus or minus 10 points, and on the 496 of the reference runs about 4.
""",
    questions=[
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
        "another seed."
    ),
)
