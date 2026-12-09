# SentioSynth 🎧

### Sensing Emotion. Synthesizing Sound.

**SentioSynth** is a multimodal, emotion-aware AI music generation platform that analyzes emotional expressions through text, voice, and facial expressions, then generates personalized instrumental music using generative AI.

It integrates pretrained emotion recognition models, multimodal fusion, and Meta's MusicGen Small into an interactive web application.

<p align="center">
  <a href="https://sentiosynth.vercel.app/"><strong>🌐 Live Demo</strong></a> |
  <a href="https://huggingface.co/spaces/ApurvaDev111/sentiosynth-ai"><strong>🤗 Hugging Face Space</strong></a>
</p>

---

## Features

- **Text Emotion Recognition** – Analyzes emotional cues from written text.
- **Voice Emotion Recognition** – Analyzes vocal characteristics from audio recordings.
- **Facial Expression Recognition** – Estimates emotions from uploaded images or webcam capture.
- **Multimodal Emotion Fusion** – Combines available predictions using weighted score fusion.
- **Emotion Assessment** – Evaluates agreement and disagreement between modalities.
- **Manual Emotion Selection** – Allows users to review and override the selected emotion.
- **AI Music Generation** – Generates emotion-conditioned instrumental music.
- **Audio Playback** – Plays generated tracks directly in the browser.

## Architecture
```mermaid
flowchart TD
    A["User Input"] --> B["React + Vite<br/>Frontend"]

    B --> C["Text"]
    B --> D["Voice"]
    B --> E["Face / Webcam"]

    C --> F["DistilBERT"]
    D --> G["Wav2Vec2"]
    E --> H["Vision<br/>Transformer"]

    F --> I["Emotion<br/>Normalization"]
    G --> I
    H --> I

    I --> J["Weighted Score<br/>Fusion"]
    J --> K["Emotion<br/>Assessment"]
    K --> L["User Review /<br/>Manual Override"]

    L --> M["Vercel API"]
    M --> N["Hugging Face<br/>Space"]
    N --> O["MusicGen Small"]
    O --> P["Generated<br/>Instrumental Audio"]
    P --> B
```
## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | CSS |
| API | Vercel Serverless Functions |
| AI Backend | Python, Gradio |
| Text Model | DistilBERT |
| Voice Model | Wav2Vec2 |
| Face Model | Vision Transformer |
| Emotion Fusion | Weighted Score Fusion |
| Music Generation | Meta MusicGen Small |
| ML Frameworks | PyTorch, Hugging Face Transformers |
| Deployment | Vercel, Hugging Face Spaces, ZeroGPU |

## AI Models

| Modality | Pretrained Model |
|---|---|
| Text | `bhadresh-savani/distilbert-base-uncased-emotion` |
| Voice | `superb/wav2vec2-base-superb-er` |
| Face | `trpakov/vit-face-expression` |
| Music | `facebook/musicgen-small` |

## How It Works

1. Users provide text, voice, facial input, or a combination.
2. Pretrained models analyze the available modalities.
3. Predictions are normalized into common emotion categories.
4. Weighted score fusion produces an emotion assessment.
5. Users can review or override the selected emotion.
6. MusicGen Small generates instrumental music conditioned on the selected emotion.

## Project Structure

```text
sentiosynth/
├── frontend/
│   ├── api/
│   │   └── generate-music.ts
│   └── src/
│       ├── App.tsx
│       ├── App.css
│       ├── api.ts
│       └── main.tsx
│
├── hf_space/
│   ├── app.py
│   ├── README.md
│   └── requirements.txt
│
└── README.md
```

## Run Locally

**Prerequisites:** Node.js, npm, and Git.

```bash
git clone https://github.com/ApurvaPatil2401/sentiosynth.git
cd sentiosynth/frontend
npm install
npm run dev
```

Open the local URL provided by Vite, usually `http://localhost:5173`.

**Note:** The deployed music-generation API uses a Vercel serverless function and a server-side `HF_TOKEN` environment variable. Vite alone does not execute this API route.

## Limitations

- Music generation depends on Hugging Face ZeroGPU quota and queue availability.
- Generation latency varies with GPU resources.
- Fusion scores are normalized weighted voting scores, not calibrated probabilities.
- Emotion predictions represent estimated emotional cues, not definitive measurements of internal feelings.
- MusicGen Small is licensed under **CC BY-NC 4.0**, which restricts commercial use.

## Author

**Apurva Patil**  

[GitHub](https://github.com/ApurvaPatil2401) · [Portfolio](https://apurvapatil2401.github.io/My_Portfolio/)

---

**SentioSynth — SENSE. UNDERSTAND. SYNTHESIZE.**