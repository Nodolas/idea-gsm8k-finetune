"""Step c19: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import q, step

STEP = step(
    19,
    4,
    "Memory budget: prompting, full, LoRA, QLoRA",
    "read",
    why=(
        "On an 8 GB card, memory decides what you can train long before time does. This step turns the "
        "weights counted in step c04 into gigabytes for four approaches. After it you can say which ones "
        "fit before you start."
    ),
    body="""
### The big picture

Think of the 8 GB card as a suitcase. Each way of improving a model packs a different amount of luggage,
and if it does not close, the run cannot start. Prompting packs only the model itself. Full fine-tuning
packs the model plus a lot of training gear. LoRA and QLoRA keep the model frozen and pack only a small
add-on, and QLoRA also shrinks the model itself. Watch the orange blocks in the animation: they are what
full fine-tuning adds on top of the weights.

### Under the hood

- **Prompting only.** Nothing is trained. The memory is the weights alone, 2 bytes each in bf16, plus the
  text being read. The project's baseline is prompting only: the 4-shot prompt of step c01.
- **Full fine-tuning.** Every weight is trained. For each weight the GPU holds the bf16 weight (2 bytes), its
  gradient (2 bytes) and the AdamW optimizer's two fp32 states with an fp32 master copy of the weight (12
  bytes): 16 bytes a weight. Qwen3-0.6B needs about 9.5 GB and Qwen3-1.7B about 27.5 GB.
- **LoRA.** The base weights are frozen in bf16, so they need no gradient and no optimizer state: 2
  bytes a weight. Only the adapter is trained, at the same 16 bytes per adapter weight. At rank 16 on every
  linear layer, the 0.6B adapter has about 10 million weights and the 1.7B adapter about 17 million.
  Totals: about 1.4 GB and 3.7 GB.
- **QLoRA.** As LoRA, but the frozen base is stored in 4-bit, about 0.55 bytes a weight with the
  quantisation constants, and decoded to bf16 on the fly. The adapter is still trained in bf16. Totals: about
  0.5 GB and 1.2 GB.

Compare each with the 6.5 GB that is usable on this PC (the 8 GB card less about 1.5 GB for the desktop and
the activations): full fine-tuning fits only the two smallest course models (Pythia and SmolLM2) and
none of the Qwen models, LoRA fits all five, and QLoRA fits them with room to spare.

### In this project

The figures leave out activations, which grow with batch size times sequence length. They are why the real
peak is higher: the 1.7B LoRA run peaked at 5.0 GB at batch size 2 against 3.7 GB of weights and adapter.
The table on the page is worked out from the real configurations of step c04.
""",
    questions=[
        q(
            "Why does full fine-tuning need about 16 bytes a weight, and LoRA only about 2?",
            [
                "Full fine-tuning keeps a gradient and optimizer states for every weight; LoRA freezes the "
                "base, so only the small adapter has them.",
                "LoRA stores the weights in 4-bit.",
                "Full fine-tuning keeps four copies of the training data.",
            ],
            0,
            "Gradients and AdamW states are needed only for the weights that are trained.",
        ),
        q(
            "What does QLoRA change compared with LoRA?",
            [
                "It trains every weight.",
                "It stores the frozen base weights in 4-bit, so the base takes about a quarter of "
                "the memory.",
                "It removes the adapter.",
            ],
            1,
            "The adapter and its training are the same as LoRA; only the frozen base is stored smaller.",
        ),
        q(
            "The memory table says LoRA on the 1.7B model needs 3.7 GB, yet the run peaked at 5.0 GB. Why?",
            [
                "The table has an error.",
                "The table leaves out the activations, which grow with the batch size and the "
                "sequence length.",
                "The GPU reserves memory for the next run.",
            ],
            1,
            "Weights, adapter and optimizer are the fixed part; activations are the part that depends on how "
            "the batch is shaped.",
        ),
    ],
    own_words_prompt=(
        "In your own words: which approach would you pick for a 1.7B model on an 8 GB card, and why not the "
        "others?"
    ),
    model_answer=(
        "LoRA or QLoRA. Full fine-tuning needs about 16 bytes a weight, around 27 GB, far above 8 GB, while "
        "LoRA keeps the base frozen and trains a small adapter and QLoRA stores the base in 4-bit as well. "
        "Prompting alone needs no training memory but cannot teach the model anything new."
    ),
)
