import logging
from pathlib import Path
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from google.genai.errors import APIError, ClientError

from app.config import GEMINI_MODEL
from app.schemas import ChatRequest, ChatResponse, HealthResponse
from app.ai_service import generate_reply

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("ecolife.main")

app = FastAPI(
    title="EcoLife AI",
    description="Multilingual Sustainable Living Assistant API",
    version="1.0.0"
)

# CORS configuration to allow local frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "*"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

FRONTEND_DIR = Path(__file__).resolve().parents[2] / "frontend" / "dist"


@app.get("/", summary="EcoLife AI Website")
def home():
    index_file = FRONTEND_DIR / "index.html"

    if index_file.exists():
        return FileResponse(index_file)

    return {
        "success": True,
        "message": "Welcome to EcoLife AI"
    }


@app.get("/health", response_model=HealthResponse, summary="Service health check")
def health():
    return {
        "status": "healthy",
        "model": GEMINI_MODEL
    }


@app.post("/api/chat", response_model=ChatResponse, summary="Send message to EcoLife AI")
def chat(request: ChatRequest):
    user_msg = request.message.strip()
    if not user_msg:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Message cannot be empty."
        )

    if request.language not in ["en", "kn", "hi"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Supported languages: 'en' (English), 'kn' (Kannada), 'hi' (Hindi)."
        )

    try:
        reply = generate_reply(
            message=user_msg,
            language=request.language,
            history=request.history
        )

        return ChatResponse(
            success=True,
            reply=reply,
            language=request.language
        )

    except RuntimeError as e:
        logger.error(f"Runtime configuration error: {e}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI service is currently unavailable. Please check backend configuration."
        )

    except ClientError as e:
        err_str = str(e)
        logger.error(f"Gemini ClientError: {err_str[:200]}")
        if "429" in err_str or "RESOURCE_EXHAUSTED" in err_str:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Gemini API rate limit or quota exceeded. Please wait a moment and try again."
            )
        elif "400" in err_str or "INVALID_ARGUMENT" in err_str:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid request or API credentials error."
            )
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="AI service returned an upstream error. Please try again."
        )

    except APIError as e:
        logger.error(f"Gemini APIError: {str(e)[:200]}")
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Upstream AI provider error. Please try again."
        )

    except Exception as e:
        logger.error(f"Unhandled exception in /api/chat: {type(e).__name__}: {str(e)[:200]}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred while processing your request."
        )

# Serve the compiled React frontend
if FRONTEND_DIR.is_dir():
    app.mount(
        "/",
        StaticFiles(directory=str(FRONTEND_DIR), html=True),
        name="frontend"
    )