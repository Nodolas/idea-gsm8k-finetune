"""Step c23: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import q, step

STEP = step(
    23,
    5,
    "Reinforcement learning with GRPO",
    "gpu",
    why=(
        "SFT imitates and self-taught reasoning filters. GRPO is the third idea: let the model try, "
        "score its "
        "tries, and push it toward the better ones. It is the last stage of the pipeline."
    ),
    body="""
GRPO (group relative policy optimisation) works on one training problem at a time. The model samples 4
answers to it. Each answer gets a reward: 1 for the right final number, plus 0.1 for a `####` line. The
model is then moved toward the answers that scored above the average of their group and away from those
below it, so no separate model has to judge them. A KL term keeps the model close to the base model it
started from, so it cannot drift into text that scores but is no longer sensible.

The run takes 20 steps, one problem each, starting from the adapter of your latest finished c21 run (the
base model when there is none; if c21's folder was deleted the step asks you to run c21 again). It
then scores the
first 100 dev problems.

What to look at in its metrics lines: the reward (does the average rise?), the KL (how far from the start
the model has moved) and the answer length. With only 20 problems seen, do not expect the accuracy to change
beyond noise. The step shows how the method works, and how little a short run can show; a real GRPO run needs
hundreds of steps.
""",
    questions=[
        q(
            'What does "group relative" mean in GRPO?',
            [
                "Each answer is compared with the average reward of the other answers to the same problem.",
                "The model is trained on groups of problems from different splits.",
                "Rewards come from a second model that judges the answers.",
            ],
            0,
            "Answers above their group's average are made more likely, answers below less likely.",
        ),
        q(
            "What does the KL term do?",
            [
                "It raises the reward.",
                "It penalises the model for moving far from its starting model.",
                "It selects the training problems.",
            ],
            1,
            "Without it the model could drift into answers that exploit the reward and are no "
            "longer sensible.",
        ),
        q(
            "Why is a 20-step GRPO run unlikely to change the dev accuracy beyond noise?",
            [
                "GRPO cannot improve accuracy.",
                "It sees only 20 training problems, and 100 dev problems cannot show a small change.",
                "The reward is always zero.",
            ],
            1,
            "Both the training signal and the test are tiny. The run shows the method, not a result.",
        ),
    ],
    own_words_prompt="In your own words: how does GRPO learn from the answers the model writes?",
    model_answer=(
        "The model writes several answers to a problem and each is scored by whether its final number is "
        "right. It is then pushed toward the answers that beat the group's average and away from the ones "
        "below it, while a KL penalty keeps it near where it started."
    ),
)
