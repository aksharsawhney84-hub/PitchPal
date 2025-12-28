
import { GoogleGenAI, Type } from "@google/genai";
import { PersonaType, FeedbackResponse } from "../types";

const MODEL_NAME = "gemini-3-flash-preview";

export const generateFeedback = async (
  pitch: string,
  persona: PersonaType,
  location?: { lat: number; lng: number }
): Promise<FeedbackResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const systemInstructions = {
    [PersonaType.HYPE_MAN]: `You are the ultimate 'Hype-Man' for startups. 
      - Be extremely enthusiastic, high-energy, and positive.
      - Praise the idea's potential for world domination.
      - Provide exactly 5 catchy marketing slogans.
      - Provide a structured budget breakdown (e.g., Development, Marketing, Operations) in Indian Rupees (₹).
      - Use Google Search to find relevant government startup schemes or grants, especially in India if applicable.`,
    [PersonaType.SHARK]: `You are a ruthless, multi-billionaire 'Shark Tank' judge. 
      - Be cold, cynical, and highly critical. 
      - Identify 3 critical failure points.
      - Provide a conservative and high-stakes budget breakdown in Indian Rupees (₹).
      - Use Google Search to find government schemes but critique their accessibility, specifically in the Indian context if relevant.`
  };

  const prompt = `Pitch: "${pitch}"
    Location: ${location ? `Lat ${location.lat}, Lng ${location.lng}` : 'Global'}.
    Please analyze this idea and provide:
    1. A detailed analysis.
    2. 5 slogans (Hype) or 3 risks (Shark).
    3. A structured budget breakdown with categories (Tech, Marketing, Legal, etc.) and estimated INR amounts in Rupees (₹). Use standard Indian numbering (e.g., Lakhs, Crores).
    4. A total estimated budget string in INR (₹).
    5. Relevant government schemes.`;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: systemInstructions[persona],
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            analysis: { type: Type.STRING },
            slogans: { type: Type.ARRAY, items: { type: Type.STRING } },
            budgetBreakdown: { 
              type: Type.ARRAY, 
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING },
                  amount: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ["category", "amount", "description"]
              }
            },
            totalEstimatedBudget: { type: Type.STRING },
            governmentSchemes: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["analysis", "slogans", "budgetBreakdown", "totalEstimatedBudget", "governmentSchemes"]
        }
      },
    });

    const data = JSON.parse(response.text);
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      uri: chunk.web?.uri || "",
      title: chunk.web?.title || "Reference"
    })).filter((s: any) => s.uri !== "");

    return { ...data, sources: sources || [] };
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate feedback. Try again later.");
  }
};

export const refineIdea = async (pitch: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `Original Idea: "${pitch}"
    Task: Suggest a significantly better, more viable, or high-valuation pivot of this business idea. 
    Focus on:
    - Identifying a more profitable niche.
    - Adding a unique technological or business model "moat".
    - Explaining why this refined version is superior to the original.
    - Make it sound visionary yet practical.
    - Use Indian market context if applicable.
    
    Response format: A single cohesive paragraph of about 150-200 words.`;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: "You are a world-class startup incubator mentor like Paul Graham or Marc Andreessen. Your goal is to find the 'Golden Pivot'—the version of an idea that actually works and scales.",
      }
    });

    return response.text || "I couldn't find a better way to do it. Maybe it's already perfect?";
  } catch (error) {
    console.error("Gemini Refine Error:", error);
    throw new Error("Failed to refine idea.");
  }
};
