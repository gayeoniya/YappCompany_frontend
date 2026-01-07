import api from "./api";

export type GeminiEmotionResponse = {
  emotion_code: number;
  emotion_labels: string[];
};

export async function geminiEmotion(content: string) {
  const res = await api.post<GeminiEmotionResponse>("/gemini/emotion", {
    content,
  });
  return res.data;
}
