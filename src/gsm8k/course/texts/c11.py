"""Step c11: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import lab, q

STEP = lab(
    11,
    "LoRA rank",
    why=(
        "LoRA is the method the course trains with, and its rank sets how many weights it trains. This step "
        "comes now so you can say how big an adapter has to be, and why a small one is often enough."
    ),
    body="""
### The big picture

Think of the model as a huge printed book you may not write in. LoRA leaves the book alone and clips a thin
sheet of notes onto each page. **The rank is how thick that sheet is.**

In the "See it" animation the big grey matrix is frozen and locked. The two thin orange strips are the only
things that learn, and their product is added to the grey matrix. Watch the orange strips get thicker as the
rank goes up: more rank means more trainable weights, and the frozen part never changes.

### Under the hood

For one linear layer with a weight matrix W of size d by k, LoRA learns B (d by r) and A (r by k). The layer
then
computes with W plus B times A. The rank r is the width of the strips, so the trainable weights per layer are
d times r plus r times k.

- Rank 64 trains about sixty times as many weights as rank 1.
- Alpha scales the update. The lesson sets alpha to twice the rank, so the update stays comparable.
- Learning the style of an answer is a simple change, so a small rank already captures most of it.

Open lesson 5 in the Lab (it runs on the GPU when it is free) and compare the trainable weights with the dev
loss after training. Differences under about 0.02 are noise.

### In this project

The rank dial (4 to 64) and the alpha dial scale together. The default is rank 16 with alpha 32; the 1.7B
adapter has about 17 million trainable weights against 1.7 billion in the model. If rank 16 and rank 64
score the
same on dev, keep the smaller one: it trains faster and its adapter is smaller to keep.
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
