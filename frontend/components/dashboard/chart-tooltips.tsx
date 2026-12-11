export function CustomLineTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; dataKey: string; color: string }>; label?: string }) {
  const NAMES: Record<string, string> = { accuracy: "Accuracy", loss: "Loss", f1: "F1" };
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/[0.08] backdrop-blur-xl border border-white/10 rounded-lg p-3 shadow-xl">
        <p className="text-white text-sm font-medium mb-1">Round {label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-sm" style={{ color: entry.color }}>
            {NAMES[entry.dataKey] ?? entry.dataKey}: {entry.value}{entry.dataKey === "loss" ? "" : "%"}
          </p>
        ))}
      </div>
    );
  }
  return null;
}

export function CustomBarTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: { language: string; accuracy: number } }> }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/[0.08] backdrop-blur-xl border border-white/10 rounded-lg p-3 shadow-xl">
        <p className="text-white text-sm font-medium">{payload[0].payload.language}</p>
        <p className="text-cyan-400 text-sm">{payload[0].payload.accuracy}% accuracy</p>
      </div>
    );
  }
  return null;
}
