import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import { CustomLineTooltip } from "./chart-tooltips";
import type { DashboardView } from "@/lib/dashboard_view";

export function ConvergenceChart({ view }: { view: DashboardView }) {
  const { rounds, convergenceData, totalRounds, my, myRounds, myConvergence } = view;
  return (
    <div className="lg:col-span-3 bg-white/[0.03] backdrop-blur-xl border border-white/10 hover:border-white/20 transition-colors rounded-2xl p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-white">{my ? "Your Convergence" : "Convergence Over Rounds"}</h2>
        <p className="text-sm text-slate-400 mt-1">
          {my ? `Your ${myRounds.length} round${myRounds.length !== 1 ? "s" : ""}: your local accuracy / loss and the global model's accuracy after each of them` : `Global model evaluated by the server on held-out data — ${totalRounds} rounds`}
        </p>
      </div>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={(my ? myConvergence : convergenceData) as Record<string, unknown>[]} margin={{ top: 20, right: 30, left: 0, bottom: 24 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="round" stroke="#64748b" tick={{ fill: "#64748b", fontSize: 12 }} tickFormatter={(v) => `R${v}`} label={{ value: my ? "Your round" : "Training round", position: "insideBottom", offset: -6, fill: "#94a3b8", fontSize: 12 }} height={44} />
            <YAxis yAxisId="left" stroke="#64748b" tick={{ fill: "#64748b", fontSize: 12 }} domain={[0, 100]} tickFormatter={(v) => `${v}%`} label={{ value: "Accuracy (%)", angle: -90, position: "insideLeft", fill: "#94a3b8", fontSize: 12 }} />
            <YAxis yAxisId="right" orientation="right" stroke="#64748b" tick={{ fill: "#64748b", fontSize: 12 }} domain={[0, 2]} label={{ value: "Loss", angle: 90, position: "insideRight", fill: "#94a3b8", fontSize: 12 }} />
            <Tooltip content={<CustomLineTooltip />} />
            <Legend verticalAlign="top" align="right" wrapperStyle={{ paddingBottom: 20 }} formatter={(value) => <span className="text-slate-300 text-sm">{value}</span>} />
            <Line yAxisId="left" type="monotone" dataKey="accuracy" stroke="#a855f7" strokeWidth={2} dot={my ? { r: 3 } : false} activeDot={{ r: 4, fill: "#a855f7" }} name={my ? "Your local accuracy" : "Accuracy"} connectNulls />
            <Line yAxisId="right" type="monotone" dataKey="loss" stroke="#22d3ee" strokeWidth={2} strokeDasharray="5 5" dot={false} activeDot={{ r: 4, fill: "#22d3ee" }} name={my ? "Your local loss" : "Loss"} connectNulls />
            {my ? <Line yAxisId="left" type="monotone" dataKey="global" stroke="#34d399" strokeWidth={2} strokeDasharray="2 3" dot={{ r: 3 }} activeDot={{ r: 4, fill: "#34d399" }} name="Global accuracy" connectNulls /> : <Line yAxisId="left" type="monotone" dataKey="f1" stroke="#34d399" strokeWidth={2} strokeDasharray="2 3" dot={false} activeDot={{ r: 4, fill: "#34d399" }} name="F1 (%)" />}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
