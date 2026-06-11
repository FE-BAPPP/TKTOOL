// ============================================================
// Layer 2 — Capabilities
// Reusable blocks that can be composed into workflows.
// Each capability is a pure function with typed input/output.
// ============================================================

/**
 * A capability is a single reusable operation.
 * It receives an input object and returns an output object.
 * It can be synchronous or asynchronous.
 */
export interface Capability<I = unknown, O = unknown> {
  /** Unique identifier, e.g. "normalize-filename" */
  id: string;

  /** Human-readable name, e.g. "Normalize File Name" */
  name: string;

  /** Short description of what this capability does */
  description: string;

  /** The execution function */
  fn: (input: I) => O | Promise<O>;

  /** Input field descriptions (for documentation/UI) */
  inputFields: Record<string, string>;

  /** Output field descriptions (for documentation/UI) */
  outputFields: Record<string, string>;

  /** List of input field names that are required. If missing → validation error. */
  requiredFields?: string[];
}

/**
 * Registry of all capabilities.
 * Flat map, keyed by capability id.
 */
export type CapabilityRegistry = Map<string, Capability>;