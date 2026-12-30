from app.ai.ollama_provider import OllamaProvider
from app.ai.provider import AIProvider, MockAIProvider
from app.core.config import settings


def get_ai_provider() -> AIProvider:

    provider = settings.ai_provider.strip().lower()

    if provider == "mock":
        return MockAIProvider()

    if provider == "ollama":
        return OllamaProvider()

    if provider == "gemini":
        from app.ai.gemini_provider import GeminiProvider

        return GeminiProvider()

    raise ValueError(
        f"Unsupported AI provider: {provider}"
    )