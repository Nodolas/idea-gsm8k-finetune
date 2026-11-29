"""Step c01: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import q, step

STEP = step(
    1,
    1,
    "How a base model is scored",
    "gpu",
    why=(
        "Every number in this course is an accuracy, so you first need to see how one is made and how "
        "far you can trust it. After this step you can say what a score of 53 out of 100 does and does "
        "not tell you, and every later run has a reference point to be compared with."
    ),
    body="""
### The big picture

Think of an exam. The model gets 100 problems one at a time, writes an answer to each, and a marker
puts a tick or a cross next to it. The **accuracy is the share of ticks**. That is all a score is: in
the animation, watch the 10 by 10 grid fill with ticks and crosses.

But 100 problems is a small exam. Another 100 problems could easily give a few points more or less, so a
score always comes with a range of doubt, drawn in orange in the last scene.

### Under the hood

A base model has only been trained to continue text, so it has never been taught to answer questions.
The evaluation teaches it the format inside the prompt:

- **The 4-shot prompt.** Four solved GSM8K problems (always the same four), then the new problem. The
  solved examples end with a line `#### <number>`, so the model continues with working and a last
  `####` line.
- **Greedy decoding.** At every step the model picks the single most likely next token (the tallest
  bar in the animation), so the same prompt always gives the same answer.
- **The scorer.** It takes the number after `####` and compares it with the right one exactly. A
  match is a tick, anything else a cross.
- **The interval.** With p the share right and n problems, the 95 % interval is about plus or minus
  1.96 times the square root of p times (1 minus p) divided by n. For n = 100 and p near 60 % that
  is close to plus or minus 10 points. **A difference between two runs smaller than this interval is
  not a finding.**

### In this project

This course scores only the first 100 dev problems so that a run takes minutes. The project's own
reference run on 496 dev problems gave 59.7 % for Qwen3-0.6B-Base with an interval of about plus or
minus 4 points, so more problems means a narrower range. Run the step and look at three numbers: the
accuracy, its interval and the minutes.
""",
    questions=[
        q(
            "Why does the evaluation put four solved problems in front of the question?",
            [
                "They are the training data that the model learns from during the run.",
                "A base model only continues text, so the examples show it the answer format to continue.",
                "They let the model look up the right answer to the new problem.",
                "They make the run slower on purpose so the timing is measurable.",
            ],
            1,
            "Nothing is trained or looked up. The four examples are part of the input, and the model "
            "continues the pattern: working lines, then a last line that starts with ####.",
        ),
        q(
            "A run scores 60 right out of 100 problems. What can you say?",
            [
                "The true accuracy is exactly 60 %.",
                "The true accuracy is between 59 % and 61 %.",
                "The true accuracy is plausibly anywhere from about 50 % to 70 %.",
            ],
            2,
            "With 100 problems the 95 % interval is about plus or minus 10 points. Another 100 "
            "problems could "
            "easily give 55 or 65.",
        ),
        q(
            "What does greedy decoding mean for a run?",
            [
                "The model always takes the most likely next token, so the same prompt gives the "
                "same answer.",
                "The model samples at random, so every run gives a different score.",
                "The model tries four answers and keeps the best one.",
            ],
            0,
            "Greedy decoding has no randomness, which is why an evaluation can be repeated and compared.",
        ),
    ],
    own_words_prompt=(
        "In your own words: how does the project turn a base model and 100 problems into one accuracy, and "
        "how sure can you be of it?"
    ),
    model_answer=(
        "The model gets a prompt with four solved examples and the new problem, writes its answer greedily, "
        "and the final number is compared with the right one. The accuracy is the share of problems "
        "matched. With only 100 problems it is only good to about plus or minus 10 points, so small "
        "differences between runs mean nothing."
    ),
)
