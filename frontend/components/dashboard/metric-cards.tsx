import { TrendingUp, Target, Layers, Users } from "lucide-react";
import type { DashboardView } from "@/lib/dashboard_view";

export function MetricCards({ view }: { view: DashboardView }) {
  const { rounds, latestRound, sum, totalRounds, globalAccuracy, f1, totalClients, onlineClients, contributed, accuracyGain, globalClientRounds } = view;
  return (
    <div className="relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {/* Global Accuracy */}
        <div className="relative bg-white/[0.03] backdrop-blur-xl border border-white/10 hover:border-white/20 transition-colors rounded-2xl p-6 overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-400 to-cyan-400" />
          <TrendingUp className="absolute top-6 right-6 w-5 h-5 text-emerald-400/40" />
          <p className="text-sm text-slate-400 mb-2">Global Accuracy <span className="text-slate-600">· all clients combined</span></p>
          <p className="text-5xl font-bold text-emerald-400">{globalAccuracy}%</p>
          {accuracyGain !== 0 && (
            <p className="text-sm text-emerald-500 mt-2">
              {accuracyGain > 0 ? "+" : ""}{accuracyGain}% total gain
            </p>
          )}
        </div>

        {/* Best F1 */}
        <div className="relative bg-white/[0.03] backdrop-blur-xl border border-white/10 hover:border-white/20 transition-colors rounded-2xl p-6 overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-400 to-blue-400" />
          <Target className="absolute top-6 right-6 w-5 h-5 text-cyan-400/40" />
          <p className="text-sm text-slate-400 mb-2">F1 Score (macro)</p>
          <p className="text-5xl font-bold text-cyan-400">{f1 ?? "—"}</p>
          <p className="text-sm text-slate-500 mt-2">Server-evaluated, latest round</p>
        </div>

        {/* Total rounds */}
        <div className="relative bg-white/[0.03] backdrop-blur-xl border border-white/10 hover:border-white/20 transition-colors rounded-2xl p-6 overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-purple-500 to-violet-400" />
          <Layers className="absolute top-6 right-6 w-5 h-5 text-purple-400/40" />
          <p className="text-sm text-slate-400 mb-2">Rounds Completed</p>
          <p className="text-5xl font-bold text-purple-400">{globalClientRounds}</p>
          <p className="text-sm text-slate-500 mt-2">{sum?.client_rounds_planned ? `of ${sum.client_rounds_planned} planned · ` : ""}all clients combined · {totalRounds} global aggregation{totalRounds !== 1 ? "s" : ""}</p>
        </div>

        {/* Active nodes */}
        <div className="relative bg-white/[0.03] backdrop-blur-xl border border-white/10 hover:border-white/20 transition-colors rounded-2xl p-6 overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-amber-400 to-orange-400" />
          <Users className="absolute top-6 right-6 w-5 h-5 text-amber-400/40" />
          <p className="text-sm text-slate-400 mb-2">Clients (all devices)</p>
          <p className="text-5xl font-bold text-amber-400">{contributed || totalClients}</p>
          <p className="text-sm text-slate-500 mt-2">{onlineClients} online now · {latestRound ? `${latestRound.client_count} in last round` : "joined so far"}</p>
        </div>
      </div>
    </div>
  );
}