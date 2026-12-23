import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { pct } from "@/lib/dashboard_view";
import type { DashboardView } from "@/lib/dashboard_view";

export function ClientMetrics({ view }: { view: DashboardView }) {
  const { latestRound, latestClients, my, ms } = view;
  return (
    <div className="lg:col-span-3 bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-2xl p-6">
      <h2 className="text-xl font-semibold text-white">{my ? `Your Metrics · ${my.client.client_name}` : "Per-Client Metrics"}</h2>
      <p className="text-sm text-slate-400 mt-1 mb-4">{my ? "Only this browser's client — other clients see their own on their own page" : `Local results reported by each client in round ${latestRound?.round}`}</p>
      {my && ms ? (
      <dl data-testid="my-metrics" className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
        {([
          ["Data", my.client.language ? `Language · ${my.client.language}` : my.client.partition_type === "dirichlet" ? `Non-IID · α ${my.client.dirichlet_alpha}` : "IID (mixed)"],
          ["Rounds", `${ms.rounds_done} of ${ms.rounds_wanted} done`],
          ["Backend", (my.client.backend ?? "—").toUpperCase()],
          ["Samples", ms.samples ?? "—"],
          ["Last local acc.", pct(ms.last_local_accuracy)],
          ["Best local acc.", pct(ms.best_local_accuracy)],
          ["Avg local acc.", pct(ms.avg_local_accuracy)],
          ["Last local loss", ms.last_local_loss != null ? Math.max(0, ms.last_local_loss).toFixed(3) : "—"],
          ["Avg train time", ms.avg_train_seconds != null ? `${ms.avg_train_seconds.toFixed(1)}s` : "—"],
          ["Total train time", `${ms.total_train_seconds.toFixed(1)}s`],
          ["Joined at round", ms.joined_round],
          ["Global acc. at your last round", pct(ms.global_accuracy_at_last_round)],
        ] as [string, string | number][]).map(([k, v]) => (
          <div key={k} className="rounded-xl bg-white/[0.03] border border-white/5 px-3 py-2"><dt className="text-slate-500 text-xs">{k}</dt><dd className="text-slate-100 font-mono mt-0.5">{v}</dd></div>
        ))}
      </dl>
      ) : (
      <div className="overflow-x-auto">
        <Table className="min-w-[560px]">
          <TableHeader>
            <TableRow className="border-b border-white/10 hover:bg-transparent">
              {["Client", "Data", "Backend", "Local acc.", "Local loss", "Train time"].map((h) => (
                <TableHead key={h} className="text-slate-400 text-xs uppercase tracking-wider py-3 px-3">{h}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {latestClients.map((c) => (
              <TableRow key={c.client_id} className="border-b border-white/5">
                <TableCell className="py-3 px-3 text-slate-200">{c.client_name}</TableCell>
                <TableCell className="py-3 px-3 text-purple-300">{c.language ?? "mixed"}</TableCell>
                <TableCell className="py-3 px-3 text-slate-400">{(c.backend ?? "").toUpperCase()}</TableCell>
                <TableCell className="py-3 px-3 font-mono text-emerald-300">{c.local_accuracy != null ? `${(c.local_accuracy * 100).toFixed(1)}%` : "—"}</TableCell>
                <TableCell className="py-3 px-3 font-mono text-cyan-300">{c.local_loss != null ? Math.max(0, c.local_loss).toFixed(3) : "—"}</TableCell>
                <TableCell className="py-3 px-3 font-mono text-slate-300">{c.train_seconds != null ? `${c.train_seconds.toFixed(1)}s` : "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      )}
    </div>
  );
}