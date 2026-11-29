"""Step c12: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import lab, q

STEP = lab(
    12,
    "LoRA or every weight",
    why=(
        "So far every lesson trained a small LoRA adapter. This step asks what happens if you train "
        "every weight instead, and what that costs. After it you can say what LoRA saves and what it "
        "gives up, which is the reason the big runs use it."
    ),
    body="""
### The big picture

Think of a huge textbook you want to adapt for a new class. You can **rewrite every page** (full
fine-tuning), or you can **stick a few notes into the margins** and leave the book alone (LoRA). Rewriting
every page can change more, but it is far more work, and you need a copy of every page to keep track of
what you changed.

Lesson 6 trains the same small model both ways on the same data. Watch the animation: the grid of cells is
the model's weights. With every weight, all cells light up. With LoRA only a thin orange strip does, well
under 1 % of them.

### Under the hood

Training a weight costs more than storing it. The optimizer (Adam) needs, for each trained weight:

- the weight itself, 4 bytes;
- its gradient, 4 bytes;
- two running averages of the gradient, 4 bytes each.

That is about **16 bytes per weight** when every weight is trained. With LoRA the original weights stay
frozen (4 bytes each, no gradient, no optimizer state), and only the adapter's weights pay the full 16.

The lab shows four numbers side by side: the trainable weights, the seconds per step, the peak memory and
the dev loss after training (lower is better). The full run uses a ten times lower learning rate, because
changing every weight at the LoRA rate would be too violent. Read the dev loss next to the other three:
the gain is what you got, the rest is what it cost.

### In this project

The lab model has about 31 million weights, so both runs fit easily. The big runs do not: a 1.7B model
trained in full would need about 27 GB (1.7 billion weights at 16 bytes), far more than an 8 GB card. That
is why the real runs use LoRA: a little fitting power given up for a large saving in memory and time.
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
            "Where does the extra memory of full fine-tuning come from?",
            [
                "The weights are stored twice as large.",
                "A gradient and two optimizer numbers are kept for every weight, about 16 bytes each in all.",
                "The training data is copied into the model.",
            ],
            1,
            "With LoRA only the adapter weights need a gradient and optimizer state; the frozen weights "
            "need storage alone.",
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
