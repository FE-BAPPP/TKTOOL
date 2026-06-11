import { Injectable, OnModuleInit } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import { executeWorkflow } from "../core/workflow/index";
import { getWorkflow, listWorkflows } from "../core/workflows/index";
import { listCapabilities, registerCapability } from "../core/capabilities/index";
import type { Capability } from "../core/capabilities/capabilities.types";
import { createAiPromptCapability } from "../core/capabilities/ai-prompt.capability";
import type { ModuleRunResult, ModuleStepResult } from "./module-run.types";
import type { ModuleKey } from "./module.types";
import type { WorkflowExecutionResult } from "../core/workflow/workflow.types";
import { PrismaService } from "../prisma/prisma.service";
import { AiService } from "../core/services/ai.service";

@Injectable()
export class ModulesService implements OnModuleInit {
  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AiService
  ) {}

  onModuleInit() {
    // Register the ai-prompt capability that needs DI
    const aiCapability = createAiPromptCapability(this.aiService);
    registerCapability(aiCapability as Capability);
  }

  getModules() {
    return listWorkflows().map((wf) => ({
      key: wf.id,
      name: wf.name,
      description: wf.description,
      inputDescription: wf.steps
        .map((s) => `[${s.capabilityId}]`)
        .join(" → "),
      outputDescription: wf.outputMapping
        ? Object.keys(wf.outputMapping).join(", ")
        : "See step outputs"
    }));
  }

  getModuleByKey(key: string) {
    const wf = getWorkflow(key);
    if (!wf) return null;
    return {
      key: wf.id,
      name: wf.name,
      description: wf.description,
      inputDescription: wf.steps
        .map((s) => `[${s.capabilityId}]`)
        .join(" → "),
      outputDescription: wf.outputMapping
        ? Object.keys(wf.outputMapping).join(", ")
        : "See step outputs"
    };
  }

  async runModule(key: string, input: Record<string, unknown>) {
    const workflow = getWorkflow(key);

    if (!workflow) {
      return {
        ok: false,
        runId: randomUUID(),
        moduleKey: key,
        input,
        output: {},
        error: `Module not found: ${key}`
      };
    }

    const startTime = Date.now();

    // Execute the workflow using the Workflow Engine
    const executionResult = await executeWorkflow(workflow, input);

    const durationMs = Date.now() - startTime;

    // Build per-step details
    const steps: ModuleStepResult[] = executionResult.steps.map((s) => ({
      stepName: s.stepName,
      capabilityId: s.capabilityId,
      success: s.success,
      durationMs: s.durationMs,
      error: s.error
    }));

    // Build clean output (no error data mixed in)
    const result: ModuleRunResult = {
      ok: executionResult.success,
      runId: randomUUID(),
      moduleKey: key as ModuleKey,
      input,
      output: executionResult.success
        ? executionResult.output
        : {},
      steps
    };

    // Persist run to database
    const errorMessage = !executionResult.success
      ? executionResult.error ?? `Workflow failed at step "${executionResult.steps.find((s) => !s.success)?.stepName ?? "unknown"}"`
      : null;

    await this.persistRun(
      key as ModuleKey,
      input,
      result,
      durationMs,
      errorMessage,
      executionResult
    );

    return result;
  }

  getCapabilities() {
    return listCapabilities().map((cap) => ({
      id: cap.id,
      name: cap.name,
      description: cap.description,
      inputFields: cap.inputFields,
      outputFields: cap.outputFields
    }));
  }

  private async persistRun(
    moduleKey: ModuleKey,
    input: Record<string, unknown>,
    result: ModuleRunResult,
    durationMs: number,
    errorMessage: string | null,
    executionResult: WorkflowExecutionResult
  ) {
    const workspaceId = typeof input.workspaceId === "string" ? input.workspaceId : "default";
    const status = result.ok ? "success" : "failed";
    const inputJson = JSON.parse(JSON.stringify(input)) as Prisma.InputJsonValue;
    const outputJson = JSON.parse(JSON.stringify(result.output)) as Prisma.InputJsonValue;

    // Persist per-step details for debugging
    const stepsJson = executionResult.steps.length > 0
      ? (JSON.parse(JSON.stringify(executionResult.steps)) as Prisma.InputJsonValue)
      : null;

    await this.prisma.moduleRun.create({
      data: {
        workspaceId,
        moduleKey,
        status,
        durationMs,
        errorMessage,
        inputJson,
        outputJson,
        stepsJson
      }
    });
  }
}