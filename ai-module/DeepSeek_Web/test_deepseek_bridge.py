import os
import asyncio
from openai import AsyncOpenAI

# Initialize the client using os.environ to automatically pick up Docker Compose variables.
# The OpenAI library inherently looks for OPENAI_API_KEY and OPENAI_BASE_URL,
# but pulling them explicitly via os.environ guarantees we have visibility and control.
client = AsyncOpenAI(
    api_key=os.environ["OPENAI_API_KEY"],  # set to the gateway's GPTAPI_API_KEY
    base_url=os.environ.get("OPENAI_BASE_URL", "http://deepseek-gateway:8005/v1")
)

async def test_deepseek_bridge():
    """
    Test function to ensure the AI Tour Guide can communicate with the DeepSeek bridge.
    """
    prompt = "Give me a quick 2-sentence tour guide introduction to the Colosseum in Rome."
    print(f"Sending prompt via bridge to DeepSeek: '{prompt}'\n")

    try:
        # Create completion call
        response = await client.chat.completions.create(
            model="deepseek-chat",  # Adjust model name to match what your gateway expects
            messages=[
                {"role": "system", "content": "You are an expert AI Tour Guide."},
                {"role": "user", "content": prompt}
            ],
            # CRITICAL: Disables internal thinking metadata formatting to keep response clean
            extra_body={"thinking": False} 
        )
        
        # Extract and print response
        content = response.choices[0].message.content
        print("Response received from DeepSeek:")
        print("-" * 40)
        print(content)
        print("-" * 40)

    except Exception as e:
        print(f"Failed to communicate with DeepSeek bridge: {e}")

# If you want to test this snippet directly
if __name__ == "__main__":
    asyncio.run(test_deepseek_bridge())
