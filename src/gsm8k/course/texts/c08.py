"""Step c08: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import lab, q

STEP = lab(
    8,
    "Learning rate",
    why=(
        "Last step you saw a fine-tune change a model. Now we look at the dial that sets how big each "
        "change is, and the one that is easiest to get wrong. After this step you can say why a "
        "learning rate that is too small and one that is too large both fail."
    ),
    body="""
### The big picture

Training is walking down a valley in the fog. You cannot see the bottom, you can only feel which way is
downhill. The **learning rate is the length of each step** you take in that direction.

Take tiny steps and you are still near the start when the walk ends. Take huge steps and you jump over the
bottom to the other slope, and the next jump lands even higher. Take steps of a sensible size and you walk
down and stop near the bottom. Watch the four balls in the "See it" panel: the orange one is the rate that
gets lowest.

### Under the hood

Every training step updates each weight by one rule: **new weight = old weight - learning rate x gradient**.
The gradient says which way is downhill and how steep it is. The learning rate scales it.

- At **1e-5** the update is a nudge. Over a short run the model hardly moves.
- At **1e-4** and **1e-3** the updates are big enough to learn and small enough to stay stable.
- At **1e-2** the update overshoots the low point. The training loss zigzags and climbs, and the model gets
  worse than it started.

LoRA adapters start at zero and only add a small change, so they tolerate a higher rate than full
fine-tuning. The lesson uses a small model so you can see all four rates in a few minutes. Look at the
training loss curves first (the jagged one is the rate that is too large), then at the dev loss after
training: the lowest bar is the best rate.

### In this project

On the lesson's own small model, 100 steps of LoRA training moved the dev loss from 3.44 to 3.31 at 1e-5,
2.81 at 1e-4, 2.43 at 1e-3 and 4.44 at 1e-2. So the smallest rate barely learned, the largest ended worse
than the start, and 1e-3 was best.

For the big runs the learning rate dial runs from 1e-5 to 5e-4, with 2e-4 as the default. The default LoRA
fine-tune of Qwen3-0.6B lost 4.4 points on dev, and the project notes say 2e-4 may be too high for a model
that is already good at the task. Try one value on each side of the default on the 0.6B model before you
change anything else.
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
