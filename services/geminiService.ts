
import { GoogleGenAI, Type } from "@google/genai";
import { Bird } from "../types";

const getAIClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const editImageWithGemini = async (
  base64Image: string,
  mimeType: string,
  prompt: string
): Promise<string> => {
  const ai = getAIClient();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: base64Image.split(',')[1], mimeType } },
          { text: `Edit this bird image: ${prompt}. Preserve natural colors.` },
        ],
      },
    });
    let imageUrl = '';
    if (!response.candidates || response.candidates.length === 0) throw new Error("No response.");
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        imageUrl = `data:image/png;base64,${part.inlineData.data}`;
        break;
      }
    }
    return imageUrl;
  } catch (error) {
    console.error("Gemini Image Edit Error:", error);
    throw error;
  }
};

export const analyzeGenetics = async (father: Bird, mother: Bird, speciesName: string) => {
  const ai = getAIClient();
  const prompt = `
    Analyze the genetic pairing of these two ${speciesName} birds:
    FATHER: Name: ${father.name}, Ring: ${father.ringId}, Traits: ${father.traits || 'None'}
    MOTHER: Name: ${mother.name}, Ring: ${mother.ringId}, Traits: ${mother.traits || 'None'}

    Perform a professional avian genetic forecast. 
    1. Predict potential color mutations of the offspring based on Mendel's laws and specific species mutations.
    2. Assess inbreeding risks if names/rings suggest close relation.
    3. Give a "Genetic Quality Score" from 0-100.
    4. Provide professional breeder advice for this pair.
    
    Respond in JSON format with these keys: 
    - mutationProbability (string)
    - healthRisks (string)
    - qualityScore (number)
    - breederAdvice (string)
    - potentialOutcomes (array of strings)
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        thinkingConfig: { thinkingBudget: 15000 }
      },
    });

    const text = response.text || "{}";
    return JSON.parse(text);
  } catch (error) {
    console.error("Genetic Analysis Error:", error);
    throw error;
  }
};
