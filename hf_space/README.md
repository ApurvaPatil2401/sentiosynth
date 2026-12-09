---
title: SentioSynth AI
emoji: 🎧
colorFrom: indigo
colorTo: purple
sdk: gradio
sdk_version: 5.49.1
app_file: app.py
pinned: false
---

# SentioSynth

### Sensing Emotion. Synthesizing Sound.

SentioSynth is a multimodal emotion-aware AI music generation platform that transforms human emotional expressions into instrumental music.

## Features

- **Text Emotion Recognition:** Detects emotions from written text.
- **Voice Emotion Recognition:** Analyzes vocal characteristics.
- **Facial Emotion Recognition:** Identifies facial expressions.
- **Multimodal Emotion Fusion:** Combines available modality predictions using weighted voting.
- **Emotion-Conditioned Music Generation:** Generates instrumental music using Meta's MusicGen Small model.

## Supported Emotions

Happy, Sad, Angry, Fear, Surprise, Disgust, Neutral and Calm (music generation).

## Technology Stack

- Python
- Gradio
- Hugging Face Transformers
- PyTorch
- MusicGen Small
- ZeroGPU

## Important Notes

- Emotion recognition models run on CPU.
- Music generation requires available ZeroGPU resources.
- Generation availability depends on free GPU quota and queue capacity.
- Fusion scores represent normalized weighted voting scores, not calibrated probabilities.
- MusicGen Small is distributed under the Creative Commons Attribution-NonCommercial 4.0 International license.

---

**SentioSynth — SENSE. UNDERSTAND. SYNTHESIZE.**
