import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile } from '../types';

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const geminiService = {
  /**
   * Analyzes a user's bio for potential red flags or fake profile indicators.
   */
  analyzeProfileSafety: async (bio: string): Promise<{ score: number; reason: string }> => {
    try {
      const model = "gemini-2.5-flash";
      const response = await ai.models.generateContent({
        model,
        contents: `Analyze the following dating app bio for safety. 
        Bio: "${bio}"
        Return a JSON object with a 'score' (0-100, where 100 is very safe) and a 'reason' string explaining the rating. 
        Look for scam keywords, overly aggressive language, or bot-like patterns.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.NUMBER },
              reason: { type: Type.STRING }
            }
          }
        }
      });

      const result = JSON.parse(response.text || "{}");
      return {
        score: result.score || 50,
        reason: result.reason || "Could not analyze."
      };
    } catch (error) {
      console.error("Safety check failed", error);
      return { score: 100, reason: "Safety check service unavailable. Proceed with caution." };
    }
  },

  /**
   * Generates a respectful and engaging icebreaker based on mutual interests.
   */
  generateIcebreaker: async (myInterests: string[], theirProfile: UserProfile): Promise<string> => {
    try {
      const model = "gemini-2.5-flash";
      const prompt = `
        I am matching with ${theirProfile.name}.
        Their bio: "${theirProfile.bio}".
        Their interests: ${theirProfile.interests.join(", ")}.
        My interests: ${myInterests.join(", ")}.
        
        Generate a single, short, friendly, and safe conversation starter (icebreaker) question that I can send.
        Focus on common ground if any, or ask about their unique interests.
        Do not use pickup lines. Keep it casual.
      `;

      const response = await ai.models.generateContent({
        model,
        contents: prompt,
      });

      return response.text?.trim() || "Hi there! I saw we both like hiking.";
    } catch (error) {
      return "Hi! Your profile looks great.";
    }
  },

  /**
   * Checks a message for inappropriate content (NSFW/Harassment).
   */
  checkMessageSafety: async (message: string): Promise<boolean> => {
    try {
      const model = "gemini-2.5-flash";
      const response = await ai.models.generateContent({
        model,
        contents: `Is the following message appropriate for a respectful dating app? 
        Message: "${message}"
        Respond with only "YES" or "NO".`,
      });
      const text = response.text?.trim().toUpperCase();
      return text === "YES";
    } catch (error) {
      return true; // Fail open for demo, fail closed for prod
    }
  },

  /**
   * Simulates comparing a selfie with a gallery photo to ensure they are the same person.
   * In a real implementation, this would send image bytes to the model.
   */
  compareFaces: async (selfieBase64: string, galleryBase64: string): Promise<{ match: boolean; confidence: number }> => {
    // Simulate AI processing delay
    return new Promise(resolve => {
        setTimeout(() => {
            resolve({ match: true, confidence: 98.5 });
        }, 2000);
    });
  }
};