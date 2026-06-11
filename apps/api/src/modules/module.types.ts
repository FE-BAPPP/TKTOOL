export type ModuleKey =
  | "file-automation"
  | "order-reconciliation"
  | "report-assistant"
  | "reminder-automation";

export interface ModuleDefinition {
  key: ModuleKey;
  name: string;
  description: string;
  inputDescription: string;
  outputDescription: string;
}
