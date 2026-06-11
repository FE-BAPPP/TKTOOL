// ============================================================
// Layer 3 — Business Module: File Automation
//
// Workflow: Normalize file name, optionally parse CSV content
//
// Steps:
//   1. normalizeName — Normalize the file name
//   2. parseCSV — If csvText is provided, parse it (optional)
//   3. summarizeText — If text is provided, summarize it (optional)
// ============================================================

import type { WorkflowDefinition } from "../workflow/workflow.types";

export const fileAutomationWorkflow: WorkflowDefinition = {
  id: "file-automation",
  name: "File Automation",
  description: "Normalize file names, parse document content, and extract metadata.",
  steps: [
    {
      name: "normalizeName",
      capabilityId: "normalize-filename",
      inputMapping: {
        fileName: "$input.fileName"
      }
    },
    {
      name: "parseCSV",
      capabilityId: "csv-parser",
      inputMapping: {
        csvText: "$input.csvText",
        delimiter: "$input.delimiter",
        hasHeader: "$input.hasHeader"
      },
      optional: true
    },
    {
      name: "summarizeText",
      capabilityId: "text-summarizer",
      inputMapping: {
        text: "$input.text",
        rows: "$parseCSV.rows"
      },
      optional: true
    }
  ],
  outputMapping: {
    originalName: "$normalizeName.originalName",
    normalizedName: "$normalizeName.normalizedName",
    extension: "$normalizeName.extension",
    csvRows: "$parseCSV.rows",
    csvRowCount: "$parseCSV.rowCount",
    parsedHeaders: "$parseCSV.headers",
    textSummary: "$summarizeText.summary",
    summary: "$summarizeText.summary"
  }
};