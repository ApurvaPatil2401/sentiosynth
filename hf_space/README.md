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

SentioSynth is a multimodal emotion-aware AI music generation platform that transforms emotional expression into personalized instrumental music.

It combines text, voice, and facial-expression analysis to estimate emotional cues, applies multimodal fusion, and generates instrumental music conditioned on the resulting emotion.

## Features

- **Text Emotion Recognition:** Analyzes written text using a pretrained Transformer model.
- **Voice Emotion Recognition:** Analyzes vocal characteristics using a pretrained speech emotion recognition model.
- **Facial Expression Recognition:** Estimates emotional expression from facial images.
- **Multimodal Emotion Fusion:** Combines available modality predictions using normalized weighted score fusion.
- **Emotion Review:** Presents the fusion assessment and allows users to review or override the selected emotion.
- **AI Music Generation:** Generates instrumental music conditioned on the selected emotion using MusicGen Small.

## Supported Emotions

- Happy
- Sad
- Angry
- Fear
- Surprise
- Disgust
- Neutral
- Calm (supported as a music-generation mood)

## Models Used

| Component | Model |
|---|---|
| Text Emotion Recognition | `bhadresh-savani/distilbert-base-uncased-emotion` |
| Voice Emotion Recognition | `superb/wav2vec2-base-superb-er` |
| Facial Expression Recognition | `trpakov/vit-face-expression` |
| Music Generation | `facebook/musicgen-small` |

SentioSynth integrates pretrained models through an application-level multimodal pipeline. It does not train a new foundation model.

## How It Works

1. **Input:** Users provide text, voice, facial images, or a combination of available modalities.
2. **Emotion Analysis:** Each available modality is processed by its respective pretrained model.
3. **Label Normalization:** Model-specific emotion labels are mapped to a common emotion category set.
4. **Emotion Fusion:** Normalized predictions are combined using weighted score fusion.
5. **Emotion Selection:** The system presents its assessment and selected emotion for review.
6. **Music Generation:** MusicGen Small generates instrumental audio conditioned on the selected emotion.

## Technology Stack

- Python
- Gradio
- Hugging Face Transformers
- PyTorch
- Facebook MusicGen
- ZeroGPU

## Important Notes and Limitations

- Emotion recognition models run on CPU.
- Music generation requires Hugging Face ZeroGPU resources.
- Generation availability depends on GPU quota and queue capacity.
- Generation time can vary depending on resource availability.
- Fusion scores are normalized weighted voting scores, not calibrated probabilities.
- Emotion predictions represent model-estimated cues and should not be interpreted as definitive measures of a person's internal emotional state.
- MusicGen Small is distributed under the Creative Commons Attribution-NonCommercial 4.0 International (CC BY-NC 4.0) license.

## Try SentioSynth

**Live Web Application:** https://sentiosynth.vercel.app/

**Hugging Face Space:** https://huggingface.co/spaces/ApurvaDev111/sentiosynth-ai

---

**SentioSynth — SENSE. UNDERSTAND. SYNTHESIZE.**