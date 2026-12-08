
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

export default {
  async fetch(request: Request) {
  if (request.method !== "POST") {
    return Response.json(
      { error: "Method not allowed" },
      { status: 405 }
    );
  }

  try {
    const token = process.env.HF_TOKEN;

    if (!token) {
      return Response.json(
        { error: "Hugging Face authentication is not configured." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const emotion = String(body.emotion || "").toLowerCase().trim();

    if (!ALLOWED_EMOTIONS.includes(emotion)) {
      return Response.json(
        { error: "Invalid emotion selected." },
        { status: 400 }
      );
    }

    const client = await Client.connect(SPACE_ID, {
      token,
    });

    const result = await client.predict(
      "/generate_emotion_music",
      { emotion }
    );

    return Response.json({
      data: result.data,
    });
  } catch (error) {
    console.error("Authenticated music generation error:", error);

    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Music generation failed.",
      },
      { status: 500 }
    );
  }
},
};
