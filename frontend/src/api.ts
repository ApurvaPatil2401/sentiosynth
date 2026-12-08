
import { Client, handle_file } from "@gradio/client";

const SPACE_ID = "ApurvaDev111/sentiosynth-ai";

let clientPromise: ReturnType<typeof Client.connect> | null = null;

async function getClient() {
  if (!clientPromise) {
    clientPromise = Client.connect(SPACE_ID);
  }

  return clientPromise;
}


export async function analyzeEmotion(
  text: string,
  voiceFile: File | null,
  faceFile: File | null
) {
  const client = await getClient();

  const result = await client.predict("/analyze_emotions", {
    text: text.trim(),
    voice: voiceFile ? handle_file(voiceFile) : null,
    face: faceFile ? handle_file(faceFile) : null,
  });

  console.log("ANALYZE GRADIO RESPONSE:", result.data);

  const [report, rawResults, selectedEmotion] = result.data as [
    string,
    {
      text: any;
      voice: any;
      face: any;
      fusion: any;
      decision: any;
    },
    any
  ];

  // Prefer the final emotion from the fusion decision.
  const emotionValue =
    rawResults?.decision?.final_emotion ??
    rawResults?.fusion?.emotion ??
    selectedEmotion;

  // Handle string and object-shaped Gradio outputs.
  const emotion =
    typeof emotionValue === "string"
      ? emotionValue
      : emotionValue?.value ??
        emotionValue?.label ??
        emotionValue?.emotion ??
        emotionValue?.final_emotion;

  if (typeof emotion !== "string" || !emotion.trim()) {
    console.error("Could not resolve emotion:", {
      selectedEmotion,
      decision: rawResults?.decision,
      fusion: rawResults?.fusion,
    });
    throw new Error("Could not determine the final emotion from the API response.");
  }

  return {
    report,
    selected_emotion: emotion,
    modality_results: {
      text: rawResults.text,
      voice: rawResults.voice,
      face: rawResults.face,
    },
    fusion_result: rawResults.fusion,
    assessment: rawResults.decision,
  };
}

export async function generateMusic(emotion: string) {
  const client = await getClient();

  const result = await client.predict("/generate_emotion_music", {
    emotion,
  });

  console.log("Full Gradio response:", result.data);

  const [audioResult, status] = result.data as [
    { url?: string; path?: string },
    string
  ];

  const audioUrl = audioResult?.url;

  if (!audioUrl) {
    throw new Error("Music was generated, but its audio URL was not returned.");
  }

  return {
    audioUrl,
    status,
  };
}
