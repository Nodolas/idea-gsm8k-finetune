"""Step c13: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import lab, q

STEP = lab(
    13,
    "Batch size",
    why=(
        "Batch size decides how many examples one step listens to, so it sets both how steady each step is "
        "and how many steps you get. After lesson 7 you can say what a bigger batch wins and what it costs."
    ),
    body="""
### The big picture

Picture a hiker who wants to find the way downhill in fog. She can ask one passer-by which way is down:
a quick answer, but a wobbly one. Or she can ask 32 people and follow the average: a steady answer, but
asking takes longer, so she walks fewer times. A **batch** is that group of people. **Batch size** is how
many examples one training step averages before the model moves. Watch the orange arrow in "See it":
it is the averaged direction.

### Under the hood

Lesson 7 trains on 800 examples for one epoch at batch sizes 1, 8 and 32.

- Steps per epoch are examples divided by batch size: 800, 100 and 25.
- A bigger batch gives a smoother, more reliable direction, but each step takes longer
  (seconds per step goes up).
- A batch of 1 is noisy: the training loss jumps from step to step.
- At the same learning rate, fewer steps often leave the model less trained, so look at the steps, the
  seconds per step and the dev loss after training together.
- The animation draws the loss curves against examples seen (step times batch size), so the three
  variants line up on one axis.

### In this project

The batch size dial runs from 1 to 16 and is limited to 2 on the 1.7B model by the GPU's memory (batch
size 4 ran out of memory in this project). When you raise the batch size the number of steps falls, so the
learning rate may need to rise a little with it. In the lab, the lesson runs on the GPU when it is free.
""",
    questions=[
        q(
            "What does a bigger batch size do for the same data and one epoch?",
            [
                "More steps, because each is smaller.",
                "Fewer steps, so less time per epoch but also fewer updates.",
                "Nothing, because it only changes memory use.",
            ],
            1,
            "The number of steps is the number of examples divided by the batch size.",
        ),
        q(
            "Why is the batch size 2 for the 1.7B big runs?",
            [
                "Because 2 is the best value for accuracy.",
                "Because a larger batch ran out of the 8 GB GPU memory.",
                "Because the 1.7B model has 2 layers.",
            ],
            1,
            "Activations grow with the batch size, and they must fit next to the weights and the adapter.",
        ),
    ],
    own_words_prompt="In your own words: what do you win and lose by raising the batch size?",
    model_answer=(
        "A larger batch gives a smoother direction and usually less time per epoch, but fewer "
        "updates, so the "
        "model can end up less trained at the same learning rate. It also needs more memory, which on this "
        "GPU caps the batch size."
    ),
)
