"""Step c18: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import lab, q

STEP = lab(
    18,
    "Where the time goes",
    why=(
        "Training time is the budget of the whole course. Lesson 12 shows where a step spends it and which "
        "savings are real."
    ),
    body="""
Open lesson 12 in the Lab. It runs three variants: tokenize once, group the examples by length, and tokenize
again at every step. It shows the seconds per step, the one-time tokenize seconds, the extra seconds per
step of re-tokenizing and the padding fraction.

What it shows: the text is turned into token numbers once, before the first step. Doing it again at every
step costs only a small slice, because the model's forward and backward pass takes almost all of a step.
Padding is a different cost: the examples in a batch are padded to the longest, and the padded places are
computed and thrown away. Grouping examples of similar length cuts that waste.

What it shows for the big runs: the big sft runs tokenize once as well. What you can tune is the batch
size and the maximum sequence length: shorter examples and less padding mean faster steps.
""",
    questions=[
        q(
            "Why does re-tokenizing add little time per step, while padding can waste much more?",
            [
                "Tokenizing is a small cost next to the model's pass, but padded places go through the whole "
                "pass and are thrown away.",
                "Padding is free.",
                "Tokenizing happens on the GPU.",
            ],
            0,
            "Compare each cost with the size of the model's forward and backward pass.",
        ),
        q(
            "Which change makes a big run's steps faster?",
            [
                "Tokenizing every step.",
                "Cutting the maximum sequence length to what the answers need, so there is less padding.",
                "Raising the number of epochs.",
            ],
            1,
            "Shorter sequences mean less to compute at every step.",
        ),
    ],
    own_words_prompt="In your own words: where does a training step spend its time, and what can you save?",
    model_answer=(
        "Almost all of a step is the model's forward and backward pass. You can save the padded places by "
        "grouping examples of similar length and by keeping the sequences short; tokenizing once is already "
        "cheap."
    ),
)
