import type { Overview, RoundLog } from "@/lib/api";

/** Colours of the per-language bars (same order as the server's classes). */
export const LANG_COLORS = ["#22d3ee", "#a855f7", "#34d399"];

/** 0.723 -> "72.3%", missing -> "—". */
export const pct = (v: number | null | undefined) => (v != null ? `${(v * 100).toFixed(1)}%` : "—");

/**
 * Everything the Results page shows, derived from one /api/overview response.
 * `langRound` is the "own round" picked in the per-language dropdown (null = latest).
 */
export function buildDashboardView(overview: Overview | null, langRound: number | null) {
  const rounds: RoundLog[] = overview?.rounds ?? [];
  const session = overview?.session ?? null;
  const cfg = session?.config;
  const latestRound = rounds[rounds.length - 1];
  const firstRound = rounds[0];

  const convergenceData = rounds.map((r) => ({
    round: String(r.round),
    accuracy: parseFloat((r.accuracy * 100).toFixed(1)),
    loss: parseFloat(r.loss.toFixed(3)),
    f1: parseFloat(((r.f1 ?? 0) * 100).toFixed(1)),
  }));

  // GLOBAL numbers from the server: the combined model of ALL clients on ALL devices
  const sum = overview?.summary ?? null;
  const totalRounds = rounds.length;
  const globalAccuracy = latestRound ? parseFloat((latestRound.accuracy * 100).toFixed(1)) : 0;
  const f1 = latestRound?.f1 != null ? parseFloat(latestRound.f1.toFixed(3)) : null;
  const totalClients = sum?.clients_total ?? overview?.clients?.length ?? 0;
  const onlineClients = sum?.clients_online ?? overview?.clients?.filter((c) => c.online).length ?? 0;
  const contributed = sum?.clients_contributed ?? 0;
  const accuracyGain = latestRound && firstRound && rounds.length > 1
    ? parseFloat(((latestRound.accuracy - firstRound.accuracy) * 100).toFixed(1)) : 0;

  // REAL per-language performance: the server evaluates the global model on held-out
  // sentences of every language (per-class recall) after each round.
  const latestClients = latestRound?.client_metrics ?? [];
  const my = overview?.my ?? null;
  const myRounds = my?.rounds ?? [];
  const myConvergence = myRounds.map((r) => ({
    round: String(r.my_round),
    accuracy: r.local_accuracy != null ? parseFloat((r.local_accuracy * 100).toFixed(1)) : null,
    global: r.global_accuracy != null ? parseFloat((r.global_accuracy * 100).toFixed(1)) : null,
    loss: r.local_loss != null ? parseFloat(Math.max(0, r.local_loss).toFixed(3)) : null,
  }));
  const ms = my?.summary;
  const globalClientRounds = sum?.client_rounds ?? totalRounds;

  const myLang = my ? (myRounds.find((r) => r.my_round === langRound) ?? myRounds[myRounds.length - 1]) : null;
  const languageData = ((my ? myLang?.per_class : latestRound?.per_class) ?? []).map((c, i) => ({
    language: c.language,
    accuracy: parseFloat((c.accuracy * 100).toFixed(1)),
    f1: c.f1,
    color: LANG_COLORS[i % LANG_COLORS.length],
  }));

  // THIS browser's own client: its own rounds, graphs and metrics (the top cards stay global)

  const statusLabel = session
    ? { pending: "Starting", active: "Training in progress", completed: "Completed", aborted: "Stopped (all clients left or round failed)" }[session.status]
    : "No session yet";

  return {
    overview, rounds, session, cfg, latestRound, firstRound, convergenceData, sum, totalRounds,
    globalAccuracy, f1, totalClients, onlineClients, contributed, accuracyGain, latestClients,
    my, myRounds, myConvergence, ms, globalClientRounds, myLang, languageData, statusLabel,
  };
}

export type DashboardView = ReturnType<typeof buildDashboardView>;
