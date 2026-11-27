from typing import List, Optional, Literal
from pydantic import BaseModel, Field


class ChatMessage(BaseModel):
    role: str = Field(..., description="Role: 'user' or 'model' / 'assistant'")
    content: str = Field(..., description="Message text")


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000, description="User prompt")
    language: str = Field(default="en", description="Language code: 'en', 'kn', 'hi'")
    history: Optional[List[ChatMessage]] = Field(default_factory=list, description="Recent conversation turns")


class ChatResponse(BaseModel):
    success: bool
    reply: str
    language: str


class HealthResponse(BaseModel):
    status: str
    model: str
