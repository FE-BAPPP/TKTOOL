// ============================================================
// AI Service — Gemini API Wrapper
// Layer 1 — Reusable service for LLM calls
//
// Uses @google/generative-ai SDK.
// Key: process.env.GEMINI_API_KEY
// ============================================================

import { Injectable } from "@nestjs/common";
import { GoogleGenerativeAI, GenerativeModel } from "@google/generative-ai";

export interface AiPromptInput {
  prompt: string;
  systemInstruction?: string;
  temperature?: number;
  maxOutputTokens?: number;
}

export interface AiPromptOutput {
  text: string;
  finishReason: string;
  tokenCount?: { prompt: number; completion: number; total: number };
}

@Injectable()
export class AiService {
  private model: GenerativeModel | null = null;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    const modelName = process.env.GEMINI_MODEL ?? "gemini-2.0-flash";
    if (apiKey) {
      const genAI = new GoogleGenerativeAI(apiKey);
      this.model = genAI.getGenerativeModel({ model: modelName });
    }
  }

  /**
   * Check if AI service is available (API key configured).
   */
  isAvailable(): boolean {
    return this.model !== null;
  }

  /**
   * Send a prompt to Gemini and get a response.
   * Falls back to mock response if no API key.
   */
  async prompt(input: AiPromptInput): Promise<AiPromptOutput> {
    if (!this.model) {
      return this.mockResponse(input.prompt);
    }

    try {
      const result = await this.model.generateContent({
        contents: [{ role: "user", parts: [{ text: input.prompt }] }],
        systemInstruction: input.systemInstruction
          ? { role: "user", parts: [{ text: input.systemInstruction }] }
          : undefined,
        generationConfig: {
          temperature: input.temperature ?? 0.7,
          maxOutputTokens: input.maxOutputTokens ?? 1024
        }
      });

      const response = result.response;
      const text = response.text();

      return {
        text,
        finishReason: "stop",
        tokenCount: {
          prompt: text.length,
          completion: text.length,
          total: text.length * 2
        }
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      throw new Error(`Gemini API error: ${message}`);
    }
  }

  /**
   * Mock response when no API key is configured.
   * Ensures development doesn't break without Gemini.
   */
  private async mockResponse(prompt: string): Promise<AiPromptOutput> {
    const mockText = `[AI MOCK] Received prompt: "${prompt.slice(0, 100)}${prompt.length > 100 ? "..." : ""}". Configure GEMINI_API_KEY in .env for real AI responses.`;

    return {
      text: mockText,
      finishReason: "mock",
      tokenCount: { prompt: prompt.length, completion: mockText.length, total: prompt.length + mockText.length }
    };
  }
}