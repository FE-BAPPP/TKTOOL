// ============================================================
// Capabilities Registry
// Layer 2 — All reusable capabilities registered here.
// ============================================================

import type { Capability, CapabilityRegistry } from "./capabilities.types";

import { normalizeFileNameCapability } from "./normalize-filename.capability";
import { csvParserCapability } from "./csv-parser.capability";
import { orderMatcherCapability } from "./order-matcher.capability";
import { textSummarizerCapability } from "./text-summarizer.capability";
import { dateCalculatorCapability } from "./date-calculator.capability";

/**
 * All available capabilities in the system.
 * Flat map keyed by capability id.
 */
export const capabilityRegistry: CapabilityRegistry = new Map<string, Capability>();

// Register static (pure function) capabilities
const staticCapabilities: Capability<any, any>[] = [
  normalizeFileNameCapability,
  csvParserCapability,
  orderMatcherCapability,
  textSummarizerCapability,
  dateCalculatorCapability
];

for (const cap of staticCapabilities) {
  capabilityRegistry.set(cap.id, cap as Capability);
}

/**
 * Register a capability that needs DI (e.g. ai-prompt).
 * Called once during app bootstrap.
 */
export function registerCapability(cap: Capability): void {
  capabilityRegistry.set(cap.id, cap);
}

/**
 * Get a capability by its id.
 * Returns undefined if not found.
 */
export function getCapability(id: string): Capability | undefined {
  return capabilityRegistry.get(id);
}

/**
 * List all registered capabilities.
 */
export function listCapabilities(): Capability[] {
  return Array.from(capabilityRegistry.values());
}

// Re-export all capability types/interfaces for convenience
export type { Capability, CapabilityRegistry } from "./capabilities.types";
export type { NormalizeFileNameInput, NormalizeFileNameOutput } from "./normalize-filename.capability";
export type { CsvParserInput, CsvParserOutput } from "./csv-parser.capability";
export type { OrderMatcherInput, OrderMatcherOutput } from "./order-matcher.capability";
export type { TextSummarizerInput, TextSummarizerOutput } from "./text-summarizer.capability";
export type { DateCalculatorInput, DateCalculatorOutput } from "./date-calculator.capability";