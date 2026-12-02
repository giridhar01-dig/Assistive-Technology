"""
Local text algorithms — Python port of the Phase 1 frontend module
`src/lib/ai/local-text.ts` (same behavior, same provider id).

These are REAL (if simple) algorithms — extractive summarization by
sentence word-frequency score, and vocabulary simplification. They are
used whenever no external model key is configured (mode="local").
"""

import re
from dataclasses import dataclass

COMPLEX_TO_PLAIN: dict[str, str] = {
    "utilize": "use",
    "additional": "more",
    "approximately": "about",
    "commence": "start",
    "terminate": "end",
    "purchase": "buy",
    "obtain": "get",
    "require": "need",
    "requires": "needs",
    "assist": "help",
    "assistance": "help",
    "facilitate": "help",
    "demonstrate": "show",
    "subsequently": "then",
    "therefore": "so",
    "however": "but",
    "although": "even though",
    "numerous": "many",
    "sufficient": "enough",
    "capability": "ability",
    "capabilities": "abilities",
    "implement": "carry out",
    "indicate": "show",
    "indicates": "shows",
    "component": "part",
    "components": "parts",
    "functionality": "features",
    "significant": "big",
    "generate": "make",
    "prior to": "before",
    "in order to": "to",
}

FILLER_WORDS = {
    "the", "a", "an", "and", "or", "but", "if", "then", "of", "to", "in",
    "on", "at", "for", "with", "as", "by", "from", "is", "are", "was",
    "were", "be", "been", "it", "its", "that", "this", "these", "those",
    "into", "than", "too", "very", "can", "will", "just", "also",
}

# level "simple" keeps every replacement; other levels skip a few
# technical words (mirrors local-text.ts "standard" behavior).
_SKIP_IN_STANDARD = {"component", "components", "functionality"}


@dataclass
class TextStats:
    input_sentences: int
    output_sentences: int
    input_words: int
    output_words: int


def _split_sentences(text: str) -> list[str]:
    normalized = re.sub(r"\s+", " ", text).strip()
    if not normalized:
        return []
    parts = re.findall(r'[^.!?]+[.!?]+["\')\]]*|\S[^.!?]*$', normalized)
    sentences = [s.strip() for s in (parts or [normalized]) if len(s.strip()) > 1]
    return sentences


def _count_words(text: str) -> int:
    return len(text.strip().split()) if text.strip() else 0


def _word_counts(sentences: list[str]) -> dict[str, int]:
    counts: dict[str, int] = {}
    for sentence in sentences:
        for raw in re.split(r"[^a-z0-9']+", sentence.lower()):
            word = re.sub(r"['']+$", "", raw)
            if not word or len(word) < 3 or word in FILLER_WORDS:
                continue
            counts[word] = counts.get(word, 0) + 1
    return counts


def summarize(text: str, sentence_count: int = 3) -> tuple[str, TextStats]:
    """Extractive summary: keeps the highest-scoring sentences, in order."""
    sentences = _split_sentences(text)
    keep = min(max(sentence_count, 1), 20)
    keep = min(keep, max(len(sentences), 1))

    if len(sentences) <= keep:
        output = " ".join(sentences)
        stats = TextStats(
            input_sentences=len(sentences),
            output_sentences=len(sentences),
            input_words=_count_words(text),
            output_words=_count_words(output),
        )
        return output, stats

    counts = _word_counts(sentences)
    scored: list[tuple[str, int, float]] = []
    for index, sentence in enumerate(sentences):
        words = [w for w in re.split(r"[^a-z0-9']+", sentence.lower()) if w]
        score = sum(counts.get(w, 0) for w in words) / max(len(words), 1)
        scored.append((sentence, index, score))

    top = sorted(scored, key=lambda t: (-t[2], t[1]))[:keep]
    top.sort(key=lambda t: t[1])
    output = " ".join(t[0] for t in top)
    stats = TextStats(
        input_sentences=len(sentences),
        output_sentences=len(top),
        input_words=_count_words(text),
        output_words=_count_words(output),
    )
    return output, stats


def simplify(text: str, level: str = "medium") -> tuple[str, TextStats]:
    """Vocabulary replacement + minor restructuring (real algorithm)."""
    sentences = _split_sentences(text)
    basic = level == "simple"

    def replace_longest_first(sentence: str) -> str:
        output = sentence
        entries = sorted(COMPLEX_TO_PLAIN.items(), key=lambda kv: -len(kv[0]))
        for complex_word, plain in entries:
            if not basic and complex_word in _SKIP_IN_STANDARD:
                continue
            pattern = re.compile(rf"\b{re.escape(complex_word)}\b", re.IGNORECASE)
            output = pattern.sub(plain, output)
        return output

    simplified: list[str] = []
    for sentence in sentences:
        s = replace_longest_first(sentence)
        if basic:
            s = re.sub(r",\s*which\s+", ". This ", s, flags=re.IGNORECASE)
        simplified.append(s)

    output = " ".join(simplified)
    stats = TextStats(
        input_sentences=len(sentences),
        output_sentences=len(simplified),
        input_words=_count_words(text),
        output_words=_count_words(output),
    )
    return output, stats
