// ============================================================
// Layer 3 — Business Module: Report Assistant
//
// Workflow: Accept text and/or data rows, generate summary
//
// Steps:
//   1. summarizeText — Summarize report text (extractive strategy)
//   2. summarizeRows — If rows provided, run numeric analysis (optional)
// ============================================================

import type { WorkflowDefinition } from "../workflow/workflow.types";

export const reportAssistantWorkflow: WorkflowDefinition = {
  id: "report-assistant",
  name: "Report Assistant",
  description: "Summarize reports and data, extract key insights, and suggest action items.",
  steps: [
    {
      name: "summarizeText",
      capabilityId: "text-summarizer",
      inputMapping: {
        text: "$input.reportText",
        maxSentences: "$input.maxSentences"
      },
      optional: true
    },
    {
      name: "summarizeRows",
      capabilityId: "text-summarizer",
      inputMapping: {
        rows: "$input.rows",
        strategy: "numeric"
      },
      optional: true
    }
  ],
  outputMapping: {
    summary: "$summarizeText.summary",
    wordCount: "$summarizeText.wordCount",
    sentenceCount: "$summarizeText.sentenceCount",
    readingTimeSeconds: "$summarizeText.readingTimeSeconds",
    actionItems: "$summarizeRows.numericSummaries",
    rowCount: "$input.rows.length"
  }
};