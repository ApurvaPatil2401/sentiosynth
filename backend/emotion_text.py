
from transformers import pipeline

TEXT_MODEL = "bhadresh-savani/distilbert-base-uncased-emotion"

text_emotion_model = None

def load_text_model():
    global text_emotion_model

    if text_emotion_model is None:
        text_emotion_model = pipeline(
        "text-classification",
        model=TEXT_MODEL,
        top_k=None,
        device=-1
    )

    return text_emotion_model


def detect_text_emotion(text):
    if not text or not text.strip():
        raise ValueError("Text input cannot be empty.")

    classifier = load_text_model()

    predictions = classifier(text)[0]
    predictions = sorted(
        predictions,
        key=lambda x: x["score"],
        reverse=True
    )

    top = predictions[0]

    emotion_mapping = {
        "joy": "happy",
        "love": "happy",
        "sadness": "sad",
        "anger": "angry",
        "fear": "fear",
        "surprise": "surprise"
    }

    return {
        "emotion": emotion_mapping.get(top["label"], "unknown"),
        "confidence": round(float(top["score"]), 4),
        "raw_label": top["label"]
    }
