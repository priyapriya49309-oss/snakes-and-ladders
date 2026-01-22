
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getGameCommentary(
  playerName: string,
  roll: number,
  oldPos: number,
  newPos: number,
  event: 'normal' | 'snake' | 'ladder' | 'win'
): Promise<string> {
  try {
    const prompt = `
      You are a witty and mysterious cosmic Game Master for a high-stakes game of Snakes and Ladders.
      Player "${playerName}" rolled a ${roll}.
      They moved from square ${oldPos} to square ${newPos}.
      Event type: ${event}.
      
      Provide a short, 1-2 sentence snappy commentary about this move. 
      If it's a 'snake', be mockingly sympathetic.
      If it's a 'ladder', be impressed.
      If it's a 'win', be grand and congratulatory.
      If 'normal', keep it atmospheric.
      Keep it mystical and celestial-themed.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.8,
        topP: 0.9,
      }
    });

    return response.text?.trim() || "The stars watch your every move...";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The cosmic winds shift unpredictably.";
  }
}
