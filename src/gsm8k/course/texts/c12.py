"""Step c12: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import lab, q

STEP = lab(
    12,
    "LoRA or every weight",
    why=(
        "Why train a tiny adapter at all, when every weight could be trained? Lesson 6 shows the "
        "price and the "
        "gain, and step c19 turns the price into gigabytes."
    ),
    body="""
Open lesson 6 in the Lab. It trains the same model twice: with LoRA, and with every weight, at a ten times
lower learning rate for the full run. It shows the trainable weights, the seconds per step, the peak memory
and the dev loss.

What it shows: training every weight makes the optimizer keep extra numbers for all 31 million weights, so
each step takes longer and uses more memory. With that freedom the full fine-tune can fit the data better,
so its dev loss often ends lower on a model this small.

What it shows for the big runs: the big runs use LoRA because a 1.7B model does not fit when all its weights
are trained: at 16 bytes a weight, 1.7 billion weights would need about 27 GB. The lab shows what you give
up, a little fitting power, for a large saving in memory and time.
""",
    questions=[
        q(
            "Compared with LoRA, training every weight is...",
            [
                "Faster and lighter, because there are no extra layers.",
                "Slower and heavier, and it can reach a lower dev loss on a small model.",
                "Identical on every number.",
            ],
            1,
            "Every weight needs a gradient and optimizer state, but all of them can adapt.",
        ),
        q(
            "Why does the full run need a lower learning rate than the LoRA run?",
            [
                "Because changing every weight at the LoRA rate would be too violent for the model.",
                "Because LoRA runs have no learning rate.",
                "Because the full run has fewer steps.",
            ],
            0,
            "An adapter starts at zero and adds a small change. Every weight of the real model is already "
            "good, and big steps would damage it.",
        ),
    ],
    own_words_prompt="In your own words: what do you give up, and what do you save, by using LoRA?",
    model_answer=(
        "You give up some fitting power, because only a small adapter is trained. You save a large part of "
        "the memory and time, because gradients and optimizer states are needed only for the adapter's "
        "weights, which makes a 1.7B model trainable on an 8 GB card."
    ),
)
