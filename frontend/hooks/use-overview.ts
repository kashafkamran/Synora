"use client";

import { useCallback, useEffect, useState } from "react";
import { formatLocalTime, getOverview, recallMe, type Overview } from "@/lib/api";
import { POLL_MS } from "@/lib/config";

/**
 * Live data for the Results page: loads /api/overview and re-polls it
 * every POLL_MS (2 s, SRS NFR-P05: <= 3 s).
 */
export function useOverview() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const me = recallMe();
      let data: Overview;
      try { data = await getOverview(me?.session_id, me?.client_id); }
      catch { data = await getOverview(); }       // remembered training no longer exists -> show the latest one
      setOverview(data);
      setLastUpdated(formatLocalTime(new Date().toISOString()));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cannot reach backend server");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, POLL_MS);
    return () => clearInterval(interval);
  }, [fetchData]);

  return { overview, loading, error, lastUpdated, refresh: fetchData };
}