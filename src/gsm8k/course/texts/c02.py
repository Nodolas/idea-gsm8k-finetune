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
        "Before you compare model designs you need to know what a model actually reads: tokens, not words. "
        "This step reads the real tokenizers of the five course models, so the differences you see later "
        "start from the same text."
    ),
    body="""
A model never sees letters or words. A tokenizer cuts the text into tokens, pieces of a few letters,
and each token is a number between 0 and the vocabulary size. Qwen3 has a vocabulary of 151,936 tokens,
Pythia 50,304, SmolLM2 49,152. A larger vocabulary has a token for more whole words, so the same text
becomes fewer tokens.

The inspection takes the first scored dev problem and shows its first 20 tokens as separate pieces, then
counts the tokens of the problem and of the whole 4-shot prompt (the four solved examples, then the
problem). Look at where the cuts fall: common words are one token, numbers are cut into digits or short
groups, and a space is part of the token that follows it.

Why it matters: the prompt is read in full before the first answer token is written, and its length counts
against the model's context length. The 4-shot prompt is several times longer than the problem, so most
of the work of an evaluation is reading the prompt, not writing the answer.

The inspection needs only the models' configuration and tokenizer files, so it runs on the CPU in under
a minute and downloads a few megabytes, not the weights.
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
