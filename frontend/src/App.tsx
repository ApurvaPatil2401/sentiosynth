
import { useState } from "react";
import {
  AudioLines,
  Camera,
  FileAudio,
  FileImage,
  Music2,
  Sparkles,
  Brain,
  Waves,
  ArrowRight,
  CheckCircle2,
  Activity,
} from "lucide-react";
import "./App.css";

function App() {
  const [text, setText] = useState("");
  const [voiceFile, setVoiceFile] = useState<File | null>(null);
  const [faceFile, setFaceFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedAudio, setGeneratedAudio] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
const handleAnalyze = async () => {
  if (!text.trim() && !voiceFile && !faceFile) {
    setMessage("Please provide at least one input.");
    return;
  }

  setIsAnalyzing(true);
  setMessage("");
  setAnalysisResult(null);

  try {
    const formData = new FormData();

    if (text.trim()) {
      formData.append("text", text.trim());
    }

    if (voiceFile) {
      formData.append("voice", voiceFile);
    }

    if (faceFile) {
      formData.append("face", faceFile);
    }

    const response = await fetch("http://127.0.0.1:8000/api/analyze", {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Emotion analysis failed.");
    }

    setAnalysisResult(data);
    setMessage("Emotion analysis completed successfully!");
  } catch (error) {
    setMessage(
      error instanceof Error
        ? error.message
        : "Could not connect to the backend."
    );
  } finally {
    setIsAnalyzing(false);
  }
};

const handleGenerateMusic = async () => {
  if (!analysisResult?.selected_emotion) {
    setMessage("Please analyze your emotion first.");
    return;
  }

  setIsGenerating(true);
  setMessage("");
  setGeneratedAudio(null);

  try {
    const response = await fetch("http://127.0.0.1:8000/api/music/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        emotion: analysisResult.selected_emotion,
        max_new_tokens: 256,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || "Music generation failed.");
    }

    const audioBlob = await response.blob();
    const audioUrl = URL.createObjectURL(audioBlob);

    setGeneratedAudio(audioUrl);
    setMessage(
      `Your ${analysisResult.selected_emotion} instrumental music is ready!`
    );
  } catch (error) {
    setMessage(
      error instanceof Error ? error.message : "Could not generate music."
    );
  } finally {
    setIsGenerating(false);
  }
};
  return (
    <main className="app">
      <nav className="navbar">
        <a className="brand" href="/">
          <div className="brand-icon">
            <Waves size={23} />
          </div>
          <span>Sentio<span className="brand-highlight">Synth</span></span>
        </a>

        <div className="nav-status">
          <span className="status-dot" />
          AI MUSIC EXPERIENCE
        </div>

        <a className="nav-link" href="#experience">
          Explore <ArrowRight size={15} />
        </a>
      </nav>

      <section className="hero">
        <div className="hero-badge">
          <Sparkles size={14} />
          MULTIMODAL EMOTION INTELLIGENCE
        </div>

        <h1>
          Turn your emotions
          <br />
          into <span className="gradient-text">music.</span>
        </h1>

        <p className="hero-description">
          Your emotions have a sound. Let AI understand how you feel
          through text, voice, and facial expressions — and create
          instrumental music inspired by you.
        </p>

        <div className="hero-features">
          <span><Brain size={16} /> Emotion AI</span>
          <span><Activity size={16} /> Multimodal Analysis</span>
          <span><Music2 size={16} /> AI Music Generation</span>
        </div>
      </section>

      <section className="workspace" id="experience">
        <div className="section-heading">
          <div>
            <span className="eyebrow">YOUR EMOTIONAL INPUT</span>
            <h2>How are you feeling?</h2>
            <p>Choose one or more ways to express yourself.</p>
          </div>
          <div className="input-count">
            <Waves size={16} />
            3 INPUT MODALITIES
          </div>
        </div>

        <div className="input-grid">
          <article className="input-card text-card">
            <div className="card-top">
              <div className="card-icon purple">
                <Sparkles size={21} />
              </div>
              <span className="card-number">01</span>
            </div>

            <h3>Express with text</h3>
            <p>Describe your feelings in your own words.</p>

            <textarea
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                setMessage("");
              }}
              placeholder="Today, I feel..."
              rows={5}
            />

            <div className="card-footer">
              <span>{text.length} characters</span>
              <span className="input-indicator">
                {text.trim() ? <CheckCircle2 size={15} /> : "OPTIONAL"}
              </span>
            </div>
          </article>

          <article className="input-card">
            <div className="card-top">
              <div className="card-icon blue">
                <AudioLines size={21} />
              </div>
              <span className="card-number">02</span>
            </div>

            <h3>Share your voice</h3>
            <p>Let your voice communicate what words cannot.</p>

            <label className="upload-area" htmlFor="voice-upload">
              <div className="upload-icon">
                <FileAudio size={25} />
              </div>
              <strong>
                {voiceFile ? voiceFile.name : "Upload an audio file"}
              </strong>
              <span>
                {voiceFile
                  ? "Audio selected successfully"
                  : "WAV, MP3, M4A or other supported formats"}
              </span>
              <span className="browse-link">
                {voiceFile ? "Choose another file" : "Browse files"}
              </span>
            </label>

            <input
              id="voice-upload"
              type="file"
              accept="audio/*"
              hidden
              onChange={(event) => {
                setVoiceFile(event.target.files?.[0] ?? null);
                setMessage("");
              }}
            />

            <div className="card-footer">
              <span>Voice emotion recognition</span>
              <span className="input-indicator">
                {voiceFile ? <CheckCircle2 size={15} /> : "OPTIONAL"}
              </span>
            </div>
          </article>

          <article className="input-card">
            <div className="card-top">
              <div className="card-icon pink">
                <Camera size={21} />
              </div>
              <span className="card-number">03</span>
            </div>

            <h3>Show your expression</h3>
            <p>Use a facial image to help AI understand your expression.</p>

            <label className="upload-area" htmlFor="face-upload">
              <div className="upload-icon">
                <FileImage size={25} />
              </div>
              <strong>
                {faceFile ? faceFile.name : "Upload a facial image"}
              </strong>
              <span>
                {faceFile
                  ? "Image selected successfully"
                  : "JPG, PNG or WEBP image"}
              </span>
              <span className="browse-link">
                {faceFile ? "Choose another image" : "Browse images"}
              </span>
            </label>

            <input
              id="face-upload"
              type="file"
              accept="image/*"
              hidden
              onChange={(event) => {
                setFaceFile(event.target.files?.[0] ?? null);
                setMessage("");
              }}
            />

            <div className="card-footer">
              <span>Facial emotion recognition</span>
              <span className="input-indicator">
                {faceFile ? <CheckCircle2 size={15} /> : "OPTIONAL"}
              </span>
            </div>
          </article>
        </div>

        <div className="analyze-section">
          <div className="analyze-info">
            <div className="analyze-icon">
              <Brain size={20} />
            </div>
            <div>
              <strong>Ready to understand your emotions?</strong>
              <span>Your inputs will be combined through multimodal AI.</span>
            </div>
          </div>

          <button className="analyze-button" onClick={handleAnalyze} disabled={isAnalyzing}>
            {isAnalyzing ? "Analyzing..." : "Analyze Emotion"}
            <ArrowRight size={18} />
          </button>
        </div>

        
{message && (
  <div className="feedback-message">
    <Sparkles size={16} />
    {message}
  </div>
)}


{analysisResult && (
  <div className="result-panel">
    <div className="dashboard-header">
      <div>
        <span className="section-eyebrow">ANALYSIS COMPLETE</span>
        <h2>Emotion Analysis</h2>
      </div>
      <span className="status-badge">
        {analysisResult.assessment.status.replaceAll("_", " ")}
      </span>
    </div>

    <div className="emotion-summary">
      <span>Detected Emotion</span>
      <h2>{analysisResult.selected_emotion.toUpperCase()}</h2>
      <p>{analysisResult.assessment.message}</p>
    </div>

    <h3>Modality Analysis</h3>

    <div className="modality-grid">
      {["text", "voice", "face"].map((modality) => {
        const result = analysisResult.modality_results[modality];

        return (
          <div className="modality-card" key={modality}>
            <span>{modality.toUpperCase()}</span>

            {result ? (
              <>
                <h3>{result.emotion.toUpperCase()}</h3>
                <p>
                  Model score:{" "}
                  {(result.confidence * 100).toFixed(2)}%
                </p>
              </>
            ) : (
              <p className="unavailable">Not provided</p>
            )}
          </div>
        );
      })}
    </div>

    <h3>Multimodal Fusion</h3>

    <div className="fusion-panel">
      <div className="fusion-score">
        <strong>
          {(analysisResult.fusion_result.confidence * 100).toFixed(2)}%
        </strong>
        <span>Normalized voting score</span>
      </div>

      <p>
        Supporting modalities:{" "}
        <strong>
          {analysisResult.assessment.supporting_modalities}/
          {analysisResult.assessment.total_modalities}
        </strong>
      </p>

      <p>{analysisResult.assessment.message}</p>
    </div>

    <button
  onClick={handleGenerateMusic}
  disabled={isGenerating}
>
  {isGenerating
    ? "Generating Music..."
    : generatedAudio
      ? "Generate Another Track"
      : "Generate Instrumental Music"}
</button>

    
{generatedAudio && (
  <div className="audio-player">
    <h3>Your Generated Music</h3>

    <audio controls src={generatedAudio}>
      Your browser does not support audio playback.
    </audio>

    <a
      href={generatedAudio}
      download={`sentiosynth_${analysisResult.selected_emotion}.wav`}
      className="download-button"
    >
      Download WAV
    </a>
  </div>
)}

  </div>
)}

      </section>

      <section className="process-section">
        <span className="eyebrow">THE SENTIOSYNTH EXPERIENCE</span>
        <h2>From emotion to sound.</h2>

        <div className="process-grid">
          <div className="process-item">
            <div className="process-icon"><Brain size={22} /></div>
            <span>01</span>
            <h3>Sense</h3>
            <p>Understand emotional signals from multiple inputs.</p>
          </div>

          <div className="process-item">
            <div className="process-icon"><Activity size={22} /></div>
            <span>02</span>
            <h3>Understand</h3>
            <p>Combine emotion predictions using multimodal fusion.</p>
          </div>

          <div className="process-item">
            <div className="process-icon"><Music2 size={22} /></div>
            <span>03</span>
            <h3>Synthesize</h3>
            <p>Generate instrumental music conditioned on emotion.</p>
          </div>
        </div>
      </section>

      <footer className="footer">
        <a className="brand footer-brand" href="/">
          <Waves size={19} />
          <span>Sentio<span className="brand-highlight">Synth</span></span>
        </a>
        <p>Sensing emotion. Synthesizing sound.</p>
        <span>AI-powered emotional music generation</span>
      </footer>
    </main>
  );
}

export default App;
