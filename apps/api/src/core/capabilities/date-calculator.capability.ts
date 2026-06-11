// ============================================================
// Capability: Date Calculator
// Layer 2 — Reusable capability
//
// Calculates reminder/due dates based on rules.
// Reusable by: Reminder Automation, Invoice Follow-up, Task Scheduling
// ============================================================

import type { Capability } from "./capabilities.types";

export interface DateCalculatorInput {
  /** The base/reference date (usually the due date) */
  baseDate: string;
  /** Reminder rule expression */
  rule: string;
  /** Optional: title/name for context in the output */
  label?: string;
}

export interface DateCalculatorOutput {
  /** Calculated reminder/alert datetime ISO string */
  calculatedDate: string;
  /** The original base date */
  baseDate: string;
  /** The rule that was applied */
  rule: string;
  /** Whether the calculated date is valid */
  valid: boolean;
  /** Human-readable description of what was calculated */
  description: string;
  /** Issues encountered (e.g. invalid date, invalid rule) */
  issues: string[];
}

/**
 * Parse a rule string and compute the result date.
 *
 * Supported rule formats:
 * - "before:1d"          → 1 day before baseDate
 * - "before:2h"          → 2 hours before
 * - "before:30m"         → 30 minutes before
 * - "offsetMinutes:45"   → 45 minutes before
 * - "at:2026-05-30T10:00" → specific absolute time
 * - "after:3d"           → 3 days after (for follow-up)
 */
export function parseRule(rule: string, baseDate: Date): Date {
  if (!rule) return baseDate;

  // "before:1d", "before:2h", "before:30m"
  if (rule.startsWith("before:")) {
    const offset = rule.slice(7).trim();
    const match = offset.match(/^(\d+)([dhm])$/);
    if (match) {
      const amount = Number(match[1]);
      const unit = match[2];
      const multiplier = unit === "d" ? 24 * 60 : unit === "h" ? 60 : 1;
      return new Date(baseDate.getTime() - amount * multiplier * 60 * 1000);
    }
  }

  // "after:1d", "after:2h", "after:30m" (for follow-up)
  if (rule.startsWith("after:")) {
    const offset = rule.slice(6).trim();
    const match = offset.match(/^(\d+)([dhm])$/);
    if (match) {
      const amount = Number(match[1]);
      const unit = match[2];
      const multiplier = unit === "d" ? 24 * 60 : unit === "h" ? 60 : 1;
      return new Date(baseDate.getTime() + amount * multiplier * 60 * 1000);
    }
  }

  // "offsetMinutes:30"
  if (rule.startsWith("offsetMinutes:")) {
    const minutes = Number(rule.slice("offsetMinutes:".length).trim());
    if (Number.isFinite(minutes)) {
      return new Date(baseDate.getTime() - minutes * 60 * 1000);
    }
  }

  // "at:2026-05-30T10:00:00Z"
  if (rule.startsWith("at:")) {
    const targetText = rule.slice(3).trim();
    const parsed = new Date(targetText);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }

  // If rule is just a number (treat as minutes before)
  const justNumber = Number(rule);
  if (Number.isFinite(justNumber)) {
    return new Date(baseDate.getTime() - justNumber * 60 * 1000);
  }

  // Fallback: return base date unchanged
  return baseDate;
}

export const dateCalculatorCapability: Capability<DateCalculatorInput, DateCalculatorOutput> = {
  id: "date-calculator",
  name: "Date Calculator",
  description: "Calculate a reminder/follow-up date from a base date and a rule expression. Supports before/after offsets and absolute dates.",
  fn: (input) => {
    const issues: string[] = [];
    const baseDate = new Date(input.baseDate);
    const validBase = !Number.isNaN(baseDate.getTime());

    if (!validBase) {
      issues.push(`Invalid baseDate: "${input.baseDate}". Using current time as fallback.`);
    }

    const effectiveBase = validBase ? baseDate : new Date();
    const calculated = parseRule(input.rule, effectiveBase);
    const label = input.label ?? "event";

    let description = "";
    if (input.rule.startsWith("before:")) {
      description = `Reminder for "${label}" — ${input.rule} before due date ${effectiveBase.toISOString()}`;
    } else if (input.rule.startsWith("after:")) {
      description = `Follow-up for "${label}" — ${input.rule} after due date ${effectiveBase.toISOString()}`;
    } else if (input.rule.startsWith("at:")) {
      description = `Scheduled "${label}" at absolute time ${calculated.toISOString()}`;
    } else {
      description = `Calculated date for "${label}" using rule "${input.rule}"`;
    }

    return {
      calculatedDate: calculated.toISOString(),
      baseDate: effectiveBase.toISOString(),
      rule: input.rule,
      valid: issues.length === 0,
      description,
      issues
    };
  },
  requiredFields: ["baseDate"],
  inputFields: {
    baseDate: "The reference date (ISO string) from which to calculate. Usually the due date.",
    rule: "Reminder rule: 'before:1d' (1 day before), 'after:2h' (2 hours after), 'offsetMinutes:30', or 'at:2026-05-30T10:00:00Z'",
    label: "Optional label/name for context in the output description"
  },
  outputFields: {
    calculatedDate: "The calculated reminder/follow-up date as ISO string",
    baseDate: "The original base date as ISO string",
    rule: "The rule expression that was applied",
    valid: "Whether the calculation completed without issues",
    description: "Human-readable description of what was calculated",
    issues: "Any issues encountered during calculation"
  }
};