import hmac
import os
import time
import uuid
from typing import List, Optional, Dict, Any
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="Meejob API Gateway", version="1.0.0")

# Enable CORS for the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer()

# Key clients must send to this gateway. Required: without it anyone could use the gateway.
MEEJOB_API_KEY = os.environ.get("MEEJOB_API_KEY", "")
if not MEEJOB_API_KEY:
    raise RuntimeError("MEEJOB_API_KEY is not set. Generate one with: openssl rand -hex 32")

# Key of the internal DeepSeek Flask server (server.py reads the same API_KEY variable)
DEEPSEEK_API_KEY = os.environ.get("API_KEY", "")

# --- Security ---
def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    if not token or not hmac.compare_digest(token.encode(), MEEJOB_API_KEY.encode()):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return token

# --- Pydantic Models for OpenAI Spec ---
class ChatMessage(BaseModel):
    role: str
    content: str

class ChatCompletionRequest(BaseModel):
    model: str
    messages: List[ChatMessage]
    extra_body: Optional[Dict[str, Any]] = None
    temperature: Optional[float] = 1.0
    stream: Optional[bool] = False

class ChatCompletionResponseChoiceMessage(BaseModel):
    role: str
    content: str

class ChatCompletionResponseChoice(BaseModel):
    index: int
    message: ChatCompletionResponseChoiceMessage
    finish_reason: str

class ChatCompletionUsage(BaseModel):
    prompt_tokens: int
    completion_tokens: int
    total_tokens: int

class ChatCompletionResponse(BaseModel):
    id: str
    object: str = "chat.completion"
    created: int
    model: str
    choices: List[ChatCompletionResponseChoice]
    usage: ChatCompletionUsage

# --- Routes ---
@app.get("/health")
def health_check():
    return {"status": "ok"}

import httpx

@app.post("/v1/chat/completions")
async def create_chat_completion(
    request: ChatCompletionRequest,
    token: str = Depends(verify_token)
):
    """
    Proxy implementation that forwards requests to DeepSeek Flask Server on port 5001.
    """
    deepseek_url = "http://localhost:5001/v1/chat/completions"
    
    # Convert Pydantic model back to a dictionary payload
    payload = request.model_dump(exclude_none=True)
    
    # The internal Flask server expects the secret key configured in its .env
    headers = {
        "Authorization": f"Bearer {DEEPSEEK_API_KEY}",
        "Content-Type": "application/json"
    }
    
    # Make the async request to the Flask server
    async with httpx.AsyncClient(timeout=120.0) as client:
        try:
            response = await client.post(deepseek_url, json=payload, headers=headers)
            response.raise_for_status()
            
            # Return the exact response from DeepSeek directly to the client
            return response.json()
            
        except httpx.HTTPStatusError as exc:
            raise HTTPException(
                status_code=exc.response.status_code, 
                detail=f"DeepSeek Server Error: {exc.response.text}"
            )
        except httpx.RequestError as exc:
            raise HTTPException(
                status_code=503, 
                detail=f"Failed to connect to DeepSeek server at port 5001. Is it running? Error: {exc}"
            )

if __name__ == "__main__":
    import uvicorn
    # Run via script: python meejob_gateway.py
    uvicorn.run("meejob_gateway:app", host="0.0.0.0", port=8000, reload=True)
