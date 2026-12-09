
import spaces
import torch
import numpy as np
from transformers import AutoProcessor, MusicgenForConditionalGeneration

MODEL_ID = "facebook/musicgen-small"

EMOTION_PROMPTS = {
    "happy": "Uplifting joyful instrumental music, bright piano melodies, cheerful acoustic guitar, lively percussion and warm strings. Positive energetic atmosphere. No vocals.",
    "sad": "Emotional melancholic instrumental music, gentle piano, soft strings, slow expressive melody and atmospheric textures. Reflective and soothing mood. No vocals.",
    "angry": "Intense powerful instrumental music, dramatic orchestral strings, strong percussion, deep cinematic drums and energetic rhythms. No vocals.",
    "fear": "Suspenseful dark cinematic instrumental music, eerie ambient textures, mysterious strings, subtle tension and atmospheric sounds. No vocals.",
    "calm": "Peaceful relaxing instrumental music, gentle piano, soft ambient pads, delicate acoustic textures and slow flowing melodies. No vocals.",
    "surprise": "Instrumental cinematic music expressing surprise and wonder, unexpected melodic changes, bright orchestral textures, playful rhythmic movement and expressive dynamics. No vocals.",
    "disgust": "Dark unsettling instrumental cinematic music, dissonant strings, low atmospheric drones, tense textures and dramatic percussion. No vocals.",
    "neutral": "Balanced neutral instrumental background music, gentle piano, subtle strings, moderate tempo and smooth atmospheric textures. No vocals."
}

# Load model once when the Space starts.
processor = AutoProcessor.from_pretrained(MODEL_ID)
model = MusicgenForConditionalGeneration.from_pretrained(MODEL_ID).to("cuda")
model.eval()

SAMPLE_RATE = model.config.audio_encoder.sampling_rate


@spaces.GPU(duration=120)
def generate_emotion_music(emotion):
    """Generate an instrumental music track conditioned on an emotion."""

    emotion = emotion.lower().strip()

    if emotion not in EMOTION_PROMPTS:
        raise ValueError(f"Unsupported emotion: {emotion}")

    inputs = processor(
        text=[EMOTION_PROMPTS[emotion]],
        padding=True,
        return_tensors="pt"
    ).to("cuda")

    with torch.inference_mode():
        audio_values = model.generate(
            **inputs,
            max_new_tokens=768
        )

    audio = (
        audio_values[0, 0]
        .detach()
        .cpu()
        .numpy()
        .astype(np.float32)
    )

    duration = len(audio) / SAMPLE_RATE

    return (
        (SAMPLE_RATE, audio),
        f"Generated {duration:.2f} seconds of {emotion} instrumental music."
    )
