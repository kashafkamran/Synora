import {
  CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { card } from "./ui";
import type { Training } from "@/hooks/use-training";

export function MetricsPanel({ t }: { t: Training }) {
  const { chartData, last, lastLocal, prev, myRound, myTotal } = t;
  const Delta = ({ cur, old, pct = false, lowerBetter = false }: { cur?: number | null; old?: number | null; pct?: boolean; lowerBetter?: boolean }) => {
    if (cur == null || old == null) return null;
    const d = cur - old;
    const good = lowerBetter ? d <= 0 : d >= 0;
    return <div style={{ color: good ? "#10b981" : "#f43f5e", fontSize: 11, marginTop: 2 }}>{d >= 0 ? "↑" : "↓"} {Math.abs(pct ? d * 100 : d).toFixed(pct ? 1 : 3)}{pct ? "%" : ""}</div>;
  };

  const metricCard = (label: string, value: string, color: string, delta?: React.ReactNode) => (
    <div key={label} style={{ backgroundColor: `${color}1a`, border: `1px solid ${color}33`, borderRadius: 10, padding: 12, minWidth: 0 }}>
      <div style={{ color: "#8892b0", fontSize: 12, marginBottom: 4 }}>{label}</div>
      <div style={{ color: "#f0f4ff", fontSize: "clamp(18px,3.4vw,26px)", fontFamily: "JetBrains Mono, monospace", fontWeight: 600 }}>{value}</div>
      {delta}
    </div>
  );

  return (
    <section style={card} aria-label="Live metrics">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
        <h2 style={{ fontSize: 17, fontWeight: 600, margin: 0 }}>Live Metrics</h2>
        <span style={{ backgroundColor: "rgba(16,185,129,0.15)", border: "1px solid rgba(16,185,129,0.3)", borderRadius: 20, padding: "4px 12px", color: "#10b981", fontSize: 12 }}>
          Your round {myRound} of {myTotal}
        </span>
      </div>

      <div style={{ color: "#8892b0", fontSize: 12, marginBottom: 8 }}>
        Global model — evaluated by the server on held-out validation data
      </div>
      <div data-testid="global-metrics" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: 10, marginBottom: 14 }}>
        {metricCard("Accuracy", last ? `${(last.accuracy * 100).toFixed(1)}%` : "—", "#7c3aed", <Delta cur={last?.accuracy} old={prev?.accuracy} pct />)}
        {metricCard("Loss", last ? Math.max(0, last.loss).toFixed(3) : "—", "#06b6d4", <Delta cur={last?.loss} old={prev?.loss} lowerBetter />)}
        {metricCard("F1 (macro)", last?.f1 != null ? last.f1.toFixed(3) : "—", "#10b981", <Delta cur={last?.f1} old={prev?.f1} />)}
        {metricCard("Precision (macro)", last?.precision != null ? last.precision.toFixed(3) : "—", "#f59e0b", <Delta cur={last?.precision} old={prev?.precision} />)}
      </div>

      <div style={{ color: "#8892b0", fontSize: 12, marginBottom: 8 }}>This client — local training on its own 2000 samples</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: 10, marginBottom: 14 }}>
        {metricCard("Local acc.", lastLocal ? `${(lastLocal.accuracy * 100).toFixed(1)}%` : "—", "#a78bfa")}
        {metricCard("Local loss", lastLocal ? Math.max(0, lastLocal.loss).toFixed(3) : "—", "#22d3ee")}
        {metricCard("Train time", lastLocal ? `${lastLocal.seconds.toFixed(1)}s` : "—", "#8892b0")}
      </div>

      <div style={{ backgroundColor: "rgba(255,255,255,0.02)", borderRadius: 10, padding: "12px 8px 6px" }}>
        <div style={{ color: "#8892b0", fontSize: 12, margin: "0 8px 6px" }}>Accuracy per round</div>
        <div style={{ width: "100%", height: 220 }}>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 22 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="round" stroke="#64748b" tick={{ fill: "#8892b0", fontSize: 11 }} label={{ value: "Your round", position: "insideBottom", offset: -12, fill: "#8892b0", fontSize: 12 }} />
                <YAxis domain={[0, 100]} stroke="#64748b" tick={{ fill: "#8892b0", fontSize: 11 }} tickFormatter={(v) => `${v}%`} label={{ value: "Accuracy (%)", angle: -90, position: "insideLeft", offset: 12, fill: "#8892b0", fontSize: 12 }} />
                <Tooltip contentStyle={{ background: "#0c0f1a", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 8 }} labelFormatter={(l) => `Your round ${l}`} />
                <Legend verticalAlign="top" height={24} />
                <Line type="monotone" dataKey="global" name="Global (server-evaluated)" stroke="#a855f7" strokeWidth={2} dot={{ r: 3 }} connectNulls isAnimationActive={false} />
                <Line type="monotone" dataKey="local" name="Local (this client)" stroke="#22d3ee" strokeWidth={2} strokeDasharray="5 4" dot={{ r: 2 }} connectNulls isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: "100%", display: "grid", placeItems: "center", color: "#4a5568", fontSize: 13 }}>Start training to see results</div>
          )}
        </div>
      </div>
    </section>
  );
}
