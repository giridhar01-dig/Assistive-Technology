"""Health endpoint + envelope contract."""


def test_health_ok(client):
    res = client.get("/health")
    assert res.status_code == 200
    body = res.json()
    assert set(body.keys()) == {"data"}
    assert body["data"]["status"] == "ok"
    assert body["data"]["text_provider"] == "local-extractive-v1"
    # Without keys the demo mode must be labeled honestly.
    assert "demo" in body["data"]["vision_provider"]


def test_openapi_available(client):
    res = client.get("/openapi.json")
    assert res.status_code == 200
    assert "AccessBridge AI Service" in res.json()["info"]["title"]
