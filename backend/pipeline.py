
import numpy as np
import soundfile as sf

from PIL import Image
from scipy.signal import resample_poly

from emotion_text import detect_text_emotion
from emotion_voice import detect_voice_emotion
from emotion_face import detect_face_emotion

from emotion_fusion import (
    weighted_emotion_fusion,
    get_emotion_decision
)

from music_generator import generate_emotion_music


VALID_EMOTIONS = [
    "happy", "sad", "angry", "fear",
    "surprise", "disgust", "neutral"
]


def run_sentiosynth(
    text=None,
    audio=None,
    image=None,
    sampling_rate=16000,
    confirmed_emotion=None
):
    text_result = None
    voice_result = None
    face_result = None

    # 1. Text emotion detection
    if text is not None and text.strip():
        text_result = detect_text_emotion(text)

    # 2. Voice emotion detection
    if audio is not None:
        if isinstance(audio, (str, bytes)):
            audio, sampling_rate = sf.read(audio)

        audio = np.asarray(audio, dtype=np.float32)

        if audio.ndim == 2:
            audio = audio.mean(axis=1)

        if sampling_rate != 16000:
            audio = resample_poly(
                audio,
                16000,
                sampling_rate
            )
            sampling_rate = 16000

        voice_result = detect_voice_emotion(
            audio,
            sampling_rate=sampling_rate
        )

    # 3. Facial emotion detection
    if image is not None:
        if not isinstance(image, Image.Image):
            image = Image.open(image)

        face_result = detect_face_emotion(image)

    # 4. Ensure at least one modality is provided
    if all(
        result is None
        for result in [text_result, voice_result, face_result]
    ):
        raise ValueError("Provide at least one valid input modality.")

    # 5. Multimodal fusion
    fusion = weighted_emotion_fusion(
        text_result=text_result,
        voice_result=voice_result,
        face_result=face_result
    )

    assessment = get_emotion_decision(fusion)

    final_emotion = assessment["final_emotion"]

    # 6. Handle user confirmation
    if assessment["decision"] == "confirmation_required":
        if confirmed_emotion is None:
            return {
                "emotion_result": fusion,
                "assessment": assessment,
                "music_result": None
            }

    if confirmed_emotion is not None:
        confirmed_emotion = confirmed_emotion.lower().strip()

        if confirmed_emotion not in VALID_EMOTIONS:
            raise ValueError("Invalid confirmed emotion.")

        final_emotion = confirmed_emotion

    # 7. Generate instrumental music
    music_result = generate_emotion_music(
        final_emotion,
        max_new_tokens=1024
    )

    return {
        "emotion_result": fusion,
        "assessment": assessment,
        "selected_emotion": final_emotion,
        "modality_results": {
            "text": text_result,
            "voice": voice_result,
            "face": face_result
        },
        "music_result": music_result
    }
