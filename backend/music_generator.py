
import os
import time
import numpy as np
import torch

from scipy.io.wavfile import write
from transformers import AutoProcessor, MusicgenForConditionalGeneration

MODEL_ID = "facebook/musicgen-small"

processor = None
model = None
device = "cuda:0" if torch.cuda.is_available() else "cpu"
sample_rate = 32000

EMOTION_PROMPTS = {
    "happy": (
        "Uplifting joyful instrumental music, bright piano melodies, "
        "cheerful acoustic guitar, lively percussion and warm strings. "
        "Positive energetic atmosphere. No vocals."
    ),
    "sad": (
        "Emotional melancholic instrumental music, gentle piano, "
        "soft strings, slow expressive melody and atmospheric textures. "
        "Reflective and soothing mood. No vocals."
    ),
    "angry": (
        "Intense powerful instrumental music, dramatic orchestral strings, "
        "strong percussion, deep cinematic drums and energetic rhythms. "
        "No vocals."
    ),
    "fear": (
        "Suspenseful dark cinematic instrumental music, eerie ambient "
        "textures, mysterious strings, subtle tension and atmospheric sounds. "
        "No vocals."
    ),
    "calm": (
        "Peaceful relaxing instrumental music, gentle piano, soft ambient "
        "pads, delicate acoustic textures and slow flowing melodies. "
        "No vocals."
    ),
    "surprise": (
        "Instrumental cinematic music expressing surprise and wonder, "
        "unexpected melodic changes, bright orchestral textures, "
        "playful rhythmic movement and expressive dynamics. No vocals."
    ),
    "disgust": (
        "Dark unsettling instrumental cinematic music, dissonant strings, "
        "low atmospheric drones, tense textures and dramatic percussion. "
        "No vocals."
    ),
    "neutral": (
        "Balanced neutral instrumental background music, gentle piano, "
        "subtle strings, moderate tempo and smooth atmospheric textures. "
        "No vocals."
    )
}


def load_music_model():
    global processor, model, sample_rate

    if model is None or processor is None:
        processor = AutoProcessor.from_pretrained(MODEL_ID)

        model = MusicgenForConditionalGeneration.from_pretrained(
            MODEL_ID
        ).to(device)

        model.eval()

        sample_rate = model.config.audio_encoder.sampling_rate

    return model, processor


def generate_emotion_music(
    emotion,
    max_new_tokens=1024,
    output_dir="/kaggle/working/generated_music"
):
    emotion = emotion.lower().strip()

    if emotion not in EMOTION_PROMPTS:
        raise ValueError(f"Unsupported emotion: {emotion}")

    music_model, music_processor = load_music_model()

    os.makedirs(output_dir, exist_ok=True)

    inputs = music_processor(
        text=[EMOTION_PROMPTS[emotion]],
        padding=True,
        return_tensors="pt"
    ).to(device)

    start_time = time.time()

    with torch.inference_mode():
        audio_values = music_model.generate(
            **inputs,
            max_new_tokens=max_new_tokens
        )

    generation_time = time.time() - start_time

    audio = audio_values[0, 0].cpu().numpy().astype(np.float32)

    duration = len(audio) / sample_rate

    filename = os.path.join(
        output_dir,
        f"sentiosynth_{emotion}_generated.wav"
    )

    write(filename, sample_rate, audio)

    rtf = generation_time / duration if duration > 0 else 0

    return {
        "emotion": emotion,
        "duration": round(duration, 2),
        "generation_time": round(generation_time, 2),
        "rtf": round(rtf, 2),
        "filename": filename
    }
