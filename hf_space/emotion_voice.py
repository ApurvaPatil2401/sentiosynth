
from transformers import pipeline
import numpy as np

VOICE_MODEL = "superb/wav2vec2-base-superb-er"

voice_emotion_model = None


def load_voice_model():
    global voice_emotion_model

    if voice_emotion_model is None:
        voice_emotion_model = pipeline(
            "audio-classification",
            model=VOICE_MODEL,
            device=-1
        )

    return voice_emotion_model


def detect_voice_emotion(audio, sampling_rate=16000):
    if audio is None:
        raise ValueError("Audio input cannot be empty.")

    audio = np.asarray(audio, dtype=np.float32)

    if audio.size == 0:
        raise ValueError("Audio input cannot be empty.")

    if not np.isfinite(audio).all():
        raise ValueError("Audio contains invalid values.")

    classifier = load_voice_model()

    predictions = classifier({
        "raw": audio,
        "sampling_rate": sampling_rate
    })

    predictions = sorted(
        predictions,
        key=lambda x: x["score"],
        reverse=True
    )

    top = predictions[0]

    emotion_mapping = {
        "sad": "sad",
        "hap": "happy",
        "ang": "angry",
        "neu": "neutral"
    }

    return {
        "emotion": emotion_mapping.get(
            top["label"], "unknown"
        ),
        "confidence": round(float(top["score"]), 4),
        "raw_label": top["label"],
        "all_predictions": predictions
    }
