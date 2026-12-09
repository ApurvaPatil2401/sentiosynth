
import { analyzeEmotion, generateMusic } from "./api";
import { useState, useRef, useEffect } from "react";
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
  MessageSquare,
  Mic,
  Square,
  RefreshCw,
  CameraOff,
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

  // Voice recording
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  // Webcam capture
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);

  // Attach webcam stream to video element.
  useEffect(() => {
    if (isCameraOpen && videoRef.current && cameraStreamRef.current) {
      videoRef.current.srcObject = cameraStreamRef.current;
      videoRef.current.play().catch((error) => {
        console.error("Camera preview error:", error);
        setMessage("Could not start camera preview.");
      });
    }
  }, [isCameraOpen]);

  // Clean up microphone and camera when component unmounts.
  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current?.state === "recording") {
        mediaRecorderRef.current.stop();
      }

      streamRef.current?.getTracks().forEach((track) => track.stop());

      cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  // Start voice recording
  const startRecording = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
        setMessage("Voice recording is not supported by this browser.");
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      streamRef.current = stream;
      audioChunksRef.current = [];

      const mimeTypes = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
      ];

      const supportedMimeType = mimeTypes.find((type) =>
        MediaRecorder.isTypeSupported(type)
      );

      const recorder = supportedMimeType
        ? new MediaRecorder(stream, { mimeType: supportedMimeType })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const mimeType = recorder.mimeType || "audio/webm";

        const audioBlob = new Blob(audioChunksRef.current, {
          type: mimeType,
        });

        const extension = mimeType.includes("mp4")
          ? "m4a"
          : mimeType.includes("ogg")
            ? "ogg"
            : "webm";

        const recordedFile = new File(
          [audioBlob],
          `sentiosynth-recording.${extension}`,
          { type: mimeType }
        );

        setVoiceFile(recordedFile);
        setMessage("Voice recording captured successfully!");

        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setIsRecording(false);
      };

      recorder.onerror = () => {
        setMessage("An error occurred during voice recording.");
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setIsRecording(false);
      };

      recorder.start();
      setIsRecording(true);
      setMessage("Recording started!");
    } catch (error) {
      console.error("Microphone error:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Could not access microphone. Please allow microphone permission."
      );

      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setIsRecording(false);
    }
  };

  // Stop voice recording
  const stopRecording = () => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }
  };

  // Open webcam
  const startCamera = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setMessage("Camera access is not supported by this browser.");
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
        },
        audio: false,
      });

      cameraStreamRef.current = stream;
      setIsCameraOpen(true);
      setMessage("Camera opened successfully!");
    } catch (error) {
      console.error("Camera error:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Could not access camera. Please allow camera permission."
      );

      cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
      cameraStreamRef.current = null;
    }
  };

  // Stop webcam
  const stopCamera = () => {
    cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
    cameraStreamRef.current = null;
    setIsCameraOpen(false);
  };

  // Capture photo from webcam
  const capturePhoto = () => {
    const video = videoRef.current;

    if (!video || !video.videoWidth || !video.videoHeight) {
      setMessage("Camera is not ready. Please try again.");
      return;
    }

    setIsCapturing(true);

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    if (!context) {
      setMessage("Could not capture the photo.");
      setIsCapturing(false);
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setMessage("Could not create the captured image.");
          setIsCapturing(false);
          return;
        }

        const capturedFile = new File(
          [blob],
          "sentiosynth-face-capture.jpg",
          { type: "image/jpeg" }
        );

        setFaceFile(capturedFile);
        setMessage("Photo captured successfully!");
        setIsCapturing(false);

        stopCamera();
      },
      "image/jpeg",
      0.92
    );
  };

  // Analyze emotion
  const handleAnalyze = async () => {
    if (isRecording || isCameraOpen) {
      setMessage("Please stop recording and close the camera first.");
      return;
    }

    try {
      setIsAnalyzing(true);
      setMessage("");
      setAnalysisResult(null);
      setGeneratedAudio(null);

      const data = await analyzeEmotion(text, voiceFile, faceFile);

      console.log("ANALYSIS DATA:", data);
      setAnalysisResult(data);
      setMessage("Emotion analysis completed successfully!");
    } catch (error) {
      console.error("Analysis error:", error);

      setMessage(
        error instanceof Error ? error.message : "Emotion analysis failed."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Generate instrumental music
  const handleGenerateMusic = async () => {
    if (!analysisResult?.selected_emotion) {
      setMessage("Please analyze your emotion first.");
      return;
    }

    setIsGenerating(true);
    setMessage("");
    setGeneratedAudio(null);

    try {
      const response = await generateMusic(
        analysisResult.selected_emotion
      );

      setGeneratedAudio(response.audioUrl);
      setMessage(response.status);
    } catch (error) {
      console.error("Music generation error:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Could not generate music."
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
            <Waves size={21} />
          </div>
          <span>
            Sentio<span className="brand-highlight">Synth</span>
          </span>
        </a>

        <div className="nav-status">
          <span className="status-dot" />
          AI MUSIC GENERATION
        </div>

        <a className="nav-link" href="#experience">
          Explore <ArrowRight size={14} />
        </a>
      </nav>

      <section className="hero">
        <div className="hero-badge">
          <Sparkles size={13} />
          MULTIMODAL EMOTION AI
        </div>

        <h1>
          Feel it. <span className="gradient-text">Hear it.</span>
        </h1>

        <p className="hero-description">
          Express your emotions through text, voice, or facial expressions.
          Let AI transform them into instrumental music.
        </p>

        <div className="hero-features">
          <span><Brain size={15} /> Emotion Detection</span>
          <span><Activity size={15} /> Emotion Fusion</span>
          <span><Music2 size={15} /> Music Generation</span>
        </div>
      </section>

      <section className="workspace" id="experience">
        <div className="section-heading">
          <div>
            <span className="eyebrow">EXPRESS YOURSELF</span>
            <h2>How are you feeling?</h2>
            <p>Use one or more input methods.</p>
          </div>

          <div className="input-count">
            <Waves size={15} />
            3 INPUT MODALITIES
          </div>
        </div>

        <div className="input-grid">

          {/* TEXT INPUT */}
          <article className="input-card text-card">
            <div className="card-top">
              <div className="card-icon purple">
                <MessageSquare size={19} />
              </div>
              <span className="card-number">01</span>
            </div>

            <div className="input-title-row">
              <h3>Text</h3>
              <span className="optional-label">OPTIONAL</span>
            </div>

            <p>Describe your feelings in your own words.</p>

            <textarea
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                setMessage("");
              }}
              placeholder="Today, I feel..."
              rows={4}
            />

            <div className="card-footer">
              <span>{text.length} characters</span>
              <span className="input-indicator">
                {text.trim() ? <CheckCircle2 size={14} /> : "READY"}
              </span>
            </div>
          </article>

          {/* VOICE INPUT */}
          <article className="input-card">
            <div className="card-top">
              <div className="card-icon blue">
                <AudioLines size={19} />
              </div>
              <span className="card-number">02</span>
            </div>

            <div className="input-title-row">
              <h3>Voice</h3>
              <span className="optional-label">OPTIONAL</span>
            </div>

            <p>Share a recording to capture vocal emotion.</p>

            <label className="upload-area" htmlFor="voice-upload">
              <FileAudio size={23} className="upload-icon" />

              <strong>
                {voiceFile ? voiceFile.name : "Upload audio"}
              </strong>

              <span>
                {voiceFile ? "Audio selected" : "WAV, MP3, M4A, WEBM"}
              </span>

              <span className="browse-link">
                {voiceFile ? "Change file" : "Browse files"}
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

            <div className="recording-controls">
              <button
                type="button"
                className={`record-button ${isRecording ? "recording-active" : ""}`}
                onClick={isRecording ? stopRecording : startRecording}
                disabled={isCameraOpen}
              >
                {isRecording ? <Square size={15} /> : <Mic size={16} />}
                {isRecording ? "Stop Recording" : "Record Voice"}
              </button>

              {isRecording && (
                <span className="recording-indicator">
                  <span className="recording-dot" />
                  Recording...
                </span>
              )}
            </div>

            <div className="card-footer">
              <span>Voice analysis</span>
              <span className="input-indicator">
                {voiceFile ? <CheckCircle2 size={14} /> : "READY"}
              </span>
            </div>
          </article>

          {/* FACE INPUT */}
          <article className="input-card">
            <div className="card-top">
              <div className="card-icon pink">
                <Camera size={19} />
              </div>
              <span className="card-number">03</span>
            </div>

            <div className="input-title-row">
              <h3>Face</h3>
              <span className="optional-label">OPTIONAL</span>
            </div>

            <p>Use a facial image to analyze expressions.</p>

            <label className="upload-area" htmlFor="face-upload">
              <FileImage size={23} className="upload-icon" />

              <strong>
                {faceFile ? faceFile.name : "Upload image"}
              </strong>

              <span>
                {faceFile ? "Image selected" : "JPG, PNG, WEBP"}
              </span>

              <span className="browse-link">
                {faceFile ? "Change file" : "Browse images"}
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

            {/* WEBCAM CONTROLS */}
            <div className="camera-controls">
              {!isCameraOpen ? (
                <button
                  type="button"
                  className="camera-button"
                  onClick={startCamera}
                  disabled={isRecording}
                >
                  <Camera size={16} />
                  Open Camera
                </button>
              ) : (
                <>
                  <div className="camera-preview">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                    />
                  </div>

                  <div className="camera-actions">
                    <button
                      type="button"
                      className="capture-button"
                      onClick={capturePhoto}
                      disabled={isCapturing}
                    >
                      <Camera size={16} />
                      {isCapturing ? "Capturing..." : "Capture Photo"}
                    </button>

                    <button
                      type="button"
                      className="camera-close-button"
                      onClick={stopCamera}
                    >
                      <CameraOff size={15} />
                      Close
                    </button>
                  </div>
                </>
              )}

              {faceFile && !isCameraOpen && (
                <button
                  type="button"
                  className="retake-button"
                  onClick={() => {
                    setFaceFile(null);
                    setMessage("");
                    startCamera();
                  }}
                >
                  <RefreshCw size={14} />
                  Retake Photo
                </button>
              )}
            </div>

            <div className="card-footer">
              <span>Facial analysis</span>
              <span className="input-indicator">
                {faceFile ? <CheckCircle2 size={14} /> : "READY"}
              </span>
            </div>
          </article>
        </div>

        {/* ANALYZE BUTTON */}
        <div className="analyze-section">
          <div className="analyze-info">
            <div className="analyze-icon">
              <Brain size={19} />
            </div>

            <div>
              <strong>Ready to discover your emotion?</strong>
              <span>Analyze your inputs with multimodal AI.</span>
            </div>
          </div>

          <button
            className="analyze-button"
            onClick={handleAnalyze}
            disabled={isAnalyzing || isRecording || isCameraOpen}
          >
            {isAnalyzing ? "Analyzing..." : "Analyze Emotion"}
            <ArrowRight size={17} />
          </button>
        </div>

        {message && (
          <div className="feedback-message">
            <Sparkles size={15} />
            {message}
          </div>
        )}

        {/* EMOTION RESULTS */}
        {analysisResult && (
          <section className="result-panel">
            <div className="dashboard-header">
              <div>
                <span className="section-eyebrow">YOUR ANALYSIS</span>
                <h2>Emotion Results</h2>
              </div>

              <span className="status-badge">
                {analysisResult.assessment.status.replaceAll("_", " ")}
              </span>
            </div>

            <div className="emotion-summary">
              <span>Detected Emotion</span>
              <h2>
                {analysisResult.selected_emotion.toUpperCase()}
              </h2>
              <p>{analysisResult.assessment.message}</p>
            </div>

            <div className="result-subheading">
              <h3>Modality Analysis</h3>
              <span>Individual model predictions</span>
            </div>

            <div className="modality-grid">
              {["text", "voice", "face"].map((modality) => {
                const result =
                  analysisResult.modality_results[modality];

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

            <div className="result-subheading">
              <h3>Emotion Fusion</h3>
              <span>Combined prediction</span>
            </div>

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
              className="generate-button"
              onClick={handleGenerateMusic}
              disabled={isGenerating}
            >
              <Music2 size={17} />

              {isGenerating
                ? "Generating Music..."
                : generatedAudio
                  ? "Generate Another Track"
                  : "Generate Instrumental Music"}
            </button>

            {generatedAudio && (
              <div className="audio-player">
                <div className="audio-heading">
                  <div className="card-icon purple">
                    <AudioLines size={19} />
                  </div>

                  <div>
                    <h3>Your Generated Music</h3>
                    <span>
                      Inspired by {analysisResult.selected_emotion}
                    </span>
                  </div>
                </div>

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
          </section>
        )}
      </section>

      <footer className="footer">
        <a className="brand footer-brand" href="/">
          <Waves size={19} />
          <span>
            Sentio<span className="brand-highlight">Synth</span>
          </span>
        </a>

        <p>Sensing emotion. Synthesizing sound.</p>
        <span>AI-powered emotional music generation</span>
      </footer>
    </main>
  );
}

export default App;
