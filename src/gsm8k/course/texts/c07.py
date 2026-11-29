"""Step c07: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import lab, q

STEP = lab(
    7,
    "What a fine-tune does",
    why=(
        "The next twelve steps run on the CPU, on a model of 31 million weights, in minutes each. The first "
        "one shows what training changes at all, before any dial is turned."
    ),
    body="""
Open lesson 1 in the Lab and run it. A small LoRA fine-tune of Pythia-31M on a few hundred worked answers
runs, and the page shows the dev loss before and after, and the format rate: the share of answers that end
with a `#### <number>` line.

What the lesson shows: the dev loss falls and the format rate climbs first, because the ending is the same in
every example and is the easiest thing to copy. The accuracy stays low. A fine-tune of a few hundred examples
teaches the shape of an answer, not the maths.

What it shows for the big runs: the first thing a fine-tune of Qwen3 learns is the format too. In this
project, though, the 4-shot prompt already gives a base model the format, and the first full LoRA fine-tune
at the default dials moved Qwen3-0.6B from 59.7 % to 55.2 % on dev. So a fine-tune must teach something the
prompt does not, or it can only lose.
""",
    questions=[
        q(
            "In lesson 1, why can the format rate reach almost 100 % while the accuracy stays low?",
            [
                "The format is the same in every example and easy to copy, while calculating is not learned "
                "from a few hundred examples.",
                "The format rate and the accuracy are the same measurement.",
                "The model sees the right answers at test time.",
            ],
            0,
            "Copying a fixed ending is cheap. Learning to calculate needs a bigger model or much "
            "more training.",
        ),
        q(
            "What does the dev loss measure?",
            [
                "How surprised the model is by the answer words of problems it never trained on.",
                "How many problems it answers right.",
                "How fast the training runs.",
            ],
            0,
            "It is a smooth number that falls as the model learns the style of the answers, even before the "
            "accuracy moves.",
        ),
    ],
    own_words_prompt=(
        "In your own words: what did the fine-tune change in lesson 1, and what did it not change?"
    ),
    model_answer=(
        "It lowered the dev loss and made the answers end with the #### number line, so the model learned "
        "the shape of an answer. It did not make the model calculate better, because a small model and a few "
        "hundred examples do not teach that."
    ),
)
