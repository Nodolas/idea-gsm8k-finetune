"""Step c03: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import q, step

STEP = step(
    3,
    2,
    "Inside a decoder-only transformer",
    "inspect",
    why=(
        "All five course models are decoder-only transformers, and so are the big models you tune later. "
        "Knowing the parts lets you read the tables in the next step and see where the weights, and so the "
        "memory, actually are."
    ),
    body="""
A decoder-only transformer is a stack of the same block, repeated, between an input and an output.

- **Embeddings.** A table with one row per token. The token's row is a vector of the model's width, 1,024
  numbers for Qwen3-0.6B. With 151,936 tokens that table alone holds 155.6 million weights, about 26 % of
  the model.
- **The residual stream.** One vector per position that runs through the whole stack. Every block reads it
  and adds its result back to it, so the stream collects what each layer found, and an early layer's work
  is never lost.
- **The attention block.** It lets each position look at the positions before it. Qwen3 uses grouped-query
  attention: 16 query heads share 8 key-value heads, each 128 numbers wide, so the stored keys and values
  take half the memory of full multi-head attention and the quality is close.
- **The MLP block.** Two or three large matrices applied to each position alone. In Qwen3 it is gated, with a
  hidden width of 3,072, and it holds about 60 % of every block's weights: this is where most facts
  and skills are stored.
- **Norms.** A normalisation before the attention block and before the MLP block (and one last norm at the
  end) keeps the numbers in the stream at a stable size. They hold very few weights.
- **The output head.** A final matrix turns the last vector into one score for every token in the
  vocabulary; the best-scoring token is the next one. Qwen3-0.6B ties its output head to its embeddings: the
  same table is used to read tokens in and to score tokens out, so it is stored once.

The stack in Qwen3-0.6B is 28 blocks. In the weights-by-part bar of the inspection the embeddings are one
big piece, the attention and MLP parts together hold the rest, norms are a sliver, and the head is zero
because it is tied.
""",
    questions=[
        q(
            "What is the residual stream?",
            [
                "The vector for each position that runs through all blocks, where each block adds "
                "its result.",
                "The leftover memory after the weights are loaded.",
                "The list of tokens that the model has not read yet.",
                "A second copy of the model that is used while training.",
            ],
            0,
            "Each block reads the stream and adds to it, so information from early layers stays available.",
        ),
        q(
            "Qwen3-0.6B has 16 query heads and 8 key-value heads. What does grouped-query attention save?",
            [
                "Weights in the MLP block.",
                "Memory for the stored keys and values: half of what 16 key-value heads would need.",
                "Nothing, because the number of heads is the same.",
            ],
            1,
            "Groups of two query heads share one key-value head, so there are half as many keys and "
            "values to "
            "store and read.",
        ),
        q(
            "What does it mean that Qwen3-0.6B ties its output head to its embeddings?",
            [
                "The output head is trained first and the embeddings after it.",
                "The model has no output head, so it cannot write text.",
                "The same table of weights both reads tokens in and scores tokens out, so it is stored once.",
            ],
            2,
            "The head still exists as a function, but its weights are the embedding table, so 'head' counts "
            "0 weights. This matters in small models, where the table is a large share.",
        ),
    ],
    own_words_prompt=(
        "In your own words: follow one token through a block of the model. Which parts does it pass, and "
        "where does the residual stream come in?"
    ),
    model_answer=(
        "The token becomes a vector from the embeddings. In each block a norm and the attention block let it "
        "look at earlier tokens, its result is added to the residual stream, then a norm and the MLP block "
        "work on it and add their result too. After the last block the output head scores every token in the "
        "vocabulary."
    ),
)
