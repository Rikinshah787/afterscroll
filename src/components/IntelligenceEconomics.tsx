"use client";

import { useEffect, useState } from "react";
import { Database, Sparkles, TrendingDown } from "lucide-react";
import { socialMedoa, type Economics } from "@/lib/socialMedoa";
import { PanelHeader } from "./PanelHeader";
import CountUp from "./CountUp";

function StatBox({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-card-muted p-3">
      <p className="text-[11px] text-muted">{label}</p>
      <p className="mt-1 text-[19px] font-bold leading-none">{children}</p>
    </div>
  );
}

export default function IntelligenceEconomics() {
  const [economics, setEconomics] = useState<Economics>({
    lifetimeCostUsd: 0,
    totalCalls: 0,
    totalTokens: 0,
  });
  const [error, setError] = useState("");

  useEffect(() => {
    socialMedoa.economics()
      .then((result) => {
        setEconomics(result);
        setError("");
      })
      .catch((fetchError) => setError(fetchError instanceof Error ? fetchError.message : "Social-MeDoa usage is unavailable."));
  }, []);

  const averageCost = economics.totalCalls ? economics.lifetimeCostUsd / economics.totalCalls : 0;

  return (
    <section className="card flex flex-col overflow-hidden">
      <div className="border-b border-border p-4">
        <PanelHeader
          number={4}
          title="Intelligence Economics"
          right={
            <span className="rounded-full bg-success-bg px-2 py-1 text-[10px] font-bold text-success">Live ledger</span>
          }
        />
      </div>

      <div className="custom-scroll flex flex-1 flex-col gap-2.5 overflow-y-auto p-4">
        <div className="grid grid-cols-2 gap-2.5">
          <StatBox label="LLM Calls">
            <CountUp value={economics.totalCalls} />
          </StatBox>
          <StatBox label="Tokens Processed">
            <CountUp value={economics.totalTokens} />
          </StatBox>
          <StatBox label="Lifetime AI Cost">
            <span
              className="flex items-center gap-1"
              style={{ color: "var(--success)" }}
            >
              <TrendingDown size={16} />
              <CountUp value={economics.lifetimeCostUsd} decimals={4} prefix="$" />
            </span>
          </StatBox>
          <StatBox label="Average Cost / Call">
            <CountUp value={averageCost} decimals={4} prefix="$" />
          </StatBox>
        </div>

        <div className="rounded-xl border border-border p-3.5">
          <div className="flex items-center gap-2">
            <Database size={16} style={{ color: "var(--primary)" }} />
            <p className="text-[12px] font-bold">Social-MeDoa usage ledger</p>
          </div>
          <p className="mt-2 text-[12px] leading-relaxed text-muted">
            Every extraction and memory query is recorded by the backend. This panel uses its live token and cost ledger rather than estimated frontend values.
          </p>
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-card-muted p-3 text-[11px] text-muted">
            <Sparkles size={14} style={{ color: "var(--amber)" }} />
            {economics.totalCalls
              ? "Usage is being tracked as Social-MeDoa processes your saved posts."
              : "Usage will appear after your first configured sync or question."}
          </div>
        </div>
        {error && <p className="text-[11px] text-muted">{error}</p>}
      </div>
    </section>
  );
}
