import type { Partition } from "@/lib/api";
import type { ClientStatus } from "@/lib/fl_client";

export type LogEntry = { ts: number; color: string; text: string };

// Only what the person who STARTS a training may choose. Learning rate, epochs, batch size,
// timeout, client selection etc. are fixed on the server (server/training_settings.py).
export type Form = { total_rounds: number; partition_type: Partition; dirichlet_alpha: number };

export const DEFAULT_FORM: Form = { total_rounds: 20, partition_type: "iid", dirichlet_alpha: 0.5 };

export const STATUS_LABEL: Record<ClientStatus, { text: string; color: string }> = {
  idle: { text: "Ready", color: "#4a5568" },
  connecting: { text: "Connecting…", color: "#06b6d4" },
  waiting: { text: "Starting…", color: "#f59e0b" },
  training: { text: "Training locally", color: "#10b981" },
  submitting: { text: "Sending weights", color: "#06b6d4" },
  aggregating: { text: "Waiting for aggregation", color: "#a78bfa" },
  not_selected: { text: "Joined — starts with the next round", color: "#8892b0" },
  paused: { text: "Paused", color: "#f59e0b" },
  stopped: { text: "Stopped", color: "#f43f5e" },
  completed: { text: "Complete", color: "#a78bfa" },
  error: { text: "Error", color: "#ef4444" },
};

export function validate(f: Form): Record<string, string> {
  const e: Record<string, string> = {};
  if (!Number.isInteger(f.total_rounds) || f.total_rounds < 1 || f.total_rounds > 100) e.total_rounds = "1 – 100";
  if (!(f.dirichlet_alpha >= 0.05 && f.dirichlet_alpha <= 10)) e.dirichlet_alpha = "0.05 – 10";
  return e;
}

export function fmtElapsed(s: number) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`;
}
