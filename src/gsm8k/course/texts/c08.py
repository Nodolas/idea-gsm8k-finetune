"""Step c08: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import lab, q

STEP = lab(
    8,
    "Learning rate",
    why=(
        "The learning rate is the dial that matters most, and the easiest to get wrong. Lesson 2 lets you "
        "see too small and too large side by side."
    ),
    body="""
Open lesson 2 in the Lab. It trains the same setup at learning rates of 1e-5, 1e-4, 1e-3 and 1e-2 and
shows the dev loss after training and the training loss chart of each.

What it shows: at 1e-5 the steps are so small that the model has hardly moved and the dev loss is still
close to its start. At 1e-2 the steps overshoot, the training loss zigzags and the dev loss ends higher. In
between there is a range where the loss falls steadily. LoRA adapters start at zero and add a small change,
so they tolerate a higher rate than full fine-tuning.

What it shows for the big runs: the learning rate dial runs from 1e-5 to 5e-4, with 2e-4 as the default. The
default LoRA fine-tune of Qwen3-0.6B lost 4.4 points on dev, and the project notes say 2e-4 may be too high
for a model that is already good at the task. Try one value on each side of the default on the 0.6B model
before you change anything else.
""",
    questions=[
        q(
            "Why do both a too-small and a too-large learning rate end with a high dev loss?",
            [
                "Small steps barely move the model, and large steps overshoot and bounce around.",
                "Both of them skip the dev problems.",
                "Both make the adapter bigger.",
            ],
            0,
            "The loss falls only when the steps are big enough to move and small enough to stay stable.",
        ),
        q(
            "A big LoRA run on Qwen3-0.6B gets worse than the base model at 2e-4. What is a good next try?",
            [
                "Raise the learning rate to 5e-4.",
                "Lower it, for example to 1e-4 or below, and compare on dev.",
                "Stop, because fine-tuning can never help.",
            ],
            1,
            "The lab shows that a rate too high for the task damages the model. Change one dial at a time.",
        ),
    ],
    own_words_prompt="In your own words: what happens to the model when the learning rate is far too high?",
    model_answer=(
        "The updates are so big that they overshoot the good region: the training loss jumps up and down and "
        "the dev loss ends higher than with a gentler rate, or the run diverges. A moderate rate "
        "lets the loss "
        "fall steadily."
    ),
)
