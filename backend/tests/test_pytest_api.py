"""
EcoLife AI - Pytest Backend Test Suite
Covers unit tests, schema validations, endpoint routing and error handling.
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import pytest
from unittest.mock import patch
from fastapi import HTTPException
from app.main import home, health, chat
from app.schemas import ChatRequest, ChatMessage, ChatResponse, HealthResponse


def test_home_endpoint():
    res = home()
    assert res["success"] is True
    assert "EcoLife AI" in res["message"]


def test_health_endpoint():
    res = health()
    assert res["status"] == "healthy"
    assert "model" in res
    assert len(res["model"]) > 0


def test_chat_schema_validation():
    # Valid
    req = ChatRequest(message="Save water", language="en")
    assert req.message == "Save water"
    assert req.language == "en"

    # Default language is 'en'
    req_default = ChatRequest(message="Solar power")
    assert req_default.language == "en"

    # History turns
    msg = ChatMessage(role="user", content="Hi")
    req_with_hist = ChatRequest(message="Next", history=[msg])
    assert len(req_with_hist.history) == 1
    assert req_with_hist.history[0].role == "user"


def test_empty_message_rejected():
    with pytest.raises(HTTPException) as exc_info:
        chat(ChatRequest(message="   ", language="en"))
    assert exc_info.value.status_code == 400
    assert "empty" in exc_info.value.detail.lower()


def test_unsupported_language_rejected():
    with pytest.raises(HTTPException) as exc_info:
        chat(ChatRequest(message="Save energy", language="de"))
    assert exc_info.value.status_code == 400
    assert "Supported languages" in exc_info.value.detail


def test_mocked_gemini_successful_reply():
    with patch("app.main.generate_reply") as mock_generate:
        mock_generate.return_value = "Here are 3 ways to reduce plastic..."
        res = chat(ChatRequest(message="Plastic reduction", language="en"))
        assert res.success is True
        assert res.reply == "Here are 3 ways to reduce plastic..."
        assert res.language == "en"
        mock_generate.assert_called_once()


def test_mocked_gemini_runtime_error_returns_503():
    with patch("app.main.generate_reply") as mock_generate:
        mock_generate.side_effect = RuntimeError("Service down")
        with pytest.raises(HTTPException) as exc_info:
            chat(ChatRequest(message="How to compost?", language="en"))
        assert exc_info.value.status_code == 503
        assert "unavailable" in exc_info.value.detail.lower()


def test_mocked_gemini_generic_exception_returns_500():
    with patch("app.main.generate_reply") as mock_generate:
        mock_generate.side_effect = ValueError("Unexpected internal issue")
        with pytest.raises(HTTPException) as exc_info:
            chat(ChatRequest(message="Water tips", language="en"))
        assert exc_info.value.status_code == 500
        assert "unexpected error" in exc_info.value.detail.lower()
