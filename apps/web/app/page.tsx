"use client";

import { useEffect, useMemo, useState } from "react";

type ModuleItem = {
  key: string;
  name: string;
  description: string;
  inputDescription: string;
  outputDescription: string;
};

type RunItem = {
  id: string;
  workspaceId: string;
  moduleKey: string;
  status: string;
  durationMs?: number | null;
  errorMessage?: string | null;
  inputJson: unknown;
  outputJson: unknown;
  createdAt: string;
  updatedAt: string;
};

type RunDetail = RunItem | null;

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001";

const moduleLabelMap: Record<string, string> = {
  "file-automation": "File Automation",
  "order-reconciliation": "Order Reconciliation",
  "report-assistant": "Report Assistant",
  "reminder-automation": "Reminder Automation"
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "medium"
  }).format(new Date(value));
}

function formatDuration(value?: number | null) {
  if (typeof value !== "number") {
    return "--";
  }

  if (value < 1000) {
    return `${value} ms`;
  }

  return `${(value / 1000).toFixed(2)} s`;
}

function safeJson(value: unknown) {
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return "[unserializable value]";
  }
}

function statusTone(status: string) {
  const normalized = status.toLowerCase();

  if (normalized.includes("success") || normalized.includes("ok") || normalized.includes("scheduled")) {
    return "success";
  }

  if (normalized.includes("fail") || normalized.includes("error")) {
    return "danger";
  }

  return "neutral";
}

export default function HomePage() {
  const [modules, setModules] = useState<ModuleItem[]>([]);
  const [runs, setRuns] = useState<RunItem[]>([]);
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);
  const [selectedModuleKey, setSelectedModuleKey] = useState<string>("all");
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(null);

  async function loadData() {
    setError(null);
    try {
      const [modulesResponse, runsResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/modules`),
        fetch(`${API_BASE_URL}/runs?take=50`)
      ]);

      if (!modulesResponse.ok) {
        throw new Error(`Cannot load modules (${modulesResponse.status})`);
      }

      if (!runsResponse.ok) {
        throw new Error(`Cannot load runs (${runsResponse.status})`);
      }

      const modulesData = (await modulesResponse.json()) as ModuleItem[];
      const runsData = (await runsResponse.json()) as RunItem[];

      setModules(modulesData);
      setRuns(runsData);
      setLastUpdatedAt(new Date().toISOString());

      if (!selectedRunId && runsData.length > 0) {
        setSelectedRunId(runsData[0].id);
      }
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : "Unknown error";
      setError(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredRuns = useMemo(() => {
    return runs.filter((run) => {
      const moduleMatch = selectedModuleKey === "all" || run.moduleKey === selectedModuleKey;
      const query = searchText.trim().toLowerCase();
      const textMatch =
        query.length === 0 ||
        run.id.toLowerCase().includes(query) ||
        run.workspaceId.toLowerCase().includes(query) ||
        run.moduleKey.toLowerCase().includes(query) ||
        JSON.stringify(run.outputJson ?? {}).toLowerCase().includes(query);

      return moduleMatch && textMatch;
    });
  }, [runs, searchText, selectedModuleKey]);

  const selectedRun = useMemo<RunDetail>(() => {
    return filteredRuns.find((run) => run.id === selectedRunId) ?? filteredRuns[0] ?? null;
  }, [filteredRuns, selectedRunId]);

  const stats = useMemo(() => {
    const total = filteredRuns.length;
    const failed = filteredRuns.filter((run) => statusTone(run.status) === "danger").length;
    const avgDuration =
      total > 0
        ? Math.round(
            filteredRuns.reduce((sum, run) => sum + (typeof run.durationMs === "number" ? run.durationMs : 0), 0) /
              total
          )
        : 0;

    return {
      total,
      failed,
      avgDuration,
      modules: modules.length
    };
  }, [filteredRuns, modules.length]);

  return (
    <main className="page-shell">
      <section className="hero-card">
        <div className="hero-copy">
          <p className="eyebrow">TkTool Control Center</p>
          <h1>Run History Dashboard</h1>
          <p className="hero-text">
            Theo dõi lần chạy module, trạng thái, duration, và payload output trong một màn hình để QA bug nhanh hơn.
          </p>
        </div>

        <div className="hero-actions">
          <button
            type="button"
            className="primary-button"
            onClick={() => {
              setRefreshing(true);
              void loadData();
            }}
          >
            {refreshing ? "Refreshing..." : "Refresh data"}
          </button>
          <div className="status-pill">API: {API_BASE_URL}</div>
          <div className="status-pill">Last sync: {lastUpdatedAt ? formatDate(lastUpdatedAt) : "--"}</div>
        </div>
      </section>

      <section className="stats-grid">
        <article className="stat-card">
          <span className="stat-label">Modules</span>
          <strong>{stats.modules}</strong>
        </article>
        <article className="stat-card">
          <span className="stat-label">Runs loaded</span>
          <strong>{stats.total}</strong>
        </article>
        <article className="stat-card">
          <span className="stat-label">Failed runs</span>
          <strong>{stats.failed}</strong>
        </article>
        <article className="stat-card">
          <span className="stat-label">Avg duration</span>
          <strong>{formatDuration(stats.avgDuration)}</strong>
        </article>
      </section>

      <section className="workspace-grid">
        <aside className="panel left-panel">
          <div className="panel-header">
            <div>
              <p className="panel-kicker">Modules</p>
              <h2>Module filters</h2>
            </div>
          </div>

          <div className="filter-chips">
            <button
              type="button"
              className={selectedModuleKey === "all" ? "chip chip-active" : "chip"}
              onClick={() => setSelectedModuleKey("all")}
            >
              All
            </button>
            {modules.map((module) => (
              <button
                type="button"
                key={module.key}
                className={selectedModuleKey === module.key ? "chip chip-active" : "chip"}
                onClick={() => setSelectedModuleKey(module.key)}
              >
                {module.name}
              </button>
            ))}
          </div>

          <div className="module-list">
            {modules.map((module) => (
              <article key={module.key} className="module-card">
                <div className="module-card-top">
                  <div>
                    <p className="module-key">{module.key}</p>
                    <h3>{module.name}</h3>
                  </div>
                  <span className="module-badge">module</span>
                </div>
                <p>{module.description}</p>
                <div className="module-meta">
                  <span>Input: {module.inputDescription}</span>
                  <span>Output: {module.outputDescription}</span>
                </div>
              </article>
            ))}
          </div>
        </aside>

        <section className="panel center-panel">
          <div className="panel-header panel-header-column">
            <div>
              <p className="panel-kicker">History</p>
              <h2>Recent runs</h2>
            </div>
            <label className="search-box">
              <span>Search</span>
              <input
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Run ID, workspace, module, output..."
              />
            </label>
          </div>

          {loading ? (
            <div className="empty-state">Loading run history...</div>
          ) : error ? (
            <div className="error-state">
              <strong>Không load được dữ liệu.</strong>
              <p>{error}</p>
              <p>Kiểm tra API server ở {API_BASE_URL} đang chạy chưa.</p>
            </div>
          ) : filteredRuns.length === 0 ? (
            <div className="empty-state">
              <strong>Không có run nào khớp bộ lọc hiện tại.</strong>
              <p>Thử bỏ filter module hoặc search text.</p>
            </div>
          ) : (
            <div className="run-list">
              {filteredRuns.map((run) => {
                const tone = statusTone(run.status);
                const moduleName = moduleLabelMap[run.moduleKey] ?? run.moduleKey;
                const isSelected = selectedRun?.id === run.id;

                return (
                  <button
                    key={run.id}
                    type="button"
                    className={isSelected ? "run-card run-card-active" : "run-card"}
                    onClick={() => setSelectedRunId(run.id)}
                  >
                    <div className="run-card-header">
                      <div>
                        <p className="run-module">{moduleName}</p>
                        <h3>{run.id.slice(0, 8)}</h3>
                      </div>
                      <span className={`status-tag status-${tone}`}>{run.status}</span>
                    </div>

                    <div className="run-card-meta">
                      <span>{run.workspaceId}</span>
                      <span>{formatDuration(run.durationMs)}</span>
                      <span>{formatDate(run.createdAt)}</span>
                    </div>

                    {run.errorMessage ? <p className="run-error">{run.errorMessage}</p> : null}
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <aside className="panel right-panel">
          <div className="panel-header">
            <div>
              <p className="panel-kicker">Detail</p>
              <h2>Selected run</h2>
            </div>
          </div>

          {selectedRun ? (
            <div className="detail-stack">
              <div className="detail-block">
                <div className="detail-row">
                  <span>Run ID</span>
                  <strong>{selectedRun.id}</strong>
                </div>
                <div className="detail-row">
                  <span>Module</span>
                  <strong>{moduleLabelMap[selectedRun.moduleKey] ?? selectedRun.moduleKey}</strong>
                </div>
                <div className="detail-row">
                  <span>Status</span>
                  <strong className={`status-tag status-${statusTone(selectedRun.status)}`}>{selectedRun.status}</strong>
                </div>
                <div className="detail-row">
                  <span>Duration</span>
                  <strong>{formatDuration(selectedRun.durationMs)}</strong>
                </div>
                <div className="detail-row">
                  <span>Workspace</span>
                  <strong>{selectedRun.workspaceId}</strong>
                </div>
                <div className="detail-row">
                  <span>Created</span>
                  <strong>{formatDate(selectedRun.createdAt)}</strong>
                </div>
              </div>

              {selectedRun.errorMessage ? (
                <div className="detail-block warning-block">
                  <p className="block-title">Error message</p>
                  <p>{selectedRun.errorMessage}</p>
                </div>
              ) : null}

              <div className="detail-block">
                <p className="block-title">Input JSON</p>
                <pre>{safeJson(selectedRun.inputJson)}</pre>
              </div>

              <div className="detail-block">
                <p className="block-title">Output JSON</p>
                <pre>{safeJson(selectedRun.outputJson)}</pre>
              </div>
            </div>
          ) : (
            <div className="empty-state">Chọn một run bên trái để xem chi tiết.</div>
          )}
        </aside>
      </section>
    </main>
  );
}
