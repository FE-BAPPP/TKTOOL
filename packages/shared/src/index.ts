export type ModuleKey =
  | "file-automation"
  | "order-reconciliation"
  | "report-assistant"
  | "reminder-automation";

export interface ModuleContract {
  key: ModuleKey;
  name: string;
  inputDescription: string;
  outputDescription: string;
}

export const modules: ModuleContract[] = [
  {
    key: "file-automation",
    name: "File Automation",
    inputDescription: "PDF, CSV, or document metadata",
    outputDescription: "Normalized file and extracted metadata"
  },
  {
    key: "order-reconciliation",
    name: "Order Reconciliation",
    inputDescription: "Order rows from source systems",
    outputDescription: "Mismatch report and reconciliation result"
  },
  {
    key: "report-assistant",
    name: "Report Assistant",
    inputDescription: "Raw report data or documents",
    outputDescription: "Clean summary and action items"
  },
  {
    key: "reminder-automation",
    name: "Reminder Automation",
    inputDescription: "Dates, tasks, and reminders",
    outputDescription: "Scheduled alerts and follow-up notices"
  }
];
