import { Download } from "lucide-react";
import type { DashboardView } from "@/lib/dashboard_view";

export function ResultsHeader({ view, loading, error, lastUpdated, onExport }: { view: DashboardView; loading: boolean; error: string | null; lastUpdated: string | null; onExport: (kind: "csv" | "json" | "clients.csv") => void }) {
  const { overview, session, sum, totalRounds, totalClients, onlineClients, globalClientRounds, statusLabel } = view;
  return (
    <div className="py-12 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
      <div>
        <h1 className="text-3xl md:text-4xl font-bold">
          <span className="text-white">Training Results</span>
          <span className="bg-gradient-to-r from-purple-500 via-violet-500 to-cyan-400 bg-clip-text text-transparent">
            {" "}— Kenyan NLP Classification
          </span>
        </h1>
        <div className="flex flex-wrap items-center gap-3 mt-4 text-sm text-slate-400">
          {loading ? (
            <span className="text-slate-500">Loading from backend...</span>
          ) : error ? (
            <span className="text-red-400">⚠ {error}</span>
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${session?.status === "active" ? "bg-emerald-400 animate-pulse" : session?.status === "completed" ? "bg-purple-400" : "bg-slate-500"}`} />
                {statusLabel}
              </span>
              <span className="text-slate-600">•</span>
              <span>{globalClientRounds}{sum?.client_rounds_planned ? ` / ${sum.client_rounds_planned}` : ""} Rounds Complete</span>
              <span className="text-slate-600">•</span>
              <span>{onlineClients} of {totalClients} client{totalClients !== 1 ? "s" : ""} online</span>
              {overview?.partition_indicator && (
                <>
                  <span className="text-slate-600">•</span>
                  <span className={overview.partition_indicator === "non_iid" ? "text-amber-400" : "text-emerald-400"}>
                    {overview.partition_indicator === "non_iid" ? "Non-IID data" : "IID data"}
                  </span>
                </>
              )}
              {lastUpdated && (
                <>
                  <span className="text-slate-600">•</span>
                  <span className="text-slate-500">Updated {lastUpdated}</span>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* Export buttons */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => onExport("json")}
          disabled={totalRounds === 0}
          className="flex items-center gap-2 px-4 py-2 border border-purple-500/30 rounded-lg text-purple-300 hover:bg-purple-500/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Download className="w-4 h-4" />
          Export JSON
        </button>
        <button
          onClick={() => onExport("csv")}
          disabled={totalRounds === 0}
          className="flex items-center gap-2 px-4 py-2 border border-cyan-500/30 rounded-lg text-cyan-300 hover:bg-cyan-500/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>
    </div>
  );
}
