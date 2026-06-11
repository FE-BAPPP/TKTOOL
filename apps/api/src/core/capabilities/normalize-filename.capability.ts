// ============================================================
// Capability: Normalize File Name
// Layer 2 — Reusable capability
//
// Converts a messy file name into a standardized format:
// - lowercase
// - replace special characters with hyphens
// - trim whitespace
// - preserve file extension
// ============================================================

import type { Capability } from "./capabilities.types";

export interface NormalizeFileNameInput {
  fileName: string;
  preserveExtension?: boolean;
}

export interface NormalizeFileNameOutput {
  originalName: string;
  normalizedName: string;
  extension: string | null;
}

function normalizeFileName(fileName: string): string {
  const trimmed = fileName.trim();
  const lastDotIndex = trimmed.lastIndexOf(".");
  const hasExtension = lastDotIndex > 0;
  const baseName = hasExtension ? trimmed.slice(0, lastDotIndex) : trimmed;
  const extension = hasExtension ? trimmed.slice(lastDotIndex).toLowerCase() : "";

  const normalizedBaseName = baseName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return `${normalizedBaseName || "file"}${extension}`;
}

export const normalizeFileNameCapability: Capability<NormalizeFileNameInput, NormalizeFileNameOutput> = {
  id: "normalize-filename",
  name: "Normalize File Name",
  description: "Standardize a file name to lowercase, hyphens, trimmed, with extension preserved.",
  requiredFields: ["fileName"],
  fn: (input) => {
    const normalized = normalizeFileName(input.fileName);
    const lastDot = normalized.lastIndexOf(".");
    const extension = lastDot > 0 ? normalized.slice(lastDot) : null;

    return {
      originalName: input.fileName,
      normalizedName: normalized,
      extension
    };
  },
  inputFields: {
    fileName: "The original file name to normalize",
    preserveExtension: "Whether to preserve the file extension (default: true)"
  },
  outputFields: {
    originalName: "The original file name before normalization",
    normalizedName: "The normalized file name",
    extension: "The detected file extension (null if none)"
  }
};