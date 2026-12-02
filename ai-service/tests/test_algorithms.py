"""Unit tests for the ported local-text algorithms (no HTTP)."""

from app.providers.text import simplify, summarize


def test_summarize_orders_by_score_keeps_sequence():
    text = (
        "Cats are wonderful pets. "
        "The quick brown fox jumps over the lazy dog near the river bank today. "
        "Dogs are loyal companions for many families around the world. "
        "Accessibility matters for everyone who uses digital products daily. "
        "Rain falls softly on the quiet mountain village every spring season."
    )
    output, stats = summarize(text, 2)
    assert stats.output_sentences == 2
    assert stats.input_sentences == 5
    # Output sentences appear in the original order.
    positions = [text.index(s) for s in output.split(". ") if s]
    assert positions == sorted(positions)


def test_summarize_deterministic():
    text = "Alpha beta gamma. Delta epsilon zeta. Eta theta iota."
    first, _ = summarize(text, 1)
    second, _ = summarize(text, 1)
    assert first == second


def test_simplify_basic_splits_clauses():
    output, _ = simplify("The device, which charges quickly, works well.", level="simple")
    assert ", which" not in output
    assert ". This" in output


def test_simplify_stats():
    text = "We utilize additional resources."
    output, stats = simplify(text, level="simple")
    assert stats.input_words == 4
    assert stats.output_words == len(output.split())
    assert "use" in output


def test_empty_text():
    output, stats = summarize("", 3)
    assert output == ""
    assert stats.input_sentences == 0
