import { BrainCircuit, CalendarClock, Sparkles } from "lucide-react";
import { askData, economics } from "@/lib/data";

const insights = [
  {
    label: "Needs attention",
    value: `${askData.deadlinesWithin14Days} deadlines`,
    detail: "within two weeks",
    icon: CalendarClock,
    tone: "var(--red)",
    background: "var(--red-bg)",
  },
  {
    label: "Useful context",
    value: `${askData.memoriesFound} strong matches`,
    detail: "for your next question",
    icon: Sparkles,
    tone: "var(--amber)",
    background: "var(--amber-bg)",
  },
  {
    label: "Scout's advantage",
    value: `${economics.thisQuery.avoidedPct}% less noise`,
    detail: "than rereading everything",
    icon: BrainCircuit,
    tone: "var(--blue)",
    background: "var(--blue-bg)",
  },
];

export default function ScoutInsights() {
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
    </section>
  );
}