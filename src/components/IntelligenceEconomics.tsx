"use client";

import { useState } from "react";
import { TrendingDown } from "lucide-react";
import { economics } from "@/lib/data";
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
  const [range, setRange] = useState(economics.activeRange);
  const q = economics.thisQuery;
  const retrievedWidth = Math.max(
    (q.retrievedTokens / q.naiveTokens) * 100,
    2
  );

  return (
    <section className="card flex flex-col overflow-hidden">
      <div className="border-b border-border p-4">
        <PanelHeader
          number={4}
          title="Intelligence Economics"
          right={
            <div className="flex gap-1 rounded-lg bg-card-muted p-0.5">
              {economics.timeRanges.map((r) => (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                    range === r
                      ? "bg-primary text-white"
                      : "text-muted hover:text-primary"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          }
        />
      </div>

      <div className="custom-scroll flex flex-1 flex-col gap-2.5 overflow-y-auto p-4">
        {/* Top KPIs */}
        <div className="grid grid-cols-2 gap-2.5">
          <StatBox label="Raw Content Tokens">
            <CountUp value={economics.rawContentTokens} />
          </StatBox>
          <StatBox label="Memory Tokens">
            <CountUp value={economics.memoryTokens} />
          </StatBox>
          <StatBox label="Compression">
            <span
              className="flex items-center gap-1"
              style={{ color: "var(--success)" }}
            >
              <TrendingDown size={16} />
              <CountUp value={economics.compressionPct} decimals={1} suffix="%" />
            </span>
          </StatBox>
          <StatBox label="Queries Asked">
            <CountUp value={economics.queriesAsked} />
          </StatBox>
        </div>

        {/* This query */}
        <div className="rounded-xl border border-border p-3.5">
          <p className="text-[12px] font-bold">This Query</p>

          <div className="mt-3">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-muted">Naive (full history)</span>
              <span className="tabular font-semibold">
                <CountUp value={q.naiveTokens} /> tokens
              </span>
            </div>
            <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-primary-50">
              <div
                className="animate-bar h-full w-full rounded-full"
                style={{ background: "var(--primary)", opacity: 0.55 }}
              />
            </div>
          </div>

          <div className="mt-2.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-muted">Retrieved (relevant)</span>
              <span className="tabular font-semibold">
                <CountUp value={q.retrievedTokens} /> tokens
              </span>
            </div>
            <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-primary-50">
              <div
                className="animate-bar h-full rounded-full"
                style={{
                  width: `${retrievedWidth}%`,
                  background: "var(--primary)",
                }}
              />
            </div>
          </div>

          <div
            className="mt-3 grid grid-cols-3 gap-2 rounded-lg p-2.5"
            style={{ background: "var(--success-bg)" }}
          >
            <div>
              <p className="text-[10px] text-muted">Tokens Avoided</p>
              <p
                className="tabular text-[15px] font-bold"
                style={{ color: "var(--success)" }}
              >
                <CountUp value={q.tokensAvoided} />
              </p>
            </div>
            <div>
              <p className="text-[10px] text-muted">Reduction</p>
              <p
                className="tabular text-[15px] font-bold"
                style={{ color: "var(--success)" }}
              >
                <CountUp value={q.avoidedPct} decimals={2} suffix="%" />
              </p>
            </div>
            <div>
              <p className="text-[10px] text-muted">Cost Saved</p>
              <p
                className="tabular text-[15px] font-bold"
                style={{ color: "var(--success)" }}
              >
                <CountUp value={q.costSaved} decimals={2} prefix="$" />
              </p>
            </div>
          </div>
        </div>

        {/* Action outcomes */}
        <div className="grid grid-cols-3 gap-2.5">
          <StatBox label="Actions Generated">
            <CountUp value={economics.actionsGenerated} />
          </StatBox>
          <StatBox label="Deadlines Detected">
            <CountUp value={economics.deadlinesDetected} />
          </StatBox>
          <StatBox label="Deadlines Acted On">
            <CountUp value={economics.deadlinesActedOn} />
          </StatBox>
        </div>
      </div>
    </section>
  );
}
