"""Step c02: its why, body, questions, own-words prompt and model answer (US12.1, AC12.5.18).

Pure data: imports no heavy library and changes no environment (AC12.1.4).
"""

from gsm8k.course.texts._kit import q, step

STEP = step(
    2,
    2,
    "Tokens and the prompt",
    "inspect",
    why=(
        "Every later step feeds text to a model, so you first need to know what the model really reads. "
        "After this step you can say what a token is and why the same text costs a different number of "
        "tokens in each model."
    ),
    body="""
### The big picture

A model never sees letters or words. Before it reads anything, a **tokenizer** cuts the text into small
pieces called tokens, like cutting a sentence into chips with scissors. Each chip is then swapped for a
number, its place in the model's list of known pieces (the vocabulary). The model only ever sees that
list of numbers.

Watch the first two scenes of "See it": the sentence is cut, then every chip gets its number.

### Under the hood

Every model family brings its own tokenizer and vocabulary. Qwen3 has 151,936 tokens, Pythia 50,304,
SmolLM2 49,152. A larger vocabulary has a piece for more whole words, so the same text becomes fewer
tokens.

Numbers show the difference best. The inspection cuts one fixed text with a year, a number with commas, a
price, a decimal and a very long word. Some tokenizers cut digit by digit, others keep groups of digits
together, and a space belongs to the token that follows it. The third scene shows one row per model, with
**1,234,567** and **$18.75** in orange so you can see how differently they are cut. Tokens that a model
reads as many small pieces are harder for it to treat as one number.

The fourth scene counts the tokens of the sample problem and of the whole 4-shot prompt (four solved
examples, then the problem). The prompt is read in full before the first answer token is written, so
**the prompt, not the answer, is most of the cost** of an evaluation, and it counts against the model's
context length.

### In this project

The inspection reads only each model's configuration and tokenizer files, so it runs on the CPU in under
a minute and downloads a few megabytes, not the weights. Every GSM8K score in this project is a
4-shot prompt run through one of these tokenizers, so token counts explain why bigger vocabularies are
cheaper to read.
""",
    questions=[
        q(
            "What does a language model read?",
            [
                "Words, one at a time.",
                "Single letters.",
                "Tokens: numbered pieces of text from a fixed vocabulary.",
            ],
            2,
            "The tokenizer cuts the text into pieces that are in its vocabulary and the model reads their "
            "numbers.",
        ),
        q(
            "The same problem text gives different token counts for different models. Why?",
            [
                "Each model has its own tokenizer and vocabulary, so the cuts differ.",
                "The models read the text at different speeds.",
                "Some models skip the numbers in the text.",
            ],
            0,
            "A tokenizer is part of the model's design. A bigger vocabulary usually means fewer "
            "tokens for the "
            "same text.",
        ),
        q(
            "Why is the 4-shot prompt much more than the problem in token count?",
            [
                "Because the tokenizer adds padding to every prompt.",
                "Because it holds four solved examples as well as the new problem, and all of it is "
                "read first.",
                "Because the answer is already included in it.",
            ],
            1,
            "The solved examples are the cost of teaching the format in the prompt. They are read again for "
            "every problem.",
        ),
    ],
    own_words_prompt=(
        "In your own words: what is a token, and why do different models count different numbers?"
    ),
    model_answer=(
        "A token is a piece of text that is in a model's fixed vocabulary, and the model reads the "
        "numbers of "
        "those pieces. Each model has its own tokenizer, so the same text is cut into more or fewer pieces. "
        "The prompt length matters because it is all read before the first answer token."
    ),
)
