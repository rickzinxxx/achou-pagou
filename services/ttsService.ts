import { GoogleGenAI, Modality } from "@google/genai";

export const generateSpeech = async (text: string): Promise<string | null> => {
  if (!process.env.API_KEY) {
    console.error("API_KEY environment variable not set.");
    return null;
  }
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
      },
    });
    
    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
        throw new Error("Nenhum dado de áudio na resposta.");
    }
    return base64Audio;

  } catch (error) {
    console.error("Erro ao gerar fala:", error);
    return null;
  }
};
