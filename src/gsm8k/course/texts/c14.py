"""Step c14: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import lab, q

STEP = lab(
    14,
    "What the loss counts",
    why=(
        "The loss decides what the model is rewarded for. Lesson 8 compares grading only the answer with "
        "grading the question as well."
    ),
    body="""
Open lesson 8 in the Lab. One variant counts only the answer words in the loss; the other counts the
question and the answer. The dev loss always counts the answer words only, so the two can be compared by it.

What it shows: with answer-only loss, every update is about writing better answers. With the whole text the
model is also rewarded for predicting the question, which it will never have to write at test time, so
part of each update goes to waste. The training loss of the second variant is a mix of two kinds of words,
so it cannot be compared with the first one's.

What it shows for the big runs: the big sft runs already count only the answer words, as the lab's default
does. Keep it that way.
""",
    questions=[
        q(
            "Why can't you compare the training loss of the two variants, but you can compare their "
            "dev loss?",
            [
                "The training loss is only measured on the question.",
                "The training losses average over different words; the dev loss counts the same answer words "
                "for both.",
                "The dev loss is always smaller.",
            ],
            1,
            "Compare things that are measured the same way.",
        ),
        q(
            "Counting the question words in the loss makes the answer-only dev loss...",
            [
                "Lower, because the model learns more from more words.",
                "About the same or a little worse, because some effort goes into learning to repeat "
                "questions.",
                "Much worse, because the model forgets how to answer.",
            ],
            1,
            "At test time the model never writes the question, so learning it is wasted effort.",
        ),
    ],
    own_words_prompt="In your own words: why do the big runs count only the answer words in the loss?",
    model_answer=(
        "The model has to write only the answer at test time, so every update should improve that. Counting "
        "the question words would spend some of the learning on text that the model never has to produce."
    ),
)
