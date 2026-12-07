
from transformers import pipeline

MODEL_ID = "bhadresh-savani/distilbert-base-uncased-emotion"

print("Loading SentioSynth text emotion model...")

classifier = pipeline(
    "text-classification",
    model=MODEL_ID,
    top_k=None,
    device=-1
)

emotion_mapping = {
    "joy": "happy",
    "love": "happy",
    "sadness": "sad",
    "anger": "angry",
    "fear": "fear",
    "surprise": "surprise"
}

test_sentences = [
    "I am extremely happy today!",
    "I feel very lonely and sad.",
    "I am furious about what happened.",
    "I am scared about the situation.",
    "I am surprised by this wonderful news."
]

print("\nSENTIOSYNTH TEXT EMOTION RESULTS\n")

for sentence in test_sentences:
    predictions = classifier(sentence)[0]
    top = max(predictions, key=lambda x: x["score"])

    print("Text:", sentence)
    print("Detected:", emotion_mapping.get(top["label"], "unknown"))
    print("Confidence:", round(float(top["score"]), 4))
    print("-" * 50)
