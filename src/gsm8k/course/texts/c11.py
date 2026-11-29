"""Step c11: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import lab, q

STEP = lab(
    11,
    "LoRA rank",
    why=(
        "LoRA is the method the course trains with, and its rank sets how many weights it trains. Lesson 5 "
        "shows that a small adapter can be enough."
    ),
    body="""
Open lesson 5 in the Lab. It trains LoRA adapters of rank 1, 8 and 64 with alpha at twice the rank and shows
the trainable weights and the dev loss of each.

What it shows: LoRA does not change the original weights. For each linear layer it learns two thin matrices
whose product is added to the layer, and the rank is how thin they are. Rank 64 has about sixty times as
many trainable weights as rank 1. Learning the style of an answer is a simple change, though, so the three
dev losses land close together. A bigger rank costs more memory and time per step and does not help much.

What it shows for the big runs: the rank dial (4 to 64) and the alpha dial scale together. In this project
the default is rank 16 with alpha 32, and the 1.7B adapter has about 17 million trainable weights against
1.7 billion in the model. If rank 16 and rank 64 score the same on dev, keep the smaller one.
""",
    questions=[
        q(
            "What does the rank of a LoRA adapter set?",
            [
                "How many layers of the model are used.",
                "How thin the two matrices are, and so how many weights the adapter trains.",
                "The learning rate of the adapter.",
            ],
            1,
            "A higher rank means wider matrices, so more trainable weights and a more flexible change.",
        ),
        q(
            "Why is alpha usually raised together with the rank?",
            [
                "Alpha sets how strongly the adapter's change is added, and it is kept in proportion to the "
                "rank so the update size stays comparable.",
                "Alpha is the number of epochs.",
                "Alpha decides which layers are frozen.",
            ],
            0,
            "The lesson sets alpha to twice the rank for every variant, so the comparison is fair.",
        ),
    ],
    own_words_prompt="In your own words: why can a small LoRA rank be enough for this task?",
    model_answer=(
        "The change needed to learn the style of an answer is simple, so a few trainable weights per layer "
        "can capture most of it. A larger rank adds weights and time without lowering the dev loss much."
    ),
)
