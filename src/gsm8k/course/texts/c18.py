"""Step c18: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import lab, q

STEP = lab(
    18,
    "Where the time goes",
    why=(
        "Training time is the budget of the whole course, so it helps to know where a step spends it. After "
        "this step you can say which savings are real and which are small."
    ),
    body="""
### The big picture

Think of a kitchen. You can chop all the vegetables **once**, before you cook, or chop again for every dish.
Chopping again is a waste, but chopping is quick next to cooking, so the loss is small. A bigger waste hides
somewhere else: if every pan has to be as large as the largest dish, most pans are mostly empty.

A training step has the same two parts: **data work** (turning text into numbers, padding it into a batch)
and **model work** (forward pass, backward pass, update). Watch the orange parts in "See it": they are the
work that can be saved.

### Under the hood

Lesson 12 runs three variants on the same data: tokenize once, group the examples by length, and tokenize
again at every step. It reports the seconds per step, the one-time tokenize seconds, the extra seconds per
step of tokenizing again, and the padding fraction.

- **Tokenize once**: the text becomes token numbers before the first step and the numbers are reused. The
  tokenize seconds are paid one time.
- **Tokenizing again** repeats that work at every step. It adds a small, fixed slice per step.
- **Padding**: the examples of a batch are padded to the longest one, and the padded places go through the
  whole model pass and are thrown away. Grouping examples of similar length cuts the padding fraction, so a
  step does less wasted work, and what the model learns stays the same.

The lesson runs on the GPU when it is free. A GPU does the model work fast, so the data handling is a larger
share of each step than it would be on a CPU, and the differences are easier to see.

### In this project

Compare the seconds per step of the first and third variants, and the padding fraction of the first two. The
big sft runs tokenize once as well. What you can tune there is the batch size and the maximum sequence
length: shorter examples and less padding mean faster steps.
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
