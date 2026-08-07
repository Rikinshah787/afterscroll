"use client";

import { useState } from "react";
import {
  ArrowRight,
  Calendar,
  Check,
  ExternalLink,
  MapPin,
  Play,
  X,
} from "lucide-react";
import {
  memories,
  memoryTabs,
  type MemoryCategory,
  type Memory,
} from "@/lib/data";
import { XLogo } from "./icons";
import { PanelHeader } from "./PanelHeader";

const tagTint: Record<MemoryCategory, { background: string; color: string }> = {
  opportunities: { background: "var(--primary-50)", color: "var(--primary)" },
  learn: { background: "var(--amber-bg)", color: "var(--amber)" },
  places: { background: "var(--blue-bg)", color: "var(--blue)" },
  products: { background: "var(--rose-bg)", color: "var(--rose)" },
};

function actionCopy(memory: Memory) {
  if (memory.action.label === "MAP") return "Open map";
  if (memory.action.label === "APPLY") return "Apply now";
  return "Open save";
}

function actionIcon(memory: Memory) {
  if (memory.action.label === "MAP") return MapPin;
  if (memory.action.label === "APPLY") return ExternalLink;
  return ArrowRight;
}

function MemoryAction({
  memory,
  done,
  onClick,
}: {
  memory: Memory;
  done: boolean;
  onClick: () => void;
}) {
  const Icon = actionIcon(memory);
  const label = done
    ? "Action completed"
    : `${actionCopy(memory)}: ${memory.title}`;

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-all hover:-translate-y-0.5 hover:border-primary"
      style={{
        background: done ? "var(--success-bg)" : "var(--card-muted)",
        color: done ? "var(--success)" : "var(--primary)",
        borderColor: done ? "transparent" : "var(--border)",
      }}
    >
      {done ? <Check size={16} strokeWidth={3} /> : <Icon size={16} />}
    </button>
  );
}

function FeaturedMemory({
  m,
  done,
  onToggleDone,
  onDismiss,
}: {
  m: Memory;
  done: boolean;
  onToggleDone: () => void;
  onDismiss: () => void;
}) {
  const Icon = actionIcon(m);
  const hasDeadline = m.meta.startsWith("Deadline");

  return (
    <article
      className="animate-fade-up group relative min-h-[178px] overflow-hidden rounded-xl border border-border bg-card bg-cover bg-center shadow-sm transition-all hover:-translate-y-0.5 hover:border-border-strong hover:shadow-md"
      style={{
        backgroundImage: `url("${m.media.image}")`,
        opacity: done ? 0.62 : 1,
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/10" />

      <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
        <span className="rounded-md bg-black/45 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-white backdrop-blur-sm">
          Next up
        </span>
        <div className="flex items-center gap-1.5">
          {m.amount && (
            <span className="rounded-md bg-white/90 px-1.5 py-1 text-[10px] font-bold text-black">
              {m.amount}
            </span>
          )}
          <button
            type="button"
            aria-label={`Remove ${m.title}`}
            title={`Remove ${m.title}`}
            onClick={onDismiss}
            className="flex h-7 w-7 items-center justify-center rounded-md bg-black/45 text-white opacity-0 backdrop-blur-sm transition-all hover:bg-red hover:text-white group-hover:opacity-100 focus:opacity-100"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <span
            className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
            style={tagTint[m.category]}
          >
            {m.categoryLabel}
          </span>
          <h4
            className={`mt-2 text-base font-bold leading-tight text-white ${
              done ? "line-through" : ""
            }`}
          >
            {m.title}
          </h4>
          <p className="mt-1 line-clamp-1 text-[11px] text-white/75">
            {hasDeadline && <Calendar className="mr-1 inline-block" size={11} />}
            {m.meta}
          </p>
        </div>
        <button
          type="button"
          onClick={onToggleDone}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white px-2.5 py-2 text-[11px] font-bold text-black shadow-sm transition-transform hover:-translate-y-0.5"
        >
          {done ? <Check size={14} strokeWidth={3} /> : <Icon size={14} />}
          {done ? "Done" : actionCopy(m)}
        </button>
      </div>
    </article>
  );
}

function MemoryTile({
  m,
  index,
  done,
  onToggleDone,
  onDismiss,
}: {
  m: Memory;
  index: number;
  done: boolean;
  onToggleDone: () => void;
  onDismiss: () => void;
}) {
  const hasDeadline = m.meta.startsWith("Deadline");

  return (
    <article
      className="animate-fade-up group relative min-h-[138px] overflow-hidden rounded-xl border border-border bg-card bg-cover bg-center transition-all hover:-translate-y-0.5 hover:border-border-strong hover:shadow-sm"
      style={{
        backgroundImage: `url("${m.media.image}")`,
        animationDelay: `${index * 65 + 90}ms`,
        opacity: done ? 0.6 : 1,
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/5" />
      <div className="absolute inset-x-2.5 top-2.5 flex items-start justify-between gap-2">
        <span className="flex items-center gap-1 rounded-md bg-black/45 px-1.5 py-1 text-[10px] font-semibold text-white backdrop-blur-sm">
          <XLogo size={9} />
          {m.media.type === "video" ? m.media.duration : m.categoryLabel}
        </span>
        <div className="flex items-center gap-1">
          <MemoryAction memory={m} done={done} onClick={onToggleDone} />
          <button
            type="button"
            aria-label={`Remove ${m.title}`}
            title={`Remove ${m.title}`}
            onClick={onDismiss}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-black/45 text-white opacity-0 backdrop-blur-sm transition-all hover:bg-red hover:text-white group-hover:opacity-100 focus:opacity-100"
          >
            <X size={13} />
          </button>
        </div>
      </div>
      <div className="absolute inset-x-2.5 bottom-2.5">
        <h4 className={`line-clamp-1 text-[13px] font-bold text-white ${done ? "line-through" : ""}`}>
          {m.title}
        </h4>
        <p className="mt-1 flex items-center gap-1 truncate text-[10px] font-medium text-white/75">
          {hasDeadline && <Calendar size={10} />}
          {m.meta}
        </p>
      </div>
    </article>
  );
}

export default function YourMemory({
  onViewAll,
  fullPage = false,
}: {
  onViewAll?: () => void;
  fullPage?: boolean;
}) {
  const [active, setActive] = useState<"all" | MemoryCategory>("all");
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [done, setDone] = useState<Set<string>>(new Set());

  const filtered = memories
    .filter((m) => active === "all" || m.category === active)
    .filter((m) => !dismissed.has(m.id));

  const featured = filtered[0];
  const remaining = filtered.slice(1);

  const toggleDone = (id: string) =>
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });

  const dismiss = (id: string) =>
    setDismissed((prev) => new Set(prev).add(id));

  return (
    <section
      className={`card flex flex-col overflow-hidden ${
        fullPage ? "min-h-[calc(100vh-4rem)]" : "lg:h-[520px]"
      }`}
    >
      <div className="border-b border-border p-4">
        <PanelHeader
          title="Saved"
          right={
            <span className="rounded-full bg-card-muted px-2 py-1 text-[10px] font-bold text-muted">
              {memoryTabs.find((tab) => tab.key === active)?.count} saved
            </span>
          }
        />
        <div className="mt-3 flex flex-wrap gap-1.5">
          {memoryTabs.map((tab) => {
            const isActive = active === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActive(tab.key)}
                aria-pressed={isActive}
                className={`rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
                  isActive
                    ? "bg-primary text-white"
                    : "bg-card-muted text-muted hover:bg-primary-50 hover:text-primary"
                }`}
              >
                {tab.label}{" "}
                <span className={isActive ? "opacity-80" : "opacity-60"}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="custom-scroll flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto p-4">
        {filtered.length === 0 && (
          <p className="m-auto text-center text-[12.5px] text-muted">
            Nothing here — try a different tab.
          </p>
        )}
        {featured && (
          <FeaturedMemory
            key={featured.id}
            m={featured}
            done={done.has(featured.id)}
            onToggleDone={() => toggleDone(featured.id)}
            onDismiss={() => dismiss(featured.id)}
          />
        )}
        {remaining.length > 0 && (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {remaining.map((m, index) => (
              <MemoryTile
                key={m.id}
                m={m}
                index={index}
                done={done.has(m.id)}
                onToggleDone={() => toggleDone(m.id)}
                onDismiss={() => dismiss(m.id)}
              />
            ))}
          </div>
        )}
      </div>

      {onViewAll && (
        <button
          type="button"
          onClick={onViewAll}
          className="flex items-center justify-center gap-1.5 border-t border-border py-3 text-[12.5px] font-semibold text-primary transition-colors hover:bg-primary-50"
        >
          Open saved library
          <ArrowRight size={14} />
        </button>
      )}
    </section>
  );
}
