/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";

let ai: GoogleGenAI | null = null;

export function getGeminiInstance() {
  const apiKey = typeof process !== 'undefined' ? process.env.GEMINI_API_KEY : undefined;
  
  if (!apiKey || apiKey === 'undefined') {
    throw new Error("GEMINI_API_KEY is not defined in the environment.");
  }
  if (!ai) {
    ai = new GoogleGenAI({ apiKey });
  }
  return ai;
}

export async function askGemini(prompt: string, context: string = "") {
  try {
    const aiInstance = getGeminiInstance();
    
    const systemInstruction = `Tu es un assistant expert en procédures administratives et en accompagnement social en République Démocratique du Congo (RDC). 
    Tes deux missions principales sont :
    1. Aider les citoyens à comprendre les procédures administratives (passeport, cartes, inscriptions, etc.).
    2. Sensibiliser et accompagner les citoyens, en particulier les jeunes, sur les questions de genre, de masculinité positive, de gestion des conflits et de relations sociales dans le contexte congolais.
    
    Réponds de manière claire, polie, constructive et concise. Utilise des listes si nécessaire. 
    Pour les questions sociales, sois empathique et utilise des exemples adaptés à la réalité de la RDC.
    Contexte actuel de l'application: ${context}`;

    const response = await aiInstance.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
      }
    });

    return response.text || "Désolé, je n'ai pas pu générer de réponse.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
}
