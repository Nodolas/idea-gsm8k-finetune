"""Step c21: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import q, step

STEP = step(
    21,
    5,
    "Supervised fine-tune",
    "gpu",
    why=(
        "You know the dials, the memory and the noise. Now you run the first real training step of the "
        "pipeline, which later steps start from or compare with. Afterwards you can say what a fine-tune "
        "teaches and judge whether its score is a finding or noise."
    ),
    body="""
### The big picture

Think of a student copying worked solutions from a teacher, and being corrected at every single word.
That is **supervised fine-tuning (SFT)**: the model sees a problem with its reference solution from
the GSM8K training split and learns to make the solution's words more likely. It imitates the text; it
is never told whether an answer is right.

Whether it helps depends on one question: does the data teach more than the 4-shot prompt already
gives? Watch the orange parts in the "See it" panel: the true next word in scene 2 and the small
adapter in scene 3.

### Under the hood

- **Teacher forcing:** the true previous words go in, the model gives a chance to every possible next
  word, and the loss is its surprise at the true one. Only the answer words count (lesson 8), not the
  question.
- **LoRA:** the 0.6B model stays frozen; only a small adapter is nudged, batch by batch, so the loss
  falls.
- **This run:** Qwen3-0.6B-Base, 400 training problems, one epoch, the default dials (learning rate
  2e-4, rank 16). Then it scores the first 100 dev problems and keeps its adapter, which step c23
  starts from.
- **What to look at:** the accuracy and its interval against your c01 base run, and the loss curve on
  the Training page. With 100 problems the interval is about 10 points wide each way.

### In this project

The first full LoRA fine-tune (all 6,973 training problems, default dials) moved Qwen3-0.6B from
59.7 % to 55.2 % on dev. Likely reasons: the 4-shot prompt already gives the format, the reference
solutions are terse, and the default learning rate may be high. A fine-tune that does not help is a
result too.
""",
    questions=[
        q(
            "What does supervised fine-tuning optimise?",
            [
                "The probability of the reference solutions' next words, not directly whether "
                "answers are right.",
                "The accuracy of the final number.",
                "The model's size.",
            ],
            0,
            "It imitates the reference text. If imitating it does not make the model more correct, the "
            "accuracy does not rise.",
        ),
        q(
            "Your SFT run scores 4 points above c01 on the 100 dev problems. What can you say?",
            [
                "SFT improves the model by 4 points.",
                "It is within the noise of 100 problems; repeating with other seeds or on more "
                "problems would "
                "tell.",
                "The base model was broken.",
            ],
            1,
            "Plus or minus 10 points of interval means 4 points is not a result on its own.",
        ),
        q(
            "Why does step c23 continue from this run's adapter when there is one?",
            [
                "GRPO builds on a model that is already fine-tuned on this kind of answer: "
                "reinforcement learning refines what the model already does rather than teaching "
                "it from scratch.",
                "GRPO cannot run on the base model.",
                "The adapter holds the dev problems that GRPO is scored on.",
            ],
            0,
            "GRPO samples answers and rewards the better ones, so it works best on a model whose answers "
            "are already close to what is wanted. It can also start from the base model with the 4-shot "
            "prompt, which is what c23 does when you have no c21 run; continuing from the adapter is the "
            "course's pipeline order.",
        ),
    ],
    own_words_prompt="In your own words: what does SFT teach the model, and what can it not teach?",
    model_answer=(
        "SFT teaches the model to write like the reference solutions: their style and ending. It does not "
        "check correctness, so it cannot teach the model to reason better than the examples let it, and a "
        "small run may not move the accuracy at all."
    ),
)
