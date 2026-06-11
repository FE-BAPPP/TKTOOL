# TkTool — Domain Glossary

> Glossary of domain terms used in the TkTool codebase.
> Created lazily during /grill-with-docs session.

## Core Concepts

### Capability
A reusable, pure function block that performs a single operation. It defines **what** can be done.
- Examples: `normalize-filename`, `csv-parser`, `order-matcher`, `text-summarizer`, `date-calculator`
- Can be reused across multiple workflows (different Steps, different input mappings)
- Independent of the data source (operates on whatever input it receives)

### Step
A concrete **instance** of a Capability within a Workflow. It has:
- An `inputMapping` that defines where data comes from (e.g. `$input.fileName`, `$parseCSV.rows`)
- An optional `optional` flag (non-optional failure → workflow aborts)
- A `name` that other Steps can reference (e.g. `$normalizeName.originalName`)

### Workflow
A sequence of Steps that transforms input into output. A Workflow represents a complete business module operation. It defines:
- Which Steps to run, in what order
- How to map the final output (via `outputMapping`)

## Module System

### Core Platform (Layer 1)
Shared infrastructure: Workflow Engine, Prisma database, logging, workflow registry.

### Capabilities (Layer 2)
Reusable processing blocks.

### Business Modules (Layer 3)
End-to-end workflows exposed via API as "modules". Each module is a WorkflowDefinition.

### Module ≠ Workflow? (mapping 1-1)
**Module** is a product/API concept — what the frontend sees and users call.
**Workflow** is a technical concept — what the Core Engine runs internally.

They are in a 1-1 mapping: each Module wraps exactly one Workflow. The `ModulesService` delegates completely to `executeWorkflow()`, keeping the system free of double-definition.

## API Layer

### Controller
A single NestJS controller (`AppController`) that exposes HTTP endpoints. Contains no business logic — only routes requests to the appropriate Service.

### ModulesService
The orchestrator that bridges the API layer with the Workflow Engine. Responsibilities:
- List available modules (delegates to `listWorkflows()`)
- Run a module (delegates to `executeWorkflow()` + persists the run)
- Expose capabilities for discovery (`GET /capabilities`)
- Persist run history to database via `PrismaService`

### WorkflowExecutor
The engine that runs a Workflow step-by-step. Each step:
1. Resolves input references (`$input.field`, `$stepName.field`)
2. **Validates required fields** — if a capability declares `requiredFields` and the resolved input is missing any, the step fails immediately without executing the capability
3. Executes the capability's `fn`
4. Stores output for subsequent steps

If a non-optional step fails, the entire workflow aborts and the error propagates to the caller.

## Run History & Debugging

### ModuleRun (database model)
Tracks every execution of a Module. Key fields:
- `status`: `"success"` or `"failed"`
- `inputJson`: the original input payload
- `outputJson`: clean output data (no error data mixed in)
- `stepsJson`: per-step execution details — `[{ stepName, capabilityId, success, durationMs, error? }]`
- `errorMessage`: human-readable error description (null on success)
- `durationMs`: total execution time in milliseconds
