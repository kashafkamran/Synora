"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  checkHealth, formatLocalTime, getJoinableSessions, getOverview, type JoinableSession,
  type Architecture, type ClientInfo, type Overview, type Partition, type RoundLog, type RoundView, type SessionConfig,
} from "@/lib/api";
import { POLL_MS } from "@/lib/config";
import { detectBackend, type Capabilities } from "@/lib/backend_detector";
import { FLClient, type ClientStatus, type LocalRoundResult } from "@/lib/fl_client";
import type { NoticeData } from "@/components/shared/notification-dialog";
import { DEFAULT_FORM, STATUS_LABEL, validate, type Form, type LogEntry } from "@/lib/training_form";

/** All state, effects and actions of the Training page (the page itself only lays out components). */
export function useTraining() {
  const [form, setForm] = useState<Form>(DEFAULT_FORM);
  const errors = useMemo(() => validate(form), [form]);
  const formValid = Object.keys(errors).length === 0;

  const [status, setStatus] = useState<ClientStatus>("idle");
  const [notice, setNotice] = useState<NoticeData | null>(null);
  // the training that is running right now (anybody who presses Start joins it)
  const [running_, setRunningSession] = useState<JoinableSession | null>(null);
  const [caps, setCaps] = useState<Capabilities | null>(null);
  const [arch, setArch] = useState<Architecture | null>(null);
  const [me, setMe] = useState<ClientInfo | null>(null);
  const [sessionCfg, setSessionCfg] = useState<SessionConfig | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [inherited, setInherited] = useState(false);
  const [shardInfo, setShardInfo] = useState<Record<string, number> | null>(null);
  const [view, setView] = useState<RoundView | null>(null);
  const [globalHist, setGlobalHist] = useState<RoundLog[]>([]);
  const [localHist, setLocalHist] = useState<LocalRoundResult[]>([]);
  const [overview, setOverview] = useState<Overview | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [api, setApi] = useState<"unknown" | "online" | "waking" | "offline">("unknown");
  const [elapsed, setElapsed] = useState(0);

  const clientRef = useRef<FLClient | null>(null);
  const logBox = useRef<HTMLDivElement | null>(null);
  const startedAt = useRef<number | null>(null);

  const running = !["idle", "stopped", "completed", "error"].includes(status);
  const paused = status === "paused";
  const finished = ["stopped", "completed", "error"].includes(status);

  const addLog = useCallback((color: string, text: string) => {
    // Capture the time NOW (when the event happens). Calling Date.now() inside the
    // state updater would stamp the moment React happens to render instead, which
    // can be many seconds later while the browser is busy training (old log bug).
    const ts = Date.now();
    setLogs((p) => [...p.slice(-499), { ts, color, text }]);
  }, []);

  // client controller (created once)
  if (!clientRef.current && typeof window !== "undefined") {
    clientRef.current = new FLClient({
      onLog: addLog,
      onStatus: setStatus,
      onNotify: (n) => setNotice(n),
      onJoined: (j) => {
        setMe(j.client); setSessionId(j.session.session_id); setSessionCfg(j.session.config);
        setInherited(!j.created); setCaps(j.caps); setArch(j.arch); setShardInfo(j.shardInfo ?? null);
      },
      onRound: setView,
      onGlobal: (l) => setGlobalHist((p) => (p.some((x) => x.round === l.round) ? p : [...p, l])),
      onLocal: (r) => setLocalHist((p) => [...p, r]),
    });
  }

  // hardware detection + backend health on load
  useEffect(() => {
    detectBackend().then(setCaps).catch(() => undefined);
    setApi("waking");
    checkHealth().then(() => setApi("online")).catch(() => setApi("offline"));
    const c = clientRef.current;
    return () => { void c?.stop(); };
  }, []);

  // real elapsed timer (wall clock)
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => startedAt.current && setElapsed(Math.floor((Date.now() - startedAt.current) / 1000)), 1000);
    return () => clearInterval(t);
  }, [running]);

  // live session overview (participants) - NFR-P05: <= 3 s
  useEffect(() => {
    if (!sessionId || !running) return;
    let alive = true;
    const tick = () => getOverview(sessionId).then((o) => alive && setOverview(o)).catch(() => undefined);
    tick();
    const t = setInterval(tick, POLL_MS);
    return () => { alive = false; clearInterval(t); };
  }, [sessionId, running]);

  // while this client is not training: is a training already running that Start will join?
  useEffect(() => {
    if (running) return;
    let alive = true;
    const tick = () => getJoinableSessions().then((r) => alive && setRunningSession(r.sessions[0] ?? null)).catch(() => undefined);
    tick();
    const t = setInterval(tick, 3000);
    return () => { alive = false; clearInterval(t); };
  }, [running]);

  // show the WHOLE training so far (also the rounds that finished before this client joined)
  useEffect(() => {
    if (!overview?.rounds?.length) return;
    setGlobalHist((p) => {
      const have = new Set(p.map((x) => x.round));
      const add = overview.rounds.filter((r) => !have.has(r.round));
      return add.length ? [...p, ...add].sort((a, b) => a.round - b.round) : p;
    });
  }, [overview]);

  // one last refresh when a session ends so the participants table is not left stale
  useEffect(() => {
    if (sessionId && ["stopped", "completed", "error"].includes(status)) {
      getOverview(sessionId).then(setOverview).catch(() => undefined);
    }
  }, [status, sessionId]);

  useEffect(() => {
    if (logBox.current) logBox.current.scrollTop = logBox.current.scrollHeight;
  }, [logs]);

  const handleStart = () => {
    if ((!formValid && !joining) || running) return;
    setLogs([]); setGlobalHist([]); setLocalHist([]); setView(null); setOverview(null); setMe(null);
    setSessionId(null); setInherited(false); setElapsed(0);
    startedAt.current = Date.now();
    void clientRef.current?.start(form);
  };
  const handlePauseResume = () => (paused ? clientRef.current?.resume() : clientRef.current?.pause());
  const handleStop = () => void clientRef.current?.stop();

  const exportLog = () => {
    const text = logs.map((e) => `[${formatLocalTime(new Date(e.ts).toISOString(), true)}] ${e.text}`).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    a.download = "synora_training_log.txt";
    a.click();
  };

  // ── derived values ───────────────────────────────────────
  const last = globalHist[globalHist.length - 1];
  const prev = globalHist[globalHist.length - 2];
  const lastLocal = localHist[localHist.length - 1];
  const totalRounds = view?.total_rounds ?? sessionCfg?.total_rounds ?? running_?.total_rounds ?? form.total_rounds;
  const round = view?.round_number ?? 0;
  // Everything is numbered by YOUR OWN rounds (1..your total), not by the global counter,
  // because other clients may join later and ask for a different number of rounds.
  const myTotal = view?.my_rounds_wanted ?? form.total_rounds;
  const myRound = view
    ? Math.min(view.my_rounds_done + (status === "training" || status === "submitting" ? 1 : 0), view.my_rounds_wanted)
    : 0;
  const chartData = useMemo(
    () => localHist.map((l, i) => {
      const g = globalHist.find((x) => x.round === l.round);
      return { round: i + 1, global: g ? +(g.accuracy * 100).toFixed(1) : null, local: +(l.accuracy * 100).toFixed(1) };
    }),
    [globalHist, localHist]
  );

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));
  const num = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement>) => set(k, (e.target.value === "" ? NaN : Number(e.target.value)) as never);

  // a training is already running and Start will join it -> its settings win, the form is read-only
  const joining = !running && !!running_;
  // Rounds and data partitioning are PER CLIENT: every window decides for itself.
  const shown: Form = form;                      // rounds AND data partitioning are your own choice
  const effPartition = shown.partition_type;
  const onlineNow = view?.live_clients ?? running_?.live_clients ?? 1;
  const showLangWarning = effPartition === "language" && onlineNow < 3;
  const st = STATUS_LABEL[status];
  const nonIid = effPartition !== "iid";
  const cfgLocked = running;                     // locked only while YOUR training runs
  const roundsLocked = running;                  // your own rounds: editable until you press Start

  return {
    api,
    arch,
    caps,
    cfgLocked,
    chartData,
    effPartition,
    elapsed,
    errors,
    exportLog,
    finished,
    formValid,
    handlePauseResume,
    handleStart,
    handleStop,
    inherited,
    joining,
    last,
    lastLocal,
    logBox,
    logs,
    me,
    nonIid,
    notice,
    num,
    onlineNow,
    overview,
    paused,
    prev,
    round,
    roundsLocked,
    running,
    running_,
    sessionId,
    set,
    setLogs,
    setNotice,
    shardInfo,
    showLangWarning,
    shown,
    st,
    status,
    totalRounds,
    myRound,
    myTotal,
    view,
  };
}

export type Training = ReturnType<typeof useTraining>;
