from fastapi import UploadFile, File, Form
import soundfile as sf
import numpy as np
import io
from fastapi import HTTPException
from fastapi.responses import Response
from pydantic import BaseModel, Field
from music_client import generate_remote_music
from emotion_voice import detect_voice_emotion
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime, timezone
from emotion_text import detect_text_emotion
from pydantic import BaseModel
from PIL import Image
from emotion_fusion import weighted_emotion_fusion, get_emotion_decision

from emotion_face import detect_face_emotion

from typing import Optional





app = FastAPI(
    title="SentioSynth API",
    description="Multimodal Emotion-Conditioned Music Generation",
    version="0.1.0"
)

# Allow the React frontend to communicate with FastAPI.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",
    "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {
        "project": "SentioSynth",
        "message": "Sensing emotion. Synthesizing sound.",
        "status": "running",
        "version": "0.1.0"
    }


@app.get("/health")
async def health():
    return {
        "status": "healthy",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }


@app.get("/api/info")
async def api_info():
    return {
        "project": "SentioSynth",
        "capabilities": [
            "text_emotion_detection",
            "voice_emotion_detection",
            "facial_emotion_detection",
            "multimodal_emotion_fusion",
            "instrumental_music_generation"
        ],
        "version": "0.1.0"
    }

class TextEmotionRequest(BaseModel):
    text: str


@app.post("/api/emotion/text")
async def analyze_text_emotion(request: TextEmotionRequest):
    try:
        result = detect_text_emotion(request.text)

        return {
            "success": True,
            "modality": "text",
            "result": result
        }

    except ValueError as e:
        return {
            "success": False,
            "error": str(e)
        }

@app.post("/api/emotion/voice")
async def analyze_voice_emotion(file: UploadFile = File(...)):
    try:
        audio_bytes = await file.read()

        audio, sampling_rate = sf.read(
            io.BytesIO(audio_bytes),
            dtype="float32"
        )

        if audio.ndim == 2:
            audio = audio.mean(axis=1)

        result = detect_voice_emotion(
            audio,
            sampling_rate=sampling_rate
        )

        return {
            "success": True,
            "modality": "voice",
            "result": result
        }

    except Exception as e:
        return {
            "success": False,
            "error": str(e)
        }

@app.post("/api/emotion/face")
async def analyze_face_emotion(file: UploadFile = File(...)):
    try:
        image_bytes = await file.read()

        image = Image.open(
            io.BytesIO(image_bytes)
        ).convert("RGB")

        result = detect_face_emotion(image)

        return {
            "success": True,
            "modality": "face",
            "result": result
        }

    except Exception as e:
        return {
            "success": False,
            "error": str(e)
        }


from pydantic import BaseModel
from typing import Optional


class FusionRequest(BaseModel):
    text_result: Optional[dict] = None
    voice_result: Optional[dict] = None
    face_result: Optional[dict] = None


@app.post("/api/emotion/fusion")
async def analyze_emotion_fusion(request: FusionRequest):
    try:
        if not any([
            request.text_result,
            request.voice_result,
            request.face_result
        ]):
            return {
                "success": False,
                "error": "Provide at least one emotion result."
            }

        fusion_result = weighted_emotion_fusion(
            text_result=request.text_result,
            voice_result=request.voice_result,
            face_result=request.face_result
        )

        assessment = get_emotion_decision(fusion_result)

        return {
            "success": True,
            "fusion_result": fusion_result,
            "assessment": assessment
        }

    except Exception as e:
        return {
            "success": False,
            "error": str(e)
        }


@app.post("/api/analyze")
async def analyze_multimodal_emotion(
    text: Optional[str] = Form(None),
    voice: Optional[UploadFile] = File(None),
    face: Optional[UploadFile] = File(None),
    confirmed_emotion: Optional[str] = Form(None)
):
    try:
        text_result = None
        voice_result = None
        face_result = None

        # 1. Text emotion detection
        if text and text.strip():
            text_result = detect_text_emotion(text)

        # 2. Voice emotion detection
        if voice is not None:
            audio_bytes = await voice.read()

            audio, sampling_rate = sf.read(
                io.BytesIO(audio_bytes),
                dtype="float32"
            )

            if audio.ndim == 2:
                audio = audio.mean(axis=1)

            voice_result = detect_voice_emotion(
                audio,
                sampling_rate=sampling_rate
            )

        # 3. Facial emotion detection
        if face is not None:
            image_bytes = await face.read()

            image = Image.open(
                io.BytesIO(image_bytes)
            ).convert("RGB")

            face_result = detect_face_emotion(image)

        # 4. Validate input
        if all(
            result is None
            for result in [
                text_result,
                voice_result,
                face_result
            ]
        ):
            return {
                "success": False,
                "error": "Provide at least one valid input modality."
            }

        # 5. Multimodal emotion fusion
        fusion_result = weighted_emotion_fusion(
            text_result=text_result,
            voice_result=voice_result,
            face_result=face_result
        )

        # 6. Agreement assessment
        assessment = get_emotion_decision(fusion_result)

        valid_emotions = [
            "happy",
            "sad",
            "angry",
            "fear",
            "surprise",
            "disgust",
            "neutral"
        ]

        selected_emotion = assessment["final_emotion"]

        if confirmed_emotion is not None:
            confirmed_emotion = confirmed_emotion.strip().lower()

            if confirmed_emotion not in valid_emotions:
                return {
                    "success": False,
                    "error": "Invalid confirmed emotion."
                }

            if assessment["decision"] != "confirmation_required":
                return {
                    "success": False,
                    "error": "Emotion confirmation is not required."
                }

            selected_emotion = confirmed_emotion
            assessment["decision"] = "generate"
            assessment["message"] = "User confirmed the emotion."
            assessment["confirmed"] = True

        else:
            assessment["confirmed"] = False
        return {
        "success": True,
        "project": "SentioSynth",

        "modality_results": {
            "text": text_result,
            "voice": voice_result,
            "face": face_result
        },

        "fusion_result": fusion_result,

        "assessment": assessment,

        "selected_emotion": (
            selected_emotion
            if assessment["decision"] != "confirmation_required"
            else None
        )
    }

    except Exception as e:
        return {
            "success": False,
            "error": str(e)
        }


class MusicGenerationRequest(BaseModel):
    emotion: str
    max_new_tokens: int = Field(default=1024, ge=128, le=2048)



@app.post("/api/music/generate")
def generate_music_endpoint(request: MusicGenerationRequest):

    valid_emotions = [
        "happy", "sad", "angry", "fear",
        "surprise", "disgust", "neutral", "calm"
    ]

    emotion = request.emotion.strip().lower()

    if emotion not in valid_emotions:
        raise HTTPException(
            status_code=400,
            detail="Unsupported emotion."
        )

    try:
        # Request music from the remote MusicGen service
        result = generate_remote_music(
            emotion=emotion,
            max_new_tokens=request.max_new_tokens
        )

        if not result.get("audio"):
            raise HTTPException(
                status_code=502,
                detail="Music generation service returned empty audio."
            )

        # Decode generated WAV
        audio_data, sample_rate = sf.read(
            io.BytesIO(result["audio"]),
            dtype="float32"
        )

        if audio_data.size == 0:
            raise HTTPException(
                status_code=502,
                detail="Generated audio is empty."
            )

        if not sf.info(io.BytesIO(result["audio"])).samplerate:
            raise HTTPException(
                status_code=502,
                detail="Invalid audio sample rate."
            )

        # Convert to browser-friendly PCM_16 WAV
        pcm_buffer = io.BytesIO()

        sf.write(
            pcm_buffer,
            audio_data,
            sample_rate,
            format="WAV",
            subtype="PCM_16"
        )

        return Response(
            content=pcm_buffer.getvalue(),
            media_type="audio/wav",
            headers={
                "X-Emotion": result.get("emotion") or emotion,
                "X-Audio-Duration": result.get("duration") or "",
                "X-Generation-Time": result.get("generation_time") or "",
                "X-RTF": result.get("rtf") or "",
                "X-Audio-Format": "PCM_16"
            }
        )

    except HTTPException:
        raise

    except RuntimeError as e:
        raise HTTPException(
            status_code=502,
            detail=str(e)
        )

    except (sf.SoundFileError, ValueError, OSError):
        raise HTTPException(
            status_code=502,
            detail="The music service returned invalid audio. Please try again."
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="An unexpected error occurred during music generation."
        )
