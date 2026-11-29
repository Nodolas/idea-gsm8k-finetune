"""Step c10: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import lab, q

STEP = lab(
    10,
    "How much data",
    why=(
        "Data is the other thing you pay for. Lesson 4 shows what each extra batch of examples buys and what "
        "it costs."
    ),
    body="""
Open lesson 4 in the Lab. It trains on 200, 800 and 1,600 problems and shows the dev loss and the minutes of
each.

What it shows: the first hundreds of examples teach the format and the style, which is most of what a small
model can pick up. After that each extra example adds less: the dev loss still falls but more slowly, which
is called diminishing returns. The time, however, grows in a straight line, so the 1,600-example run takes
eight times as long as the 200-example one.

What it shows for the big runs: the training examples dial runs from 50 to 6,973. Because the gain flattens,
a run on a quarter of the data is a cheap way to compare other dials, and the full set is worth its time
only for the final run. The course runs use 100 to 400 examples for the same reason: they take minutes.
""",
    questions=[
        q(
            "What does going from 800 to 1,600 examples do compared with going from 200 to 800?",
            [
                "It gains about as much.",
                "It gains less: each extra example helps a bit less than the one before.",
                "It gains nothing at all.",
            ],
            1,
            "Diminishing returns: the loss keeps falling, but more slowly, while the time grows in a "
            "straight line.",
        ),
        q(
            "Why is it sensible to compare other dials on a quarter of the data?",
            [
                "The quarter gives exactly the same result as all of it.",
                "It costs a quarter of the time and shows the same kind of difference between dials.",
                "The other dials only work on small data.",
            ],
            1,
            "It is a cheap test run. The final run then uses all the data.",
        ),
    ],
    own_words_prompt="In your own words: when does more training data stop being worth its time?",
    model_answer=(
        "When the loss gain per extra example gets small compared with the extra minutes, which happens "
        "after the first few hundred examples for a small model. Use less data to compare ideas and the "
        "full data only for the run you will keep."
    ),
)
