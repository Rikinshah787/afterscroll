"use client";

import { KeyRound, SlidersHorizontal } from "lucide-react";
import type { Connections } from "@/lib/socialMedoa";
import SourceConnect from "./SourceConnect";

export default function SettingsPanel({
  connections,
  onConnectionsRefresh,
  backendError,
}: {
  connections: Connections;
  onConnectionsRefresh: () => Promise<void> | void;
  backendError?: string;
}) {
  return (
    <div className="mx-auto w-full max-w-[1160px] pb-10">
      <header className="mb-8 max-w-2xl">
        <span className="panel-eyebrow">Workspace settings</span>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight">Connections and credentials.</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Connections run through Social-MeDoa. Provider credentials stay server-side in its environment file, never in this browser.
        </p>
      </header>

      <div className="space-y-8">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <SlidersHorizontal size={15} style={{ color: "var(--primary)" }} />
            <h2 className="text-sm font-bold">Sources</h2>
          </div>
          <SourceConnect
            connections={connections}
            onConnectionsRefresh={onConnectionsRefresh}
            backendError={backendError}
          />
        </div>

        <section className="card p-6">
          <div className="flex items-start justify-between gap-6 border-b border-border pb-5">
            <div>
              <div className="flex items-center gap-2">
                <KeyRound size={16} style={{ color: "var(--primary)" }} />
                <h2 className="text-lg font-bold">API credentials</h2>
              </div>
              <p className="mt-1 text-[12.5px] text-muted">
                Add provider values to <code>Social-MeDoa/.env.local</code>, then restart Social-MeDoa before connecting accounts.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-3 text-[12.5px] text-muted sm:grid-cols-2">
            <div className="rounded-lg bg-card-muted p-3">
              <p className="font-bold text-foreground">X</p>
              <p className="mt-1"><code>X_CLIENT_ID</code> and <code>X_CLIENT_SECRET</code></p>
            </div>
            <div className="rounded-lg bg-card-muted p-3">
              <p className="font-bold text-foreground">Instagram</p>
              <p className="mt-1"><code>INSTAGRAM_CLIENT_ID</code> and <code>INSTAGRAM_CLIENT_SECRET</code></p>
            </div>
            <div className="rounded-lg bg-card-muted p-3">
              <p className="font-bold text-foreground">Google Calendar</p>
              <p className="mt-1"><code>GOOGLE_CLIENT_ID</code> and <code>GOOGLE_CLIENT_SECRET</code></p>
            </div>
            <div className="rounded-lg bg-card-muted p-3">
              <p className="font-bold text-foreground">YouTube</p>
              <p className="mt-1">Enable YouTube Data API v3 with the same <code>GOOGLE_CLIENT_ID</code> and <code>GOOGLE_CLIENT_SECRET</code>.</p>
            </div>
            <div className="rounded-lg bg-card-muted p-3 sm:col-span-2">
              <p className="font-bold text-foreground">Extraction and storage</p>
              <p className="mt-1">Configure Azure Anthropic, Snowflake, and EverOS values in the same backend environment file.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}