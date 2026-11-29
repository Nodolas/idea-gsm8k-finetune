"""Step c22: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import q, step

STEP = step(
    22,
    5,
    "Self-taught reasoning",
    "gpu",
    why=(
        "SFT copies someone else's solutions. Here the model teaches itself from its own right "
        "answers, with no reference text. After this step you can say what that can and cannot add."
    ),
    body="""
### The big picture

Picture a student who solves every practice problem four times. A checker crosses out the attempts whose
final number is wrong, and the student copies the right ones into a notebook and studies it. The notebook is
in the student's own words, so nothing in it feels foreign.

That is **self-taught reasoning**: the model writes several solutions, a check on the final number keeps the
right ones, and the model is fine-tuned on its own correct reasoning. The catch is a problem the student never
solves in four tries: it never reaches the notebook, so it is never learned. Watch the orange dots in the
animation.

### Under the hood

The step has two runs, one after the other.

- `cotgen` takes 100 training problems and samples 4 solutions for each at temperature 0.7 (some randomness,
  so the four differ). It keeps a solution only if it ends with a `####` line holding the right number and has
  at least one line of working before it; at most one per problem, the first correct one. Its row is not an
  accuracy: it is the **kept fraction**, how many of the 100 problems gave a right solution.
- `selfcot` fine-tunes the model on up to 100 of the kept solutions and scores the first 100 dev problems. If
  fewer than 50 were kept, the step says so and asks you to run it again instead of training on too little.

In the animation, the funnel turns 400 solutions into the kept set, and "Your numbers" puts your kept count
next to the accuracy and its interval.

### In this project

On the 1.7B model, 89.6 % of the training problems yielded a correct solution. The self-taught fine-tune then
reached 76.2 % on dev against 79.0 % for the base model: no gain. It sharpens what the model can already do
some of the time; it cannot extend it, which is where SFT on someone else's solutions can.
""",
    questions=[
        q(
            "What is the main idea of self-taught reasoning?",
            [
                "The model copies solutions written by a stronger model.",
                "The model writes its own solutions, a checker keeps the right ones, and it trains on them.",
                "The model trains on the test problems until it gets them right.",
            ],
            1,
            "The data comes from the model itself; only the final-number check filters it.",
        ),
        q(
            "Which problems cannot appear in the self-taught data?",
            [
                "Problems the model got right in some sample.",
                "Problems the model never solved in any of its 4 samples.",
                "Problems from the training split.",
            ],
            1,
            "It learns only from what it can already do some of the time, so it sharpens, not extends.",
        ),
        q(
            "What does the cotgen row's value mean?",
            [
                "The accuracy on 100 dev problems.",
                "The kept fraction: how many of the 100 training problems gave a right solution.",
                "The number of tokens written.",
            ],
            1,
            "It is a keep rate, so it is not compared with the accuracies in the table.",
        ),
    ],
    own_words_prompt=(
        "In your own words: how does the model teach itself here, and what is its limit compared with SFT?"
    ),
    model_answer=(
        "It samples several solutions for training problems, keeps the ones whose final number is right "
        "and trains on them, so the data is in its own style. The limit is that it can only learn from "
        "problems it already sometimes solves, while SFT can show it solutions it could not write itself."
    ),
)
