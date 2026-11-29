"""Step c13: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import lab, q

STEP = lab(
    13,
    "Batch size",
    why=(
        "Batch size trades the smoothness of a step against the number of steps, and on the GPU it is also a "
        "memory limit. Lesson 7 shows both sides."
    ),
    body="""
Open lesson 7 in the Lab. It trains on 800 examples for one epoch at batch sizes 1, 8 and 32, which is
800, 100 and 25 steps, and shows the steps, the seconds per step, the minutes and the dev loss.

What it shows: a larger batch gives a smoother, more reliable direction for each step, but each step takes
longer and the model gets fewer updates from the same data. A batch of 1 is noisy, so its training loss
jumps. On a CPU a larger batch uses the processor better, so the total time usually falls. With fewer
steps at the same learning rate the model is often less trained.

What it shows for the big runs: the batch size dial runs from 1 to 16 and is limited to 2 on the 1.7B model by
the GPU's memory (batch size 4 ran out of memory in this project). When you raise the batch size the
number of steps falls, so the learning rate may need to rise a little with it.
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
