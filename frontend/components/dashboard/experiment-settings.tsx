import { Cpu } from "lucide-react";
import type { DashboardView } from "@/lib/dashboard_view";

export function ExperimentSettings({ view }: { view: DashboardView }) {
  const { overview, cfg, sum } = view;
  return (
    <div className="lg:col-span-2 bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-2xl p-6">
      <h2 className="text-xl font-semibold text-white flex items-center gap-2"><Cpu className="w-5 h-5 text-purple-300" />Experiment Settings</h2>
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        {cfg && ([
          ["Planned rounds", sum?.total_rounds ?? cfg.total_rounds], ["Learning rate", cfg.learning_rate], ["Local epochs", cfg.local_epochs],
          ["Batch size", cfg.batch_size], ["Devices", sum?.devices?.length ? sum.devices.map((d) => d.toUpperCase()).join(", ") : "—"],
          ["Min. clients per round", cfg.min_participation_threshold], ["Partition", "Own choice per client (see Participants)"],
          ["Client selection", "Automatic"], ["Aggregation", "FedAvg"],
        ] as [string, string | number][]).map(([k, v]) => (
          <div key={k} className="contents"><dt className="text-slate-500">{k}</dt><dd className="text-slate-200 text-right">{v}</dd></div>
        ))}
        {overview?.model && (
          <>
            <dt className="text-slate-500">Model</dt><dd className="text-slate-200 text-right">{overview.model.parameters.toLocaleString()} params</dd>
            <dt className="text-slate-500">Model size</dt><dd className="text-slate-200 text-right">{overview.model.size_mb} MB / {overview.model.limit_mb} MB limit</dd>
          </>
        )}
      </dl>
    </div>
  );
}
