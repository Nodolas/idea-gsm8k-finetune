"""Step c15: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import lab, q

STEP = lab(
    15,
    "Answer format",
    why=(
        "Whether to train on worked steps or on the bare number looks like a small choice and is "
        "not. Lesson 9 "
        "shows why the steps matter."
    ),
    body="""
Open lesson 9 in the Lab. It trains once on answers with their steps and once on the final number alone and
shows the accuracy and the format rate. The dev losses are measured over different texts, so they are not
compared.

What it shows: a language model writes one word at a time and cannot calculate in its head between words. When
the answer shows its steps, each step is an easy piece of calculation that the next words can build on. In
the number-only format the model must jump from the question to the final number in one guess. Both
formats learn the `####` ending, so the format rate is the fair first number; the accuracy follows.

What it shows for the big runs: the answer format dial has the same two values, and the terse method trains
the number-only style. Expect step-by-step to win on Qwen3, where the steps really help.
""",
    questions=[
        q(
            "Why is a model that writes its steps usually more accurate than one that writes the "
            "number only?",
            [
                "Each written step is a small calculation the following words can build on.",
                "Longer answers are always scored higher.",
                "The steps are checked by the scorer.",
            ],
            0,
            "A model cannot calculate silently between tokens. The written steps are its working memory.",
        ),
        q(
            "Why is the dev loss not a fair way to compare the two formats?",
            [
                "It is the same text in both formats.",
                "The losses are measured over different target texts, so they are not on the same scale.",
                "The dev loss is not computed for the terse format.",
            ],
            1,
            "Compare accuracy and format rate instead.",
        ),
    ],
    own_words_prompt=(
        "In your own words: why do the worked steps help a model that cannot calculate silently?"
    ),
    model_answer=(
        "A model produces one token at a time and has no scratch space except the text it has written. When "
        "it writes the steps, each step turns a hard jump into an easy one and gives the next tokens a "
        "result to build on."
    ),
)
