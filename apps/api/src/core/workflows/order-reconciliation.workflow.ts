// ============================================================
// Layer 3 — Business Module: Order Reconciliation
//
// Workflow: Compare two sets of order rows and identify mismatches
//
// Steps:
//   1. matchOrders — Run order matcher on sourceA vs sourceB
//   2. summarizeResult — Summarize the reconciliation result (optional)
// ============================================================

import type { WorkflowDefinition } from "../workflow/workflow.types";

export const orderReconciliationWorkflow: WorkflowDefinition = {
  id: "order-reconciliation",
  name: "Order Reconciliation",
  description: "Compare orders from two sources and detect mismatches in quantity, amount, or missing records.",
  steps: [
    {
      name: "matchOrders",
      capabilityId: "order-matcher",
      inputMapping: {
        sourceA: "$input.sourceARows",
        sourceB: "$input.sourceBRows",
        fieldMapping: "$input.fieldMapping"
      }
    },
    {
      name: "summarizeResult",
      capabilityId: "text-summarizer",
      inputMapping: {
        text: "$matchOrders.summary",
        rows: "$input.reportRows",
        strategy: "extractive"
      },
      optional: true
    }
  ],
  outputMapping: {
    matchedCount: "$matchOrders.matchedCount",
    mismatchCount: "$matchOrders.mismatchCount",
    missingInSourceACount: "$matchOrders.missingInSourceACount",
    missingInSourceBCount: "$matchOrders.missingInSourceBCount",
    quantityMismatchCount: "$matchOrders.quantityMismatchCount",
    amountMismatchCount: "$matchOrders.amountMismatchCount",
    mismatches: "$matchOrders.mismatches",
    summary: "$matchOrders.summary"
  }
};