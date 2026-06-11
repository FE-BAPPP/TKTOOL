// ============================================================
// Capability: CSV Parser
// Layer 2 — Reusable capability
//
// Parses raw CSV text into structured rows with headers.
// Handles: quoted fields, trimmed whitespace, empty lines.
// ============================================================

import type { Capability } from "./capabilities.types";

export interface CsvParserInput {
  csvText: string;
  delimiter?: string;
  hasHeader?: boolean;
  trimFields?: boolean;
}

export interface CsvParserOutput {
  /** Parsed rows as arrays (if hasHeader=false) or objects keyed by header (if hasHeader=true) */
  rows: Record<string, string>[] | string[][];
  /** Number of rows parsed */
  rowCount: number;
  /** Column headers detected (from first row if hasHeader=true, or generated) */
  headers: string[];
  /** Any issues encountered during parsing */
  warnings: string[];
}

export const csvParserCapability: Capability<CsvParserInput, CsvParserOutput> = {
  id: "csv-parser",
  name: "CSV Parser",
  description: "Parse a CSV text block into structured rows with header detection.",
  requiredFields: ["csvText"],
  fn: (input) => {
    const delimiter = input.delimiter ?? ",";
    const hasHeader = input.hasHeader ?? true;
    const trimFields = input.trimFields ?? true;
    const warnings: string[] = [];

    // Split into lines and filter empty ones
    const lines = input.csvText.split(/\r?\n/).filter((line) => line.trim().length > 0);

    if (lines.length === 0) {
      return { rows: [], rowCount: 0, headers: [], warnings: ["CSV text is empty"] };
    }

    // Helper: parse a single CSV line respecting quoted fields
    function parseLine(line: string): string[] {
      const fields: string[] = [];
      let current = "";
      let inQuotes = false;

      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        const nextChar = line[i + 1];

        if (inQuotes) {
          if (char === '"' && nextChar === '"') {
            current += '"';
            i++; // skip escaped quote
          } else if (char === '"') {
            inQuotes = false;
          } else {
            current += char;
          }
        } else {
          if (char === '"') {
            inQuotes = true;
          } else if (char === delimiter) {
            fields.push(trimFields ? current.trim() : current);
            current = "";
          } else {
            current += char;
          }
        }
      }
      fields.push(trimFields ? current.trim() : current);
      return fields;
    }

    // Parse headers
    let headers: string[];
    let startIndex = 0;

    if (hasHeader) {
      headers = parseLine(lines[0]);
      startIndex = 1;
    } else {
      // Generate column names from first row length
      const firstRow = parseLine(lines[0]);
      headers = firstRow.map((_, idx) => `col${idx + 1}`);
    }

    // Parse data rows
    const rows: Record<string, string>[] = [];
    for (let i = startIndex; i < lines.length; i++) {
      const fields = parseLine(lines[i]);

      if (fields.length === 0) continue;

      // If field count doesn't match headers, pad or truncate
      while (fields.length < headers.length) {
        fields.push("");
      }
      if (fields.length > headers.length) {
        warnings.push(`Row ${i + 1} has ${fields.length} fields but headers have ${headers.length}. Extra fields truncated.`);
        fields.length = headers.length;
      }

      const row: Record<string, string> = {};
      headers.forEach((header, idx) => {
        row[header] = fields[idx];
      });
      rows.push(row);
    }

    return {
      rows,
      rowCount: rows.length,
      headers,
      warnings
    };
  },
  inputFields: {
    csvText: "Raw CSV text to parse",
    delimiter: "Field delimiter character (default: ',')",
    hasHeader: "Whether the first row is a header row (default: true)",
    trimFields: "Whether to trim whitespace from fields (default: true)"
  },
  outputFields: {
    rows: "Parsed rows as objects keyed by header",
    rowCount: "Number of data rows parsed",
    headers: "Column headers detected",
    warnings: "Any parsing issues encountered"
  }
};