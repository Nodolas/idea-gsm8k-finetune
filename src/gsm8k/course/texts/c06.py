"""Step c06: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import q, step

STEP = step(
    6,
    2,
    "Why Qwen3-1.7B, and why not the others",
    "read",
    why=(
        "The project fine-tunes Qwen3-1.7B-Base, and you can now judge that choice. Choosing a model is the "
        "decision that limits everything afterwards, so the reasons are worth knowing."
    ),
    body="""
### The big picture

Choosing a model is like choosing a car for a trip: you first drop every car that cannot do the trip
at all, then pick the best of the rest. The orange card in the "See it" funnel is the one left at the
end. **Filter by hard limits first, then pick the best on the measure.**

The project fine-tunes Qwen3-1.7B-Base, and the funnel shows why. Each sieve is a hard limit, and a
model that fails it is out, whatever else is good about it.

### Under the hood

**Why Qwen3-1.7B-Base was chosen.** Qwen3-1.7B-Base fits LoRA training in 8 GB: its weights take 3.4 GB
in bf16 and the adapter training peaks at 5.0 GB at batch size 2. Qwen3-1.7B-Base is released under the
Apache-2.0 licence, and it downloads without an account.
Qwen3-1.7B-Base also leaves room to improve: it scores 79.0 %
on the dev split, far from what a tuned model could reach, so a gain from fine-tuning can show.

**Why not the alternatives.**

- Larger dense models, such as 7B or 8B ones, do not fit in 8 GB, even with LoRA: 7 billion weights alone
  are 14 GB in bf16.
- Mixture-of-experts models hold many expert blocks and use only a few at a time, but all the experts must
  be kept in memory, so a small active size does not mean a small memory.
- Encoder-decoder models, such as T5, are built to turn one text into another, not for few-shot,
  step-by-step answers that continue a prompt.
- Gated models, such as Llama and Gemma, need an account and an accepted licence before the first download,
  which the project does not use (charter rule 4: no accounts).
- Chat-tuned models answer in their own style instead of continuing the fixed few-shot prompt, so the
  project starts from base models.
- Models that already score 85 to 95 % on GSM8K leave little room to improve, and they may have seen the
  GSM8K problems in training, so their score is contaminated: you could not tell learning from memory.

### In this project

Of the models that pass every limit, the 1.7B model scores best: 79.0 % on dev against 59.7 % for
Qwen3-0.6B-Base, the course's training model. That one is chosen for the opposite reasons: it is quick,
and a few minutes of GPU show something. (The project's own first fine-tune of the 1.7B model did not
move it, 78.6 %, a reminder that room is not the same as an easy gain.)
""",
    questions=[
        q(
            "Why is a 7B dense model not an option on this PC?",
            [
                "It has no Apache licence.",
                "Its weights alone (about 14 GB in bf16) do not fit in 8 GB of GPU memory.",
                "It cannot read the GSM8K prompt.",
                "It is too accurate to improve.",
            ],
            1,
            "Weights alone need 2 bytes each in bf16, so 7 billion weights are about 14 GB, before any "
            "training state.",
        ),
        q(
            "Why is a mixture-of-experts model with 3 billion active weights still hard to fit?",
            [
                "Only active weights count, so it fits easily.",
                "All the experts have to be held in memory, not only the active ones.",
                "Experts must be trained one at a time.",
            ],
            1,
            "The router can pick any expert for any token, so all of them must be loaded.",
        ),
        q(
            "A model that scores 92 % on GSM8K is a poor base for this project. Which two reasons?",
            [
                "It is gated and encoder-decoder.",
                "There is little room to improve, and it may have seen GSM8K during training "
                "(contamination).",
                "It needs 4-bit weights and a larger vocabulary.",
            ],
            1,
            "With little room, a gain is hard to see; with contamination, a high score may be memory.",
        ),
    ],
    own_words_prompt="In your own words: why Qwen3-1.7B-Base, and what rules out a larger or a gated model?",
    model_answer=(
        "It scores 79 % so there is room, it fits LoRA training in 8 GB, and its licence and "
        "download need no "
        "account. Larger dense models do not fit in 8 GB, mixture-of-experts models must keep every "
        "expert in "
        "memory, and gated models like Llama need an account that the project may not create."
    ),
)
