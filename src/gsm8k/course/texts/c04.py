"""Step c04: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import q, step

STEP = step(
    4,
    2,
    "Five designs side by side",
    "inspect",
    why=(
        "You know the parts of one model; now you can put five real designs next to each other and see "
        "that they are one recipe with different dials. After this step you can say which dials make a "
        "model big or small, and the table is the input of the memory budget in step c19."
    ),
    body="""
### The big picture

Think of five houses built from the same plans: a floor is repeated, each floor has the same rooms, and
the builders only choose how many floors, how wide, and how many rooms of each kind. The five course
models are like that. Each is a **stack of identical blocks**; what differs is how tall the stack is, how
wide each block is, and a few small choices inside the block. Watch the "See it" panel: the first scene
grows the five stacks side by side, and the orange items in the later scenes are the dial each scene is
about.

### Under the hood

The inspection reads each model's real configuration and builds one table. What each column means:

- **Layers**: how many times the block is repeated. More layers means a deeper stack.
- **Width**: the length of the vector in the residual stream. It sets the size of every matrix.
- **Attention heads**: how many separate looks at the earlier positions each attention block makes.
- **Key-value heads**: how many keys and values are stored. When it equals the heads the attention is
  multi-head. When it is smaller it is grouped-query: several heads share one key-value pair, so less
  has to be remembered per token. Qwen2.5-0.5B has 14 heads and only 2 key-value heads.
- **Head size**: the width of one head.
- **MLP width**: the hidden width of the MLP block. It is usually three to four times the width.
- **MLP matrices**: 3 when the MLP is gated (Qwen, SmolLM) and 2 when it is not (Pythia).
- **Vocabulary**: the number of tokens, and so the rows of the embedding table.
- **Context**: the longest text the model was built to read, in tokens.
- **Tied**: whether the output head reuses the embeddings. Pythia does not tie them and pays for two big
  tables out of 30.5 million weights.
- **Position encoding**: rotary encoding turns the vectors by an angle that depends on the position, so
  attention sees how far apart two tokens are; the old alternative is learned position embeddings.
  Pythia applies rotary to part of each head only.
- **Activation**: the nonlinearity in the MLP: SiLU in the gated models, GELU in Pythia.
- **bf16 and 4-bit GB**: the memory of the weights alone at 2 bytes a weight (bf16) and at 0.5 bytes a
  weight (4-bit). Qwen3-0.6B needs about 1.2 GB in bf16 and 0.3 GB in 4-bit; Qwen3-1.7B 3.4 GB and 0.9 GB.

Look for the pattern: SmolLM2 and the Qwen models apply norm, attention, norm and MLP one after the other
in each block, while Pythia (GPT-NeoX) computes the attention and the MLP in parallel from the same normed
input and adds both results; apart from that they use the same parts and pick different sizes.

### In this project

The small models spend a large share of their weights on the embedding table:
155.6 million of Qwen3-0.6B's 596 million, and 136 million of Qwen2.5-0.5B's 494
million, which is why they tie it. In the "weights by part" scene the orange bar is that table: it is
huge for the small models and a smaller share for Qwen3-1.7B. The memory scene compares each model's
weights with the 8 GB card that every later run must fit in.
""",
    questions=[
        q(
            "Qwen3-0.6B-Base has 16 attention heads and 8 key-value heads. Which attention kind is that?",
            [
                "Multi-head attention.",
                "Grouped-query attention.",
                "Learned attention.",
                "Tied attention.",
            ],
            1,
            "Multi-head means as many key-value heads as heads. Fewer key-value heads, shared by groups of "
            "heads, is grouped-query.",
        ),
        q(
            "Why do small models often tie their embeddings?",
            [
                "Tying makes the model read faster.",
                "The embedding table is a large share of a small model's weights and tying stores it once.",
                "Tied embeddings are the only way to use rotary position encoding.",
            ],
            1,
            "With a vocabulary of 150,000 tokens the table is about a quarter of a 0.5-0.6B model. "
            "Not storing "
            "it twice saves that much.",
        ),
        q(
            "What does the 4-bit column of a model tell you?",
            [
                "The memory the weights alone need at half a byte a weight, without activations or "
                "training state.",
                "The memory needed to train the model in 4-bit.",
                "The accuracy of the model after it is made 4-bit.",
            ],
            0,
            "It is only the stored weights. Training needs gradients and optimizer states on top (step c19).",
        ),
    ],
    own_words_prompt=(
        "In your own words: pick two columns of the table and say what a difference between two models in "
        "that column means."
    ),
    model_answer=(
        "Key-value heads: a model with fewer key-value heads than heads stores less per token when it reads "
        "a long text, at a small cost in quality. Tied: a model that ties its embeddings stores the "
        "vocabulary table once, which saves a lot in a small model."
    ),
)
