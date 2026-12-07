# SentioSynth

### Sensing Emotion. Synthesizing Sound.

**SentioSynth** is a multimodal, emotion-conditioned AI music generation platform that analyzes human emotions through text, voice, and facial expressions, then generates personalized instrumental music using a neural music generation model.

The project combines emotion recognition, multimodal fusion, and generative AI in one interactive application.

## Features

- **Text Emotion Recognition:** Detects emotional tone from written text.
- **Voice Emotion Recognition:** Analyzes uploaded voice recordings.
- **Facial Emotion Recognition:** Identifies facial expressions from uploaded images.
- **Multimodal Emotion Fusion:** Combines available modality predictions using weighted voting.
- **Disagreement Assessment:** Identifies agreement, majority agreement, and significant disagreement between modalities.
- **AI Music Generation:** Generates instrumental music conditioned on the selected emotion using MusicGen.
- **Audio Playback:** Listen to generated music directly in the browser.
- **WAV Download:** Download generated instrumental tracks.
- **Responsive Interface:** React-based interface designed for desktop and mobile screens.

## System Architecture

```text
             USER INPUT
                 |
       +---------+---------+
       |         |         |
      TEXT     VOICE      FACE
       |         |         |
       v         v         v
    Emotion   Emotion   Emotion
    Model     Model     Model
       |         |         |
       +---------+---------+
                 |
                 v
         MULTIMODAL FUSION
                 |
                 v
        EMOTION ASSESSMENT
                 |
                 v
        SELECTED EMOTION
                 |
                 v
          MUSIC GENERATION
             MusicGen
                 |
                 v
          GENERATED AUDIO
                 |
                 v
       BROWSER PLAYBACK / WAV
```

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | CSS |
| Backend | Python, FastAPI |
| Text emotion model | DistilBERT emotion classifier |
| Voice emotion model | Wav2Vec2 SUPERB emotion recognition |
| Facial emotion model | Vision Transformer |
| Emotion fusion | Python weighted fusion |
| Music generation | Meta AudioCraft MusicGen Small |
| Audio processing | SoundFile, Librosa, SciPy |
| GPU inference | Kaggle GPU environment |
| API communication | REST API, HTTP |

## AI Models

### Emotion Recognition

The application uses pretrained models:

- Text: `bhadresh-savani/distilbert-base-uncased-emotion`
- Voice: `superb/wav2vec2-base-superb-er`
- Face: `trpakov/vit-face-expression`

### Music Generation

- Model: `facebook/musicgen-small`
- Framework: Hugging Face Transformers
- Output: Instrumental audio in WAV format
- Sample rate: 32 kHz

Music generation runs through a remote GPU-backed service. The local FastAPI backend communicates with that service.

## Multimodal Emotion Fusion

SentioSynth combines predictions from the available modalities.

The current implementation uses weighted emotion voting:

- Full agreement: All available modalities predict the same emotion.
- Majority agreement: More than half of the available modalities support the selected emotion.
- High disagreement: No majority exists, so user confirmation is requested.

**Important:** The fusion score is a normalized weighted voting score, not a calibrated probability or a measure of real-world classification accuracy. The individual model scores are not necessarily calibrated against one another.

## Project Structure

```text
SentioSynth/
│
├── backend/
│   ├── emotion_text.py
│   ├── emotion_voice.py
│   ├── emotion_face.py
│   ├── emotion_fusion.py
│   ├── music_client.py
│   ├── music_generator.py
│   ├── pipeline.py
│   ├── main.py
│   └── sentiosynth_config.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.tsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
│
├── docs/
├── experiments/
├── .gitignore
└── README.md
```

## Running the Application

### Prerequisites

- Python 3.10
- Node.js and npm
- Git
- Access to the remote GPU-backed MusicGen service

### 1. Clone the repository

```bash
git clone https://github.com/ApurvaPatil2401/sentiosynth.git
cd sentiosynth
```

### 2. Set up the backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

Install the backend dependencies required by the project.

Configure the following environment variables in `backend/.env`:

```env
MUSICGEN_API_URL=your_music_generation_service_url
MUSICGEN_API_KEY=your_private_api_key
```

Do not commit `.env` or expose API credentials.

Start the backend:

```powershell
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Backend API documentation:

`http://127.0.0.1:8000/docs`

### 3. Set up the frontend

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the local frontend URL shown by Vite, normally:

`http://localhost:5173`

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Backend welcome endpoint |
| GET | `/health` | Health check |
| GET | `/api/info` | Application information |
| POST | `/api/emotion/text` | Text emotion detection |
| POST | `/api/emotion/voice` | Voice emotion detection |
| POST | `/api/emotion/face` | Facial emotion detection |
| POST | `/api/emotion/fusion` | Emotion fusion |
| POST | `/api/analyze` | Multimodal emotion analysis |
| POST | `/api/music/generate` | Generate instrumental music |

## Current Implementation Notes

- Emotion recognition models are pretrained.
- Music generation uses MusicGen Small rather than a model trained from scratch.
- GPU inference is hosted separately from the local FastAPI application.
- The remote GPU service and its temporary tunnel must be running for music generation to work.
- The current music generation integration returns completed audio rather than providing a production-grade continuous streaming connection.
- Generated audio is converted to PCM 16-bit WAV for browser compatibility.

## Limitations and Future Improvements

- Calibrate emotion scores across the different recognition models.
- Evaluate emotion recognition on more diverse real-world inputs.
- Improve emotion fusion using validated data and learned fusion techniques.
- Investigate faster music generation and lower-latency playback.
- Deploy the backend and GPU inference service using reliable hosting.
- Add automated tests and more comprehensive error handling.
- Improve audio continuation and transitions between generated segments.

## License and Model Attribution

The project source code and the pretrained models have separate licensing considerations.

MusicGen Small is distributed under the **CC-BY-NC 4.0** license. Its non-commercial restriction must be respected. Check each pretrained emotion model's license and attribution requirements before redistribution or deployment.

## Project Status

**Working prototype**

The current application supports text, voice, and facial emotion analysis, multimodal fusion, emotion assessment, and playable AI-generated instrumental music.

---

**SentioSynth — Sense. Understand. Synthesize.**