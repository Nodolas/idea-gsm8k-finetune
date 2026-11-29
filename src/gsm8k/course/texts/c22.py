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
        "SFT copies someone else's solutions. Self-taught reasoning asks whether the model can "
        "learn from its "
        "own correct solutions instead, which are in its own words and need no reference text."
    ),
    body="""
The step has two runs, one after the other. First `cotgen` takes 100 training problems and samples 4
solutions for each at temperature 0.7 (some randomness, so the four differ). It keeps a solution only if it
ends with a `####` line holding the right number and has at least one line of working before it; at most one
per problem, the first correct one. The row for this run is not an accuracy: it is the kept fraction.

Then `selfcot` fine-tunes the model on those kept solutions, up to 100 of them, and scores the first 100 dev
problems. If fewer than 50 solutions were kept, the step says so and asks you to run it again instead
of training on too little.

Why this can work: the model learns from solutions that are right and are already in its own style, so there
is no mismatch with a reference style. What it cannot do is learn what it never got right: problems it
solved in none of 4 samples are missing from the data. In the project's runs on the 1.7B model, 89.6 % of
the training problems yielded a correct solution, and the self-taught fine-tune reached 76.2 % on dev
against 79.0 % for the base: no gain either.
""",
    questions=[
        q(
            "Why does self-taught reasoning keep only the correct solutions?",
            [
                "Wrong solutions are too long.",
                "Training on a wrong solution would teach the model to repeat the mistake; a check "
                "on the final "
                "number is a cheap teacher.",
                "The scorer only reads correct solutions.",
            ],
            1,
            "The right final number is the only signal available, so it filters the data.",
        ),
        q(
            "What does the cotgen row's value mean?",
            [
                "The accuracy on 100 dev problems.",
                "The kept fraction: how many of the 100 training problems gave at least one correct "
                "solution.",
                "The number of tokens written.",
            ],
            1,
            "It is a keep rate, so it is not compared with the accuracies in the table.",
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
    ],
    own_words_prompt=(
        "In your own words: how does the model teach itself here, and what is its limit compared with SFT?"
    ),
    model_answer=(
        "It samples several solutions for training problems, keeps the ones whose final number is right and "
        "trains on them, so the data is in its own style. The limit is that it can only learn from "
        "problems it "
        "already sometimes solves, while SFT can show it solutions it could not write itself."
    ),
)
