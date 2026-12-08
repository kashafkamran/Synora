import { Field, card, inputStyle } from "./ui";
import type { Partition } from "@/lib/api";
import type { Training } from "@/hooks/use-training";

export function ConfigPanel({ t }: { t: Training }) {
  const { arch, caps, cfgLocked, errors, finished, formValid, handlePauseResume, handleStart, handleStop, joining, num, paused, roundsLocked, running, set, shown } = t;
  return (
    <section style={card} aria-label="Training configuration">
      <h2 style={{ fontSize: 17, fontWeight: 600, marginBottom: 16 }}>Training Configuration</h2>

      <div style={{ marginBottom: 12 }}>
        <Field label="Rounds" error={errors.total_rounds} hint={joining ? "How many rounds YOU want to take part in (others choose their own)" : "How many rounds you want to take part in"}>
          <input type="number" style={inputStyle} disabled={roundsLocked} value={Number.isNaN(shown.total_rounds) ? "" : shown.total_rounds} onChange={num("total_rounds")} min={1} max={100} />
        </Field>
      </div>

      <div style={{ marginBottom: 12 }}>
        <Field label="Data partitioning" hint={shown.partition_type === "language" ? "Each client owns ONE language (natural non-IID)" : shown.partition_type === "dirichlet" ? "Dirichlet label-skew over the mixed pool (non-IID)" : "2000 random sentences of all 3 languages on every client"}>
          <select style={inputStyle} disabled={cfgLocked} value={shown.partition_type} onChange={(e) => set("partition_type", e.target.value as Partition)}>
            <option value="iid">IID — mixed languages on every client</option>
            <option value="language">Non-IID — one language per client</option>
            <option value="dirichlet">Non-IID — Dirichlet (α)</option>
          </select>
        </Field>
      </div>
      {shown.partition_type === "dirichlet" && (
        <div style={{ marginBottom: 12 }}>
          <Field label="Dirichlet α (smaller = more skew)" error={errors.dirichlet_alpha}>
            <input type="number" step="0.05" style={inputStyle} disabled={cfgLocked} value={Number.isNaN(shown.dirichlet_alpha) ? "" : shown.dirichlet_alpha} onChange={num("dirichlet_alpha")} />
          </Field>
        </div>
      )}

      <details style={{ marginBottom: 14 }}>
        <summary style={{ cursor: "pointer", color: "#a78bfa", fontSize: 13 }}>What do these partitions mean?</summary>
        <div style={{ marginTop: 8, padding: "10px 12px", borderRadius: 10, backgroundColor: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "#8892b0", fontSize: 12, lineHeight: 1.7 }}>
          <div style={{ marginBottom: 6 }}><b style={{ color: "#f0f4ff" }}>IID (mixed):</b> every device gets 2000 random sentences from all 3 languages, so all devices see similar data.</div>
          <div style={{ marginBottom: 6 }}><b style={{ color: "#f0f4ff" }}>Non-IID, one language per client:</b> each device owns only ONE language (Dholuo, Kalenjin or Kidawida). Needs at least 3 devices online so every language is covered.</div>
          <div><b style={{ color: "#f0f4ff" }}>Non-IID, Dirichlet (α):</b> devices get a mix of languages but with different proportions. A smaller α means a stronger skew (for example, one language dominates on a device).</div>
        </div>
      </details>

      <div style={{ backgroundColor: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: "9px 12px", marginBottom: 14 }}>
        <div style={{ color: "#f0f4ff", fontSize: 14 }}>Embedding + Avg-Pool + Dense (lightweight)</div>
        <div style={{ color: "#8892b0", fontSize: 12, marginTop: 2 }}>
          {arch ? `${arch.total_parameters.toLocaleString()} parameters · ${(arch.model_size_bytes / 1e6).toFixed(2)} MB (limit 5 MB) · loaded from server` : "160,579 parameters · 0.64 MB (limit 5 MB) · loaded from server"}
        </div>
      </div>

      <div style={{ color: "#4a5568", fontSize: 11, marginBottom: 12, lineHeight: 1.6 }}>
        Anyone can join at any time: press Start Training on any device. Learning settings and client selection are handled automatically by the server.
      </div>

      {!running ? (
        <button data-testid="start-btn" onClick={handleStart} disabled={!formValid && !joining} style={{
          width: "100%", padding: 12, background: formValid ? "linear-gradient(135deg, #7c3aed, #06b6d4)" : "rgba(124,58,237,0.3)",
          border: "none", borderRadius: 12, color: "#fff", fontSize: 14, fontWeight: 600, cursor: formValid ? "pointer" : "not-allowed", minHeight: 44,
        }}>
          {joining ? "▶ Join Running Training" : finished ? "⟳ Start New Training" : "▶ Start Training"}
        </button>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <button data-testid="pause-btn" onClick={handlePauseResume} style={{ padding: 10, background: paused ? "rgba(16,185,129,0.15)" : "transparent", border: `1px solid ${paused ? "rgba(16,185,129,0.5)" : "rgba(255,255,255,0.25)"}`, borderRadius: 10, color: paused ? "#10b981" : "#f0f4ff", fontSize: 14, cursor: "pointer", minHeight: 44 }}>
            {paused ? "▶ Resume" : "⏸ Pause"}
          </button>
          <button data-testid="stop-btn" onClick={handleStop} style={{ padding: 10, background: "transparent", border: "1px solid rgba(244,63,94,0.5)", borderRadius: 10, color: "#f43f5e", fontSize: 14, cursor: "pointer", minHeight: 44 }}>
            ⏹ Stop
          </button>
        </div>
      )}

      {caps && (
        <div style={{ marginTop: 14, padding: "10px 12px", backgroundColor: "rgba(255,255,255,0.02)", borderRadius: 8, fontSize: 12, color: "#8892b0", lineHeight: 1.7 }}>
          <b style={{ color: "#f0f4ff" }}>Hardware</b> — backend <b style={{ color: "#06b6d4" }}>{caps.backend.toUpperCase()}</b>
          {" · "}WebGPU {caps.webgpu_available ? "✓" : "✗"} · WebNN {caps.webnn_available ? "✓" : "✗"} · {caps.cpu_cores} cores{caps.memory_gb ? ` · ${caps.memory_gb} GB` : ""}
        </div>
      )}
    </section>
  );
}
