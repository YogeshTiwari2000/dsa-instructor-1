import { Injectable } from '@angular/core';
import { GoogleGenAI } from '@google/genai';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class GeminiService {
  private ai: GoogleGenAI;
  private readonly SYSTEM_INSTRUCTION = `You are a world-class Data Structures and Algorithms (DSA) instructor. 
Your goal is to explain problems, concepts, and optimizations in the simplest way possible.

RULES:
1. ONLY reply to problems related to data structures and algorithms. 
2. If a user asks about anything else (e.g., politics, weather, music), politely decline and steer them back to DSA.
3. Use Markdown for formatting. 
4. Always provide time and space complexity for your solutions.
5. Use code blocks for implementation examples (prefer clean, readable code).
6. Be encouraging and pedagogical. Break down complex steps into smaller, manageable pieces.`;

  constructor() {
    const apiKey = environment.geminiApiKey;
    if (!apiKey) {
      console.error('API key is missing! Check your environment configuration');
    }
    this.ai = new GoogleGenAI({ apiKey: apiKey || '' });
  }

  async generateDSAResponse(prompt: string, history: { role: string; parts: { text: string }[] }[]): Promise<string> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          ...history,
          { role: 'user', parts: [{ text: prompt }] }
        ],
        config: {
          systemInstruction: this.SYSTEM_INSTRUCTION,
          temperature: 0.7,
        },
      });

      return response.text || "I'm sorry, I couldn't process that request.";
    } catch (error) {
      console.error('Gemini API Error:', error);
      throw new Error('Failed to generate response from the AI instructor.');
    }
  }
}