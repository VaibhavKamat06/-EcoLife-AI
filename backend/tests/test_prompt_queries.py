import urllib.request
import json

tests = [
    ("en", "How can I reduce plastic waste?"),
    ("kn", "ಪ್ಲಾಸ್ಟಿಕ್ ಬಳಕೆಯನ್ನು ಹೇಗೆ ಕಡಿಮೆ ಮಾಡಬಹುದು?"),
    ("hi", "मैं पानी कैसे बचा सकता हूँ?")
]

print("=== VERIFYING SECTION 6 MULTILINGUAL QUERIES ===")
for lang, msg in tests:
    print(f"\nSending [{lang}]: {msg}")
    req = urllib.request.Request(
        "http://127.0.0.1:8000/api/chat",
        data=json.dumps({"message": msg, "language": lang}).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST"
    )
    with urllib.request.urlopen(req, timeout=45) as resp:
        data = json.loads(resp.read().decode("utf-8"))
        assert data["success"] is True
        assert data["language"] == lang
        preview = data["reply"].replace("\n", " ")[:140]
        print(f"Status: 200 OK | Language: {data['language']}")
        print(f"Reply: {preview}...")

print("\n=== ALL 3 MULTILINGUAL QUERIES VERIFIED SUCCESSFULLY! ===")
