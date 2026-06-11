// ============================================================
// Layer 1 — Workflow Engine Types
//
// A workflow is a sequence of steps.
// Each step calls a capability with specific input mapping.
// The output of one step can be piped to the input of the next.
// ============================================================

import type { Capability } from "../capabilities/capabilities.types";

// ── Step Definition ──

/**
 * A single step in a workflow.
 *
 * Each step:
 * 1. Takes input from the global workflow input or from a previous step's output
 * 2. Runs a capability's fn
 * 3. Stores the result under a named key for subsequent steps
 */
export interface WorkflowStep {
  /** Name of this step (used to reference its output later) */
  name: string;

  /** The capability id to execute */
  capabilityId: string;

  /**
   * Mapping of input fields for this step.
   * - If a value is a string starting with "$", it references data from a previous step.
   *   Format: "$stepName.fieldPath" (e.g. "$parseCSV.rows", "$input.fileName")
   * - Otherwise, it's a literal value.
   */
  inputMapping: Record<string, unknown>;

  /**
   * Optional: If true, workflow continues even if this step fails.
   * Default: false
   */
  optional?: boolean;
}

// ── Workflow Definition ──

/**
 * A workflow is a named sequence of steps that processes input and produces output.
 *
 * Workflows are the core of Layer 3 (Business Modules).
 * Each module is essentially one (or more) workflows.
 */
export interface WorkflowDefinition {
  /** Unique workflow identifier */
  id: string;

  /** Human-readable name */
  name: string;

  /** Description of what this workflow does */
  description: string;

  /** Ordered list of steps to execute */
  steps: WorkflowStep[];

  /**
   * Optional: Map of output field names to step output paths.
   * E.g. { "summary": "$summarize.summary", "matchedCount": "$match.matchedCount" }
   * If not provided, the last step's full output is returned.
   */
  outputMapping?: Record<string, string>;
}

// ── Execution State ──

export interface WorkflowStepResult {
  stepName: string;
  capabilityId: string;
  success: boolean;
  durationMs: number;
  output: unknown;
  error?: string;
}

export interface WorkflowExecutionResult {
  success: boolean;
  workflowId: string;
  durationMs: number;
  steps: WorkflowStepResult[];
  output: Record<string, unknown>;
  error?: string;
}

// ── Resolver ──

/**
 * Resolves a reference string like "$stepName.field" to the actual value.
 */
export type ReferenceResolver = (ref: string, stepOutputs: Map<string, unknown>, workflowInput: Record<string, unknown>) => unknown;