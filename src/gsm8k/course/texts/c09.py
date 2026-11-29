"""Step c09: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import lab, q

STEP = lab(
    9,
    "Epochs and overfitting",
    why=(
        "Training on the same examples again looks like free learning. Lesson 3 shows when it stops being "
        "that and turns into memorising."
    ),
    body="""
Open lesson 3 in the Lab. One variant trains on 64 problems for 12 epochs, the other on 768 different
problems for 1 epoch: the same number of examples seen, and about the same time.

What it shows: with the 64 repeated problems the training loss keeps falling, because the model starts to
remember those exact answers. The dev loss, measured on problems it has not seen, stops falling early and
then rises: that is overfitting. The 768 different problems keep giving the model something new, so its
dev loss keeps falling and ends lower. Compare the best dev loss and the step where it happened.

What it shows for the big runs: epochs run from 1 to 3. A second epoch over the same training examples is
repeating. If a second epoch does not raise the dev accuracy, spend the time on more training examples
instead.
""",
    questions=[
        q(
            "How can you tell from the charts that a run has started to overfit?",
            [
                "The training loss rises while the dev loss falls.",
                "The training loss keeps falling while the dev loss stops falling and rises.",
                "Both losses are exactly equal.",
            ],
            1,
            "The model is fitting the training examples more and more but is getting worse on new ones.",
        ),
        q(
            "For the same time budget, which is usually better for the dev loss?",
            [
                "Many different problems once.",
                "Few problems repeated many times.",
                "They are always equal.",
            ],
            0,
            "New problems teach more than repeated ones, which the model can start to remember.",
        ),
    ],
    own_words_prompt="In your own words: what is overfitting, and what in lesson 3 told you about it?",
    model_answer=(
        "Overfitting is when a model learns its training examples by heart and gets worse on new problems. "
        "In lesson 3 the training loss of the repeated 64 problems kept falling while the dev loss stopped "
        "falling and rose again."
    ),
)
