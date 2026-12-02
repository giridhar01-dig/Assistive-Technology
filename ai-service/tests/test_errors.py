"""Error contract: no tracebacks, structured envelope, TTS 503 path."""


def test_unknown_route_404_envelope(client):
    res = client.get("/v1/nope")
    assert res.status_code == 404
    # FastAPI default 404 is {"detail": ...}; our handler shape for
    # ProviderError/validation is {"error": ...}. Normalize expectation:
    body = res.json()
    assert "detail" in body or "error" in body


def test_validation_errors_have_no_traceback(client):
    res = client.post("/v1/text/simplify", json={"level": "nope"})
    assert res.status_code == 400
    raw = res.text
    assert "Traceback" not in raw
    assert "File \"" not in raw
    assert res.json()["error"]["code"] == "validation_error"


def test_tts_returns_503_when_backend_missing(client):
    """Honest failure when no TTS backend is installed (default env)."""
    import importlib.util

    if importlib.util.find_spec("gtts") is not None:
        # gtts installed → endpoint may succeed with network; accept either
        # but never fabricate: a success must be real audio bytes.
        res = client.post("/v1/text/tts", json={"text": "hello"})
        assert res.status_code in (200, 503)
        if res.status_code == 200:
            assert len(res.content) > 0
        return
    res = client.post("/v1/text/tts", json={"text": "hello"})
    assert res.status_code == 503
    err = res.json()["error"]
    assert err["code"] == "tts_unavailable"
    assert "TTS" in err["message"] or "tts" in err["message"]


def test_tts_empty_text_rejected(client):
    res = client.post("/v1/text/tts", json={"text": ""})
    assert res.status_code == 400
