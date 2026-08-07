"use client";

import { useState } from "react";
import { ArrowRight, Check, LoaderCircle, RefreshCw } from "lucide-react";
import { XLogo } from "./icons";
import HomeScout from "./HomeScout";

type ConnectionPhase = "idle" | "connecting" | "syncing";

const sources = [
  { name: "X", mark: "x", enabled: true, className: "bg-black text-white" },
  {
    name: "Instagram",
    mark: "IG",
    enabled: false,
    className: "bg-[#e9507a] text-white",
  },
  {
    name: "LinkedIn",
    mark: "in",
    enabled: false,
    className: "bg-[#0a78b5] text-white",
  },
  {
    name: "YouTube",
    mark: "▶",
    enabled: false,
    className: "bg-[#ef4444] text-white",
  },
] as const;

export default function SourceConnect({
  xConnected,
  onConnectionChange,
  onOpenAsk,
}: {
  xConnected: boolean;
  onConnectionChange: (connected: boolean) => void;
  onOpenAsk?: () => void;
}) {
  const [phase, setPhase] = useState<ConnectionPhase>("idle");
  const [synced, setSynced] = useState(false);

  const connect = () => {
    if (phase !== "idle" || xConnected) return;
    setPhase("connecting");
    window.setTimeout(() => {
      onConnectionChange(true);
      setPhase("idle");
    }, 700);
  };

  const sync = () => {
    if (!xConnected || phase !== "idle") return;
    setPhase("syncing");
    window.setTimeout(() => {
      setSynced(true);
      setPhase("idle");
    }, 850);
  };

  const isWorking = phase === "connecting" || phase === "syncing";
  const ButtonIcon = isWorking ? LoaderCircle : xConnected ? RefreshCw : ArrowRight;
  const buttonLabel =
    phase === "connecting"
      ? "Connecting…"
      : phase === "syncing"
        ? "Syncing…"
        : xConnected
          ? synced
            ? "Sync again"
            : "Sync latest saves"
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
            {xConnected ? "01 / Import ready" : "01 / Connect a source"}
          </span>
          <h1 className="mt-2 max-w-xl text-[34px] font-extrabold leading-[1.08] tracking-tight sm:text-[42px]">
            {xConnected ? "Your saved posts are in motion." : "Turn saved posts into next moves."}
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
            {xConnected
              ? synced
                ? "Three fresh saves are now in your library."
                : "Your X connection is live. Pull in what you saved most recently."
              : "Connect X once, then bring your best finds back when they matter."}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            {sources.map(({ name, mark, enabled, className }) => (
              <button
                key={name}
                type="button"
                disabled={!enabled}
                onClick={enabled ? connect : undefined}
                title={enabled ? "Connect X" : `${name} is coming soon`}
                aria-label={enabled ? "Connect X" : `${name} coming soon`}
                className={`relative flex h-10 items-center gap-2 rounded-lg border px-2.5 text-[11px] font-bold transition-all ${
                  enabled
                    ? "border-primary bg-primary-50 text-primary hover:-translate-y-0.5"
                    : "cursor-not-allowed border-border bg-card-muted text-muted opacity-65"
                }`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-md ${className}`}
                >
                  {enabled ? (
                    <XLogo size={12} />
                  ) : (
                    <span className="text-[10px] font-extrabold tracking-tight">
                      {mark}
                    </span>
                  )}
                </span>
                <span>{enabled ? (xConnected ? "X connected" : "X") : name}</span>
                {enabled && xConnected && <Check size={13} strokeWidth={3} />}
              </button>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={xConnected ? sync : connect}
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
              {xConnected ? "Last sync just now" : "Takes less than a minute"}
            </span>
          </div>
        </div>

        {onOpenAsk && <HomeScout onOpenAsk={onOpenAsk} />}
      </div>
    </section>
  );
}