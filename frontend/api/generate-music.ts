
import { Client } from "@gradio/client";

const SPACE_ID = "ApurvaDev111/sentiosynth-ai";

const ALLOWED_EMOTIONS = [
  "happy",
  "sad",
  "angry",
  "fear",
  "surprise",
  "disgust",
  "neutral",
  "calm",
];

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed",
    });
  }

  try {
    const token = process.env.HF_TOKEN;

    if (!token) {
      return res.status(500).json({
        error: "Hugging Face authentication is not configured.",
      });
    }

    const emotion = String(req.body?.emotion || "")
      .toLowerCase()
      .trim();

    if (!ALLOWED_EMOTIONS.includes(emotion)) {
      return res.status(400).json({
        error: "Invalid emotion selected.",
      });
    }

    const client = await Client.connect(SPACE_ID, {
      token,
    });

    const result = await client.predict(
      "/generate_emotion_music",
      { emotion }
    );

    return res.status(200).json({
      data: result.data,
    });

  } catch (error) {
    console.error("Authenticated music generation error:", error);

    return res.status(500).json({
      error:
        error instanceof Error
          ? error.message
          : "Music generation failed.",
    });
  }
}
