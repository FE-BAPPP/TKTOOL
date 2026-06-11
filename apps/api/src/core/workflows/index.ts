// ============================================================
// Layer 3 — Business Modules (Workflow Registry)
// All business module workflows registered here.
// ============================================================

import type { WorkflowDefinition } from "../workflow/workflow.types";

import { fileAutomationWorkflow } from "./file-automation.workflow";
import { orderReconciliationWorkflow } from "./order-reconciliation.workflow";
import { reportAssistantWorkflow } from "./report-assistant.workflow";
import { reminderAutomationWorkflow } from "./reminder-automation.workflow";

/**
 * All registered business module workflows.
 * Flat map keyed by workflow id.
 */
export const workflowRegistry = new Map<string, WorkflowDefinition>();

const allWorkflows: WorkflowDefinition[] = [
  fileAutomationWorkflow,
  orderReconciliationWorkflow,
  reportAssistantWorkflow,
  reminderAutomationWorkflow
];

for (const wf of allWorkflows) {
  workflowRegistry.set(wf.id, wf);
}

/**
 * Get a workflow by id.
 */
export function getWorkflow(id: string): WorkflowDefinition | undefined {
  return workflowRegistry.get(id);
}

/**
 * List all registered workflows.
 */
export function listWorkflows(): WorkflowDefinition[] {
  return Array.from(workflowRegistry.values());
}

export type { WorkflowDefinition } from "../workflow/workflow.types";