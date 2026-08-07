"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  ChevronUp,
  Check,
  ExternalLink,
  MapPin,
  Play,
  X,
} from "lucide-react";
import {
  type MemoryCategory,
  type Memory,
} from "@/lib/data";
import { socialMedoa, type Insight, type Todo } from "@/lib/socialMedoa";
import { XLogo } from "./icons";
import { PanelHeader } from "./PanelHeader";

const tagTint: Record<MemoryCategory, { background: string; color: string }> = {
  opportunities: { background: "var(--primary-50)", color: "var(--primary)" },
  learn: { background: "var(--amber-bg)", color: "var(--amber)" },
  places: { background: "var(--blue-bg)", color: "var(--blue)" },
  products: { background: "var(--rose-bg)", color: "var(--rose)" },
};

const categoryMap: Record<Insight["category"], MemoryCategory> = {
  coding: "learn",
  fitness: "learn",
  career: "opportunities",
  finance: "products",
  life: "places",
  other: "products",
};

const categoryLabels: Record<MemoryCategory, string> = {
  opportunities: "Opportunity",
  learn: "Learn",
  places: "Life",
  products: "Idea",
};

const categoryImages: Record<MemoryCategory, string> = {
  opportunities: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=720&q=85",
  learn: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=720&q=85",
  places: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=720&q=85",
  products: "https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=720&q=85",
};

type MemoryWithActions = Memory & { linkedTodos: Todo[] };

function toMemory(insight: Insight, todos: Todo[]): MemoryWithActions {
  const category = categoryMap[insight.category];
  const title = insight.text.split(/(?<=[.!?])\s+/)[0]?.slice(0, 88) || "Saved insight";
  return {
    id: insight.id,
    icon: "book",
    tint: category === "learn" ? "amber" : category === "opportunities" ? "red" : "primary",
    media: {
      image: categoryImages[category],
      type: insight.source === "youtube" ? "video" : "post",
      source: insight.source === "instagram" ? "Instagram" : insight.source === "youtube" ? "YouTube" : "X",
      duration: insight.source === "youtube" ? "VIDEO" : undefined,
    },
    title,
    description: insight.text,
    meta: `Saved ${new Date(insight.createdAt).toLocaleDateString()}`,
    sourceUrl: insight.sourceUrl,
    category,
    categoryLabel: categoryLabels[category],
    action: { label: "VIEW", tone: "neutral" },
    linkedTodos: todos.filter((todo) => todo.tweetId === insight.tweetId),
  };
}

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

function nextStep(memory: Memory) {
  if (memory.action.label === "APPLY") {
    return "Review the details and decide whether to apply.";
  }
  if (memory.action.label === "MAP") {
    return "Save it for your next outing and open the location when you are ready.";
  }
  if (memory.category === "learn") {
    return "Set aside a focused session to explore this idea.";
  }
  if (memory.category === "opportunities") {
    return "Review the opportunity and choose your next move.";
  }
  return "Open the original post, then decide whether to act on it.";
}

function SourceLink({ memory }: { memory: Memory }) {
  const label = `Open original post: ${memory.title}`;

  if (!memory.sourceUrl || memory.sourceUrl === "#") {
    return (
      <span
        aria-label="Original post unavailable"
        title="Original post unavailable"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-black/25 text-white/40"
      >
        <ExternalLink size={15} />
      </span>
    );
  }

  return (
    <a
      href={memory.sourceUrl}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      title={label}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-black/45 text-white backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:bg-primary"
    >
      <ExternalLink size={15} />
    </a>
  );
}

function IntelligenceToggle({
  memory,
  expanded,
  onClick,
}: {
  memory: Memory;
  expanded: boolean;
  onClick: () => void;
}) {
  const label = `${expanded ? "Hide" : "Show"} bookmark intelligence: ${memory.title}`;
  const Icon = expanded ? ChevronUp : ChevronDown;

  return (
    <button
      type="button"
      aria-label={label}
      aria-expanded={expanded}
      aria-controls={`memory-intelligence-${memory.id}`}
      title={label}
      onClick={onClick}
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-primary hover:text-primary ${
        expanded
          ? "border-primary bg-primary-50 text-primary"
          : "border-white/10 bg-black/45 text-white"
      }`}
    >
      <Icon size={17} />
    </button>
  );
}

function MemoryIntelligence({
  memory,
  done,
  onToggleDone,
  onToggleTodo,
}: {
  memory: MemoryWithActions;
  done: boolean;
  onToggleDone: () => void;
  onToggleTodo: (todo: Todo) => void;
}) {
  return (
    <section
      id={`memory-intelligence-${memory.id}`}
      aria-label={`Bookmark intelligence for ${memory.title}`}
      className="animate-fade-up rounded-xl border bg-card-muted p-3"
      style={{ borderColor: "color-mix(in srgb, var(--primary), transparent 55%)" }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-primary">
            Bookmark intelligence
          </p>
          <h3 className="mt-1 line-clamp-1 text-sm font-bold text-foreground">{memory.title}</h3>
        </div>
        {memory.sourceUrl && memory.sourceUrl !== "#" && (
          <a
            href={memory.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-primary hover:text-primary-600"
          >
            Open post
            <ExternalLink size={12} />
          </a>
        )}
      </div>

      <div className="mt-3 grid gap-4 border-t border-border pt-3 sm:grid-cols-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-muted">In short</p>
          <p className="mt-1 text-[12px] leading-relaxed text-foreground">{memory.description}</p>
        </div>
        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-muted">Actions</p>
            {memory.linkedTodos.length > 0 && (
              <span className="text-[10px] font-semibold text-primary">
                {memory.linkedTodos.filter((todo) => !todo.done).length} open
              </span>
            )}
          </div>
          {memory.linkedTodos.length > 0 ? (
            <ul className="mt-1.5 space-y-1.5">
              {memory.linkedTodos.map((todo) => (
                <li key={todo.id} className="flex items-start gap-2 text-[12px] leading-relaxed">
                  <input
                    type="checkbox"
                    checked={todo.done}
                    onChange={() => onToggleTodo(todo)}
                    aria-label={`Complete action: ${todo.title}`}
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-primary"
                  />
                  <span className={todo.done ? "text-muted line-through" : "text-foreground"}>
                    {todo.title}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-[12px] leading-relaxed text-foreground">{nextStep(memory)}</p>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={onToggleDone}
        className={`mt-3 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[11px] font-bold transition-transform hover:-translate-y-0.5 ${
          done
            ? "bg-success-bg text-success"
            : "bg-primary text-white"
        }`}
      >
        <Check size={14} strokeWidth={3} />
        {done ? "Bookmark completed" : "Mark bookmark complete"}
      </button>
    </section>
  );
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
  expanded,
  onToggleDone,
  onToggleExpanded,
  onDismiss,
}: {
  m: Memory;
  done: boolean;
  expanded: boolean;
  onToggleDone: () => void;
  onToggleExpanded: () => void;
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
          <SourceLink memory={m} />
          <IntelligenceToggle memory={m} expanded={expanded} onClick={onToggleExpanded} />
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
  expanded,
  onToggleDone,
  onToggleExpanded,
  onDismiss,
}: {
  m: Memory;
  index: number;
  done: boolean;
  expanded: boolean;
  onToggleDone: () => void;
  onToggleExpanded: () => void;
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
          {m.media.source === "Instagram" ? <span>IG</span> : m.media.source === "YouTube" ? <Play size={9} fill="currentColor" /> : <XLogo size={9} />}
          {m.media.type === "video" ? m.media.duration : m.categoryLabel}
        </span>
        <div className="flex items-center gap-1">
          <SourceLink memory={m} />
          <IntelligenceToggle memory={m} expanded={expanded} onClick={onToggleExpanded} />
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
  refreshKey = 0,
}: {
  onViewAll?: () => void;
  fullPage?: boolean;
  refreshKey?: number;
}) {
  const [active, setActive] = useState<"all" | MemoryCategory>("all");
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [done, setDone] = useState<Set<string>>(new Set());
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [memories, setMemories] = useState<MemoryWithActions[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activeRequest = true;
    setLoading(true);
    Promise.all([socialMedoa.insights(), socialMedoa.todos()])
      .then(([insightResult, todoResult]) => {
        if (!activeRequest) return;
        setMemories(insightResult.insights.map((insight) => toMemory(insight, todoResult.todos)));
        setError("");
      })
      .catch((fetchError) => {
        if (activeRequest) setError(fetchError instanceof Error ? fetchError.message : "Social-MeDoa memory is unavailable.");
      })
      .finally(() => {
        if (activeRequest) setLoading(false);
      });
    return () => {
      activeRequest = false;
    };
  }, [refreshKey]);

  const memoryTabs = [
    { key: "all" as const, label: "All", count: memories.length },
    ...(["opportunities", "learn", "places", "products"] as MemoryCategory[]).map((category) => ({
      key: category,
      label: categoryLabels[category],
      count: memories.filter((memory) => memory.category === category).length,
    })),
  ];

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

  const dismiss = (id: string) => {
    setDismissed((prev) => new Set(prev).add(id));
    setExpandedId((prev) => (prev === id ? null : prev));
  };

  const toggleExpanded = (id: string) =>
    setExpandedId((prev) => (prev === id ? null : id));

  const toggleLinkedTodo = async (memoryId: string, todo: Todo) => {
    try {
      await socialMedoa.setTodoDone(todo.id, !todo.done);
      setMemories((previous) => previous.map((memory) => (
        memory.id === memoryId
          ? {
              ...memory,
              linkedTodos: memory.linkedTodos.map((linkedTodo) => (
                linkedTodo.id === todo.id ? { ...linkedTodo, done: !todo.done } : linkedTodo
              )),
            }
          : memory
      )));
      setError("");
    } catch (fetchError) {
      setError(fetchError instanceof Error ? fetchError.message : "Could not update this action.");
    }
  };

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
        {loading && <p className="m-auto text-center text-[12.5px] text-muted">Loading your Social-MeDoa memory...</p>}
        {error && <p className="m-auto text-center text-[12.5px] text-muted">{error}</p>}
        {filtered.length === 0 && (
          <p className={`m-auto text-center text-[12.5px] text-muted ${loading || error ? "hidden" : ""}`}>
            Nothing here — try a different tab.
          </p>
        )}
        {featured && (
          <div className="space-y-2.5">
            <FeaturedMemory
              key={featured.id}
              m={featured}
              done={done.has(featured.id)}
              expanded={expandedId === featured.id}
              onToggleDone={() => toggleDone(featured.id)}
              onToggleExpanded={() => toggleExpanded(featured.id)}
              onDismiss={() => dismiss(featured.id)}
            />
            {expandedId === featured.id && (
              <MemoryIntelligence
                memory={featured}
                done={done.has(featured.id)}
                onToggleDone={() => toggleDone(featured.id)}
                onToggleTodo={(todo) => toggleLinkedTodo(featured.id, todo)}
              />
            )}
          </div>
        )}
        {remaining.length > 0 && (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {remaining.map((m, index) => (
              <div key={m.id} className="min-w-0 space-y-2.5">
                <MemoryTile
                  m={m}
                  index={index}
                  done={done.has(m.id)}
                  expanded={expandedId === m.id}
                  onToggleDone={() => toggleDone(m.id)}
                  onToggleExpanded={() => toggleExpanded(m.id)}
                  onDismiss={() => dismiss(m.id)}
                />
                {expandedId === m.id && (
                  <MemoryIntelligence
                    memory={m}
                    done={done.has(m.id)}
                    onToggleDone={() => toggleDone(m.id)}
                    onToggleTodo={(todo) => toggleLinkedTodo(m.id, todo)}
                  />
                )}
              </div>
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
