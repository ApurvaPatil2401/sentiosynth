
import spaces
import gradio as gr
import numpy as np
from scipy.signal import resample_poly

from emotion_text import detect_text_emotion
from emotion_voice import detect_voice_emotion
from emotion_face import detect_face_emotion
from emotion_fusion import weighted_emotion_fusion, get_emotion_decision
from music_generator import generate_emotion_music


def analyze_emotions(text, voice, face):
    """Analyze available modalities and fuse their emotion predictions."""

    text_result = None
    voice_result = None
    face_result = None

    try:
        if text and text.strip():
            text_result = detect_text_emotion(text)

        if voice is not None:
            sampling_rate, audio = voice

            audio = np.asarray(audio)

            if audio.ndim == 2:
                audio = audio.mean(axis=1)

            audio = audio.astype(np.float32)

            if sampling_rate != 16000:
                audio = resample_poly(
                    audio,
                    16000,
                    sampling_rate
                ).astype(np.float32)

            voice_result = detect_voice_emotion(
                audio,
                sampling_rate=16000
            )

        if face is not None:
            face_result = detect_face_emotion(face)

        if all(result is None for result in [
            text_result, voice_result, face_result
        ]):
            raise gr.Error(
                "Please provide at least one input: text, voice, or face image."
            )

        fusion = weighted_emotion_fusion(
            text_result=text_result,
            voice_result=voice_result,
            face_result=face_result
        )

        decision = get_emotion_decision(fusion)

        results = {
            "text": text_result,
            "voice": voice_result,
            "face": face_result,
            "fusion": fusion,
            "decision": decision
        }

        report = f"""
## Emotion Analysis Results

### Detected Emotion: {decision['final_emotion'].upper()}

**Fusion score:** {decision['top_score']:.4f}

**Status:** {decision['status'].replace('_', ' ').title()}

**Decision:** {decision['decision'].replace('_', ' ').title()}

{decision['message']}

### Modality Agreement

{decision['supporting_modalities']} of {decision['total_modalities']} available modalities support the selected emotion.

### Important

Fusion scores are normalized weighted voting scores, not calibrated probabilities.
"""

        return (
            report,
            results,
            gr.update(value=decision["final_emotion"])
        )

    except gr.Error:
        raise

    except Exception as error:
        raise gr.Error(f"Emotion analysis failed: {str(error)}")


with gr.Blocks(title="SentioSynth AI") as demo:

    gr.Markdown(
        """
        # 🎧 SentioSynth

        ### Sensing Emotion. Synthesizing Sound.

        Transform your text, voice, and facial expressions into
        emotion-conditioned instrumental music.
        """
    )

    with gr.Tab("Emotion Analysis"):

        text_input = gr.Textbox(
            label="Describe how you feel",
            placeholder="Write something about your current mood...",
            lines=3
        )

        voice_input = gr.Audio(
            sources=["upload", "microphone"],
            type="numpy",
            label="Voice recording or audio upload"
        )

        face_input = gr.Image(
            sources=["upload", "webcam"],
            type="pil",
            label="Facial expression image"
        )

        analyze_button = gr.Button(
            "Analyze Emotion",
            variant="primary"
        )

        analysis_report = gr.Markdown()

        analysis_results = gr.JSON(
            label="Detailed Model Results"
        )

    gr.Markdown("---")

    gr.Markdown("## 🎼 Generate Instrumental Music")

    selected_emotion = gr.Dropdown(
        choices=[
            "happy", "sad", "angry", "fear",
            "surprise", "disgust", "neutral", "calm"
        ],
        value="happy",
        label="Select the emotion for music generation"
    )

    generate_button = gr.Button(
        "Generate Music",
        variant="primary"
    )

    music_output = gr.Audio(
        label="Your Generated Instrumental Music"
    )

    music_status = gr.Textbox(
        label="Generation Status",
        interactive=False
    )

    gr.Markdown(
        """
        ---
        **SentioSynth** · Multimodal Emotion-Aware Music Generation

        Music generation uses the MusicGen Small model.
        """
    )

    analyze_button.click(
        fn=analyze_emotions,
        inputs=[
            text_input,
            voice_input,
            face_input
        ],
        outputs=[
            analysis_report,
            analysis_results,
            selected_emotion
        ]
    )

    # Bind the decorated ZeroGPU function directly.
    generate_button.click(
        fn=generate_emotion_music,
        inputs=[selected_emotion],
        outputs=[music_output, music_status]
    )


demo.queue()
demo.launch()
