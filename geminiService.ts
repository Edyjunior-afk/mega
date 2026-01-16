
import { GoogleGenAI, Type } from "@google/genai";
import { AISuggestion } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getLuckySuggestions = async (): Promise<AISuggestion> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: "Sugerir 6 números da sorte para a Mega-Sena (entre 1 e 60) e dar uma breve justificativa mística ou matemática divertida.",
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          numbers: {
            type: Type.ARRAY,
            items: { type: Type.INTEGER },
            description: "6 números únicos entre 1 e 60"
          },
          rationale: {
            type: Type.STRING,
            description: "Uma justificativa curta e divertida"
          }
        },
        required: ["numbers", "rationale"]
      }
    }
  });

  try {
    return JSON.parse(response.text.trim());
  } catch (error) {
    console.error("Failed to parse Gemini response", error);
    // Fallback logic
    const fallback: AISuggestion = {
      numbers: Array.from({ length: 6 }, () => Math.floor(Math.random() * 60) + 1).sort((a, b) => a - b),
      rationale: "Os astros estão alinhados hoje!"
    };
    return fallback;
  }
};
