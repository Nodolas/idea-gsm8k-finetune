"""Step c09: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import lab, q

STEP = lab(
    9,
    "Epochs and overfitting",
    why=(
        "Training on the same examples again looks like free learning. This step shows where it stops "
        "being learning and turns into memorising. After it you can say when more epochs help and how "
        "to spot the turn on a chart."
    ),
    body="""
### The big picture

Think of a student who re-reads the same flashcards. The first passes teach the method. Later passes
only teach the card answers by heart: the student scores perfectly on those cards and no better on a
new problem. A model does the same. **Overfitting** is learning the training examples instead of the
skill. Watch the animation: the orange ring marks the best moment to stop.

### Under the hood

An **epoch** is one pass over all training examples. Two losses tell the story:

- The **training loss** is measured on problems the model trains on. It keeps falling with every epoch.
- The **dev loss** is measured on held-out problems. It falls, reaches a minimum (the **best step**)
  and then rises. The gap between the two curves is the overfitting.

Lesson 3 trains one variant on 64 problems for 12 epochs and another on 768 different problems for 1
epoch: the same number of examples seen and about the same time. Compare each variant's best dev loss and
its step with the dev loss at the end. A gap above 0.05 counts as overfitting.

### In this project

The epochs dial of the big runs runs from 1 to 3. A second epoch over the same examples is repeating: if
it does not raise the dev accuracy, spend the time on more different training examples instead. Tuning
and early stopping always use the held-out dev split, never the test split.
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
