import json
import urllib.request
import urllib.error

BASE_URL = "http://127.0.0.1:8000"

def request(method, path, body=None, raw_body=None, headers=None):
    if headers is None:
        headers = {}
    url = f"{BASE_URL}{path}"
    data = None
    if raw_body is not None:
        data = raw_body.encode("utf-8")
    elif body is not None:
        data = json.dumps(body).encode("utf-8")
        headers["Content-Type"] = "application/json"
    
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=40) as response:
            res_body = response.read().decode("utf-8")
            return response.status, json.loads(res_body) if res_body else None
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8")
        try:
            return e.code, json.loads(err_body)
        except Exception:
            return e.code, err_body
    except Exception as e:
        return 0, str(e)

def test_api():
    print("=== TESTING BACKEND API ENDPOINTS ===")
    
    # 1. GET /
    status, data = request("GET", "/")
    print(f"1. GET /: Status {status}")
    assert status == 200, f"Expected 200, got {status}"
    assert data.get("success") is True
    assert "EcoLife AI" in data.get("message", "")
    print("   ✓ Passed")

    # 2. GET /health
    status, data = request("GET", "/health")
    print(f"2. GET /health: Status {status}")
    assert status == 200, f"Expected 200, got {status}"
    assert data.get("status") == "healthy"
    assert "model" in data
    print(f"   ✓ Passed (Model: {data.get('model')})")

    # 3. POST /api/chat - Valid English message
    print("3. POST /api/chat (English): Sending 'How can I save water?'...")
    status, data = request("POST", "/api/chat", {"message": "How can I save water?", "language": "en"})
    print(f"   Status: {status}")
    assert status == 200, f"Expected 200, got {status}: {data}"
    assert data.get("success") is True
    assert data.get("language") == "en"
    assert len(data.get("reply", "")) > 40
    print(f"   ✓ Passed. Response preview: {data['reply'][:90]}...")

    # 4. POST /api/chat - Empty message
    print("4. POST /api/chat (Empty message): Sending '   '...")
    status, data = request("POST", "/api/chat", {"message": "   ", "language": "en"})
    print(f"   Status: {status}")
    assert status == 400, f"Expected 400, got {status}"
    print(f"   ✓ Passed. Error details: {data}")

    # 5. POST /api/chat - Very long message (>4000 characters)
    print("5. POST /api/chat (Very long message): Sending 4500 chars...")
    long_msg = "Please tell me how to save electricity. " * 150 # > 4500 chars
    status, data = request("POST", "/api/chat", {"message": long_msg, "language": "en"})
    print(f"   Status: {status}")
    assert status in (400, 422), f"Expected 400 or 422 for message exceeding max length, got {status}"
    print(f"   ✓ Passed. Validation rejected length with status {status}")

    # 6. POST /api/chat - Invalid language code
    print("6. POST /api/chat (Invalid language): Sending language 'fr'...")
    status, data = request("POST", "/api/chat", {"message": "Hello", "language": "fr"})
    print(f"   Status: {status}")
    assert status == 400, f"Expected 400, got {status}"
    print(f"   ✓ Passed. Error details: {data}")

    # 7. POST /api/chat - Missing fields
    print("7. POST /api/chat (Missing message field): Sending {}...")
    status, data = request("POST", "/api/chat", {})
    print(f"   Status: {status}")
    assert status == 422, f"Expected 422 Unprocessable Entity, got {status}"
    print(f"   ✓ Passed. Pydantic validation rejected missing field with 422")

    # 8. POST /api/chat - Invalid JSON syntax
    print("8. POST /api/chat (Invalid JSON syntax): Sending malformed body...")
    status, data = request("POST", "/api/chat", raw_body="{invalid-json:true", headers={"Content-Type": "application/json"})
    print(f"   Status: {status}")
    assert status == 422 or status == 400, f"Expected 400 or 422, got {status}"
    print(f"   ✓ Passed. Rejected invalid JSON with status {status}")

    print("\n=== ALL 8 API TESTS PASSED SUCCESSFULLY! ===")

if __name__ == "__main__":
    test_api()
