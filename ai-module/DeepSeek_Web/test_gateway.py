"""
Test client for the GPT API Gateway.
Mirrors the exact pattern used in production projects:

  GPTAPI_API_KEY=<your-GPTAPI_API_KEY>
  GPTAPI_MODEL=gpt-4o
  GPTAPI_BASE_URL=http://localhost:8005/v1
"""

import asyncio
import os
from openai import AsyncOpenAI
from pydantic import BaseModel


class Settings:
    gptapi_api_key   = os.environ["GPTAPI_API_KEY"]  # same key as the gateway's .env
    gptapi_base_url  = "http://localhost:8005/v1"
    gptapi_model     = "gpt-4o"   # Will be mapped → deepseek-v4-flash internally

settings = Settings()


class LLMReply(BaseModel):
    text: str
    backend: str
    model: str
    prompt_tokens: int
    completion_tokens: int


async def _chat_gptapi(system_prompt: str, messages: list[dict]) -> LLMReply:
    client = AsyncOpenAI(
        api_key=settings.gptapi_api_key,
        base_url=settings.gptapi_base_url,
    )
    full_messages = [{"role": "system", "content": system_prompt}, *messages]

    response = await client.chat.completions.create(
        model=settings.gptapi_model,
        messages=full_messages,
        extra_body={"thinking": False},
    )

    text  = response.choices[0].message.content.strip()
    usage = response.usage
    return LLMReply(
        text=text,
        backend="gptapi-gateway",
        model=settings.gptapi_model,
        prompt_tokens=getattr(usage, "prompt_tokens", 0),
        completion_tokens=getattr(usage, "completion_tokens", 0),
    )


async def main():
    system_prompt = "You are a helpful assistant. Answer concisely."
    messages = [
        {"role": "user", "content": "What is the capital of France? Just answer with one word."}
    ]

    print(f"[*] Sending request to {settings.gptapi_base_url} ...")
    print(f"    Model : {settings.gptapi_model} (-> mapped to DeepSeek internally)")

    try:
        reply = await _chat_gptapi(system_prompt, messages)
        print("\n--- LLMReply ---")
        print(f"Backend          : {reply.backend}")
        print(f"Model            : {reply.model}")
        print(f"Prompt tokens    : {reply.prompt_tokens}")
        print(f"Completion tokens: {reply.completion_tokens}")
        print(f"Text             : {reply.text}")
        print("----------------")
    except Exception as e:
        print(f"\n[ERROR] {e}")
        print("Make sure both server.py (port 5001) and gptapi_gateway.py (port 8005) are running.")


if __name__ == "__main__":
    asyncio.run(main())
