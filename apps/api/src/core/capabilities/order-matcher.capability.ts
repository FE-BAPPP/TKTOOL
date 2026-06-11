// ============================================================
// Capability: Order Matcher
// Layer 2 — Reusable capability
//
// Compares two sets of order rows and finds mismatches.
// Used by: Order Reconciliation workflow
// Can also be reused for: Invoice matching, Bank statement reconciliation
// ============================================================

import type { Capability } from "./capabilities.types";

// ── Shared helpers (exported for reuse by other capabilities) ──

export function toText(value: unknown, fallback = ""): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

export function toNumber(value: unknown, fallback = 0): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

// ── Types ──

export type OrderRow = Record<string, unknown>;

export interface NormalizedOrderRow {
  matchKey: string;
  orderId: string;
  sku: string;
  quantity: number;
  amount: number;
  raw: OrderRow;
}

export interface MismatchRecord {
  matchKey: string;
  reason: "missing-in-source-a" | "missing-in-source-b" | "quantity-mismatch" | "amount-mismatch";
  sourceA?: Partial<NormalizedOrderRow>;
  sourceB?: Partial<NormalizedOrderRow>;
}

export interface OrderMatcherInput {
  sourceA: OrderRow[];
  sourceB: OrderRow[];
  /** Optional field mapping for non-standard column names */
  fieldMapping?: {
    orderId?: string;
    sku?: string;
    quantity?: string;
    amount?: string;
  };
}

export interface OrderMatcherOutput {
  matchedCount: number;
  mismatchCount: number;
  missingInSourceACount: number;
  missingInSourceBCount: number;
  quantityMismatchCount: number;
  amountMismatchCount: number;
  mismatches: MismatchRecord[];
  summary: string;
}

// ── Implementation ──

function buildMatchKey(row: OrderRow, fieldMapping?: OrderMatcherInput["fieldMapping"]): string {
  const orderIdKey = fieldMapping?.orderId ?? "orderId";
  const skuKey = fieldMapping?.sku ?? "sku";
  const quantityKey = fieldMapping?.quantity ?? "quantity";
  const amountKey = fieldMapping?.amount ?? "amount";

  const orderId = toText(row[orderIdKey]);
  if (orderId) return `orderId:${orderId}`;

  const sku = toText(row[skuKey]);
  const quantity = toNumber(row[quantityKey], 0);
  const amount = toNumber(row[amountKey], 0);
  return `fallback:${sku}:${quantity}:${amount}`;
}

function normalizeRow(row: OrderRow, fieldMapping?: OrderMatcherInput["fieldMapping"]): NormalizedOrderRow {
  const orderIdKey = fieldMapping?.orderId ?? "orderId";
  const skuKey = fieldMapping?.sku ?? "sku";
  const quantityKey = fieldMapping?.quantity ?? "quantity";
  const amountKey = fieldMapping?.amount ?? "amount";

  const orderId = toText(row[orderIdKey], toText(row.id, "unknown-order"));
  const sku = toText(row[skuKey], "unknown-sku");
  const quantity = toNumber(row[quantityKey], 0);
  const amount = toNumber(row[amountKey], 0);

  return {
    matchKey: buildMatchKey(row, fieldMapping),
    orderId,
    sku,
    quantity,
    amount,
    raw: row
  };
}

export const orderMatcherCapability: Capability<OrderMatcherInput, OrderMatcherOutput> = {
  id: "order-matcher",
  name: "Order Matcher",
  description: "Compare two sets of order/transaction rows and detect mismatches by quantity, amount, or missing records.",
  requiredFields: ["sourceA", "sourceB"],
  fn: (input) => {
    const sourceARows = input.sourceA.map((row) => normalizeRow(row, input.fieldMapping));
    const sourceBRows = input.sourceB.map((row) => normalizeRow(row, input.fieldMapping));

    const sourceAMap = new Map(sourceARows.map((row) => [row.matchKey, row]));
    const sourceBMap = new Map(sourceBRows.map((row) => [row.matchKey, row]));
    const allKeys = new Set([...sourceAMap.keys(), ...sourceBMap.keys()]);

    const mismatches: MismatchRecord[] = [];
    const matchedKeys: string[] = [];

    for (const matchKey of allKeys) {
      const rowA = sourceAMap.get(matchKey);
      const rowB = sourceBMap.get(matchKey);

      if (!rowA && rowB) {
        mismatches.push({ matchKey, reason: "missing-in-source-a", sourceB: rowB });
        continue;
      }
      if (rowA && !rowB) {
        mismatches.push({ matchKey, reason: "missing-in-source-b", sourceA: rowA });
        continue;
      }
      if (!rowA || !rowB) continue;

      matchedKeys.push(matchKey);

      if (rowA.quantity !== rowB.quantity) {
        mismatches.push({ matchKey, reason: "quantity-mismatch", sourceA: rowA, sourceB: rowB });
        continue;
      }
      if (rowA.amount !== rowB.amount) {
        mismatches.push({ matchKey, reason: "amount-mismatch", sourceA: rowA, sourceB: rowB });
      }
    }

    const missingInSourceACount = mismatches.filter((m) => m.reason === "missing-in-source-a").length;
    const missingInSourceBCount = mismatches.filter((m) => m.reason === "missing-in-source-b").length;
    const quantityMismatchCount = mismatches.filter((m) => m.reason === "quantity-mismatch").length;
    const amountMismatchCount = mismatches.filter((m) => m.reason === "amount-mismatch").length;

    return {
      matchedCount: matchedKeys.length,
      mismatchCount: mismatches.length,
      missingInSourceACount,
      missingInSourceBCount,
      quantityMismatchCount,
      amountMismatchCount,
      mismatches,
      summary: `Compared ${sourceARows.length} source A rows with ${sourceBRows.length} source B rows. Found ${matchedKeys.length} matches and ${mismatches.length} mismatches (missing A: ${missingInSourceACount}, missing B: ${missingInSourceBCount}, qty mismatch: ${quantityMismatchCount}, amount mismatch: ${amountMismatchCount}).`
    };
  },
  inputFields: {
    sourceA: "Array of order row objects from source A",
    sourceB: "Array of order row objects from source B",
    fieldMapping: "Optional field name mapping for non-standard column names"
  },
  outputFields: {
    matchedCount: "Number of rows that matched between both sources",
    mismatchCount: "Total number of mismatches found",
    missingInSourceACount: "Rows present in B but missing in A",
    missingInSourceBCount: "Rows present in A but missing in B",
    quantityMismatchCount: "Rows where quantities differ",
    amountMismatchCount: "Rows where amounts differ",
    mismatches: "Detailed list of all mismatches found",
    summary: "Human-readable summary of the reconciliation"
  }
};