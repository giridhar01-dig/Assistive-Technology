"""Vision & speech endpoints: demo mode labeling, file validation."""

from .conftest import PNG_1PX


def test_describe_returns_labeled_demo(client):
    res = client.post(
        "/v1/vision/describe",
        files={"file": ("photo.png", PNG_1PX, "image/png")},
    )
    assert res.status_code == 200
    body = res.json()["data"]
    assert body["provider"] == "mock"
    assert "Demo output" in body["text"]
    assert "photo.png" in body["text"]


def test_ocr_returns_labeled_demo(client):
    res = client.post(
        "/v1/vision/ocr",
        files={"file": ("scan.png", PNG_1PX, "image/png")},
    )
    assert res.status_code == 200
    body = res.json()["data"]
    assert body["provider"] == "mock"
    assert "Extracted text" in body["text"]


def test_read_returns_labeled_demo(client):
    res = client.post(
        "/v1/vision/read",
        files={"file": ("page.pdf", b"%PDF-1.4 fake", "application/pdf")},
    )
    assert res.status_code == 200
    assert res.json()["data"]["provider"] == "mock"


def test_transcribe_returns_labeled_demo(client):
    res = client.post(
        "/v1/speech/transcribe",
        files={"file": ("clip.wav", b"RIFFfake", "audio/wav")},
    )
    assert res.status_code == 200
    body = res.json()["data"]
    assert body["provider"] == "mock"
    assert "transcript" in body["text"].lower()


def test_missing_file_rejected(client):
    res = client.post("/v1/vision/describe")
    assert res.status_code == 400
    assert res.json()["error"]["code"] == "validation_error"


def test_empty_file_rejected(client):
    res = client.post(
        "/v1/vision/describe",
        files={"file": ("empty.png", b"", "image/png")},
    )
    assert res.status_code == 400
    assert res.json()["error"]["code"] == "invalid_file"


def test_simulate_failure_flag(client):
    res = client.post(
        "/v1/vision/ocr",
        files={"file": ("x.png", PNG_1PX, "image/png")},
        data={"simulate_failure": "true"},
    )
    assert res.status_code == 502
    assert res.json()["error"]["code"] == "ai_provider_error"
