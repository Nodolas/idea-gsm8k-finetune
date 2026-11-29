"""Step c10: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import lab, q

STEP = lab(
    10,
    "How much data",
    why=(
        "Data is the other thing you pay for, next to model size and steps. After this lesson you can say "
        "what each extra batch of examples buys and what it costs."
    ),
    body="""
### The big picture

Think of studying for an exam. The first few practice problems teach you the format and the tricks. The
hundredth problem of the same kind teaches you very little new. A model learns the same way: **more
examples help, but each extra one helps a little less, and each one costs the same training time.**

In the "See it" panel, watch the buckets of 200, 800 and 1,600 problems pour into the model. The gauge of
what it learned jumps with the first bucket and barely moves with the last one (the orange one).

### Under the hood

Lesson 4 in the Lab trains the same small model on 200, 800 and 1,600 problems and measures the dev loss
after each run (the loss on problems it never trained on).

- **Steps grow with data.** One epoch is one pass over the data, so 1,600 problems mean eight times the
  steps of 200 problems, and about eight times the minutes.
- **The gain flattens.** The first hundreds of examples teach the format and the style of the answers,
  which is most of what a small model can pick up. After that the dev loss still falls, but more slowly:
  this is called **diminishing returns**.
- **What to look at.** In the animation, the labels on the curve say how much dev loss one extra 100
  examples gained. The last label, in orange, is the smallest. Then compare minutes with dev loss in "Your
  numbers".

### In this project

The training examples dial runs from 50 to 6,973. Because the gain flattens, a run on a quarter of the
data is a cheap way to compare other dials, and the full set is worth its time only for the final run. The
course runs use 100 to 400 examples for the same reason: they take minutes.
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
