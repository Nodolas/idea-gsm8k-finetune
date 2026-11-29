"""Step c07: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import lab, q

STEP = lab(
    7,
    "What a fine-tune does",
    why=(
        "Before we turn any dial we need to see what training changes at all. The next twelve steps run on a "
        "model of 31 million weights, on the GPU when it is free and on the CPU otherwise, in seconds to "
        "minutes each. After this step you can say what a small fine-tune teaches first."
    ),
    body="""
### The big picture

Think of a student who knows a lot of loose facts but rambles. You hand over a stack of worked answers, all
laid out the same way, and the student starts to write in that layout. The layout comes quickly; the
cleverness does not. That is what a small fine-tune does: **it changes the shape of the answers long before it
changes whether they are right**.

Open lesson 1 in the Lab (or run it from here) and watch the orange parts of the animation: the neat
`#### <number>` line at the end of each answer, and the dev loss that falls.

### Under the hood

Training repeats one small loop: a batch of worked examples goes in, the **loss** measures how surprised the
model is by the answer words, and the weights get a small nudge so those words become a little more likely.
Lesson 1 does this with a LoRA fine-tune of Pythia-31M on a few hundred worked answers. The lesson reports
three numbers before and after:

- **Dev loss**: the surprise on problems the model never trained on. It falls as the model learns the style.
- **Format rate**: the share of answers that end with a `#### <number>` line. It climbs first, because the
  ending is the same in every example and is the easiest thing to copy.
- **Accuracy**: the share of right answers. It stays low: a few hundred examples teach the shape of an answer,
  not the maths.

### In this project

The same happens in the big runs: the first thing a fine-tune of Qwen3 learns is the format. In this project
the 4-shot prompt already gives a base model the format, and the first full LoRA fine-tune at the default
dials moved Qwen3-0.6B from 59.7 % to 55.2 % on dev. So a fine-tune must teach something the prompt
does not, or it
can only lose.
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
