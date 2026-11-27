# EcoLife AI – Multilingual Sustainable Living Assistant

A full-stack, responsive AI chatbot application designed to guide users toward eco-friendly living, waste management, recycling, renewable energy, water conservation, electricity conservation, and climate change awareness.

EcoLife AI features native multilingual intelligence in **English**, **Kannada (ಕನ್ನಡ)**, and **Hindi (हिन्दी)** with browser-based voice input and voice output.

---

## Architecture & Technology Stack

### Frontend
- **Framework:** React 19 with Vite
- **Styling:** CSS3 variables, dark and light theme, responsive flex/grid layouts
- **Icons:** Lucide React
- **Voice Input:** Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`)
- **Voice Output:** Browser Speech Synthesis API (`window.speechSynthesis`)
- **Persistence:** Browser `localStorage` for chat history and preferences

### Backend
- **Framework:** FastAPI
- **Server:** Uvicorn
- **Validation:** Pydantic v2
- **Environment:** `python-dotenv`
- **AI SDK:** Official Google GenAI Python SDK (`google-genai`)
- **AI Model:** Google Gemini (`gemini-3.5-flash` with dynamic fallback support)

---

## Directory Structure

```text
EcoLife-AI/
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx              # Brand, theme toggle, backend status, language dropdown
│   │   │   ├── Sidebar.jsx             # Conversation history list, New Chat, Delete, Eco tips
│   │   │   ├── ChatWindow.jsx          # Conversation thread, welcome hero, prompt cards
│   │   │   ├── ChatMessage.jsx         # User & AI bubbles, markdown renderer, TTS & copy buttons
│   │   │   ├── ChatInput.jsx           # Auto-resizing textarea, mic button, send button
│   │   │   ├── LanguageSelector.jsx    # Language selection dropdown (EN, KN, HI)
│   │   │   └── VoiceControls.jsx       # Floating live listening & speaking activity bar
│   │   ├── hooks/
│   │   │   ├── useSpeechRecognition.js # Microphone speech-to-text hook with locale mapping
│   │   │   └── useSpeechSynthesis.js   # Text-to-speech hook with voice matching & markdown stripping
│   │   ├── services/
│   │   │   └── api.js                  # Fetch API client for /health and /api/chat
│   │   ├── i18n/
│   │   │   └── translations.js         # Local UI translations for English, Kannada & Hindi
│   │   ├── App.jsx                     # State manager, history persistence, theme & language
│   │   ├── App.css                     # Complete styles, animations, responsive breakpoints
│   │   ├── index.css                   # CSS design tokens & dark/light mode palette
│   │   └── main.jsx                    # Vite React entry point
│   ├── .env                            # Frontend environment configuration
│   ├── .env.example
│   └── package.json
│
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                     # FastAPI application, CORS, routers & exception handlers
│   │   ├── config.py                   # Environment loader, API key & model definitions
│   │   ├── ai_service.py               # Google GenAI SDK integration with system instructions
│   │   └── schemas.py                  # Pydantic request & response models
│   ├── tests/
│   │   ├── test_backend.py             # Endpoint unit & validation tests
│   │   └── test_end_to_end.py          # Multilingual end-to-end Gemini verification
│   ├── .env                            # Backend API credentials
│   ├── .env.example
│   └── requirements.txt                # Backend dependencies
│
├── .gitignore
└── README.md
```

---

## Installation & Setup

### 1. Prerequisites
- **Node.js** (v18+) and `npm`
- **Python** (3.10+)
- **Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/)

---

### 2. Backend Setup

1. Navigate to the backend directory:
   ```powershell
   cd D:\EcoLife-AI\backend
   ```

2. Activate the virtual environment:
   ```powershell
   .\venv\Scripts\Activate.ps1
   ```

3. Install requirements (if setting up fresh):
   ```powershell
   pip install -r requirements.txt
   ```

4. Configure `.env` in `backend/.env`:
   ```env
   GEMINI_API_KEY=YOUR_GEMINI_API_KEY
   GEMINI_MODEL=gemini-3.5-flash
   ```

5. Run the backend server:
   ```powershell
   python -m uvicorn app.main:app --reload --port 8000
   ```

   - **API Root:** `http://127.0.0.1:8000/`
   - **Health Check:** `http://127.0.0.1:8000/health`
   - **Interactive API Docs (Swagger):** `http://127.0.0.1:8000/docs`

---

### 3. Frontend Setup

1. Open a new terminal and navigate to the frontend directory:
   ```powershell
   cd D:\EcoLife-AI\frontend
   ```

2. Install dependencies:
   ```powershell
   npm install
   ```

3. Configure `.env` in `frontend/.env`:
   ```env
   VITE_API_BASE_URL=http://127.0.0.1:8000
   ```

4. Start the Vite development server:
   ```powershell
   npm run dev
   ```

5. Open your browser at:
   ```
   http://localhost:5173
   ```

---

## API Endpoints

### `GET /`
Returns a welcome message confirming the API is operational.
```json
{
  "success": true,
  "message": "Welcome to EcoLife AI – Multilingual Sustainable Living Assistant"
}
```

### `GET /health`
Returns backend health and the active Gemini model name.
```json
{
  "status": "healthy",
  "model": "gemini-3.5-flash"
}
```

### `POST /api/chat`
Sends a user message with recent conversation history and language code to Gemini.

**Request:**
```json
{
  "message": "How can I conserve water at home?",
  "language": "en",
  "history": [
    { "role": "user", "content": "Hello" },
    { "role": "model", "content": "Hello! How can I help you live sustainably?" }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "reply": "Here are 3 practical ways to conserve water...",
  "language": "en"
}
```

---

## Multilingual Support Matrix

| Language | Code | Speech Locale | UI Localization | Gemini Generation |
|---|---|---|---|---|
| English | `en` | `en-IN` / `en-US` | Yes | Yes |
| Kannada (ಕನ್ನಡ) | `kn` | `kn-IN` | Yes | Yes (Native Unicode) |
| Hindi (हिन्दी) | `hi` | `hi-IN` | Yes | Yes (Native Unicode) |

---

## Running the Automated Test Suite

Run the full end-to-end verification script:
```powershell
cd D:\EcoLife-AI\backend
.\venv\Scripts\python.exe tests/test_end_to_end.py
```
This tests:
1. Root endpoint availability
2. Health check endpoint
3. Empty message validation rejection (HTTP 400)
4. Unsupported language validation rejection (HTTP 400)
5. Real Gemini generation in English
6. Real Gemini generation in Kannada
7. Real Gemini generation in Hindi
8. Multi-turn conversation context retention
