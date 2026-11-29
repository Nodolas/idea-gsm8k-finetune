"""Step c15: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import lab, q

STEP = lab(
    15,
    "Answer format",
    why=(
        "Training on worked steps or on the bare number looks like a small choice and is not. "
        "This step comes after you know what the loss counts. After it you can say why showing the "
        "working helps a model, and why the two losses cannot be compared."
    ),
    body="""
### The big picture

Give two students the same word problem. One writes a few lines of working and then the answer. The other
must write only the number, in one go. The first has scratch paper; the second has to do it all in their
head. A language model is in the same spot: it writes one token at a time and has no scratch paper except
the text it has already written. **Worked steps are the model's scratch paper.**

Watch the first scene of "See it": the orange student writes the steps, so each line is an easy piece.

### Under the hood

Lesson 9 trains the same model twice. In one run the target is the full solution ending in `#### 18`, in the
other it is only `#### 18`. Both formats learn the `####` ending, so the **format rate** is the first fair
number to read. Then compare the **accuracy** after training.

- The two targets are different texts, one long and one very short.
- The loss is an average over the target's tokens, so the two dev losses are over different texts and sit on
  different scales. Do not compare them.
- A model this small is rarely right in either format, so expect low numbers and a small gap.

The big runs have the same dial: the answer format is step-by-step or terse, and the terse method trains
the number-only style.

### In this project

Your own numbers are in the last scene: accuracy and format rate per format, with one sample answer of each.
Expect step-by-step to win on the Qwen3 models, where the steps really help.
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
