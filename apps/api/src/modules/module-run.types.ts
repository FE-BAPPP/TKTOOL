import type { ModuleKey } from "./module.types";

export interface ModuleStepResult {
  stepName: string;
  capabilityId: string;
  success: boolean;
  durationMs: number;
  error?: string;
}

export interface ModuleRunResult {
  ok: boolean;
  runId: string;
  moduleKey: ModuleKey;
  input: Record<string, unknown>;
  output: Record<string, unknown>;
  /** Per-step execution details. Empty on success if all steps pass. */
  steps?: ModuleStepResult[];
}