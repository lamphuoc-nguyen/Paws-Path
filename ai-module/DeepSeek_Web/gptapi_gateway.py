"""
GPT API Gateway — OpenAI-Compatible
A clean FastAPI proxy that sits in front of the DeepSeek Flask server (server.py).

Your other projects connect to this gateway as if it were the OpenAI API:
  GPTAPI_API_KEY=<your-GPTAPI_API_KEY>
  GPTAPI_MODEL=gpt-4o
  GPTAPI_BASE_URL=http://localhost:8005/v1
"""

import os
import sys

# ── Load .env manually (no python-dotenv dependency required) ──────────────
def _load_env():
    env_path = os.path.join(os.path.dirname(__file__), ".env")
    if not os.path.exists(env_path):
        return
    with open(env_path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            parts = line.split("=", 1)
            if len(parts) != 2:
                continue
            key, val = parts[0].strip(), parts[1].strip()
            if (val.startswith('"') and val.endswith('"')) or \
               (val.startswith("'") and val.endswith("'")):
                val = val[1:-1]
            os.environ.setdefault(key, val)

_load_env()

import hmac
import json
import time
import uuid
import asyncio
import httpx
from typing import List, Optional, Dict, Any, AsyncIterator

from fastapi import FastAPI, Depends, HTTPException, Request, status
from fastapi.responses import StreamingResponse, JSONResponse
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ============================================================
# CONFIG  (all overridable via .env)
# ============================================================

GPTAPI_API_KEY      = os.environ.get("GPTAPI_API_KEY", "")
GPTAPI_PORT         = int(os.environ.get("GPTAPI_PORT", "8005"))
DEEPSEEK_SERVER_URL = os.environ.get("DEEPSEEK_SERVER_URL", "http://localhost:5001")
DEEPSEEK_API_KEY    = os.environ.get("API_KEY", "")

# No public default keys: the old defaults were in the docs, so anyone could use the gateway
for _name, _value in (("GPTAPI_API_KEY", GPTAPI_API_KEY), ("API_KEY", DEEPSEEK_API_KEY)):
    if not _value:
        raise RuntimeError(f"{_name} is not set in .env. Generate one with: openssl rand -hex 32")

# Model name aliases — maps GPT/other names → DeepSeek model names
MODEL_ALIASES: Dict[str, str] = {
    # OpenAI GPT aliases
    "gpt-4o":            "deepseek-v4-flash",
    "gpt-4o-mini":       "deepseek-v4-flash",
    "gpt-4":             "deepseek-v4-flash",
    "gpt-4-turbo":       "deepseek-v4-flash",
    "gpt-3.5-turbo":     "deepseek-v4-flash",
    "o1":                "deepseek-reasoner",
    "o1-mini":           "deepseek-reasoner",
    "o3":                "deepseek-v4-pro",
    "o3-mini":           "deepseek-v4-pro",
    # Qwen aliases
    "qwen-plus":                  "deepseek-v4-flash",
    "qwen-turbo":                 "deepseek-v4-flash",
    "qwen-max":                   "deepseek-v4-pro",
    "qwen2.5-coder-32b-instruct": "deepseek-v4-flash",
    "qwen2.5-72b-instruct":       "deepseek-v4-pro",
}

AVAILABLE_MODELS = [
    "gpt-4o", "gpt-4o-mini", "gpt-4", "gpt-4-turbo", "gpt-3.5-turbo",
    "o1", "o1-mini", "o3", "o3-mini",
    "deepseek-v4-flash", "deepseek-v4-pro", "deepseek-chat",
    "deepseek-reasoner", "deepseek-r1", "deepseek-v3",
]

def resolve_model(model: str) -> str:
    """Map external model name → internal DeepSeek model name."""
    return MODEL_ALIASES.get(model.strip().lower(), model.strip())

# ============================================================
# FASTAPI APP
# ============================================================

app = FastAPI(
    title="GPT API Gateway",
    description="OpenAI-compatible API gateway that proxies to DeepSeek.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer(auto_error=False)

# ============================================================
# AUTH
# ============================================================

def _mask(key: str) -> str:
    """Show only the last 4 characters of a key in logs."""
    return "*" * max(len(key) - 4, 0) + key[-4:]


def verify_api_key(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
):
    """Validate the incoming Bearer token against GPTAPI_API_KEY."""
    token = credentials.credentials if credentials else None
    if not token or not hmac.compare_digest(token.encode(), GPTAPI_API_KEY.encode()):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={"error": {"message": "Invalid API key.", "type": "invalid_request_error"}},
            headers={"WWW-Authenticate": "Bearer"},
        )
    return token

# ============================================================
# REQUEST / RESPONSE MODELS  (OpenAI spec)
# ============================================================

class ChatMessage(BaseModel):
    role: str
    content: Any  # str or list[dict] for vision

class ChatCompletionRequest(BaseModel):
    model: str
    messages: List[ChatMessage]
    temperature: Optional[float] = None
    stream: Optional[bool] = False
    max_tokens: Optional[int] = None
    top_p: Optional[float] = None
    # Pass-through for extra vendor fields (e.g. {"thinking": false})
    extra_body: Optional[Dict[str, Any]] = None

# ============================================================
# INTERNAL HELPERS
# ============================================================

def _build_upstream_payload(req: ChatCompletionRequest) -> Dict[str, Any]:
    """Convert the incoming request into a payload for server.py."""
    resolved = resolve_model(req.model)
    payload: Dict[str, Any] = {
        "model":    resolved,
        "messages": [m.model_dump() for m in req.messages],
        "stream":   req.stream or False,
    }
    if req.temperature is not None:
        payload["temperature"] = req.temperature
    if req.max_tokens is not None:
        payload["max_tokens"] = req.max_tokens
    if req.top_p is not None:
        payload["top_p"] = req.top_p
    # Merge extra_body fields at top level (e.g. thinking flag)
    if req.extra_body:
        payload.update(req.extra_body)
    return payload

def _upstream_headers() -> Dict[str, str]:
    return {
        "Authorization": f"Bearer {DEEPSEEK_API_KEY}",
        "Content-Type":  "application/json",
    }

async def _stream_proxy(url: str, payload: dict) -> AsyncIterator[str]:
    """Async generator that forwards SSE chunks from server.py to the caller."""
    async with httpx.AsyncClient(timeout=None) as client:
        async with client.stream(
            "POST", url, json=payload, headers=_upstream_headers()
        ) as resp:
            resp.raise_for_status()
            async for line in resp.aiter_lines():
                if line:
                    yield line + "\n"
            yield "\n"  # final blank line

# ============================================================
# ROUTES
# ============================================================

@app.get("/health", tags=["Utility"])
@app.get("/healthz", tags=["Utility"])
def health_check():
    return {"status": "ok", "gateway": "GPT API Gateway", "upstream": DEEPSEEK_SERVER_URL}


@app.get("/v1/models", tags=["Models"])
@app.get("/models", tags=["Models"])
def list_models(_: str = Depends(verify_api_key)):
    """Return the list of available model IDs (OpenAI format)."""
    now = int(time.time())
    data = [
        {"id": m, "object": "model", "created": now, "owned_by": "gptapi-gateway"}
        for m in AVAILABLE_MODELS
    ]
    return {"object": "list", "data": data}


@app.post("/v1/chat/completions", tags=["Chat"])
@app.post("/chat/completions", tags=["Chat"])
async def chat_completions(
    req: ChatCompletionRequest,
    _: str = Depends(verify_api_key),
):
    """
    OpenAI-compatible chat completions endpoint.
    Forwards to the DeepSeek server and returns the response.
    Supports both stream=True and stream=False.
    """
    upstream_url = f"{DEEPSEEK_SERVER_URL}/v1/chat/completions"
    payload = _build_upstream_payload(req)

    # ── STREAMING ──────────────────────────────────────────────
    if req.stream:
        return StreamingResponse(
            _stream_proxy(upstream_url, payload),
            media_type="text/event-stream",
            headers={
                "Cache-Control":     "no-cache",
                "X-Accel-Buffering": "no",
                "Connection":        "keep-alive",
            },
        )

    # ── NON-STREAMING ──────────────────────────────────────────
    async with httpx.AsyncClient(timeout=120.0) as client:
        try:
            resp = await client.post(
                upstream_url, json=payload, headers=_upstream_headers()
            )
            resp.raise_for_status()
            return resp.json()

        except httpx.HTTPStatusError as exc:
            raise HTTPException(
                status_code=exc.response.status_code,
                detail=f"DeepSeek server error: {exc.response.text}",
            )
        except httpx.RequestError as exc:
            raise HTTPException(
                status_code=503,
                detail=(
                    f"Cannot reach DeepSeek server at {DEEPSEEK_SERVER_URL}. "
                    f"Is server.py running? ({exc})"
                ),
            )

# ============================================================
# MAIN
# ============================================================

if __name__ == "__main__":
    import uvicorn

    host = os.environ.get("HOST", "0.0.0.0")
    display_host = "localhost" if host == "0.0.0.0" else host

    print("=" * 55)
    print("  GPT API Gateway — OpenAI Compatible")
    print("=" * 55)
    print(f"  Base URL  : http://{display_host}:{GPTAPI_PORT}/v1")
    print(f"  API Key   : {_mask(GPTAPI_API_KEY)}")
    print(f"  Models    : http://{display_host}:{GPTAPI_PORT}/v1/models")
    print(f"  Docs      : http://{display_host}:{GPTAPI_PORT}/docs")
    print(f"  Upstream  : {DEEPSEEK_SERVER_URL}")
    print("=" * 55)
    print("  Connect your project with:")
    print("    GPTAPI_API_KEY   = <value of GPTAPI_API_KEY in .env>")
    print(f"    GPTAPI_BASE_URL  = http://{display_host}:{GPTAPI_PORT}/v1")
    print(f"    GPTAPI_MODEL     = gpt-4o")
    print("=" * 55)

    uvicorn.run("gptapi_gateway:app", host=host, port=GPTAPI_PORT, reload=True)
