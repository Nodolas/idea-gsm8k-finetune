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
        "SFT imitates examples and self-taught reasoning keeps the model's own good answers. GRPO is the "
        "third idea: let the model try, score its tries, and push it toward the better ones. After this "
        "step you can say what a group of answers teaches, and why a short run moves little."
    ),
    body="""
### The big picture

Picture a coach watching four attempts at the same problem. Some end in the right number and some do
not. The coach does not explain anything. They only cheer the attempts that did better than the team's
average, and the player leans a little toward those. Repeat that on many problems and the player
drifts toward what works. That is GRPO (group relative policy optimisation): **learn from how your own
answers compare with each other**.

Watch the "See it" animation: in scene 2 the orange arrows are the answers that get pushed up.

### Under the hood

- **Sample a group.** For one training problem the model writes 4 answers.
- **Reward each.** 1 for the right final number, plus 0.1 for ending with a `####` line.
- **Advantage = reward minus the group average.** Rewards 1, 0, 1, 0 average 0.5, so the right answers
  get +0.5 (more likely) and the wrong ones -0.5 (less likely). No second model has to judge them.
- **A group with no differences teaches nothing.** All 4 right or all 4 wrong gives advantage 0 for every
  answer, so there is no push at all. The stronger the model, the more groups look like this.
- **A KL leash.** A penalty grows with the distance from the model you started from, so the model cannot
  drift into text that scores but is no longer sensible.

This run takes 20 steps of one problem each, starting from the adapter of your latest finished c21
run (the base model when there is none; if c21's folder was deleted the step asks you to run c21
again). It then scores the first 100 dev problems. Look at the reward (does the average rise?), the KL
(how far the model has moved) and the answer length.

### In this project

The full GRPO run (601 problems, 4 answers each, learning rate 1e-5) reached 80.8 % on dev, +1.8
points: 26 problems newly right and 17 newly wrong (sign test p 0.22), so within noise. It moved little
because many groups were all right or all wrong, there were only 601 problems, and the KL stayed
tiny (about 0.005). Your 20-step run is far smaller: expect the accuracy to stay within noise.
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
