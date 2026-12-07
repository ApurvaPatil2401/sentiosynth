
import os
import requests
from dotenv import load_dotenv

load_dotenv()

MUSICGEN_API_URL = os.getenv("MUSICGEN_API_URL")
MUSICGEN_API_KEY = os.getenv("MUSICGEN_API_KEY")


def generate_remote_music(emotion, max_new_tokens=1024):

    if not MUSICGEN_API_URL:
        raise RuntimeError("MusicGen API URL is not configured.")

    if not MUSICGEN_API_KEY:
        raise RuntimeError("MusicGen API key is not configured.")

    url = f"{MUSICGEN_API_URL.rstrip('/')}/generate"

    headers = {
        "x-api-key": MUSICGEN_API_KEY
    }

    payload = {
        "emotion": emotion,
        "max_new_tokens": max_new_tokens
    }

    try:
        response = requests.post(
            url,
            headers=headers,
            json=payload,
            timeout=300
        )

        response.raise_for_status()

        return {
            "audio": response.content,
            "emotion": response.headers.get("X-Emotion"),
            "duration": response.headers.get("X-Audio-Duration"),
            "generation_time": response.headers.get("X-Generation-Time"),
            "rtf": response.headers.get("X-RTF"),
            "content_type": response.headers.get(
                "Content-Type", "audio/wav"
            )
        }

    except requests.exceptions.Timeout:
        raise RuntimeError("MusicGen generation timed out.")

    except requests.exceptions.RequestException as e:
        raise RuntimeError(f"Remote MusicGen API failed: {str(e)}")
