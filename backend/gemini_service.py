"""
Gemini API integration for agricultural query responses.
Uses google-genai (new official SDK); answers only agriculture-related questions.
"""
import os


def _get_gemini_response(query: str) -> dict | None:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return None

    try:
        from google import genai
        from google.genai import types
    except ImportError:
        return None

    system_instruction = (
        "You are an agricultural advisory assistant for farmers. "
        "Only answer questions related to agriculture, farming, crops, livestock, soil, irrigation, pests, or diseases. "
        "If the question is not related to agriculture, politely decline and ask the user to ask an agriculture-related question. "
        "Give concise, practical, actionable advice. Mention specific recommendations (chemicals, doses, practices) when relevant. "
        "Write in clear, simple language suitable for farmers."
    )

    try:
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model="gemini-2.0-flash",
            contents=query,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                max_output_tokens=512,
                temperature=0.3,
            ),
        )
        text = (response.text or "").strip()
        if not text:
            return None

        context = _infer_crop_context(query)
        return {
            "response": text,
            "context": context,
            "score": 90,
        }
    except Exception as e:
        print(f"[gemini_service] Gemini call failed: {e}")
        return None


def _infer_crop_context(query: str) -> str:
    """Infer a short crop/context label from the query for display."""
    lower = query.lower()
    if "cotton" in lower:
        return "Cotton"
    if "wheat" in lower:
        return "Wheat"
    if "rice" in lower:
        return "Rice"
    if "potato" in lower:
        return "Potato"
    if "tomato" in lower:
        return "Tomato"
    if "chilli" in lower or "chili" in lower:
        return "Chilli"
    if "maize" in lower or "corn" in lower:
        return "Maize"
    if "sugarcane" in lower:
        return "Sugarcane"
    if "groundnut" in lower or "peanut" in lower:
        return "Groundnut"
    return "General Agriculture"


def get_agricultural_response(query: str, fallback_get_mock_response) -> dict:
    """
    Get response from Gemini if API key is set and call succeeds;
    otherwise use the fallback (e.g. mock_retrieval.get_mock_response).
    Returns dict with keys: response, context, score.
    """
    result = _get_gemini_response(query)
    if result is not None:
        return result
    return fallback_get_mock_response(query)
