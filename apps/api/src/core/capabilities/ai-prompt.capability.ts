// ============================================================
// Capability: AI Prompt
// Layer 2 — Reusable capability
//
// Sends a prompt to Gemini AI and returns the response.
// Falls back to mock if GEMINI_API_KEY not set.
//
// Injectable via AiService (NestJS DI) — not a pure function.
// Used through the workflow engine's fn() async support.
// ============================================================

import type { Capability } from "./capabilities.types";
import type { AiService } from "../services/ai.service";

export interface AiPromptInput {
  /** The main prompt text to send to the AI */
  prompt: string;
  /** Optional system instruction to set AI behavior */
  systemInstruction?: string;
  /** Creativity level (0.0 - 1.0, default: 0.7) */
  temperature?: number;
}

export interface AiPromptOutput {
  /** The AI response text */
  text: string;
  /** Reason the generation finished (stop/mock/error) */
  finishReason: string;
  /** Token usage estimate */
  tokenCount: { prompt: number; completion: number; total: number };
}

/**
 * Factory to create an ai-prompt capability with an injected AiService.
 * This is needed because capabilities are normally pure functions,
 * but AI calls require async DI service access.
 */
export function createAiPromptCapability(aiService: AiService): Capability<AiPromptInput, AiPromptOutput> {
  return {
    id: "ai-prompt",
    name: "AI Prompt",
    description: "Send a prompt to Gemini AI and get a text response. Supports system instructions and temperature control.",
    requiredFields: ["prompt"],
    fn: async (input) => {
      const result = await aiService.prompt({
        prompt: input.prompt,
        systemInstruction: input.systemInstruction,
        temperature: input.temperature
      });
      return {
        text: result.text,
        finishReason: result.finishReason,
        tokenCount: result.tokenCount ?? { prompt: 0, completion: 0, total: 0 }
      };
    },
    inputFields: {
      prompt: "The main prompt text to send to the AI",
      systemInstruction: "Optional system instruction to set AI behavior",
      temperature: "Creativity level (0.0 - 1.0, default: 0.7)"
    },
    outputFields: {
      text: "The AI response text",
      finishReason: "Reason the generation finished (stop/mock/error)",
      tokenCount: "Token usage estimate"
    }
  };
}