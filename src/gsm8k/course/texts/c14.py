"""Step c14: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import lab, q

STEP = lab(
    14,
    "What the loss counts",
    why=(
        "The loss decides what the model is rewarded for, and the earlier lessons left it on the answer. "
        "After this step you can say what the loss counts and why the big runs grade only the answer words."
    ),
    body="""
### The big picture

A student works through a past exam paper with the answer key. If the teacher marks **only the answers the
student wrote**, every correction is about writing better answers. If the teacher also marks how well the
student copies out the printed question, part of every correction is spent on something the student never
has to do in the real exam.

The model is in the same spot. It reads the question and writes the answer; only the answer has to be right.
The loss is the teacher's mark scheme, and it decides which words count. Watch the "See it" panel: the orange
stamp lands only on the answer words in one variant and on every word in the other.

### Under the hood

Lesson 8 trains the same model twice and changes one thing, the loss mask.

- **Answer words only:** the question's tokens get the label -100, which means ignored. The loss is the
  average over the answer tokens alone.
- **Question and answer:** every token has a label, so the loss averages over the question tokens and the
  answer tokens together.

Two things to read from the curves. The training losses of the two variants average over different words,
so they cannot be compared with each other. The dev loss always counts the answer words only, for both
variants, so it is the fair number: lower is better. The accuracy and the format rate after training tell you
whether a small gap in dev loss matters for real answers.

Expect the whole-text variant to land about the same or slightly worse: some of each update goes to
predicting questions, which the model never has to write at test time.

### In this project

The big sft runs already count only the answer words, as the lab's default does. Keep it that way: it spends
every update on the thing that is scored.
""",
    questions=[
        q(
            "What does it mean that the question's tokens get the label -100 in the answer-only variant?",
            [
                "They are deleted from the prompt, so the model never sees the question.",
                "The model still reads them, but they are left out of the loss.",
                "They are counted twice in the loss.",
            ],
            1,
            "The question stays in the input; only the grading skips it.",
        ),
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
