// ============================================================
// Layer 1 — Workflow Executor
//
// The engine that runs workflows.
// Steps through each step in order, resolves references, and
// collects results. This replaces n8n for the MVP phase.
// ============================================================

import { getCapability } from "../capabilities/index";
import type {
  WorkflowDefinition,
  WorkflowExecutionResult,
  WorkflowStepResult,
  WorkflowStep
} from "./workflow.types";

/**
 * Resolve a reference string like "$stepName.fieldPath" or "$input.fieldPath"
 * to the actual value from step outputs or workflow input.
 *
 * Examples:
 *   "$input.fileName"         → workflowInput["fileName"]
 *   "$parseCSV.rows"          → stepOutputs.get("parseCSV")["rows"]
 *   "$parseCSV.rows[0].id"    → stepOutputs.get("parseCSV")["rows"][0]["id"]
 */
function resolveReference(
  ref: string,
  stepOutputs: Map<string, unknown>,
  workflowInput: Record<string, unknown>
): unknown {
  if (!ref.startsWith("$")) return ref;

  const path = ref.slice(1); // remove "$"
  const dotIndex = path.indexOf(".");

  if (dotIndex === -1) {
    // e.g. "$input" → entire workflowInput
    if (path === "input") return workflowInput;
    return stepOutputs.get(path);
  }

  const source = path.slice(0, dotIndex);
  const fieldPath = path.slice(dotIndex + 1);

  let sourceValue: unknown;

  if (source === "input") {
    sourceValue = workflowInput;
  } else {
    sourceValue = stepOutputs.get(source);
  }

  // Navigate through dot-separated path (e.g. "rows[0].id")
  return resolveDeepPath(sourceValue, fieldPath);
}

/**
 * Navigate a deeply nested path like "rows[0].id" or "summary.matchedCount".
 */
function resolveDeepPath(obj: unknown, fieldPath: string): unknown {
  if (obj == null) return undefined;

  // Match field access and array index access
  // e.g. "rows[0].id" → ["rows", "0", "id"]
  const parts = fieldPath.match(/(\w+)|\[(\d+)\]/g);
  if (!parts) return obj;

  let current: unknown = obj;
  for (const part of parts) {
    if (current == null) return undefined;

    // Check if it's an array index like "0", "1", etc.
    if (/^\d+$/.test(part)) {
      if (Array.isArray(current)) {
        current = current[Number(part)];
      } else {
        return undefined;
      }
    } else {
      if (typeof current === "object" && current !== null) {
        current = (current as Record<string, unknown>)[part];
      } else {
        return undefined;
      }
    }
  }

  return current;
}

/**
 * Resolve an input mapping object.
 *
 * For each key:
 * - If the value is a string starting with "$", resolve the reference.
 * - If the value is an array, recursively resolve each element.
 * - If the value is an object (not null, not array), recursively resolve keys.
 * - Otherwise, use the literal value.
 */
function resolveInputMapping(
  mapping: Record<string, unknown>,
  stepOutputs: Map<string, unknown>,
  workflowInput: Record<string, unknown>
): Record<string, unknown> {
  const resolved: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(mapping)) {
    if (typeof value === "string" && value.startsWith("$")) {
      resolved[key] = resolveReference(value, stepOutputs, workflowInput);
    } else if (Array.isArray(value)) {
      resolved[key] = value.map((item) => {
        if (typeof item === "string" && item.startsWith("$")) {
          return resolveReference(item, stepOutputs, workflowInput);
        }
        if (typeof item === "object" && item !== null && !Array.isArray(item)) {
          return resolveInputMapping(item as Record<string, unknown>, stepOutputs, workflowInput);
        }
        return item;
      });
    } else if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      resolved[key] = resolveInputMapping(value as Record<string, unknown>, stepOutputs, workflowInput);
    } else {
      resolved[key] = value;
    }
  }

  return resolved;
}

/**
 * Resolve the workflow output mapping.
 * E.g. { "summary": "$summarize.summary" } → { "summary": "..." }
 */
function resolveOutputMapping(
  outputMapping: Record<string, string>,
  stepOutputs: Map<string, unknown>,
  workflowInput: Record<string, unknown>
): Record<string, unknown> {
  const result: Record<string, unknown> = {};

  for (const [outputKey, ref] of Object.entries(outputMapping)) {
    if (ref.startsWith("$")) {
      result[outputKey] = resolveReference(ref, stepOutputs, workflowInput);
    } else {
      result[outputKey] = ref;
    }
  }

  return result;
}

/**
 * Validate resolved input against a capability's required fields.
 * Returns null if valid, or an error message string if invalid.
 */
function validateRequiredFields(
  capability: { requiredFields?: string[] },
  resolvedInput: Record<string, unknown>
): string | null {
  if (!capability.requiredFields || capability.requiredFields.length === 0) return null;

  const missingFields: string[] = [];

  for (const fieldName of capability.requiredFields) {
    const value = resolvedInput[fieldName];
    if (value === undefined || value === null) {
      missingFields.push(fieldName);
    } else if (typeof value === "string" && value.trim().length === 0) {
      // Empty string is also considered missing for string fields
      missingFields.push(fieldName);
    }
  }

  if (missingFields.length > 0) {
    return `Missing required field(s): ${missingFields.join(", ")}`;
  }

  return null;
}

/**
 * Execute a single workflow step.
 */
async function executeStep(
  step: WorkflowStep,
  stepOutputs: Map<string, unknown>,
  workflowInput: Record<string, unknown>
): Promise<WorkflowStepResult> {
  const startTime = Date.now();
  const capability = getCapability(step.capabilityId);

  if (!capability) {
    return {
      stepName: step.name,
      capabilityId: step.capabilityId,
      success: false,
      durationMs: Date.now() - startTime,
      output: {},
      error: `Capability not found: ${step.capabilityId}`
    };
  }

  try {
    const resolvedInput = resolveInputMapping(step.inputMapping, stepOutputs, workflowInput);

    // Validation: check required fields BEFORE executing
    const validationError = validateRequiredFields(capability, resolvedInput);
    if (validationError) {
      return {
        stepName: step.name,
        capabilityId: step.capabilityId,
        success: false,
        durationMs: Date.now() - startTime,
        output: {},
        error: validationError
      };
    }

    const result = await Promise.resolve(capability.fn(resolvedInput));

    return {
      stepName: step.name,
      capabilityId: step.capabilityId,
      success: true,
      durationMs: Date.now() - startTime,
      output: result
    };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    return {
      stepName: step.name,
      capabilityId: step.capabilityId,
      success: false,
      durationMs: Date.now() - startTime,
      output: {},
      error: errorMessage
    };
  }
}

/**
 * Execute an entire workflow.
 */
export async function executeWorkflow(
  workflow: WorkflowDefinition,
  input: Record<string, unknown>
): Promise<WorkflowExecutionResult> {
  const workflowStartTime = Date.now();
  const stepOutputs = new Map<string, unknown>();
  const stepResults: WorkflowStepResult[] = [];

  for (const step of workflow.steps) {
    const result = await executeStep(step, stepOutputs, input);

    // Store step output for subsequent steps
    if (result.success) {
      stepOutputs.set(step.name, result.output);
    } else if (step.optional) {
      // Optional step failure: store empty but continue
      stepOutputs.set(step.name, {});
    }

    stepResults.push(result);

    // Non-optional step failed → abort workflow
    if (!result.success && !step.optional) {
      const totalDuration = Date.now() - workflowStartTime;
      return {
        success: false,
        workflowId: workflow.id,
        durationMs: totalDuration,
        steps: stepResults,
        output: {},
        error: `Step "${step.name}" (${step.capabilityId}) failed: ${result.error}`
      };
    }
  }

  // Resolve output
  const totalDuration = Date.now() - workflowStartTime;
  let output: Record<string, unknown>;

  if (workflow.outputMapping) {
    output = resolveOutputMapping(workflow.outputMapping, stepOutputs, input);
  } else {
    // Default: return last step's output
    const lastStep = stepResults[stepResults.length - 1];
    output = lastStep?.success && lastStep.output
      ? (lastStep.output as Record<string, unknown>)
      : {};
  }

  return {
    success: true,
    workflowId: workflow.id,
    durationMs: totalDuration,
    steps: stepResults,
    output
  };
}

export { resolveReference, resolveInputMapping };