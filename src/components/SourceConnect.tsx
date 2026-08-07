"use client";

import { FormEvent, useEffect, useEffectEvent, useRef, useState } from "react";
import { ArrowRight, CalendarDays, Check, Link2, LoaderCircle, Play, RefreshCw } from "lucide-react";
import { socialMedoa, socialSourceLabel, type Connections, type SocialSource } from "@/lib/socialMedoa";
import { XLogo } from "./icons";
import HomeScout from "./HomeScout";

type ConnectionPhase = "idle" | "syncing" | "importing";

type SourceButton = {
  name: string;
  source?: SocialSource;
  mark: string;
  className: string;
};

const AUTO_SYNC_INTERVAL_MS = 90_000;

const sources: SourceButton[] = [
  { name: "X", source: "x", mark: "x", className: "bg-black text-white" },
  {
    name: "Instagram",
    source: "instagram",
    mark: "IG",
    className: "bg-[#e9507a] text-white",
  },
  {
    name: "LinkedIn",
    mark: "in",
    className: "bg-[#0a78b5] text-white",
  },
  {
    name: "YouTube",
    source: "youtube",
    mark: "▶",
    className: "bg-[#ef4444] text-white",
  },
] as const;

export default function SourceConnect({
  connections,
  onConnectionsRefresh,
  onDataChanged,
  backendError,
  onOpenAsk,
}: {
  connections: Connections;
  onConnectionsRefresh: () => Promise<void> | void;
  onDataChanged?: () => void;
  backendError?: string;
  onOpenAsk?: () => void;
}) {
  const [phase, setPhase] = useState<ConnectionPhase>("idle");
  const [status, setStatus] = useState("");
  const [importOpen, setImportOpen] = useState(false);
  const [importUrl, setImportUrl] = useState("");
  const [importNote, setImportNote] = useState("");
  const [importAuthor, setImportAuthor] = useState("");
  const operationInFlightRef = useRef(false);

  const connectedSources: SocialSource[] = [
    ...(connections.x ? ["x" as const] : []),
    ...(connections.instagram ? ["instagram" as const] : []),
    ...(connections.youtube ? ["youtube" as const] : []),
  ];

  const connect = (source: SocialSource) => {
    window.location.assign(socialMedoa.connectUrl(source));
  };

  const connectCalendar = () => {
    if (connections.google) {
      setStatus("Google Calendar is connected. Add a suggested event to your calendar below.");
      return;
    }
    window.location.assign(socialMedoa.connectUrl("google"));
  };

  const autoSync = useEffectEvent(async () => {
    if (!connections.google || !connectedSources.length || operationInFlightRef.current) return;
    operationInFlightRef.current = true;
    try {
      const result = await socialMedoa.sync(connectedSources);
      if (!result.synced) return;
      const calendarSummary = result.calendarAdded
        ? ` ${result.calendarAdded} calendar event${result.calendarAdded === 1 ? " was" : "s were"} added automatically.`
        : "";
      setStatus(
        `${result.synced} new saved post${result.synced === 1 ? " was" : "s were"} processed automatically.${calendarSummary}${result.warnings.length ? ` ${result.warnings.join(" ")}` : ""}`,
      );
      await onConnectionsRefresh();
      onDataChanged?.();
    } catch (error) {
      console.error("automatic source sync failed:", error);
    } finally {
      operationInFlightRef.current = false;
    }
  });

  useEffect(() => {
    if (!connections.google || !connectedSources.length) return;
    void autoSync();
    const interval = window.setInterval(() => void autoSync(), AUTO_SYNC_INTERVAL_MS);
    return () => window.clearInterval(interval);
  }, [connections.google, connections.x, connections.instagram, connections.youtube]);

  const sync = async (requestedSources = connectedSources) => {
    if (!requestedSources.length || phase !== "idle" || operationInFlightRef.current) {
      setStatus("Connect X, Instagram, or YouTube first, or import an Instagram post below.");
      return;
    }
    operationInFlightRef.current = true;
    setPhase("syncing");
    setStatus("");
    try {
      const result = await socialMedoa.sync(requestedSources);
      const sourceSummary = (Object.entries(result.sources) as Array<[SocialSource, number]>)
        .map(([source, count]) => `${count} ${socialSourceLabel[source]}`)
        .join(" and ");
      const calendarSummary = result.calendarAdded
        ? ` ${result.calendarAdded} calendar event${result.calendarAdded === 1 ? " was" : "s were"} added automatically.`
        : "";
      setStatus(
        result.synced
          ? `${sourceSummary || result.synced} saved posts processed into ${result.todos} to-dos, ${result.events} events, and ${result.insights} memories.${calendarSummary}${result.warnings.length ? ` ${result.warnings.join(" ")}` : ""}`
          : "Nothing new yet. Your saved posts are already in the flow.",
      );
      await onConnectionsRefresh();
      onDataChanged?.();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Sync failed.");
    } finally {
      operationInFlightRef.current = false;
      setPhase("idle");
    }
  };

  const importInstagram = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!importUrl.trim() || !importNote.trim() || phase !== "idle" || operationInFlightRef.current) return;
    operationInFlightRef.current = true;
    setPhase("importing");
    setStatus("");
    try {
      const result = await socialMedoa.importInstagram(importUrl, importNote, importAuthor);
      setStatus(
        result.synced
          ? `Instagram post imported into ${result.todos} to-dos, ${result.events} events, and ${result.insights} memories.${result.calendarAdded ? ` ${result.calendarAdded} calendar event${result.calendarAdded === 1 ? " was" : "s were"} added automatically.` : ""}`
          : "That Instagram post is already in your flow.",
      );
      setImportUrl("");
      setImportNote("");
      setImportAuthor("");
      onDataChanged?.();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Instagram import failed.");
    } finally {
      operationInFlightRef.current = false;
      setPhase("idle");
    }
  };

  const isWorking = phase !== "idle";
  const ButtonIcon = isWorking ? LoaderCircle : connectedSources.length ? RefreshCw : ArrowRight;
  const buttonLabel =
    phase === "syncing"
      ? "Syncing..."
      : phase === "importing"
        ? "Importing..."
        : connectedSources.length
          ? "Sync connected"
          : "Connect X";

  return (
    <section className="card relative w-full overflow-hidden">
      <div className="absolute inset-y-0 left-0 w-1 bg-primary" />
      <div
        className="pointer-events-none absolute inset-0 opacity-80"
        style={{
          background:
            "radial-gradient(circle at 82% 18%, var(--primary-50), transparent 27%), linear-gradient(90deg, transparent 58%, var(--card-muted))",
        }}
      />

      <div
        className={`relative grid gap-7 p-7 lg:p-8 ${
          onOpenAsk
            ? "lg:min-h-[370px] lg:grid-cols-[1.05fr_0.95fr] lg:items-center"
            : "lg:grid-cols-1"
        }`}
      >
        <div>
          <span className="panel-eyebrow">
            {connectedSources.length ? "01 / Import ready" : "01 / Connect a source"}
          </span>
          <h1 className="mt-2 max-w-xl text-[34px] font-extrabold leading-[1.08] tracking-tight sm:text-[42px]">
            {connectedSources.length ? "Your saved posts are in motion." : "Turn saved posts into next moves."}
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
            {connectedSources.length
              ? "Your connected sources feed the same action and memory flow."
              : "Connect a source, then bring your best finds back when they matter."}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            {sources.map(({ name, source, mark, className }) => {
              const enabled = Boolean(source);
              const connected = source ? connections[source] : false;
              return (
              <button
                key={name}
                type="button"
                disabled={!enabled}
                onClick={enabled && source ? () => (connected ? sync([source]) : connect(source)) : undefined}
                title={enabled ? (connected ? `Sync ${name}` : `Connect ${name}`) : `${name} is coming soon`}
                aria-label={enabled ? (connected ? `Sync ${name}` : `Connect ${name}`) : `${name} coming soon`}
                className={`relative flex h-10 items-center gap-2 rounded-lg border px-2.5 text-[11px] font-bold transition-all ${
                  enabled
                    ? "border-primary bg-primary-50 text-primary hover:-translate-y-0.5"
                    : "cursor-not-allowed border-border bg-card-muted text-muted opacity-65"
                }`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-md ${className}`}
                >
                  {source === "x" ? (
                    <XLogo size={12} />
                  ) : source === "youtube" ? (
                    <Play size={14} fill="currentColor" />
                  ) : (
                    <span className="text-[10px] font-extrabold tracking-tight">
                      {mark}
                    </span>
                  )}
                </span>
                <span>{connected ? `${name} connected` : name}</span>
                {connected && <Check size={13} strokeWidth={3} />}
              </button>
              );
            })}
            <button
              type="button"
              onClick={connectCalendar}
              title={connections.google ? "Google Calendar connected" : "Connect Google Calendar"}
              aria-label={connections.google ? "Google Calendar connected" : "Connect Google Calendar"}
              className={`relative flex h-10 items-center gap-2 rounded-lg border px-2.5 text-[11px] font-bold transition-all hover:-translate-y-0.5 ${
                connections.google
                  ? "border-success bg-success-bg text-success"
                  : "border-border bg-card-muted text-muted hover:border-primary hover:bg-primary-50 hover:text-primary"
              }`}
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white text-[#4285f4] shadow-sm">
                <CalendarDays size={13} strokeWidth={2.5} />
              </span>
              <span>{connections.google ? "Calendar connected" : "Calendar"}</span>
              {connections.google && <Check size={13} strokeWidth={3} />}
            </button>
          </div>

          <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={() => (connectedSources.length ? sync() : connect("x"))}
            disabled={isWorking}
            className="inline-flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-bold transition-transform hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-75"
            style={{
              background: "var(--primary)",
              color: "var(--primary-ink)",
              boxShadow: "0 14px 30px -18px var(--primary)",
            }}
          >
            <ButtonIcon
              size={16}
              className={isWorking ? "animate-spin" : ""}
              strokeWidth={2.6}
            />
            {buttonLabel}
          </button>
            <span className="text-[10px] font-semibold text-muted">
              {connectedSources.length ? "Connected sources share one action flow" : "Connect a source to begin"}
            </span>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setImportOpen((open) => !open)}
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-primary transition-colors hover:text-primary-600"
            >
              <Link2 size={14} />
              {importOpen ? "Close Instagram import" : "Import an Instagram post or Reel"}
            </button>
            {(status || backendError) && (
              <span className="text-[10px] leading-relaxed text-muted">{status || backendError}</span>
            )}
          </div>
          {importOpen && (
            <form onSubmit={importInstagram} className="mt-3 grid gap-2 rounded-xl border border-border bg-card-muted p-3 sm:grid-cols-2">
              <input
                value={importUrl}
                onChange={(event) => setImportUrl(event.target.value)}
                placeholder="Public Instagram post or Reel URL"
                aria-label="Instagram post or Reel URL"
                className="h-10 min-w-0 rounded-lg border border-border bg-card px-3 text-xs outline-none placeholder:text-muted-soft focus:border-primary"
              />
              <input
                value={importNote}
                onChange={(event) => setImportNote(event.target.value)}
                placeholder="What should AfterScroll remember?"
                aria-label="What should AfterScroll remember?"
                className="h-10 min-w-0 rounded-lg border border-border bg-card px-3 text-xs outline-none placeholder:text-muted-soft focus:border-primary"
              />
              <input
                value={importAuthor}
                onChange={(event) => setImportAuthor(event.target.value)}
                placeholder="Creator (optional)"
                aria-label="Instagram creator"
                className="h-10 min-w-0 rounded-lg border border-border bg-card px-3 text-xs outline-none placeholder:text-muted-soft focus:border-primary"
              />
              <button
                type="submit"
                disabled={isWorking || !importUrl.trim() || !importNote.trim()}
                className="h-10 rounded-lg bg-foreground px-3 text-xs font-bold text-background transition-transform hover:-translate-y-0.5 disabled:opacity-50"
              >
                {phase === "importing" ? "Importing..." : "Import to flow"}
              </button>
            </form>
          )}
        </div>

        {onOpenAsk && <HomeScout onOpenAsk={onOpenAsk} />}
      </div>
    </section>
  );
}