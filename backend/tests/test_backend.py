"""
EcoLife AI - Backend Test Suite
Direct testing of FastAPI endpoint handlers and schema validation.
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.main import home, health, chat
from app.schemas import ChatRequest
from fastapi import HTTPException


def test_home():
    res = home()
    assert res["success"] is True
    assert "EcoLife AI" in res["message"]
    print("[PASS] GET / root endpoint")


def test_health():
    res = health()
    assert res["status"] == "healthy"
    assert "model" in res
    print(f"[PASS] GET /health endpoint (Model: {res['model']})")


def test_empty_message_validation():
    try:
        chat(ChatRequest(message="   ", language="en"))
        assert False, "Should have raised 400"
    except HTTPException as e:
        assert e.status_code == 400
        print("[PASS] Validation: Empty message correctly rejected (400)")


def test_invalid_language_validation():
    try:
        chat(ChatRequest(message="Save water", language="es"))
        assert False, "Should have raised 400"
    except HTTPException as e:
        assert e.status_code == 400
        print("[PASS] Validation: Unsupported language correctly rejected (400)")


if __name__ == "__main__":
    print("Running EcoLife AI Backend Unit Tests...")
    test_home()
    test_health()
    test_empty_message_validation()
    test_invalid_language_validation()
    print("All backend local validation tests passed successfully!")
