"""Step c20: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import q, step

STEP = step(
    20,
    4,
    "LoRA or QLoRA on the GPU",
    "gpu",
    why=(
        "The memory table said QLoRA saves memory, and the lab said nothing is free. This step "
        "trains the same model both ways, so you can read the saving and its price off the runs. "
        "Afterwards you can say what QLoRA trades and what it keeps."
    ),
    body="""
### The big picture

Think of the frozen model as a shelf of books you never write in; only a small notebook (the LoRA adapter)
is written. **QLoRA vacuum-packs the books** into a quarter of the space, so the shelf fits in a small
room. The price: every time a book is read, it must be unpacked first, which takes a moment.

So QLoRA gives you less memory and slower steps, and the notebook you end up with is the same kind of thing.
Watch the orange QLoRA shelf shrink in the "See it" animation, then the unpacking delay.

### Under the hood

This step queues two runs on Qwen3-0.6B-Base that differ in one setting: `lora` trains a LoRA adapter on 300
training problems with the base in bf16, and `qlora` does the same with the frozen base loaded in 4-bit
NF4 (quantize `4bit`). Each then scores the first 100 dev problems.

- **How 4-bit works.** The weights are cut into blocks of 64. Each weight is snapped to the nearest of 16
  levels (NF4) and stored as a 4-bit index, with one scale per block. For every forward and backward pass the
  weights are decoded back to bf16.
- **Peak GPU memory.** QLoRA's should be below LoRA's: the base weights take about a quarter of the room.
  Read it on the Training page; the course table does not carry it.
- **Time.** QLoRA's training steps take about 1.5 times as long, because of the decoding. Memory is paid for
  with time.
- **Accuracy.** Both scores come from 100 problems, so their intervals are about plus or minus 10 points
  and the difference between them is noise. QLoRA saves memory and does not claim to be more accurate.

### In this project

On a model this small the saving is a few hundred megabytes, which does not matter on this PC. It matters
for models that would not fit otherwise: a 7B model's 4-bit base is about 3.5 GB, small enough to
train on a card like this one.
""",
    questions=[
        q(
            "What should the QLoRA run show next to the LoRA run?",
            [
                "A lower peak GPU memory and slower steps.",
                "A higher peak GPU memory and faster steps.",
                "The same memory and a much higher accuracy.",
            ],
            0,
            "The frozen base is stored smaller (less memory) but decoded at every pass (more time).",
        ),
        q(
            "QLoRA scores 3 points below LoRA on the 100 dev problems. What do you conclude?",
            [
                "QLoRA damages the model.",
                "Nothing yet: 3 points is far inside the plus or minus 10 points of 100 problems.",
                "LoRA has a bug.",
            ],
            1,
            "The two runs differ in how the base is stored; any small score gap on 100 problems is noise.",
        ),
    ],
    own_words_prompt="In your own words: what does QLoRA trade, and what does it keep the same as LoRA?",
    model_answer=(
        "It trades time for memory: the frozen base is stored in 4-bit, so the peak memory falls, but "
        "every step decodes it again and takes longer. It keeps the same trained adapter and the same "
        "recipe, so the accuracy is expected to be similar."
    ),
)
