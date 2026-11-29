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
        "You know the dials, the memory and the noise. Now run the first real step of the pipeline: a "
        "supervised fine-tune, which later steps start from or compare with."
    ),
    body="""
Supervised fine-tuning (SFT) shows the model problems paired with their reference solutions from the
GSM8K training split and trains it to make each next word of the solution more likely. Only the answer words
count in the loss (lesson 8). It does not check whether an answer is right: it makes the model imitate
the reference text.

This run uses LoRA on Qwen3-0.6B-Base with 400 training problems, one epoch, the default dials (learning
rate 2e-4, rank 16), and then scores the first 100 dev problems. It also keeps its adapter, which step c23
starts from.

What to look at: the accuracy and its interval against your c01 base run, and the loss curve on the
Training page. Do not expect a big gain: in the project's own reference run, a fine-tune of Qwen3-0.6B on all
6,973 training problems scored 55.2 % on dev against 59.7 % for the base model, and the likely
reasons are the ones from the lab: the 4-shot prompt already gives the format, the reference solutions
are terse, and the default learning rate may be high. A fine-tune that does not help is a result too.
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
