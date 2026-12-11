"use client";

import { useState } from "react";
import { exportUrl } from "@/lib/api";
import { buildDashboardView } from "@/lib/dashboard_view";
import { useOverview } from "@/hooks/use-overview";
import { SiteNavbar } from "@/components/shared/site-navbar";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { ResultsHeader } from "@/components/dashboard/results-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { MetricCards } from "@/components/dashboard/metric-cards";
import { ConvergenceChart } from "@/components/dashboard/convergence-chart";
import { LanguageChart } from "@/components/dashboard/language-chart";
import { RoundHistory } from "@/components/dashboard/round-history";
import { ClientMetrics } from "@/components/dashboard/client-metrics";
import { ExperimentSettings } from "@/components/dashboard/experiment-settings";
import { ResultsFooter } from "@/components/dashboard/results-footer";

// Results page: live numbers from the backend (polled by useOverview), split into small components.
export default function ResultsPage() {
  const { overview, loading, error, lastUpdated, refresh } = useOverview();
  // Per-language chart: THIS client's own model after the chosen own round (default: the latest one)
  const [langRound, setLangRound] = useState<number | null>(null);

  const view = buildDashboardView(overview, langRound);
  const handleExport = (kind: "csv" | "json" | "clients.csv") => window.open(exportUrl(kind), "_blank");

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Background glows */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-purple-500/[0.15] rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-cyan-500/[0.10] rounded-full blur-[120px]" />
      </div>

      <DashboardSidebar />

      <SiteNavbar
        className="md:left-16"
        breadcrumb="Results"
        activeHref="/dashboard"
        links={[
          { href: "/", label: "Home" },
          { href: "/training", label: "Live Demo" },
          { href: "https://github.com/Saba-Aftab-Ahmad/SYNORA", label: "GitHub", external: true },
        ]}
      />

      <main className="relative z-10 pt-24 pb-12 md:ml-16">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <ResultsHeader view={view} loading={loading} error={error} lastUpdated={lastUpdated} onExport={handleExport} />

          {!loading && view.totalRounds === 0 && !error && <EmptyState view={view} />}

          {view.totalRounds > 0 && (
            <>
              <MetricCards view={view} />

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-6">
                <ConvergenceChart view={view} />
                <LanguageChart view={view} onSelectRound={setLangRound} />
              </div>

              <RoundHistory view={view} onRefresh={refresh} />

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mt-6">
                <ClientMetrics view={view} />
                <ExperimentSettings view={view} />
              </div>
            </>
          )}

          <ResultsFooter />
        </div>
      </main>
    </div>
  );
}
