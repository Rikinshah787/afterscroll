"use client";

import { useEffect, useState } from "react";
import { BrainCircuit, CalendarClock, Sparkles } from "lucide-react";
import { socialMedoa } from "@/lib/socialMedoa";

type Counts = { todos: number; events: number; addedEvents: number; insights: number };

export default function ScoutInsights({ refreshKey = 0 }: { refreshKey?: number }) {
  const [counts, setCounts] = useState<Counts>({ todos: 0, events: 0, addedEvents: 0, insights: 0 });
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([socialMedoa.todos(), socialMedoa.events(), socialMedoa.insights()])
      .then(([todoResult, eventResult, insightResult]) => {
        if (!active) return;
        setCounts({
          todos: todoResult.todos.filter((todo) => !todo.done).length,
          events: eventResult.events.length,
          addedEvents: eventResult.events.filter((event) => event.added).length,
          insights: insightResult.insights.length,
        });
        setError("");
      })
      .catch((fetchError) => {
        if (active) setError(fetchError instanceof Error ? fetchError.message : "Social-MeDoa data is unavailable.");
      });
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const insights = [
    {
      label: "Needs attention",
      value: `${counts.todos} to-dos`,
      detail: "still waiting for a next move",
      icon: CalendarClock,
      tone: "var(--red)",
      background: "var(--red-bg)",
    },
    {
      label: "Upcoming plans",
      value: `${counts.events} events`,
      detail: counts.addedEvents ? `${counts.addedEvents} on your Google Calendar` : "ready for your calendar",
      icon: Sparkles,
      tone: "var(--amber)",
      background: "var(--amber-bg)",
    },
    {
      label: "Useful context",
      value: `${counts.insights} memories`,
      detail: "stored by Social-MeDoa",
      icon: BrainCircuit,
      tone: "var(--blue)",
      background: "var(--blue-bg)",
    },
  ];

  return (
    <section className="border-t border-border pt-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <span className="panel-eyebrow">02 / AI insights</span>
          <h2 className="mt-1 text-lg font-extrabold tracking-tight">
            Scout found the signals worth acting on.
          </h2>
        </div>
      </div>

      <div
        className="mt-3 grid gap-3"
        style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}
      >
        {insights.map(({ label, value, detail, icon: Icon, tone, background }) => (
          <article key={label} className="min-h-[156px] rounded-xl border border-border bg-card p-4">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg"
              style={{ color: tone, background }}
            >
              <Icon size={16} strokeWidth={2.3} />
            </span>
            <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.07em] text-muted">
              {label}
            </p>
            <p className="mt-1 text-[14px] font-extrabold leading-tight">{value}</p>
            <p className="mt-1 text-[10px] leading-snug text-muted">{detail}</p>
          </article>
        ))}
      </div>
      {error && <p className="mt-3 text-[11px] text-muted">{error}</p>}
    </section>
  );
}