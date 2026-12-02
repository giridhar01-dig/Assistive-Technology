"""Real local text algorithms + demo mode + validation."""

LONG_TEXT = (
    "The utilization of assistive technologies substantially augments the "
    "independence of individuals with disabilities. Accessibility testing "
    "should be performed on every release because regressions frequently "
    "introduce barriers that prevent users from completing critical tasks. "
    "Automated checks catch approximately sixty percent of common issues, "
    "however manual testing remains necessary to evaluate real user flows. "
    "A sufficient testing strategy combines both automated and manual "
    "approaches in order to generate meaningful coverage across devices."
)


def test_summarize_real_algorithm(client):
    res = client.post("/v1/text/summarize", json={"text": LONG_TEXT, "sentence_count": 2})
    assert res.status_code == 200
    body = res.json()["data"]
    assert body["provider"] == "local-extractive-v1"
    # Real extraction: fewer sentences than input, non-empty output.
    meta = body["meta"]
    assert meta["input_sentences"] >= 4
    assert meta["output_sentences"] == 2
    assert 0 < len(body["text"]) < len(LONG_TEXT)
    assert body["text"] in LONG_TEXT  # extractive → verbatim sentences


def test_summarize_keeps_all_when_short(client):
    res = client.post(
        "/v1/text/summarize",
        json={"text": "One short sentence. Two short sentence.", "sentence_count": 5},
    )
    assert res.status_code == 200
    body = res.json()["data"]
    assert body["meta"]["output_sentences"] == 2


def test_simplify_real_replacements(client):
    res = client.post(
        "/v1/text/simplify",
        json={"text": "We utilize additional components in order to facilitate the task.", "level": "simple"},
    )
    assert res.status_code == 200
    body = res.json()["data"]
    assert body["provider"] == "local-extractive-v1"
    lowered = body["text"].lower()
    assert "utilize" not in lowered
    assert "use" in lowered
    assert "facilitate" not in lowered


def test_simplify_standard_skips_some_technical_terms(client):
    res = client.post(
        "/v1/text/simplify",
        json={"text": "The functionality of this component is significant.", "level": "medium"},
    )
    assert res.status_code == 200
    text = res.json()["data"]["text"].lower()
    # standard level keeps component/functionality (mirrors frontend)
    assert "functionality" in text
    assert "significant" not in text
    assert "big" in text


def test_mock_mode_is_labeled(client):
    res = client.post("/v1/text/summarize", json={"text": LONG_TEXT, "mode": "mock"})
    assert res.status_code == 200
    body = res.json()["data"]
    assert body["provider"] == "mock"
    assert "Demo output" in body["text"]


def test_simulate_failure_returns_502(client):
    res = client.post(
        "/v1/text/simplify", json={"text": "hello", "simulate_failure": True}
    )
    assert res.status_code == 502
    err = res.json()["error"]
    assert err["code"] == "ai_provider_error"
    assert "Simulated" in err["message"]


def test_empty_text_rejected(client):
    res = client.post("/v1/text/summarize", json={"text": ""})
    assert res.status_code == 400
    assert res.json()["error"]["code"] == "validation_error"


def test_sentence_count_bounds(client):
    res = client.post(
        "/v1/text/summarize", json={"text": LONG_TEXT, "sentence_count": 99}
    )
    assert res.status_code == 400
    assert res.json()["error"]["code"] == "validation_error"
