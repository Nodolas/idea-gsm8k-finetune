"""Step c16: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import lab, q

STEP = lab(
    16,
    "Warm-up and schedule",
    why=(
        "How the learning rate changes during a run matters as much as its value. Lesson 10 shows a "
        "warm-up, a "
        "flat rate and a hot start."
    ),
    body="""
Open lesson 10 in the Lab. It trains with a warm-up and then a decay, with a flat rate and no warm-up,
and with a three times higher rate and no warm-up. It shows the early training loss and the dev loss.

What it shows: at the first step the optimizer knows nothing about good directions, and a big step in a bad
one can damage the model early. A warm-up raises the rate over the first steps. Decaying the rate to zero
at the end makes the last steps small, which settles the model instead of bouncing around the best place.
The hot start shows its damage in the first steps of its training loss.

What it shows for the big runs: the warm-up ratio dial runs from 0 to 0.2 with 0.03 as the default, and the
big runs always decay the rate. If a run's loss spikes early, raise the warm-up ratio before lowering the
learning rate.
""",
    questions=[
        q(
            "What does starting at a high learning rate with no warm-up do?",
            [
                "The training loss spikes at the start and the run may end worse.",
                "It learns faster and ends better.",
                "Nothing.",
            ],
            0,
            "Early steps are the least informed, so large steps are the most dangerous.",
        ),
        q(
            "What does a decaying learning rate do in the last steps that a flat one does not?",
            [
                "It makes the steps small so the model settles instead of bouncing around.",
                "It adds new training examples.",
                "It raises the batch size.",
            ],
            0,
            "Small steps at the end average out the noise of the earlier steps.",
        ),
    ],
    own_words_prompt="In your own words: why warm up at the start and decay at the end?",
    model_answer=(
        "At the start the optimizer has no information, so small steps protect the model from a bad first "
        "move. At the end small steps let the model settle in a good place, while a flat rate keeps it "
        "bouncing around it."
    ),
)
