// ============================================================
// Layer 3 — Business Module: Reminder Automation
//
// Workflow: Calculate reminder date from due date and rule
//
// Steps:
//   1. calculateDate — Parse rule and compute reminder time
// ============================================================

import type { WorkflowDefinition } from "../workflow/workflow.types";

export const reminderAutomationWorkflow: WorkflowDefinition = {
  id: "reminder-automation",
  name: "Reminder Automation",
  description: "Calculate reminder/follow-up dates from due dates and rules, and prepare notification payloads.",
  steps: [
    {
      name: "calculateDate",
      capabilityId: "date-calculator",
      inputMapping: {
        baseDate: "$input.dueDate",
        rule: "$input.reminderRule",
        label: "$input.taskName"
      }
    }
  ],
  outputMapping: {
    taskName: "$input.taskName",
    channel: "$input.channel",
    dueDate: "$calculateDate.baseDate",
    reminderAt: "$calculateDate.calculatedDate",
    status: "$calculateDate.valid",
    description: "$calculateDate.description",
    highlightedIssues: "$calculateDate.issues"
  }
};