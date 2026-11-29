"""Step c16: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import lab, q

STEP = lab(
    16,
    "Warm-up and schedule",
    why=(
        "A run does not need one fixed learning rate: it can start gently and finish gently. This step "
        "comes after the learning rate itself because it adds the second question: how it changes over "
        "time. After it you can say why a warm-up and a decay help."
    ),
    body="""
### The big picture

Think of a car driving to a parking spot. A good driver **eases off from a stop, cruises, then brakes
gently** and lands in the spot. A driver who floors it the whole way shoots past it and keeps bouncing
around it.

Training is the same. The learning rate is how hard each step pushes the model. In the "See it"
animation the orange car is the warm-up and decay schedule, and the grey one is a rate that never changes.

### Under the hood

At the very first step the optimizer knows nothing about which direction is good, so a big step can
damage the model early. A **warm-up** raises the rate from 0 over the first steps (the orange ramp in the
animation) so the optimizer can find its feet. **Decay** then shrinks the rate towards 0, so the last
steps are small and the model settles instead of bouncing around the best place.

Lesson 10 trains three variants:

- warm-up, then decay (the usual schedule);
- a flat rate with no warm-up;
- a three times higher rate with no warm-up (the hot start).

Look at the training loss in the first steps (does it jump?) and at the dev loss after training.

### In this project

The warm-up ratio dial runs from 0 to 0.2 with 0.03 as the default, and the big runs always decay the
rate. If a run's loss spikes early, raise the warm-up ratio before lowering the learning rate.
""",
    questions=[
        q(
            "What does starting at a high learning rate with no warm-up do?",
            [
                "The training loss spikes at the start and the run may end worse.",
                "It learns faster and ends better.",
                "Nothing.",
            ],
            0,
            "Early steps are the least informed, so large steps are the most dangerous.",
        ),
        q(
            "What does a decaying learning rate do in the last steps that a flat one does not?",
            [
                "It makes the steps small so the model settles instead of bouncing around.",
                "It adds new training examples.",
                "It raises the batch size.",
            ],
            0,
            "Small steps at the end average out the noise of the earlier steps.",
        ),
    ],
    own_words_prompt="In your own words: why warm up at the start and decay at the end?",
    model_answer=(
        "At the start the optimizer has no information, so small steps protect the model from a bad first "
        "move. At the end small steps let the model settle in a good place, while a flat rate keeps it "
        "bouncing around it."
    ),
)
