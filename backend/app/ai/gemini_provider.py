from google import genai
from google.genai import types

from app.ai.provider import AIProvider
from app.core.config import settings


class GeminiProvider(AIProvider):

    def generate(self, prompt: str) -> str:

        if not settings.gemini_api_key.strip():
            raise RuntimeError(
                "GEMINI_API_KEY is not configured."
            )

        client = genai.Client(
            api_key=settings.gemini_api_key,
        )

        try:
            response = client.models.generate_content(
                model=settings.gemini_model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                ),
            )

            result = response.text

            if not result or not result.strip():
                raise RuntimeError(
                    "Gemini returned an empty response."
                )

            return result.strip()

        finally:
            client.close()