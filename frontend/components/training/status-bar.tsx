import { fmtElapsed } from "@/lib/training_form";
import type { Training } from "@/hooks/use-training";

export function StatusBar({ t }: { t: Training }) {
  const { api, caps, elapsed, paused, round, running, sessionId, st, totalRounds, view } = t;
  return (
    <div data-testid="status-bar" style={{ position: "sticky", top: 64, zIndex: 40, marginTop: 64, background: "rgba(6,8,16,0.92)", backdropFilter: "blur(12px)", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
      <div style={{ maxWidth: 1400, margin: "0 auto", padding: "8px clamp(12px,3vw,28px)", display: "flex", flexWrap: "wrap", gap: "6px 18px", alignItems: "center", fontSize: 12 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 6, color: st.color, fontWeight: 600 }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: st.color, animation: running && !paused ? "pulse 1.4s infinite" : undefined }} />
          <span data-testid="status-text">{st.text}</span>
        </span>
        <span style={{ color: "#8892b0" }}>Global round <b style={{ color: "#f0f4ff" }}>{round}</b></span>
        <span style={{ color: "#8892b0" }}>Your rounds <b data-testid="my-rounds" style={{ color: "#f0f4ff" }}>{view ? `${view.my_rounds_done}/${view.my_rounds_wanted}` : "—"}</b></span>
        <span style={{ color: "#8892b0" }}>Elapsed <b style={{ color: "#f0f4ff", fontFamily: "JetBrains Mono, monospace" }}>{fmtElapsed(elapsed)}</b></span>
        <span style={{ color: "#8892b0" }}>Clients online <b style={{ color: "#f0f4ff" }}>{view ? view.live_clients : "—"}</b></span>
        <span style={{ color: "#8892b0" }}>Backend <b style={{ color: "#06b6d4" }}>{caps ? caps.backend.toUpperCase() : "…"}</b></span>
        <span style={{ color: "#8892b0" }}>Session <b style={{ color: "#f0f4ff" }}>{sessionId ? sessionId.slice(0, 8) : "—"}</b></span>
        <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6, color: "#8892b0" }}>
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: api === "online" ? "#10b981" : api === "offline" ? "#f43f5e" : "#f59e0b" }} />
          API {api === "online" ? "connected" : api === "offline" ? "offline" : "connecting…"}
        </span>
      </div>
    </div>
  );
}