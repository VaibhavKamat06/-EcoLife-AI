"""
EcoLife AI - End-to-End API Verification Script
Tests root, health, validation, and real Gemini generation across English, Kannada, and Hindi.
"""
import sys
import json
from pathlib import Path

# Add backend directory to path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.main import home, health, chat
from app.schemas import ChatRequest, ChatMessage
from fastapi import HTTPException


def run_tests():
    print("==================================================")
    print("       ECOLIFE AI BACKEND VERIFICATION SUITE      ")
    print("==================================================")

    # 1. Root Endpoint
    print("\n[Test 1] Testing GET /...")
    root_res = home()
    assert root_res["success"] is True
    print("✓ GET / Passed:", root_res)

    # 2. Health Endpoint
    print("\n[Test 2] Testing GET /health...")
    health_res = health()
    assert health_res["status"] == "healthy"
    print("✓ GET /health Passed:", health_res)

    # 3. Input Validations
    print("\n[Test 3] Testing Input Validation...")
    try:
        chat(ChatRequest(message="   ", language="en"))
        raise AssertionError("Empty message should fail")
    except HTTPException as e:
        assert e.status_code == 400
        print("✓ Empty message correctly returned HTTP 400")

    try:
        chat(ChatRequest(message="Hi", language="tamil"))
        raise AssertionError("Invalid language should fail")
    except HTTPException as e:
        assert e.status_code == 400
        print("✓ Unsupported language correctly returned HTTP 400")

    # 4. English Chat
    print("\n[Test 4] Testing Real Gemini Chat in English...")
    en_res = chat(ChatRequest(
        message="What is the difference between biodegradable and non-biodegradable waste?",
        language="en"
    ))
    assert en_res.success is True
    assert en_res.language == "en"
    assert len(en_res.reply) > 50
    print("✓ English Chat Succeeded! Reply preview:")
    print("  ", en_res.reply[:140].replace("\n", " "), "...\n")

    # 5. Kannada Chat
    print("\n[Test 5] Testing Real Gemini Chat in Kannada...")
    kn_res = chat(ChatRequest(
        message="ಮನೆಯಲ್ಲಿ ವಿದ್ಯುತ್ ಉಳಿಸಲು 2 ಉಪಯುಕ್ತ ಸಲಹೆಗಳನ್ನು ನೀಡಿ.",
        language="kn"
    ))
    assert kn_res.success is True
    assert kn_res.language == "kn"
    assert len(kn_res.reply) > 20
    print("✓ Kannada Chat Succeeded! Unicode preview:")
    print("  ", kn_res.reply[:140].replace("\n", " "), "...\n")

    # 6. Hindi Chat
    print("\n[Test 6] Testing Real Gemini Chat in Hindi...")
    hi_res = chat(ChatRequest(
        message="प्लास्टिक की थैलियों के स्थान पर हम क्या उपयोग कर सकते हैं?",
        language="hi"
    ))
    assert hi_res.success is True
    assert hi_res.language == "hi"
    assert len(hi_res.reply) > 20
    print("✓ Hindi Chat Succeeded! Unicode preview:")
    print("  ", hi_res.reply[:140].replace("\n", " "), "...\n")

    # 7. Follow-up Context Maintenance
    print("\n[Test 7] Testing Conversation History / Follow-up...")
    history = [
        ChatMessage(role="user", content="I live in an apartment and want to start solar energy."),
        ChatMessage(role="model", content="You can explore community solar or rooftop solar if the apartment association permits.")
    ]
    context_res = chat(ChatRequest(
        message="What if rooftop is not accessible? What are my alternatives?",
        language="en",
        history=history
    ))
    assert context_res.success is True
    assert len(context_res.reply) > 40
    print("✓ Conversation Context Succeeded! Reply preview:")
    print("  ", context_res.reply[:140].replace("\n", " "), "...\n")

    print("==================================================")
    print("       ALL BACKEND END-TO-END TESTS PASSED!       ")
    print("==================================================")


if __name__ == "__main__":
    run_tests()
