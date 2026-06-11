// ============================================================
// Capability: Text Summarizer
// Layer 2 — Reusable capability
//
// Text summarization with multiple strategies:
// - extractive: picks top N sentences
// - numeric: summarizes rows with numeric fields (avg, total)
// - length: estimates reading time and word count
//
// Future: when AI wrapper is available, this can delegate to LLM
// ============================================================

import type { Capability } from "./capabilities.types";

export type SummarizeStrategy = "extractive" | "numeric";

export interface TextSummarizerInput {
  /** Plain text to summarize */
  text?: string;
  /** Number of sentences to extract for extractive strategy */
  maxSentences?: number;
  /** Strategy: extractive (pick sentences) or numeric (calculate stats) */
  strategy?: SummarizeStrategy;
  /** Optional rows for numeric summarization */
  rows?: Record<string, unknown>[];
}

export interface NumericSummary {
  key: string;
  total: number;
  average: number;
  min: number;
  max: number;
  count: number;
}

export interface TextSummarizerOutput {
  /** The generated summary text */
  summary: string;
  /** Word count of input text */
  wordCount: number;
  /** Sentence count of input text */
  sentenceCount: number;
  /** Estimated reading time in seconds (at 238 wpm) */
  readingTimeSeconds: number;
  /** Row-level numeric summaries, if rows were provided */
  numericSummaries?: NumericSummary[];
  /** Strategy used */
  strategyUsed: SummarizeStrategy;
}

function extractSentences(text: string): string[] {
  return text.split(/(?<=[.!?])\s+/).filter(Boolean);
}

function summarizeNumeric(rows: Record<string, unknown>[]): NumericSummary[] {
  const numericKeys = new Map<string, number[]>();

  for (const row of rows) {
    for (const [key, value] of Object.entries(row)) {
      if (typeof value === "number" && Number.isFinite(value)) {
        const existing = numericKeys.get(key) ?? [];
        existing.push(value);
        numericKeys.set(key, existing);
      }
    }
  }

  return Array.from(numericKeys.entries()).map(([key, values]) => {
    const total = values.reduce((sum, n) => sum + n, 0);
    const count = values.length;
    return {
      key,
      total,
      average: count > 0 ? total / count : 0,
      min: Math.min(...values),
      max: Math.max(...values),
      count
    };
  });
}

export const textSummarizerCapability: Capability<TextSummarizerInput, TextSummarizerOutput> = {
  id: "text-summarizer",
  name: "Text Summarizer",
  description: "Summarize text content using extractive strategy (pick top sentences) or numeric strategy (stats on data rows).",
  fn: (input) => {
    const strategy = input.strategy ?? "extractive";
    const maxSentences = input.maxSentences ?? 2;

    // Numeric strategy
    if (strategy === "numeric" && input.rows && input.rows.length > 0) {
      const numericSummaries = summarizeNumeric(input.rows);
      const summaryLines = numericSummaries.map(
        (ns) => `${ns.key}: total=${ns.total}, avg=${ns.average.toFixed(2)}, min=${ns.min}, max=${ns.max} (${ns.count} rows)`
      );

      const wordCount = input.text
        ? input.text.split(/\s+/).filter(Boolean).length
        : 0;
      const sentenceCount = input.text ? extractSentences(input.text).length : 0;
      const readingTimeSeconds = Math.round((wordCount / 238) * 60);

      return {
        summary: summaryLines.join("\n") || "No numeric data to summarize.",
        wordCount,
        sentenceCount,
        readingTimeSeconds,
        numericSummaries,
        strategyUsed: "numeric"
      };
    }

    // Extractive strategy (default)
    if (!input.text) {
      return {
        summary: "No text provided.",
        wordCount: 0,
        sentenceCount: 0,
        readingTimeSeconds: 0,
        strategyUsed: "extractive"
      };
    }

    const sentences = extractSentences(input.text);
    const topSentences = sentences.slice(0, maxSentences).join(" ");
    const wordCount = input.text.split(/\s+/).filter(Boolean).length;
    const readingTimeSeconds = Math.round((wordCount / 238) * 60);

    return {
      summary: topSentences || input.text.slice(0, 180),
      wordCount,
      sentenceCount: sentences.length,
      readingTimeSeconds,
      strategyUsed: "extractive"
    };
  },
  inputFields: {
    text: "Plain text content to summarize",
    maxSentences: "Number of sentences to include in extractive summary (default: 2)",
    strategy: "Summarization strategy: extractive or numeric (default: extractive)",
    rows: "Array of data rows for numeric summarization (used with numeric strategy)"
  },
  outputFields: {
    summary: "The generated summary text",
    wordCount: "Word count of input text",
    sentenceCount: "Sentence count of input text",
    readingTimeSeconds: "Estimated reading time in seconds",
    numericSummaries: "Row-level numeric summaries (only when numeric strategy)",
    strategyUsed: "The summarization strategy that was used"
  }
};