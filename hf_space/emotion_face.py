
from transformers import pipeline
from PIL import Image

FACE_MODEL = "trpakov/vit-face-expression"

face_emotion_model = None


def load_face_model():
    global face_emotion_model

    if face_emotion_model is None:
        face_emotion_model = pipeline(
            "image-classification",
            model=FACE_MODEL,
            device=-1
        )

    return face_emotion_model


def detect_face_emotion(image):
    if image is None:
        raise ValueError("Image input cannot be empty.")

    if not isinstance(image, Image.Image):
        image = Image.open(image)

    image = image.convert("RGB")

    classifier = load_face_model()

    predictions = classifier(image, top_k=7)

    predictions = sorted(
        predictions,
        key=lambda x: x["score"],
        reverse=True
    )

    top = predictions[0]

    return {
        "emotion": top["label"],
        "confidence": round(float(top["score"]), 4),
        "all_predictions": predictions
    }
