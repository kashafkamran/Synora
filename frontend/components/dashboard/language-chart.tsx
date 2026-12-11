import {
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell, LabelList,
} from "recharts";
import { CustomBarTooltip } from "./chart-tooltips";
import type { DashboardView } from "@/lib/dashboard_view";

export function LanguageChart({ view, onSelectRound }: { view: DashboardView; onSelectRound: (round: number) => void }) {
  const { my, myRounds, myLang, languageData } = view;
  return (
    <div className="lg:col-span-2 bg-white/[0.03] backdrop-blur-xl border border-white/10 hover:border-white/20 transition-colors rounded-2xl p-6">
      <div className="mb-6">
        <div className="flex items-start justify-between gap-3">
        <h2 className="text-xl font-semibold text-white">Per-Language Performance</h2>
        {my && myRounds.length > 0 && (
          <select data-testid="lang-round" value={myLang?.my_round ?? ""} onChange={(e) => onSelectRound(Number(e.target.value))}
            className="bg-white/5 border border-white/10 rounded-lg text-sm text-slate-200 px-2 py-1">
            {myRounds.map((r) => <option key={r.my_round} value={r.my_round} className="bg-[#0a0a14]">Your round {r.my_round}</option>)}
          </select>
        )}
        </div>
        <p className="text-sm text-slate-400 mt-1">{my ? `Your own model after your round ${myLang?.my_round ?? "—"} (global round ${myLang?.round ?? "—"}), per language on the server's held-out data` : "Global-model accuracy per language (server held-out data, latest round)"}</p>
      </div>
      <div className="h-80">
        {languageData.length === 0 ? <div className="h-full grid place-items-center text-slate-500 text-sm">Waiting for the first evaluated round…</div> : (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={languageData} layout="vertical" margin={{ top: 0, right: 50, left: 0, bottom: 24 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
            <XAxis type="number" domain={[0, 100]} stroke="#64748b" tick={{ fill: "#64748b", fontSize: 12 }} tickFormatter={(v) => `${v}%`} label={{ value: "Accuracy (%)", position: "insideBottom", offset: -4, fill: "#94a3b8", fontSize: 12 }} height={40} />
            <YAxis type="category" dataKey="language" stroke="#64748b" tick={{ fill: "#cbd5e1", fontSize: 12 }} width={74} label={{ value: "Language", angle: -90, position: "insideLeft", fill: "#94a3b8", fontSize: 12 }} />
            <Tooltip content={<CustomBarTooltip />} />
            <Bar dataKey="accuracy" radius={[0, 4, 4, 0]} barSize={24}>
              {languageData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.7 + index * 0.1} />
              ))}
              <LabelList dataKey="accuracy" position="right" fill="#ffffff" fontSize={12} formatter={(value: React.ReactNode) => `${value ?? 0}%`} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
