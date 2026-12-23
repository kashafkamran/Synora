import { formatLocalTime } from "@/lib/api";
import { card } from "./ui";
import type { Training } from "@/hooks/use-training";

export function LogPanel({ t }: { t: Training }) {
  const { exportLog, logBox, logs, myRound, myTotal, running, setLogs, shown, st } = t;
  return (
    <section style={{ ...card, padding: 0, overflow: "hidden" }} aria-label="Live training log">
      <div style={{ padding: "12px clamp(12px,3vw,20px)", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8, borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: running ? "#10b981" : "#4a5568" }} />
          <span style={{ fontSize: 15, fontWeight: 600 }}>Live Training Log</span>
          <span style={{ color: "#4a5568", fontSize: 11 }}>times shown in your local time zone</span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => setLogs([])} style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 8, padding: "6px 12px", color: "#8892b0", fontSize: 12, cursor: "pointer" }}>Clear Log</button>
          <button onClick={exportLog} disabled={!logs.length} style={{ backgroundColor: "rgba(124,58,237,0.2)", border: "1px solid rgba(124,58,237,0.4)", borderRadius: 8, padding: "6px 12px", color: "#a78bfa", fontSize: 12, cursor: "pointer" }}>Export</button>
        </div>
      </div>
      <div ref={logBox} data-testid="log-box" style={{ backgroundColor: "#030507", height: 220, overflowY: "auto", fontFamily: "JetBrains Mono, monospace", fontSize: 12, lineHeight: 1.8, padding: "12px clamp(12px,3vw,20px)" }}>
        {logs.length === 0 ? <div style={{ color: "#4a5568" }}>Press “Start Training” to begin…</div> : logs.map((e, i) => (
          <div key={i} style={{ wordBreak: "break-word" }}>
            <span style={{ color: "#4a5568" }}>[{formatLocalTime(new Date(e.ts).toISOString())}]</span>{" "}
            <span style={{ color: e.color }}>{e.text}</span>
          </div>
        ))}
      </div>
      <div style={{ backgroundColor: "#030507", borderTop: "1px solid rgba(255,255,255,0.06)", padding: "10px clamp(12px,3vw,20px)", display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 6, fontSize: 12 }}>
        <span style={{ color: st.color }}>{st.text}</span>
        <span style={{ color: "#4a5568" }}>{logs.length} events | Your round {myRound} of {myTotal}</span>
      </div>
    </section>
  );
}